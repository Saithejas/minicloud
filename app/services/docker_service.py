
import docker

from docker.errors import (
    DockerException,
    ImageNotFound,
    NotFound,
    APIError
)

import time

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
            privileged=False,

            # Restart policy
            restart_policy={
                "Name": "unless-stopped"
            }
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



def get_container_metrics(container_id):
    try:
        client = get_docker_client()
        container = client.containers.get(container_id)
        container.reload()

        if container.status != "running":
            return {
                "status": container.status,
                "cpu_percent": 0.0,
                "memory_usage_mb": 0.0,
                "memory_limit_mb": 0.0,
                "memory_percent": 0.0
            }

        # Take two fresh Docker snapshots
        previous_stats = container.stats(stream=False)

        time.sleep(1)

        stats = container.stats(stream=False)

        # CPU usage calculation using two snapshots
        previous_cpu = previous_stats["cpu_stats"]
        current_cpu = stats["cpu_stats"]

        cpu_delta = (
            current_cpu["cpu_usage"]["total_usage"]
            - previous_cpu["cpu_usage"]["total_usage"]
        )

        system_delta = (
            current_cpu["system_cpu_usage"]
            - previous_cpu["system_cpu_usage"]
        )

        online_cpus = current_cpu.get("online_cpus") or len(
            current_cpu["cpu_usage"].get("percpu_usage", [])
        ) or 1

        cpu_percent = 0.0

        if system_delta > 0 and cpu_delta >= 0:
            cpu_percent = (
                (cpu_delta / system_delta)
                * online_cpus
                * 100.0
            )

        # Memory usage calculation
        memory_stats = stats["memory_stats"]

        memory_usage = memory_stats["usage"]
        memory_limit = memory_stats["limit"]

        cache = memory_stats.get("stats", {}).get(
            "cache",
            memory_stats.get("stats", {}).get("inactive_file", 0)
        )

        memory_usage = max(memory_usage - cache, 0)

        memory_usage_mb = memory_usage / (1024 * 1024)
        memory_limit_mb = memory_limit / (1024 * 1024)

        memory_percent = (
            (memory_usage / memory_limit) * 100
            if memory_limit > 0
            else 0.0
        )

        return {
            "status": container.status,
            "cpu_percent": round(cpu_percent, 2),
            "memory_usage_mb": round(memory_usage_mb, 2),
            "memory_limit_mb": round(memory_limit_mb, 2),
            "memory_percent": round(memory_percent, 2)
        }

    except NotFound as error:
        raise ValueError("Docker container not found") from error

    except DockerException as error:
        raise RuntimeError("Failed to retrieve container metrics") from error

    except (KeyError, TypeError, ZeroDivisionError) as error:
        raise RuntimeError("Invalid Docker metrics response") from error
