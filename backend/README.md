# Typing Speed Game Backend

The project includes a React frontend in `../frontend` and this Bun, GraphQL Yoga,
Prisma, and PostgreSQL backend. The frontend calls the GraphQL API with Axios.

## Implemented Required Features

- User registration and login with bcrypt password hashing
- JWT-based authentication for protected operations
- Save completed game results for authenticated users only
- Fetch current user profile (`me`)
- Fetch authenticated user history (`myHistory`)
- Fetch authenticated user best score (`bestScore`)
- Fetch leaderboard based on each user's best (lowest) score (`leaderboard`)
- Input validation for game result payloads (20 correct chars, 0.5s penalty per wrong key)
- Tests for game validation, auth helpers, and leaderboard ordering logic

Install dependencies:

```bash
bun install
```

Configure the database and JWT secret:

```bash
copy .env.example .env
```

Generate the Prisma client and apply migrations:

```bash
bun run prisma:generate
bunx --bun prisma migrate deploy
```

Start the development server:

```bash
bun dev
```

The GraphQL API is available at `http://localhost:3000/graphql`. Authenticated requests use `Authorization: Bearer <token>`.

In a second terminal, start the frontend:

```bash
cd ../frontend
npm install
npm run dev
```

The frontend is available at `http://localhost:5173`. Set `VITE_GRAPHQL_URL` in
`frontend/.env` when the API is hosted at a different URL. Set `FRONTEND_URL` in
the backend environment when the frontend origin is different from the default.

## Run the production bundle with Docker Compose

From the repository root, run:

```bash
docker compose up --build
```

This starts PostgreSQL and the Bun backend. The backend applies Prisma migrations
on startup and serves the React production bundle copied into `backend/public`.
Open `http://localhost:3000` for the application and
`http://localhost:3000/graphql` for the API. See the root `README.md` for the
database defaults and shutdown commands.

Run tests:

```bash
bun test
```

## GraphQL Operations

The server exposes these core operations:

- `register(username, password): User`
- `login(username, password): String` (JWT token)
- `me: User`
- `saveResult(scoreTime, correctChars, wrongAttempts, penaltyTime): GameResult`
- `myHistory: [GameResult!]!`
- `bestScore: GameResult`
- `leaderboard: [LeaderboardEntry!]!`

Example query (authenticated):

```graphql
query MyHistory {
	myHistory {
		id
		scoreTime
		wrongAttempts
		penaltyTime
		createdAt
	}
}
```
