export type LeaderboardSourceRow = {
  id: number;
  userId: number;
  scoreTime: number;
  correctChars: number;
  wrongAttempts: number;
  penaltyTime: number;
  createdAt: Date;
  user: {
    username: string;
  };
};

export type LeaderboardEntry = {
  id: number;
  username: string;
  scoreTime: number;
  correctChars: number;
  wrongAttempts: number;
  penaltyTime: number;
  createdAt: string;
};

export function buildLeaderboard(rows: LeaderboardSourceRow[], limit = 10): LeaderboardEntry[] {
  const bestByUser = new Map<number, LeaderboardSourceRow>();

  for (const row of rows) {
    const currentBest = bestByUser.get(row.userId);
    if (!currentBest) {
      bestByUser.set(row.userId, row);
      continue;
    }

    if (row.scoreTime < currentBest.scoreTime) {
      bestByUser.set(row.userId, row);
      continue;
    }

    if (row.scoreTime === currentBest.scoreTime && row.createdAt < currentBest.createdAt) {
      bestByUser.set(row.userId, row);
    }
  }

  return Array.from(bestByUser.values())
    .sort((a, b) => {
      if (a.scoreTime !== b.scoreTime) {
        return a.scoreTime - b.scoreTime;
      }
      return a.createdAt.getTime() - b.createdAt.getTime();
    })
    .slice(0, limit)
    .map((row) => ({
      id: row.id,
      username: row.user.username,
      scoreTime: row.scoreTime,
      correctChars: row.correctChars,
      wrongAttempts: row.wrongAttempts,
      penaltyTime: row.penaltyTime,
      createdAt: row.createdAt.toISOString(),
    }));
}
