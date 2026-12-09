
from contextlib import asynccontextmanager

from fastapi import FastAPI
from sqlalchemy import text

from app.database.connection import engine, Base, SessionLocal

# Import models so SQLAlchemy registers their tables
from app.models.user import User
from app.models.instance import Instance

from app.routers.auth import router as auth_router
from app.routers.instances import router as instances_router
from app.services.reconciliation_service import reconcile_deleting_instances


@asynccontextmanager
async def lifespan(app: FastAPI):

    # Create tables if they do not already exist
    Base.metadata.create_all(bind=engine)

    # Reconcile incomplete deletions
    db = SessionLocal()

    try:
        results = reconcile_deleting_instances(db)
        print("Reconciliation results:", results)

    except Exception as error:
        print("Reconciliation failed:", error)

    finally:
        db.close()

    yield


app = FastAPI(
    title="MiniCloud API",
    description="A Mini Cloud Compute Management Platform",
    version="1.0.0",
    lifespan=lifespan
)


# Register API routers
app.include_router(auth_router)
app.include_router(instances_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to MiniCloud",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


@app.get("/health/database")
def database_health():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "database": "connected"
        }

    except Exception:
        return {
            "database": "disconnected"
        }
