# Typing Speed Game Walkthrough

## Overview

Typing Speed Game is a full-stack application where users type 20 randomly generated alphabet characters as quickly as possible.

The application has a React frontend, a Bun and TypeScript backend, a GraphQL Yoga API, Prisma, and PostgreSQL.

## How the Game Works

When the game starts, the frontend generates 20 random alphabet characters and displays one character at a time.

The timer starts when the user presses the first key. The next character is displayed only when the user types the correct key.

If the user presses an incorrect key:

- The current character does not change.
- The wrong-attempt count increases by one.
- A 0.5-second penalty is added to the final score.

After all 20 characters are typed, the application displays:

- Typing time.
- Wrong attempts.
- Penalty time.
- Final score.
- Whether the user achieved a new personal best.

A lower score is better. The personal best score is stored locally in the browser so it remains available between visits to the application.

## Frontend

The frontend is built with React, TypeScript, Vite, and Tailwind CSS.

The main frontend responsibilities are:

- Displaying the game interface.
- Handling keyboard input.
- Keeping the game input focused.
- Managing timer and game state.
- Showing progress and results.
- Saving the local best score.
- Showing login, registration, history, and leaderboard screens.
- Calling the backend GraphQL API.

The game rules are separated into `frontend/src/utils/gameEngine.ts`. This makes the important game behavior easy to test independently from the user interface.

## Authentication

Users can register with:

- Username.
- Email.
- Password.

Users can sign in with:

- Username.
- Password.

Passwords have a minimum length of six characters. The forms validate required fields and display clear messages for invalid usernames, invalid email addresses, short passwords, duplicate usernames, duplicate email addresses, unknown users, and incorrect passwords.

The password field includes a show/hide control.

The backend hashes passwords with bcrypt. After a successful login, the backend returns a JWT token. The frontend sends this token in the `Authorization: Bearer <token>` header when calling protected API operations.

## Backend and GraphQL API

The backend is built with Bun, TypeScript, and GraphQL Yoga.

The main GraphQL operations are:

- `register`: creates a new user.
- `login`: verifies credentials and returns a JWT token.
- `me`: returns the current authenticated user.
- `saveResult`: saves a completed game result.
- `myHistory`: returns the authenticated user's game history.
- `bestScore`: returns the authenticated user's best score.
- `leaderboard`: returns the best score for each player, ordered from fastest to slowest.

The GraphQL schema and resolvers are defined in `backend/src/index.ts`.

Protected operations use the authenticated user's ID from the JWT token. This prevents a user from requesting another user's private history or saving a result for another user.

## Database

PostgreSQL is used as the database and Prisma is used as the ORM.

The `User` model stores:

- ID.
- Username.
- Email.
- Hashed password.
- Creation time.

The `GameResult` model stores:

- ID.
- User ID.
- Score time.
- Correct character count.
- Wrong attempts.
- Penalty time.
- Creation time.

Each game result is linked to the user who played the game. Prisma schema and migration files are stored in `backend/prisma/`.

## Validation and Error Handling

The frontend validates common form mistakes before sending requests to the backend.

The backend validates registration credentials and game-result data. It confirms that:

- A game contains exactly 20 correct characters.
- Wrong attempts are non-negative integers.
- Penalty time equals wrong attempts multiplied by 0.5 seconds.
- The score includes the penalty time.

Authentication and API errors are returned to the user with readable messages instead of a generic error wherever possible.

## Docker Compose

Docker Compose starts two services:

- PostgreSQL database.
- Bun application server.

The React production build is copied into `backend/public/`. The Bun server serves the React application and the GraphQL API.

To run the project:

```powershell
cd C:\Users\mdrik\Downloads\PROJECTS\TypingSpeedGame
cd frontend
npm install
npm run test
npm run build
cd ..
New-Item -ItemType Directory -Force backend\public | Out-Null
Copy-Item -Path frontend\dist\* -Destination backend\public -Recurse -Force
docker compose up --build
```

The application is available at:

```text
http://localhost:3000
```

The GraphQL API is available at:

```text
http://localhost:3000/graphql
```

The application container generates the Prisma client and applies database migrations before starting the Bun server.

## Testing

Frontend tests cover:

- Correct key handling.
- Incorrect key handling.
- Penalty calculation.
- Game completion.
- Best-score comparison.

Backend tests cover:

- Registration validation.
- Password hashing and verification.
- JWT creation and decoding.
- Game-result validation.
- Penalty validation.
- Leaderboard ordering and best-score selection.

Frontend tests can be run with:

```powershell
cd frontend
npm run test
npm run build
```

Backend tests can be run with:

```powershell
cd backend
bun test
bun run build
```

## Key Decisions

- React hooks keep game and authentication state close to the features that use it.
- Game rules are isolated in a utility module so they can be tested without rendering the application.
- GraphQL provides one API for authentication, game results, history, best score, and leaderboard data.
- Prisma migrations make the database structure reproducible.
- bcrypt protects stored passwords.
- JWT authentication protects private user operations.
- The leaderboard uses each player's lowest completion time.
- The implementation focuses on the assignment requirements and avoids unnecessary features.
