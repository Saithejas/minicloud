
from unittest.mock import MagicMock, patch

from docker.errors import DockerException

from app.services.docker_service import create_container


def test_create_instance_when_docker_unavailable(authenticated_client):
    with patch(
        "app.services.docker_service.get_docker_client",
        side_effect=RuntimeError("Docker service is unavailable")
    ):
        response = authenticated_client.post(
            "/instances/",
            json={
                "name": "docker-failure-test",
                "image": "python:3.12-slim",
                "cpu_limit": 1,
                "memory_limit": 512
            }
        )

    assert response.status_code == 503
    assert "Docker service" in response.json()["detail"]


def test_create_instance_when_docker_api_fails(authenticated_client):
    with patch(
        "app.services.docker_service.get_docker_client",
        side_effect=DockerException("Docker API error")
    ):
        response = authenticated_client.post(
            "/instances/",
            json={
                "name": "docker-api-failure",
                "image": "python:3.12-slim",
                "cpu_limit": 1,
                "memory_limit": 512
            }
        )

    assert response.status_code == 503


def test_create_container_applies_security_restrictions():
    mock_client = MagicMock()
    mock_container = MagicMock()

    mock_client.containers.run.return_value = mock_container

    with patch(
        "app.services.docker_service.get_docker_client",
        return_value=mock_client
    ):
        create_container(
            name="security-test",
            image="python:3.12-slim",
            cpu_limit=1,
            memory_limit=512
        )

    mock_client.containers.run.assert_called_once_with(
        image="python:3.12-slim",
        name="security-test",
        command="sleep infinity",
        detach=True,
        mem_limit="512m",
        nano_cpus=1_000_000_000,
        pids_limit=100,
        cap_drop=["ALL"],
        security_opt=["no-new-privileges:true"],
        privileged=False,
        restart_policy={
            "Name": "unless-stopped"
        }
    )
