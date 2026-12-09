
import docker

from docker.errors import (
    DockerException,
    ImageNotFound,
    NotFound,
    APIError
)

ALLOWED_IMAGES = {
    "python:3.12-slim",
    "nginx:alpine"
}


def get_docker_client():
    try:
        client = docker.from_env()
        client.ping()
        return client
    except DockerException as error:
        raise RuntimeError("Docker service is unavailable") from error


def create_container(name, image, cpu_limit, memory_limit):

    if image not in ALLOWED_IMAGES:
        raise ValueError("Image is not allowed")

    try:
        client = get_docker_client()

        container = client.containers.run(
            image=image,
            name=name,
            command="sleep infinity",
            detach=True,

            # Resource limits
            mem_limit=f"{memory_limit}m",
            nano_cpus=cpu_limit * 1_000_000_000,
            pids_limit=100,

            # Security restrictions
            cap_drop=["ALL"],
            security_opt=["no-new-privileges:true"],
            privileged=False
        )

        return container

    except ImageNotFound as error:
        raise ValueError("Docker image not found") from error

    except DockerException as error:
        raise RuntimeError("Failed to create Docker container") from error


def start_container(container_id):
    try:
        client = get_docker_client()
        container = client.containers.get(container_id)
        container.start()
        return container

    except NotFound as error:
        raise ValueError("Docker container not found") from error

    except DockerException as error:
        raise RuntimeError("Failed to start Docker container") from error


def stop_container(container_id):
    try:
        client = get_docker_client()
        container = client.containers.get(container_id)
        container.stop()
        return container

    except NotFound as error:
        raise ValueError("Docker container not found") from error

    except DockerException as error:
        raise RuntimeError("Failed to stop Docker container") from error


def restart_container(container_id):
    try:
        client = get_docker_client()
        container = client.containers.get(container_id)
        container.restart()
        return container

    except NotFound as error:
        raise ValueError("Docker container not found") from error

    except DockerException as error:
        raise RuntimeError("Failed to restart Docker container") from error


def delete_container(container_id):
    try:
        client = get_docker_client()
        container = client.containers.get(container_id)
        container.remove(force=True)
        return True

    except NotFound as error:
        raise ValueError("Docker container not found") from error

    except DockerException as error:
        raise RuntimeError("Failed to delete Docker container") from error


def get_container_status(container_id):
    try:
        client = get_docker_client()
        container = client.containers.get(container_id)
        container.reload()
        return container.status

    except NotFound as error:
        raise ValueError("Docker container not found") from error

    except DockerException as error:
        raise RuntimeError("Failed to get Docker container status") from error


def container_exists(container_id):
    try:
        client = get_docker_client()
        client.containers.get(container_id)
        return True

    except NotFound:
        return False

    except DockerException as error:
        raise RuntimeError(
            "Failed to check Docker container"
        ) from error
