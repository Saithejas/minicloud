
from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.sql import func

from app.database.connection import Base


class Instance(Base):
    __tablename__ = "instances"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False)

    image = Column(String(100), nullable=False)

    container_id = Column(
        String(100),
        unique=True,
        nullable=True
    )

    cpu_limit = Column(Integer, default=1)

    memory_limit = Column(Integer, default=512)

    status = Column(String(30), default="pending")

    owner_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
