
import os

os.environ["DATABASE_URL"] = (
    "postgresql+psycopg://minicloud_user:minicloud_password"
    "@localhost:5434/minicloud_test_db"
)

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.database.connection import Base, engine, get_db
from app.core.dependencies import get_current_user


TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
    join_transaction_mode="create_savepoint"
)

@pytest.fixture(scope="session", autouse=True)
def setup_test_database():
    Base.metadata.create_all(bind=engine)

    yield

    Base.metadata.drop_all(bind=engine)
    engine.dispose()


@pytest.fixture
def db_session():
    connection = engine.connect()
    transaction = connection.begin()

    session = TestingSessionLocal(bind=connection)

    try:
        yield session

    finally:
        session.close()

        if transaction.is_active:
            transaction.rollback()

        connection.close()


@pytest.fixture
def client(db_session):
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.pop(get_db, None)
    app.dependency_overrides.pop(get_current_user, None)


@pytest.fixture
def authenticated_client(client, db_session):
    from app.models.user import User

    user = User(
        username="instance_tester",
        email="instance@example.com",
        password="test-password",
        is_active=True
    )

    db_session.add(user)
    db_session.flush()

    app.dependency_overrides[get_current_user] = lambda: user

    yield client

    app.dependency_overrides.pop(get_current_user, None)
