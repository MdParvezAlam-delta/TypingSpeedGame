import { createSchema, createYoga } from 'graphql-yoga';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client.ts';
import 'dotenv/config';
import { validateGameResult } from './game.ts';
import {
  createAuthToken,
  decodeAuthToken,
  hashPassword,
  normalizeUsername,
  validateCredentials,
  verifyPassword,
} from './auth.ts';
import { buildLeaderboard } from './leaderboard.ts';

const databaseUrl = process.env.DATABASE_URL;
const jwtSecret = process.env.JWT_SECRET;

if (!databaseUrl) throw new Error('DATABASE_URL is required');
if (!jwtSecret) throw new Error('JWT_SECRET is required');

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });

const typeDefs = /* GraphQL */ `
  type User {
    id: ID!
    username: String!
    email: String!
  }

  type GameResult {
    id: ID!
    scoreTime: Float!
    correctChars: Int!
    wrongAttempts: Int!
    penaltyTime: Float!
    createdAt: String!
  }

  type LeaderboardEntry {
    id: ID!
    username: String!
    scoreTime: Float!
    correctChars: Int!
    wrongAttempts: Int!
    penaltyTime: Float!
    createdAt: String!
  }

  type Query {
    me: User
    myHistory: [GameResult!]!
    bestScore: GameResult
    leaderboard: [LeaderboardEntry!]!
  }

  type Mutation {
    register(username: String!, email: String!, password: String!): User!
    login(username: String!, password: String!): String!
    saveResult(scoreTime: Float!, correctChars: Int!, wrongAttempts: Int!, penaltyTime: Float!): GameResult!
  }
`;

const resolvers = {
  Query: {
    me: async (_: any, __: any, ctx: any) => ctx.user,
    myHistory: async (_: any, __: any, ctx: any) => {
      if (!ctx.user) throw new Error("Not authenticated");
      return prisma.gameResult.findMany({ where: { userId: ctx.user.id } });
    },
    bestScore: async (_: any, __: any, ctx: any) => {
      if (!ctx.user) throw new Error("Not authenticated");
      return prisma.gameResult.findFirst({
        where: { userId: ctx.user.id },
        orderBy: { scoreTime: "asc" }
      });
    },
    leaderboard: async () => {
      const results = await prisma.gameResult.findMany({
        include: { user: true }
      });
      return buildLeaderboard(results);
    }
  },
  Mutation: {
    register: async (_: any, { username, email, password }: any) => {
      validateCredentials(username, email, password);
      const normalizedUsername = normalizeUsername(username);
      const normalizedEmail = email.trim().toLowerCase();
      const hashed = await hashPassword(password);
      try {
        return await prisma.user.create({
          data: { username: normalizedUsername, email: normalizedEmail, password: hashed },
        });
      } catch (error: any) {
        if (error?.code === 'P2002') {
          const field = Array.isArray(error.meta?.target) && error.meta.target.includes('email')
            ? 'email address'
            : 'username';
          throw new Error(`That ${field} is already registered`);
        }
        throw new Error('Unable to create your account. Please try again.');
      }
    },
    login: async (_: any, { username, password }: any) => {
      const normalizedUsername = normalizeUsername(username);
      const user = await prisma.user.findUnique({ where: { username: normalizedUsername } });
      if (!user) throw new Error('No account was found for that username');
      const valid = await verifyPassword(password, user.password);
      if (!valid) throw new Error('The password is incorrect');
      return createAuthToken({ id: user.id, username: user.username }, jwtSecret);
    },
    saveResult: async (_: any, args: any, ctx: any) => {
      if (!ctx.user) throw new Error("Not authenticated");
      validateGameResult(args);
      return prisma.gameResult.create({
        data: { ...args, userId: ctx.user.id }
      });
    }
  }
};

const yoga = createYoga({
  schema: createSchema({ typeDefs, resolvers }),
  cors: {
    origin: [
      process.env.FRONTEND_URL || 'http://localhost:5173',
      'https://typing-speed-frontend.onrender.com',
    ],
  },
  context: ({ request }) => {
    const token = request.headers.get("authorization")?.replace("Bearer ", "");
    if (token) {
      const decoded = decodeAuthToken(token, jwtSecret);
      if (decoded) {
        return { user: decoded };
      }
    }
    return {};
  }
});

const port = Number(process.env.PORT || 3000);

async function serveRequest(request: Request): Promise<Response> {
  const url = new URL(request.url);
  if (url.pathname === '/graphql' || url.pathname.startsWith('/graphql/')) {
    return yoga.fetch(request);
  }

  const requestedPath = decodeURIComponent(url.pathname);
  if (requestedPath.includes('..')) {
    return new Response('Not found', { status: 404 });
  }

  const filePath = requestedPath === '/' ? 'public/index.html' : `public${requestedPath}`;
  const file = Bun.file(filePath);
  if (await file.exists()) {
    return new Response(file);
  }

  return new Response(Bun.file('public/index.html'));
}

Bun.serve({ port, fetch: serveRequest });
console.log(`GraphQL API listening on http://localhost:${port}/graphql`);
