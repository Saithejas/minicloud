# MiniCloud – Cloud Compute Management Platform

MiniCloud is a cloud infrastructure management platform that allows authenticated users to create, manage, monitor, and control isolated compute instances through a web dashboard.

It uses Docker containers to simulate cloud compute instances and provides real-time CPU and memory monitoring through a FastAPI backend.

## Features

### Authentication and Security
- User registration and login.
- JWT-based authentication.
- Protected API endpoints.
- Instance ownership validation.
- Restricted Docker container privileges and capabilities.

### Compute Instance Management
- Create and configure compute instances.
- Start, stop, and restart instances.
- Delete instances.
- View instance status and configuration.
- Persist instance metadata using PostgreSQL.

### Resource Monitoring
- Live CPU utilization.
- Memory usage and utilization percentage.
- Instance status monitoring.
- Automatic metric refresh.
- Monitoring dashboard with charts.

### Container Management
- Docker-based instance provisioning.
- Configurable CPU and memory limits.
- Container restart policies.
- Container lifecycle reconciliation.
- Resource isolation and security restrictions.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Authentication | JWT |
| Containerization | Docker, Docker SDK |
| Charts | Recharts |
| API Communication | Axios |
| Testing | Pytest |

## Architecture

```text
                 MiniCloud Platform
                         |
          +--------------+--------------+
          |                             |
     React Frontend                 FastAPI Backend
          |                             |
     React Router                 Authentication
     Axios                         REST APIs
     Dashboard                     Business Logic
     Monitoring                    Docker Service
          |                             |
          +-----------------------------+
                                        |
                         +--------------+--------------+
                         |                             |
                    PostgreSQL                    Docker Engine
                         |                             |
                  User Records                 Compute Containers
                  Instance Records              CPU / Memory Metrics
```

## Project Structure

```text
minicloud/
│
├── app/
│   ├── core/
│   │   ├── security.py
│   │   └── dependencies.py
│   │
│   ├── database/
│   │   └── connection.py
│   │
│   ├── models/
│   ├── routers/
│   ├── schemas/
│   ├── services/
│   │   ├── docker_service.py
│   │   └── reconciliation_service.py
│   │
│   └── main.py
│
├── frontend/
│   └── src/
│       ├── components/
│       ├── layout/
│       ├── pages/
│       ├── services/
│       ├── types/
│       └── App.tsx
│
├── tests/
├── docker-compose.yml
├── requirements.txt
├── README.md
└── .gitignore
```

## Getting Started

### Prerequisites

Install the following:

- Python
- Node.js and npm
- PostgreSQL
- Docker and Docker Compose
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Saithejas/minicloud.git

cd minicloud
```

### 2. Configure Environment Variables

Create a `.env` file in the project root.

Configure the database connection and a secure JWT secret:

```env
DATABASE_URL=postgresql://minicloud_user:<your-password>@localhost:5434/minicloud_db
SECRET_KEY=<your-secure-secret>
```

Use your actual local PostgreSQL credentials. Never commit `.env` or real secrets to GitHub.

### 3. Start PostgreSQL

```bash
docker compose up -d
```

### 4. Set Up the Backend

```bash
python -m venv venv

source venv/bin/activate

pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn app.main:app --reload
```

Backend API:

`http://127.0.0.1:8000`

Swagger API documentation:

`http://127.0.0.1:8000/docs`

### 5. Set Up the Frontend

Open another terminal:

```bash
cd frontend

npm install

npm run dev
```

Frontend:

`http://localhost:5173`

### 6. Production Build

Build the frontend:

```bash
cd frontend

npm run build
```

Run the production preview:

```bash
npm run preview
```

## API Overview

The backend exposes REST APIs for authentication, compute instance management, and monitoring.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/login` | Authenticate a user |
| GET | `/instances/` | Retrieve user instances |
| POST | `/instances/` | Create an instance |
| GET | `/instances/{id}` | Retrieve instance details |
| GET | `/instances/{id}/metrics` | Retrieve live metrics |

Additional lifecycle operations include starting, stopping, restarting, and deleting instances.

Refer to Swagger at `/docs` for the complete API specification.

## Testing

Run backend tests from the project root:

```bash
pytest -q
```

The backend test suite covers authentication, instance management, Docker failures, and reconciliation.

## Security Considerations

- JWT authentication protects private API operations.
- Instance ownership is validated before access.
- Docker containers use configured CPU and memory limits.
- Containers drop unnecessary Linux capabilities.
- Privileged container execution is disabled.
- Docker images are restricted through an allowlist.
- Environment secrets are excluded from version control.

## Future Enhancements

- Historical resource utilization and metrics storage.
- Role-based access control.
- Multiple compute instance configurations.
- Cloud provider integration.
- Advanced monitoring and alerting.
- Automated deployment pipeline.
- Production deployment with HTTPS.

## Project Purpose

MiniCloud was developed as a practical cloud computing and backend engineering project to explore infrastructure management, container orchestration concepts, REST API development, authentication, resource monitoring, and full-stack application architecture.

**Built with React, FastAPI, PostgreSQL, and Docker.**