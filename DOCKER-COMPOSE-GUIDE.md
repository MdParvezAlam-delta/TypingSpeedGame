# Docker Compose Setup Guide

This document explains how to run the complete Typing Speed Game application with Docker Compose from start to finish.

The project contains:

- A React frontend in `frontend/`
- A Bun and TypeScript backend in `backend/`
- A GraphQL Yoga API
- A Prisma data layer
- A PostgreSQL database
- A production React build stored in `backend/public/`

The Docker setup runs two services:

- `postgres`: PostgreSQL database
- `app`: Bun backend, GraphQL API, and the compiled React frontend

The React application is served by the Bun backend from `backend/public/`. Therefore, a separate frontend container is not required for this setup.

## 1. Prerequisites

Install the following software before starting:

- Docker Desktop
- Docker Compose, included with current Docker Desktop versions
- Node.js and npm, required only when rebuilding the React frontend

Check Docker installation:

```powershell
docker --version
docker compose version
```

Check Node.js and npm installation:

```powershell
node --version
npm --version
```

Make sure Docker Desktop is running before using the Compose commands.

## 2. Project Location

Open PowerShell in the repository root:

```powershell
cd C:\Users\mdrik\Downloads\PROJECTS\TypingSpeedGame
```

The root directory should contain:

```text
docker-compose.yml
frontend\
backend\
```

## 3. Build the React Frontend

The backend Docker image serves the frontend files from `backend/public/`. Build the frontend before building the Docker image.

Move into the frontend directory:

```powershell
cd frontend
```

Install frontend dependencies:

```powershell
npm install
```

Run the frontend tests:

```powershell
npm run test
```

Create the production build:

```powershell
npm run build
```

This creates the production files in:

```text
frontend\dist\
```

## 4. Copy the Frontend Build to the Backend

Move back to the repository root:

```powershell
cd ..
```

Copy the frontend production build into the backend public directory:

```powershell
New-Item -ItemType Directory -Force backend\public | Out-Null
Copy-Item -Path frontend\dist\* -Destination backend\public -Recurse -Force
```

After copying, the backend public directory should contain files similar to:

```text
backend\public\index.html
backend\public\assets\
```

This copied build is included in the Docker image by `backend/Dockerfile`.

## 5. Configure the JWT Secret

The Compose file provides a development JWT secret automatically. For a better local setup, define your own secret in the PowerShell session before starting Docker Compose:

```powershell
$env:JWT_SECRET = "replace-this-with-a-long-random-local-secret"
```

This value is used only by the current PowerShell session. It is not written to a file.

Do not commit real secrets to Git.

## 6. Build and Start the Full Stack

From the repository root, run:

```powershell
docker compose up --build
```

The command performs the following actions:

1. Downloads the PostgreSQL image if it is not already available.
2. Creates the PostgreSQL container.
3. Creates a persistent PostgreSQL volume named `postgres_data`.
4. Waits until PostgreSQL passes its health check.
5. Builds the Bun backend image.
6. Installs backend dependencies using `bun.lock`.
7. Generates the Prisma client.
8. Applies all pending Prisma migrations.
9. Starts the Bun backend.
10. Serves the React frontend from `backend/public/`.

Keep this terminal open while the application is running.

## 7. Open the Application

Open the following URL in a browser:

```text
http://localhost:3000
```

The GraphQL API is available at:

```text
http://localhost:3000/graphql
```

The application and API use the same origin in the Compose setup.

## 8. Services and Ports

The Compose setup uses these services:

```text
Service: postgres
Image: postgres:16-alpine
Host port: 5432
Container port: 5432

Service: app
Image: Built locally from backend/Dockerfile
Host port: 3000
Container port: 3000
```

The backend connects to PostgreSQL using the Docker service name `postgres`, not `localhost`:

```text
postgresql://postgres:postgres@postgres:5432/typing_speed_game
```

Inside a container, `localhost` refers to that same container. The service name is required for container-to-container communication.

## 9. Database Details for pgAdmin 4

When connecting from pgAdmin 4 on the host machine, use:

```text
Host: localhost
Port: 5432
Database: typing_speed_game
Username: postgres
Password: postgres
```

In pgAdmin 4, expand:

```text
Servers
  > Your Server
    > Databases
      > typing_speed_game
        > Schemas
          > public
            > Tables
```

Important tables include:

```text
User
GameResult
_prisma_migrations
```

The `User` table stores registered users. The `GameResult` table stores completed typing games and score information.

## 10. View Container Logs

Show logs for all services:

```powershell
docker compose logs -f
```

Show only application logs:

```powershell
docker compose logs -f app
```

Show only PostgreSQL logs:

```powershell
docker compose logs -f postgres
```

Press `Ctrl+C` to stop following the logs. This does not remove the containers.

## 11. Check Running Containers

```powershell
docker compose ps
```

A healthy setup should show both `postgres` and `app` running. PostgreSQL should report a healthy status before the app starts.

## 12. Stop the Application

To stop the services while preserving the database data:

```powershell
docker compose down
```

The PostgreSQL data remains in the `postgres_data` Docker volume.

## 13. Restart the Application

To start the existing containers again:

```powershell
docker compose up
```

To rebuild the application image after changing backend code or copying a new frontend build:

```powershell
docker compose up --build
```

## 14. Reset the Database

To stop the services and delete all PostgreSQL data:

```powershell
docker compose down -v
```

Start again with a completely empty database:

```powershell
docker compose up --build
```

The backend automatically applies the Prisma migrations when it starts.

Warning: `docker compose down -v` permanently deletes the local database volume and all users and game results stored in it.

## 15. Rebuild After Frontend Changes

Whenever frontend code changes, rebuild and copy the frontend files again:

```powershell
cd frontend
npm run build
cd ..
Copy-Item -Path frontend\dist\* -Destination backend\public -Recurse -Force
docker compose up --build
```

The Docker image must be rebuilt because the frontend files are copied into the backend image during the image build.

## 16. Rebuild After Backend Changes

After changing backend TypeScript, Prisma, or GraphQL code, run:

```powershell
docker compose up --build
```

The image build regenerates the Prisma client. The container startup command applies pending migrations before starting Bun.

## 17. Run Backend Tests Without Docker

To run backend tests locally:

```powershell
cd backend
bun install
bun test
bun run build
```

The backend tests cover authentication helpers, game-result validation, penalty calculations, and leaderboard ordering.

## 18. Run Frontend Tests Without Docker

To run frontend tests locally:

```powershell
cd frontend
npm install
npm run test
npm run build
```

The frontend tests cover typing-key behavior, wrong-attempt counting, penalty calculation, completion, and best-score calculation.

## 19. Troubleshooting

### Port 3000 is already in use

Find the process using port 3000:

```powershell
Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
```

Stop the application using that port, or change the host mapping in `docker-compose.yml`:

```yaml
ports:
  - "3001:3000"
```

Then open:

```text
http://localhost:3001
```

The container port remains `3000`.

### Port 5432 is already in use

A locally installed PostgreSQL server may already be using port 5432. Stop that service, or change the host mapping in `docker-compose.yml`:

```yaml
ports:
  - "5433:5432"
```

If pgAdmin connects from the host, use port `5433`. The app still connects to PostgreSQL internally through the `postgres` service on port `5432`.

### The frontend is old or blank

Rebuild and copy the frontend bundle:

```powershell
cd frontend
npm run build
cd ..
Copy-Item -Path frontend\dist\* -Destination backend\public -Recurse -Force
docker compose up --build
```

Then perform a hard refresh in the browser.

### Prisma migration errors appear

Check the application logs:

```powershell
docker compose logs app
```

Check the database logs:

```powershell
docker compose logs postgres
```

For a clean local reset, remove the database volume and recreate the stack:

```powershell
docker compose down -v
docker compose up --build
```

### Registration or login cannot connect to the API

Confirm that the app container is running:

```powershell
docker compose ps
```

Confirm that the GraphQL endpoint responds:

```powershell
Invoke-WebRequest http://localhost:3000/graphql -Method Get
```

Also verify that the frontend build was copied into `backend/public/` before the Docker image was built.

## 20. Complete Command Summary

From a fresh checkout on Windows PowerShell:

```powershell
cd C:\Users\mdrik\Downloads\PROJECTS\TypingSpeedGame

cd frontend
npm install
npm run test
npm run build
cd ..

New-Item -ItemType Directory -Force backend\public | Out-Null
Copy-Item -Path frontend\dist\* -Destination backend\public -Recurse -Force

$env:JWT_SECRET = "replace-this-with-a-long-random-local-secret"
docker compose up --build
```

Then open:

```text
http://localhost:3000
```

To stop the application:

```powershell
docker compose down
```
