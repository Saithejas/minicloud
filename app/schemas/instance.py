
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, Literal


class InstanceCreate(BaseModel):
    name: str = Field(
        min_length=3,
        max_length=30,
        pattern=r"^[a-z0-9-]+$"
    )

    image: Literal["python:3.12-slim"] = "python:3.12-slim"

    cpu_limit: int = Field(
        default=1,
        ge=1,
        le=2
    )

    memory_limit: int = Field(
        default=512,
        ge=128,
        le=2048
    )


class InstanceResponse(BaseModel):
    id: int
    name: str
    image: str
    container_id: Optional[str]
    cpu_limit: int
    memory_limit: int
    status: str
    owner_id: int
    created_at: datetime

    model_config = {
        "from_attributes": True
    }
