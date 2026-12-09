
def test_home(client):
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "running"


def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200


def test_database_health(client):
    response = client.get("/health/database")
    assert response.status_code == 200


def test_register_user(client):
    response = client.post(
        "/auth/register",
        json={
            "username": "pytest_user",
            "email": "pytest@example.com",
            "password": "TestPassword@123"
        }
    )

    assert response.status_code == 201
    assert response.json()["username"] == "pytest_user"


def test_duplicate_registration(client):
    registration = {
        "username": "duplicate_user",
        "email": "duplicate@example.com",
        "password": "TestPassword@123"
    }

    first_response = client.post("/auth/register", json=registration)
    second_response = client.post("/auth/register", json=registration)

    assert first_response.status_code == 201
    assert second_response.status_code == 409


def test_login_user(client):
    client.post(
        "/auth/register",
        json={
            "username": "login_user",
            "email": "login@example.com",
            "password": "TestPassword@123"
        }
    )

    response = client.post(
        "/auth/login",
        json={
            "email": "login@example.com",
            "password": "TestPassword@123"
        }
    )

    assert response.status_code == 200
    assert "access_token" in response.json()


def test_invalid_password(client):
    client.post(
        "/auth/register",
        json={
            "username": "invalid_login_user",
            "email": "invalid_login@example.com",
            "password": "TestPassword@123"
        }
    )

    response = client.post(
        "/auth/login",
        json={
            "email": "invalid_login@example.com",
            "password": "WrongPassword"
        }
    )

    assert response.status_code == 401


def test_access_without_token(client):
    response = client.get("/auth/me")
    assert response.status_code in (401, 403)


def test_access_with_token(client):
    client.post(
        "/auth/register",
        json={
            "username": "token_user",
            "email": "token@example.com",
            "password": "TestPassword@123"
        }
    )

    login_response = client.post(
        "/auth/login",
        json={
            "email": "token@example.com",
            "password": "TestPassword@123"
        }
    )

    token = login_response.json()["access_token"]

    response = client.get(
        "/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200
    assert response.json()["email"] == "token@example.com"
