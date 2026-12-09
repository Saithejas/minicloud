
import logging

from app.models.instance import Instance
from app.services.docker_service import (
    container_exists,
    delete_container
)

logger = logging.getLogger(__name__)


def reconcile_deleting_instances(db):

    instance_ids = db.query(Instance.id).filter(
        Instance.status == "deleting"
    ).all()

    instance_ids = [row[0] for row in instance_ids]

    results = {
        "checked": len(instance_ids),
        "cleaned": 0,
        "failed": 0
    }

    for instance_id in instance_ids:

        try:
            instance = db.query(Instance).filter(
                Instance.id == instance_id
            ).first()

            if instance is None:
                continue

            if container_exists(instance.container_id):
                delete_container(instance.container_id)

            db.delete(instance)
            db.commit()

            results["cleaned"] += 1

        except Exception:
            db.rollback()
            results["failed"] += 1

            logger.exception(
                "Failed to reconcile instance ID %s",
                instance_id
            )

    return results
