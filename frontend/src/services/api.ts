import axios from 'axios';
import { User, GameResult, LeaderboardEntry } from '../types';

const GRAPHQL_URL = import.meta.env.VITE_GRAPHQL_URL || '/graphql';

export async function graphqlFetch<T>(
  query: string,
  variables: Record<string, any> = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await axios.post<{ data?: T; errors?: Array<{ message: string }> }>(
      GRAPHQL_URL,
      { query, variables },
      { headers },
    );
    const result = response.data;

    if (result.errors && result.errors.length > 0) {
      throw new Error(result.errors[0].message);
    }

    if (!result.data) {
      throw new Error('Invalid response: No data returned from server');
    }

    return result.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message = error.response?.data?.errors?.[0]?.message;
      throw new Error(message || error.message || 'Unable to connect to the API');
    }
    throw error;
  }
}

export async function loginUser(username: string, password: string): Promise<string> {
  const query = `
    mutation Login($username: String!, $password: String!) {
      login(username: $username, password: $password)
    }
  `;
  const data = await graphqlFetch<{ login: string }>(query, { username, password });
  return data.login;
}

export async function registerUser(username: string, email: string, password: string): Promise<User> {
  const query = `
    mutation Register($username: String!, $email: String!, $password: String!) {
      register(username: $username, email: $email, password: $password) {
        id
        username
      }
    }
  `;
  const data = await graphqlFetch<{ register: User }>(query, { username, email, password });
  return data.register;
}

export async function fetchMe(token: string): Promise<User | null> {
  const query = `
    query Me {
      me {
        id
        username
      }
    }
  `;
  const data = await graphqlFetch<{ me: User | null }>(query, {}, token);
  return data.me;
}

export async function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  const query = `
    query Leaderboard {
      leaderboard {
        id
        username
        scoreTime
        correctChars
        wrongAttempts
        penaltyTime
        createdAt
      }
    }
  `;
  const data = await graphqlFetch<{ leaderboard: LeaderboardEntry[] }>(query);
  return data.leaderboard;
}

export async function fetchMyHistory(token: string): Promise<GameResult[]> {
  const query = `
    query MyHistory {
      myHistory {
        id
        scoreTime
        correctChars
        wrongAttempts
        penaltyTime
        createdAt
      }
    }
  `;
  const data = await graphqlFetch<{ myHistory: GameResult[] }>(query, {}, token);
  return data.myHistory;
}

export async function fetchBestScore(token: string): Promise<GameResult | null> {
  const query = `
    query BestScore {
      bestScore {
        id
        scoreTime
        correctChars
        wrongAttempts
        penaltyTime
        createdAt
      }
    }
  `;
  const data = await graphqlFetch<{ bestScore: GameResult | null }>(query, {}, token);
  return data.bestScore;
}

export async function saveGameResult(
  token: string,
  result: { scoreTime: number; correctChars: number; wrongAttempts: number; penaltyTime: number }
): Promise<GameResult> {
  const query = `
    mutation SaveResult($scoreTime: Float!, $correctChars: Int!, $wrongAttempts: Int!, $penaltyTime: Float!) {
      saveResult(scoreTime: $scoreTime, correctChars: $correctChars, wrongAttempts: $wrongAttempts, penaltyTime: $penaltyTime) {
        id
        scoreTime
        correctChars
        wrongAttempts
        penaltyTime
        createdAt
      }
    }
  `;
  const data = await graphqlFetch<{ saveResult: GameResult }>(query, result, token);
  return data.saveResult;
}
