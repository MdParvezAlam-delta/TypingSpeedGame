import { describe, expect, test } from 'vitest';
import {
  calculatePenaltyTime,
  calculateScoreTime,
  evaluateKeyPress,
  shouldSetNewBestScore,
} from './gameEngine';

describe('gameEngine', () => {
  test('moves to the next character only when the key is correct', () => {
    const startState = {
      targetText: 'Ab',
      currentIndex: 0,
      wrongAttempts: 0,
      isCompleted: false,
    };

    const afterWrongKey = evaluateKeyPress(startState, 'x');
    expect(afterWrongKey.currentIndex).toBe(0);
    expect(afterWrongKey.wrongAttempts).toBe(1);
    expect(afterWrongKey.isCompleted).toBe(false);

    const afterCorrectKey = evaluateKeyPress(afterWrongKey, 'A');
    expect(afterCorrectKey.currentIndex).toBe(1);
    expect(afterCorrectKey.wrongAttempts).toBe(1);
    expect(afterCorrectKey.isCompleted).toBe(false);
  });

  test('marks the game as complete after typing all characters', () => {
    const almostDone = {
      targetText: 'Z',
      currentIndex: 0,
      wrongAttempts: 0,
      isCompleted: false,
    };

    const done = evaluateKeyPress(almostDone, 'Z');
    expect(done.currentIndex).toBe(1);
    expect(done.isCompleted).toBe(true);
  });

  test('applies a 0.5 second penalty per incorrect key and computes final score', () => {
    expect(calculatePenaltyTime(3)).toBe(1.5);
    expect(calculateScoreTime(9.125, 3)).toBe(10.625);
  });

  test('detects whether the new score beats the previous best', () => {
    expect(shouldSetNewBestScore(8.5, null)).toBe(true);
    expect(shouldSetNewBestScore(8.5, 9.2)).toBe(true);
    expect(shouldSetNewBestScore(8.5, 7.9)).toBe(false);
  });
});
