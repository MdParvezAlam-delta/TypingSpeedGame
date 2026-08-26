export type GameEngineState = {
  targetText: string;
  currentIndex: number;
  wrongAttempts: number;
  isCompleted: boolean;
};

export function evaluateKeyPress(state: GameEngineState, key: string): GameEngineState {
  if (state.isCompleted) {
    return state;
  }

  const expectedChar = state.targetText[state.currentIndex];
  if (key === expectedChar) {
    const nextIndex = state.currentIndex + 1;
    return {
      ...state,
      currentIndex: nextIndex,
      isCompleted: nextIndex >= state.targetText.length,
    };
  }

  if (key.length === 1) {
    return {
      ...state,
      wrongAttempts: state.wrongAttempts + 1,
    };
  }

  return state;
}

export function calculatePenaltyTime(wrongAttempts: number, penaltyPerWrongAttempt = 0.5): number {
  return Number((wrongAttempts * penaltyPerWrongAttempt).toFixed(3));
}

export function calculateScoreTime(rawTime: number, wrongAttempts: number, penaltyPerWrongAttempt = 0.5): number {
  const penalty = calculatePenaltyTime(wrongAttempts, penaltyPerWrongAttempt);
  return Number((rawTime + penalty).toFixed(3));
}

export function shouldSetNewBestScore(scoreTime: number, previousBest: number | null): boolean {
  return previousBest === null || scoreTime < previousBest;
}
