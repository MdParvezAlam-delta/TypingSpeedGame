export interface User {
  id: string;
  username: string;
}

export interface GameResult {
  id: string;
  scoreTime: number;
  correctChars: number;
  wrongAttempts: number;
  penaltyTime: number;
  createdAt: string;
}

export interface LeaderboardEntry {
  id: string;
  username: string;
  scoreTime: number;
  correctChars: number;
  wrongAttempts: number;
  penaltyTime: number;
  createdAt: string;
}

export interface GameState {
  targetText: string;
  currentIndex: number;
  wrongAttempts: number;
  isStarted: boolean;
  isCompleted: boolean;
  startTime: number | null;
  endTime: number | null;
  rawTime: number;
  penaltyTime: number;
  scoreTime: number;
}
