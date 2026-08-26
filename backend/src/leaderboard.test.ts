import { describe, expect, test } from 'bun:test';
import { buildLeaderboard, type LeaderboardSourceRow } from './leaderboard.ts';

function row(data: Partial<LeaderboardSourceRow>): LeaderboardSourceRow {
  return {
    id: data.id ?? 1,
    userId: data.userId ?? 1,
    scoreTime: data.scoreTime ?? 10,
    correctChars: data.correctChars ?? 20,
    wrongAttempts: data.wrongAttempts ?? 0,
    penaltyTime: data.penaltyTime ?? 0,
    createdAt: data.createdAt ?? new Date('2026-01-01T00:00:00.000Z'),
    user: data.user ?? { username: 'player' },
  };
}

describe('buildLeaderboard', () => {
  test('keeps only each users best score and sorts ascending', () => {
    const result = buildLeaderboard([
      row({ id: 1, userId: 1, user: { username: 'alex' }, scoreTime: 9.1 }),
      row({ id: 2, userId: 1, user: { username: 'alex' }, scoreTime: 8.4 }),
      row({ id: 3, userId: 2, user: { username: 'john' }, scoreTime: 8.8 }),
      row({ id: 4, userId: 3, user: { username: 'sarah' }, scoreTime: 9.7 }),
    ]);

    expect(result.length).toBe(3);
    expect(result.map((entry) => entry.username)).toEqual(['alex', 'john', 'sarah']);
    expect(result.map((entry) => entry.scoreTime)).toEqual([8.4, 8.8, 9.7]);
  });

  test('limits leaderboard size and uses earliest timestamp as tie breaker', () => {
    const earlier = new Date('2026-05-01T10:00:00.000Z');
    const later = new Date('2026-05-02T10:00:00.000Z');

    const result = buildLeaderboard([
      row({ id: 10, userId: 1, user: { username: 'a' }, scoreTime: 8.2, createdAt: later }),
      row({ id: 11, userId: 1, user: { username: 'a' }, scoreTime: 8.2, createdAt: earlier }),
      row({ id: 12, userId: 2, user: { username: 'b' }, scoreTime: 8.3 }),
      row({ id: 13, userId: 3, user: { username: 'c' }, scoreTime: 8.4 }),
    ], 2);

    expect(result.length).toBe(2);
    expect(result[0]?.id).toBe(11);
    expect(result[1]?.username).toBe('b');
  });
});
