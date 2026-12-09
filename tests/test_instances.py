
from unittest.mock import MagicMock, patch

from app.models.user import User
from app.models.instance import Instance


def test_create_instance(authenticated_client):
    with patch("app.routers.instances.create_container") as mock_create:
        mock_container = MagicMock()
        mock_container.id = "mock-container-123"
        mock_container.status = "running"

        mock_create.return_value = mock_container

        response = authenticated_client.post(
            "/instances/",
            json={
                "name": "test-server",
                "image": "python:3.12-slim",
                "cpu_limit": 1,
                "memory_limit": 512
            }
        )

    assert response.status_code == 201
    assert response.json()["name"] == "test-server"


def test_list_instances(authenticated_client):
    response = authenticated_client.get("/instances/")

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_get_instance_not_found(authenticated_client):
    response = authenticated_client.get("/instances/999999")

    assert response.status_code == 404


def test_delete_instance_not_found(authenticated_client):
    response = authenticated_client.delete("/instances/999999")

    assert response.status_code == 404


def test_user_cannot_access_another_users_instance(
    authenticated_client,
    db_session
):
    another_user = User(
        username="another_user",
        email="another@example.com",
        password="test-password",
        is_active=True
    )

    db_session.add(another_user)
    db_session.flush()

    foreign_instance = Instance(
        name="foreign-server",
        image="python:3.12-slim",
        container_id="fake-container-123",
        cpu_limit=1,
        memory_limit=512,
        status="running",
        owner_id=another_user.id
    )

    db_session.add(foreign_instance)
    db_session.flush()

    response = authenticated_client.get(
        f"/instances/{foreign_instance.id}"
    )

    assert response.status_code == 404



def test_user_cannot_start_another_users_instance(
    authenticated_client,
    db_session
):
    another_user = User(
        username="start_owner",
        email="start_owner@example.com",
        password="test-password",
        is_active=True
    )
    db_session.add(another_user)
    db_session.flush()

    instance = Instance(
        name="foreign-start",
        image="python:3.12-slim",
        container_id="fake-start-container",
        cpu_limit=1,
        memory_limit=512,
        status="stopped",
        owner_id=another_user.id
    )
    db_session.add(instance)
    db_session.flush()

    response = authenticated_client.post(
        f"/instances/{instance.id}/start"
    )

    assert response.status_code == 404


def test_user_cannot_stop_another_users_instance(
    authenticated_client,
    db_session
):
    another_user = User(
        username="stop_owner",
        email="stop_owner@example.com",
        password="test-password",
        is_active=True
    )
    db_session.add(another_user)
    db_session.flush()

    instance = Instance(
        name="foreign-stop",
        image="python:3.12-slim",
        container_id="fake-stop-container",
        cpu_limit=1,
        memory_limit=512,
        status="running",
        owner_id=another_user.id
    )
    db_session.add(instance)
    db_session.flush()

    response = authenticated_client.post(
        f"/instances/{instance.id}/stop"
    )

    assert response.status_code == 404


def test_user_cannot_restart_another_users_instance(
    authenticated_client,
    db_session
):
    another_user = User(
        username="restart_owner",
        email="restart_owner@example.com",
        password="test-password",
        is_active=True
    )
    db_session.add(another_user)
    db_session.flush()

    instance = Instance(
        name="foreign-restart",
        image="python:3.12-slim",
        container_id="fake-restart-container",
        cpu_limit=1,
        memory_limit=512,
        status="running",
        owner_id=another_user.id
    )
    db_session.add(instance)
    db_session.flush()

    response = authenticated_client.post(
        f"/instances/{instance.id}/restart"
    )

    assert response.status_code == 404


def test_user_cannot_delete_another_users_instance(
    authenticated_client,
    db_session
):
    another_user = User(
        username="delete_owner",
        email="delete_owner@example.com",
        password="test-password",
        is_active=True
    )
    db_session.add(another_user)
    db_session.flush()

    instance = Instance(
        name="foreign-delete",
        image="python:3.12-slim",
        container_id="fake-delete-container",
        cpu_limit=1,
        memory_limit=512,
        status="running",
        owner_id=another_user.id
    )
    db_session.add(instance)
    db_session.flush()

    response = authenticated_client.delete(
        f"/instances/{instance.id}"
    )

    assert response.status_code == 404



def test_create_instance_rejects_invalid_cpu(authenticated_client):
    response = authenticated_client.post(
        "/instances/",
        json={
            "name": "invalid-cpu",
            "image": "python:3.12-slim",
            "cpu_limit": 3,
            "memory_limit": 512
        }
    )

    assert response.status_code == 422


def test_create_instance_rejects_invalid_memory(authenticated_client):
    response = authenticated_client.post(
        "/instances/",
        json={
            "name": "invalid-memory",
            "image": "python:3.12-slim",
            "cpu_limit": 1,
            "memory_limit": 4096
        }
    )

    assert response.status_code == 422


def test_create_instance_rejects_invalid_name(authenticated_client):
    response = authenticated_client.post(
        "/instances/",
        json={
            "name": "Invalid Name!",
            "image": "python:3.12-slim",
            "cpu_limit": 1,
            "memory_limit": 512
        }
    )

    assert response.status_code == 422


def test_create_instance_cleans_container_when_db_commit_fails(
    authenticated_client,
    db_session
):
    from unittest.mock import MagicMock, patch

    mock_container = MagicMock()
    mock_container.id = "mock-orphan-container"
    mock_container.status = "running"

    with patch(
        "app.routers.instances.create_container",
        return_value=mock_container
    ), patch(
        "app.routers.instances.delete_container"
    ) as mock_delete, patch.object(
        db_session,
        "commit",
        side_effect=Exception("Database commit failed")
    ):
        response = authenticated_client.post(
            "/instances/",
            json={
                "name": "db-failure-test",
                "image": "python:3.12-slim",
                "cpu_limit": 1,
                "memory_limit": 512
            }
        )

    assert response.status_code == 500

    mock_delete.assert_called_once_with(
        "mock-orphan-container"
    )



def test_delete_instance_successfully(authenticated_client, db_session):
    from unittest.mock import patch

    from app.models.instance import Instance
    from app.models.user import User

    user = db_session.query(User).filter(
        User.username == "instance_tester"
    ).first()

    instance = Instance(
        name="delete-test",
        image="python:3.12-slim",
        container_id="mock-delete-container",
        cpu_limit=1,
        memory_limit=512,
        status="running",
        owner_id=user.id
    )

    db_session.add(instance)
    db_session.flush()

    instance_id = instance.id

    with patch(
        "app.routers.instances.delete_container"
    ) as mock_delete:

        response = authenticated_client.delete(
            f"/instances/{instance_id}"
        )

    assert response.status_code == 200

    assert response.json()["message"] == (
        "Instance deleted successfully"
    )

    mock_delete.assert_called_once_with(
        "mock-delete-container"
    )

    deleted_instance = db_session.query(Instance).filter(
        Instance.id == instance_id
    ).first()

    assert deleted_instance is None



def test_delete_instance_when_docker_fails(
    authenticated_client,
    db_session
):
    from unittest.mock import patch

    from app.models.instance import Instance
    from app.models.user import User

    user = db_session.query(User).filter(
        User.username == "instance_tester"
    ).first()

    instance = Instance(
        name="docker-delete-failure",
        image="python:3.12-slim",
        container_id="mock-docker-failure",
        cpu_limit=1,
        memory_limit=512,
        status="running",
        owner_id=user.id
    )

    db_session.add(instance)
    db_session.flush()

    instance_id = instance.id

    with patch(
        "app.routers.instances.delete_container",
        side_effect=RuntimeError("Docker service unavailable")
    ):
        response = authenticated_client.delete(
            f"/instances/{instance_id}"
        )

    assert response.status_code == 503

    db_session.expire_all()

    saved_instance = db_session.query(Instance).filter(
        Instance.id == instance_id
    ).first()

    assert saved_instance is not None
    assert saved_instance.status == "running"



def test_delete_instance_when_database_commit_fails(
    authenticated_client,
    db_session
):
    from unittest.mock import patch
    from app.models.instance import Instance
    from app.models.user import User

    user = db_session.query(User).filter(
        User.username == "instance_tester"
    ).first()

    instance = Instance(
        name="database-delete-failure",
        image="python:3.12-slim",
        container_id="mock-db-failure",
        cpu_limit=1,
        memory_limit=512,
        status="running",
        owner_id=user.id
    )

    db_session.add(instance)
    db_session.flush()
    instance_id = instance.id

    original_commit = db_session.commit
    commit_count = 0

    def commit_side_effect():
        nonlocal commit_count
        commit_count += 1

        if commit_count == 1:
            return original_commit()

        raise Exception("Database commit failed")

    with patch(
        "app.routers.instances.delete_container"
    ) as mock_delete, patch.object(
        db_session,
        "commit",
        side_effect=commit_side_effect
    ):
        response = authenticated_client.delete(
            f"/instances/{instance_id}"
        )

    mock_delete.assert_called_once_with("mock-db-failure")

    assert response.status_code == 500

    db_session.expire_all()

    saved_instance = db_session.query(Instance).filter(
        Instance.id == instance_id
    ).first()

    assert saved_instance is not None
    assert saved_instance.status == "deleting"
