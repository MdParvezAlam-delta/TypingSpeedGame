import { describe, expect, test } from 'bun:test';
import { PENALTY_PER_WRONG_ATTEMPT, validateGameResult } from './game.ts';

describe('game result validation', () => {
  test('uses a 0.5 second penalty for each wrong attempt', () => {
    expect(PENALTY_PER_WRONG_ATTEMPT).toBe(0.5);
    expect(() => validateGameResult({ scoreTime: 12.5, correctChars: 20, wrongAttempts: 3, penaltyTime: 1.5 })).not.toThrow();
  });

  test('rejects incomplete games and incorrect penalties', () => {
    expect(() => validateGameResult({ scoreTime: 12.5, correctChars: 19, wrongAttempts: 0, penaltyTime: 0 })).toThrow();
    expect(() => validateGameResult({ scoreTime: 12.5, correctChars: 20, wrongAttempts: 2, penaltyTime: 0 })).toThrow();
  });

  test('rejects a score that does not include its penalty', () => {
    expect(() => validateGameResult({ scoreTime: 0.5, correctChars: 20, wrongAttempts: 2, penaltyTime: 1 })).toThrow();
    expect(() => validateGameResult({ scoreTime: 1.5, correctChars: 20, wrongAttempts: 2, penaltyTime: 1 })).not.toThrow();
  });
});