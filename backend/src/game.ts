export const PENALTY_PER_WRONG_ATTEMPT = 0.5;
export const CHALLENGE_LENGTH = 20;

export type GameResultInput = {
  scoreTime: number;
  correctChars: number;
  wrongAttempts: number;
  penaltyTime: number;
};

export function validateGameResult(result: GameResultInput): void {
  if (!Number.isFinite(result.scoreTime) || result.scoreTime < 0) {
    throw new Error('scoreTime must be a non-negative number');
  }
  if (result.correctChars !== CHALLENGE_LENGTH) {
    throw new Error(`correctChars must equal ${CHALLENGE_LENGTH}`);
  }
  if (!Number.isInteger(result.wrongAttempts) || result.wrongAttempts < 0) {
    throw new Error('wrongAttempts must be a non-negative integer');
  }
  const expectedPenalty = result.wrongAttempts * PENALTY_PER_WRONG_ATTEMPT;
  if (!Number.isFinite(result.penaltyTime) || result.penaltyTime !== expectedPenalty) {
    throw new Error(`penaltyTime must equal ${expectedPenalty}`);
  }
  if (result.scoreTime < result.penaltyTime) {
    throw new Error('scoreTime must include the penalty time');
  }
}