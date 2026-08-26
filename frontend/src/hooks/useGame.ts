import { useState, useEffect, useCallback, useRef } from 'react';
import {
  calculatePenaltyTime,
  calculateScoreTime,
  evaluateKeyPress,
  shouldSetNewBestScore,
} from '../utils/gameEngine';

export const CHALLENGE_LENGTH = 20;
export const PENALTY_PER_WRONG_ATTEMPT = 0.5;

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const BEST_SCORE_STORAGE_KEY = 'typing-speed-best-score';

function getRandomPrompt(): string {
  return Array.from({ length: CHALLENGE_LENGTH }, () =>
    ALPHABET[Math.floor(Math.random() * ALPHABET.length)],
  ).join('');
}

function getStoredBestScore(): number | null {
  const storedScore = localStorage.getItem(BEST_SCORE_STORAGE_KEY);
  if (!storedScore) return null;
  const parsedScore = Number(storedScore);
  return Number.isFinite(parsedScore) ? parsedScore : null;
}

export function useGame() {
  const [targetText, setTargetText] = useState<string>(getRandomPrompt);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [wrongAttempts, setWrongAttempts] = useState<number>(0);
  const [isStarted, setIsStarted] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [timer, setTimer] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number | null>(getStoredBestScore());
  const [isNewBest, setIsNewBest] = useState<boolean>(false);

  const timerRef = useRef<number | null>(null);

  // Refs mirror the latest state synchronously inside event handlers so handleKeyPress
  // always reads and writes the current values synchronously. This ensures that rapid
  // keystrokes are processed correctly before React's asynchronous render cycle flushes.
  const currentIndexRef = useRef(0);
  const wrongAttemptsRef = useRef(0);
  const isStartedRef = useRef(false);
  const isCompletedRef = useRef(false);
  const startTimeRef = useRef<number | null>(null);
  const targetTextRef = useRef(targetText);

  useEffect(() => {
    if (isStarted && !isCompleted && startTime) {
      timerRef.current = window.setInterval(() => {
        setTimer((Date.now() - startTime) / 1000);
      }, 50);
    } else if (isCompleted && startTime && endTime) {
      if (timerRef.current) clearInterval(timerRef.current);
      setTimer((endTime - startTime) / 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isStarted, isCompleted, startTime, endTime]);

  const handleKeyPress = useCallback((key: string) => {
    // Read from refs, not state, so this check is always up to date even if
    // called multiple times before a re-render has occurred.
    if (isCompletedRef.current) return;

    let nowStartTime = startTimeRef.current;
    if (!isStartedRef.current) {
      nowStartTime = Date.now();
      startTimeRef.current = nowStartTime;
      setStartTime(nowStartTime);
      isStartedRef.current = true;
      setIsStarted(true);
    }

    const nextState = evaluateKeyPress(
      {
        targetText: targetTextRef.current,
        currentIndex: currentIndexRef.current,
        wrongAttempts: wrongAttemptsRef.current,
        isCompleted: isCompletedRef.current,
      },
      key,
    );

    if (nextState.currentIndex !== currentIndexRef.current) {
      currentIndexRef.current = nextState.currentIndex;
      setCurrentIndex(nextState.currentIndex);
    }

    if (nextState.wrongAttempts !== wrongAttemptsRef.current) {
      wrongAttemptsRef.current = nextState.wrongAttempts;
      setWrongAttempts(nextState.wrongAttempts);
    }

    if (nextState.isCompleted && !isCompletedRef.current) {
      const nowEndTime = Date.now();
      isCompletedRef.current = true;
      setEndTime(nowEndTime);
      setIsCompleted(true);
    }
  }, []);

  const resetGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    const nextPrompt = getRandomPrompt();

    targetTextRef.current = nextPrompt;
    currentIndexRef.current = 0;
    wrongAttemptsRef.current = 0;
    isStartedRef.current = false;
    isCompletedRef.current = false;
    startTimeRef.current = null;

    setTargetText(nextPrompt);
    setCurrentIndex(0);
    setWrongAttempts(0);
    setIsStarted(false);
    setIsCompleted(false);
    setStartTime(null);
    setEndTime(null);
    setTimer(0);
    setIsNewBest(false);
  }, []);

  const rawTime = isCompleted && startTime && endTime ? parseFloat(((endTime - startTime) / 1000).toFixed(3)) : parseFloat(timer.toFixed(3));
  const penaltyTime = calculatePenaltyTime(wrongAttempts, PENALTY_PER_WRONG_ATTEMPT);
  const scoreTime = calculateScoreTime(rawTime, wrongAttempts, PENALTY_PER_WRONG_ATTEMPT);

  useEffect(() => {
    if (!isCompleted) return;
    const previousBest = getStoredBestScore();
    const achievedNewBest = shouldSetNewBestScore(scoreTime, previousBest);
    if (achievedNewBest) {
      localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(scoreTime));
      setBestScore(scoreTime);
    }
    setIsNewBest(achievedNewBest);
  }, [isCompleted, scoreTime]);

  return {
    targetText,
    currentIndex,
    wrongAttempts,
    isStarted,
    isCompleted,
    rawTime,
    penaltyTime,
    scoreTime,
    timer,
    handleKeyPress,
    resetGame,
    bestScore,
    isNewBest,
  };
}