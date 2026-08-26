# Typing Speed Game

A full-stack typing speed game built with React, Bun, TypeScript, GraphQL Yoga,
Prisma, and PostgreSQL.

The player types 20 randomly generated alphabet characters. The next character
appears only after the current character is typed correctly. Each incorrect key
press adds a 0.5-second penalty. Lower final times are better.

## Requirement Coverage

### Problem statement

- Starts timing from the first key press.
- Generates a 20-character alphabet challenge.
- Displays one target character at a time.
- Advances only after the correct key is entered.
- Adds 0.5 seconds for every incorrect key press.
- Keeps the game input focused while playing.
- Displays progress, timer, penalties, wrong attempts, and final score.
- Shows whether the player achieved a new personal best.
- Stores the local best score in browser `localStorage`.
- Supports restarting and playing again.

### Frontend

The frontend is a React and TypeScript application built with Vite.

- Responsive game interface.
- Keyboard handling and automatic focus.
- Login and registration forms.
- Password show/hide control.
- Client-side validation with clear messages.
- Game history view.
- Personal best score view.
- Leaderboard view.
- Loading and API error states.

Important frontend code is organized under `frontend/src/`:

- `components/`: reusable UI components.
- `hooks/`: authentication and game state.
- `pages/`: authentication page.
- `services/`: GraphQL API client functions.
- `types/`: frontend data types.
- `utils/`: testable game rules and calculations.

### Backend and API

The backend runs on Bun with TypeScript and GraphQL Yoga. It provides:

- User registration.
- User login.
- Current-user lookup.
- Authenticated game-result submission.
- Authenticated game history.
- Authenticated best-score lookup.
- Public leaderboard.

The GraphQL endpoint is:

```text
/graphql
```

Available operations:

```text
Mutation: register(username, email, password)
Mutation: login(username, password)
Mutation: saveResult(scoreTime, correctChars, wrongAttempts, penaltyTime)

Query: me
Query: myHistory
Query: bestScore
Query: leaderboard
```

### Database

PostgreSQL is used through Prisma. The schema contains:

- `User`: username, email, hashed password, and creation time.
- `GameResult`: user relation, score time, correct characters, wrong attempts,
  penalty time, and creation time.

Prisma schema and migrations are stored in:

```text
backend/prisma/schema.prisma
backend/prisma/migrations/
```

### Authentication

- Passwords are hashed with bcrypt before storage.
- Login returns a JWT token.
- Protected GraphQL operations use `Authorization: Bearer <token>`.
- History and best-score queries filter by the authenticated user ID.
- Game results are stored against the authenticated user ID.
- Username and email uniqueness is enforced by the database.

Registration and login return clear messages for invalid input, duplicate
accounts, unknown usernames, and incorrect passwords.

## Architecture

For Docker Compose, the compiled React frontend is copied into
`backend/public/`. The Bun server serves those static files and also serves the
GraphQL API. PostgreSQL runs as a separate Compose service.

```text
Browser
  -> Bun app: React static files and GraphQL Yoga
  -> PostgreSQL: Prisma database access
```

This keeps the local production setup simple while retaining the required Bun,
React, GraphQL, Prisma, and PostgreSQL technologies.

For a short written walkthrough of the implementation and key decisions, see
[WALKTHROUGH.md](WALKTHROUGH.md).

## Run With Docker Compose

Requirements:

- Docker Desktop with Docker Compose.
- Node.js and npm to rebuild the frontend bundle.

From the project root, build and test the frontend:

```powershell
cd frontend
npm install
npm run test
npm run build
```

Copy the production frontend bundle into the backend public directory:

```powershell
cd ..
New-Item -ItemType Directory -Force backend\public | Out-Null
Copy-Item -Path frontend\dist\* -Destination backend\public -Recurse -Force
```

Optionally provide a local JWT secret:

```powershell
$env:JWT_SECRET = "a-long-random-local-secret"
```

Start PostgreSQL and the Bun application:

```powershell
docker compose up --build
```

The backend container automatically:

1. Installs dependencies with Bun.
2. Generates the Prisma client.
3. Applies pending Prisma migrations.
4. Starts the Bun server.

Open the application at:

```text
http://localhost:3000
```

The GraphQL API is available at:

```text
http://localhost:3000/graphql
```

The complete Docker procedure, troubleshooting steps, and pgAdmin instructions
are documented in [DOCKER-COMPOSE-GUIDE.md](DOCKER-COMPOSE-GUIDE.md).

## Docker Compose Services

The Compose file starts:

- `postgres`: PostgreSQL 16 with a persistent `postgres_data` volume.
- `app`: Bun backend, GraphQL API, Prisma migrations, and React static files.

The Compose database settings are:

```text
Host from the host machine: localhost
Host from the app container: postgres
Port: 5432
Database: typing_speed_game
Username: postgres
Password: postgres
```

To run in the background:

```powershell
docker compose up -d --build
```

To check the services:

```powershell
docker compose ps
```

To view application logs:

```powershell
docker compose logs -f app
```

To stop the services while keeping the database:

```powershell
docker compose down
```

To delete the database volume and all local data:

```powershell
docker compose down -v
```

## Local Environment Variables

Example configuration files are provided at:

```text
frontend/.env.example
backend/.env.example
```

Backend variables:

```text
DATABASE_URL
JWT_SECRET
PORT
FRONTEND_URL
```

Frontend variable:

```text
VITE_GRAPHQL_URL
```

Do not commit real secrets from `.env` files.

## Testing

Frontend tests:

```powershell
cd frontend
npm install
npm run test
npm run build
```

Backend tests and build:

```powershell
cd backend
bun install
bun test
bun run build
```

The tests cover:

- Correct character handling.
- Incorrect character handling.
- Wrong-attempt counting.
- 0.5-second penalty calculation.
- Game completion after 20 characters.
- Local best-score comparison.
- Password hashing and verification.
- JWT creation and decoding.
- Registration credential validation.
- Leaderboard best-score selection and ordering.

## Technical Decisions

- React state and hooks keep the game interaction local and responsive.
- The game rules are extracted into `gameEngine.ts` so they can be tested without
  rendering the UI.
- GraphQL provides one API surface for authentication, game results, history,
  best scores, and the leaderboard.
- Prisma migrations keep the PostgreSQL schema reproducible.
- JWT and bcrypt provide a small authentication implementation for this
  assignment.
- The leaderboard stores all game results but displays each player's lowest
  score.
- The browser calculates elapsed time for the game interaction. The backend
  validates that the submitted result is complete and that the penalty matches
  the wrong-attempt count.

## Project Deliverables

- `frontend/`: React frontend.
- `backend/`: Bun, TypeScript, GraphQL Yoga, and Prisma backend.
- `backend/prisma/schema.prisma`: database schema.
- `backend/prisma/migrations/`: database migrations.
- `docker-compose.yml`: PostgreSQL and application services.
- `DOCKER-COMPOSE-GUIDE.md`: complete Docker setup guide.
- `frontend/src/utils/gameEngine.test.ts`: frontend tests.
- `backend/src/*.test.ts`: backend tests.
- `.env.example` files: environment configuration templates.

## Scope

The implementation focuses on the required assignment functionality and does
not include optional bonus features.
