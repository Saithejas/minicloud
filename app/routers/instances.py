
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.instance import Instance
from app.models.user import User
from app.schemas.instance import InstanceCreate, InstanceResponse
from app.core.dependencies import get_current_user

from app.services.docker_service import (
    create_container,
    start_container,
    stop_container,
    restart_container,
    delete_container,
    get_container_status,
    get_container_metrics
)


router = APIRouter(
    prefix="/instances",
    tags=["Compute Instances"]
)


def get_owned_instance(instance_id, current_user, db):
    instance = db.query(Instance).filter(
        Instance.id == instance_id,
        Instance.owner_id == current_user.id
    ).first()

    if not instance:
        raise HTTPException(
            status_code=404,
            detail="Instance not found"
        )

    if not instance.container_id:
        raise HTTPException(
            status_code=400,
            detail="Instance has no Docker container"
        )

    return instance


def handle_docker_error(error):
    if isinstance(error, ValueError):
        raise HTTPException(
            status_code=404 if str(error) == "Docker container not found"
            else 400,
            detail=str(error)
        )

    raise HTTPException(
        status_code=503,
        detail="Docker service is unavailable or operation failed"
    )


def cleanup_container(container):
    if container is not None:
        try:
            delete_container(container.id)
        except Exception:
            # Cleanup failure should not hide the original error.
            pass


@router.post(
    "/",
    response_model=InstanceResponse,
    status_code=status.HTTP_201_CREATED
)
def create_instance(
    instance_data: InstanceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing_instance = db.query(Instance).filter(
        Instance.name == instance_data.name,
        Instance.owner_id == current_user.id
    ).first()

    if existing_instance:
        raise HTTPException(
            status_code=409,
            detail="Instance name already exists"
        )

    container_name = f"mc-user-{current_user.id}-{instance_data.name}"

    container = None

    try:
        container = create_container(
            name=container_name,
            image=instance_data.image,
            cpu_limit=instance_data.cpu_limit,
            memory_limit=instance_data.memory_limit
        )

        new_instance = Instance(
            name=instance_data.name,
            image=instance_data.image,
            container_id=container.id,
            cpu_limit=instance_data.cpu_limit,
            memory_limit=instance_data.memory_limit,
            status=container.status,
            owner_id=current_user.id
        )

        db.add(new_instance)
        db.commit()
        db.refresh(new_instance)

        return new_instance

    except ValueError as error:
        db.rollback()
        cleanup_container(container)
        handle_docker_error(error)

    except RuntimeError as error:
        db.rollback()
        cleanup_container(container)
        handle_docker_error(error)

    except Exception:
        db.rollback()
        cleanup_container(container)

        raise HTTPException(
            status_code=500,
            detail="Failed to create instance"
        )


@router.get(
    "/",
    response_model=list[InstanceResponse]
)
def list_instances(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Instance).filter(
        Instance.owner_id == current_user.id
    ).all()


@router.get(
    "/{instance_id}",
    response_model=InstanceResponse
)
def get_instance(
    instance_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    instance = get_owned_instance(
        instance_id,
        current_user,
        db
    )

    try:
        instance.status = get_container_status(
            instance.container_id
        )

        db.commit()
        db.refresh(instance)

    except (ValueError, RuntimeError):
        db.rollback()
        instance.status = "unknown"

    return instance


def perform_lifecycle_operation(
    instance_id,
    db,
    current_user,
    operation,
    success_message
):
    instance = get_owned_instance(
        instance_id,
        current_user,
        db
    )

    try:
        container = operation(instance.container_id)
        container.reload()

        instance.status = container.status

        db.commit()

        return {
            "message": success_message,
            "instance_id": instance.id,
            "status": instance.status
        }

    except (ValueError, RuntimeError) as error:
        db.rollback()
        handle_docker_error(error)


@router.post("/{instance_id}/start")
def start_instance(
    instance_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return perform_lifecycle_operation(
        instance_id,
        db,
        current_user,
        start_container,
        "Instance started successfully"
    )


@router.post("/{instance_id}/stop")
def stop_instance(
    instance_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return perform_lifecycle_operation(
        instance_id,
        db,
        current_user,
        stop_container,
        "Instance stopped successfully"
    )


@router.post("/{instance_id}/restart")
def restart_instance(
    instance_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return perform_lifecycle_operation(
        instance_id,
        db,
        current_user,
        restart_container,
        "Instance restarted successfully"
    )


@router.delete("/{instance_id}")
def remove_instance(
    instance_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    instance = get_owned_instance(
        instance_id,
        current_user,
        db
    )

    previous_status = instance.status

    # Step 1: Mark instance as deleting.
    instance.status = "deleting"

    try:
        db.commit()

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to prepare instance for deletion"
        )

    # Step 2: Delete Docker container.
    try:
        delete_container(instance.container_id)

    except (ValueError, RuntimeError) as error:
        db.rollback()

        # Restore previous status if Docker deletion fails.
        try:
            instance = db.query(Instance).filter(
                Instance.id == instance_id,
                Instance.owner_id == current_user.id
            ).first()

            if instance:
                instance.status = previous_status
                db.commit()

        except Exception:
            db.rollback()

        handle_docker_error(error)

    # Step 3: Delete database record.
    try:
        db.delete(instance)
        db.commit()

        return {
            "message": "Instance deleted successfully",
            "instance_id": instance_id
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=(
                "Docker container was deleted, but database cleanup "
                "failed. Instance remains marked as deleting."
            )
        )


@router.get("/{instance_id}/metrics")
def get_instance_metrics(
    instance_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    instance = get_owned_instance(
        instance_id,
        current_user,
        db
    )

    if not instance.container_id:
        raise HTTPException(
            status_code=400,
            detail="Instance has no Docker container"
        )

    try:
        return get_container_metrics(instance.container_id)

    except ValueError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

    except RuntimeError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        )
