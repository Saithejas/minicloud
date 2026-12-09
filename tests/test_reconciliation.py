
from unittest.mock import MagicMock, patch

from docker.errors import NotFound, DockerException

from app.services.docker_service import container_exists


@patch("app.services.docker_service.get_docker_client")
def test_container_exists_returns_true(mock_get_client):
    mock_client = MagicMock()
    mock_get_client.return_value = mock_client

    result = container_exists("mock-container-id")

    mock_client.containers.get.assert_called_once_with(
        "mock-container-id"
    )
    assert result is True


@patch("app.services.docker_service.get_docker_client")
def test_container_exists_returns_false_when_missing(mock_get_client):
    mock_client = MagicMock()
    mock_get_client.return_value = mock_client

    mock_client.containers.get.side_effect = NotFound(
        "Container not found"
    )

    result = container_exists("mock-container-id")

    assert result is False


@patch("app.services.docker_service.get_docker_client")
def test_container_exists_raises_when_docker_unavailable(mock_get_client):
    mock_get_client.side_effect = RuntimeError(
        "Docker service is unavailable"
    )

    try:
        container_exists("mock-container-id")
        assert False, "Expected RuntimeError"
    except RuntimeError as error:
        assert str(error) == "Docker service is unavailable"


@patch("app.services.docker_service.get_docker_client")
def test_container_exists_handles_docker_api_error(mock_get_client):
    mock_client = MagicMock()
    mock_get_client.return_value = mock_client

    mock_client.containers.get.side_effect = DockerException(
        "Docker API error"
    )

    try:
        container_exists("mock-container-id")
        assert False, "Expected RuntimeError"
    except RuntimeError as error:
        assert "Failed to check Docker container" in str(error)




from app.services.reconciliation_service import (
    reconcile_deleting_instances
)


def create_deleting_instance(db_session, user):
    from app.models.instance import Instance

    instance = Instance(
        name="stale-instance",
        image="python:3.12-slim",
        container_id="mock-stale-container",
        cpu_limit=1,
        memory_limit=512,
        status="deleting",
        owner_id=user.id
    )

    db_session.add(instance)
    db_session.flush()

    return instance


def test_reconcile_deletes_existing_container(
    db_session,
    authenticated_client
):
    from unittest.mock import patch
    from app.models.user import User
    from app.models.instance import Instance

    user = db_session.query(User).filter_by(
        username="instance_tester"
    ).first()

    instance = create_deleting_instance(db_session, user)
    instance_id = instance.id

    db_session.commit()

    with patch(
        "app.services.reconciliation_service.container_exists",
        return_value=True
    ), patch(
        "app.services.reconciliation_service.delete_container"
    ) as mock_delete:
        result = reconcile_deleting_instances(db_session)

    mock_delete.assert_called_once_with("mock-stale-container")

    assert result == {
        "checked": 1,
        "cleaned": 1,
        "failed": 0
    }

    assert db_session.query(Instance).filter_by(
        id=instance_id
    ).first() is None


def test_reconcile_cleans_record_when_container_missing(
    db_session,
    authenticated_client
):
    from unittest.mock import patch
    from app.models.user import User
    from app.models.instance import Instance

    user = db_session.query(User).filter_by(
        username="instance_tester"
    ).first()

    instance = create_deleting_instance(db_session, user)
    instance_id = instance.id

    db_session.commit()

    with patch(
        "app.services.reconciliation_service.container_exists",
        return_value=False
    ), patch(
        "app.services.reconciliation_service.delete_container"
    ) as mock_delete:
        result = reconcile_deleting_instances(db_session)

    mock_delete.assert_not_called()

    assert result["cleaned"] == 1
    assert result["failed"] == 0

    assert db_session.query(Instance).filter_by(
        id=instance_id
    ).first() is None


def test_reconcile_keeps_record_when_docker_unavailable(
    db_session,
    authenticated_client
):
    from unittest.mock import patch
    from app.models.user import User
    from app.models.instance import Instance

    user = db_session.query(User).filter_by(
        username="instance_tester"
    ).first()

    instance = create_deleting_instance(db_session, user)
    instance_id = instance.id

    db_session.commit()

    with patch(
        "app.services.reconciliation_service.container_exists",
        side_effect=RuntimeError("Docker unavailable")
    ):
        result = reconcile_deleting_instances(db_session)

    assert result["checked"] == 1
    assert result["cleaned"] == 0
    assert result["failed"] == 1

    saved_instance = db_session.query(Instance).filter_by(
        id=instance_id
    ).first()

    assert saved_instance is not None
    assert saved_instance.status == "deleting"


def test_reconcile_handles_database_commit_failure(
    db_session,
    authenticated_client
):
    from unittest.mock import patch
    from app.models.user import User
    from app.models.instance import Instance

    user = db_session.query(User).filter_by(
        username="instance_tester"
    ).first()

    instance = create_deleting_instance(db_session, user)
    instance_id = instance.id

    db_session.commit()

    with patch(
        "app.services.reconciliation_service.container_exists",
        return_value=False
    ), patch.object(
        db_session,
        "commit",
        side_effect=Exception("Database commit failed")
    ):
        result = reconcile_deleting_instances(db_session)

    assert result["checked"] == 1
    assert result["cleaned"] == 0
    assert result["failed"] == 1

    saved_instance = db_session.query(Instance).filter_by(
        id=instance_id
    ).first()

    assert saved_instance is not None
    assert saved_instance.status == "deleting"
