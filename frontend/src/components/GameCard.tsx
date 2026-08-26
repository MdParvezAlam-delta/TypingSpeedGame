import React, { useEffect, useRef, useState } from 'react';
import { useGame, CHALLENGE_LENGTH } from '../hooks/useGame';
import { useAuth } from '../hooks/useAuth';
import { saveGameResult } from '../services/api';
import { GameResult } from '../types';

interface GameCardProps {
  onScoreSaved?: () => void;
  onOpenAuth?: () => void;
  isAuthOpen?: boolean;
}

export const GameCard: React.FC<GameCardProps> = ({ onScoreSaved, onOpenAuth, isAuthOpen = false }) => {
  const {
    targetText, currentIndex, wrongAttempts, isStarted, isCompleted,
    rawTime, penaltyTime, scoreTime, timer, bestScore, isNewBest,
    handleKeyPress, resetGame,
  } = useGame();

  const { token, user } = useAuth();
  const [saving, setSaving] = useState(false);
  const [savedResult, setSavedResult] = useState<GameResult | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Bumped on every restart. A pending save closes over the id it started
  // with; when it resolves, it only applies its result if the id still
  // matches the current game, discarding results from a prior game.
  const gameSessionIdRef = useRef(0);

  useEffect(() => {
    if (!isAuthOpen) {
      inputRef.current?.focus();
    }
  }, [isAuthOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val.length > 0) {
      handleKeyPress(val[val.length - 1]);
      e.target.value = '';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
      handleKeyPress(e.key);
      e.preventDefault();
    }
  };

  const handleRestart = () => {
    // Invalidate any in-flight save from the game that's ending.
    gameSessionIdRef.current += 1;
    setSavedResult(null);
    setSaveError(null);
    setSaving(false);
    resetGame();
    inputRef.current?.focus();
  };

  const handleSaveScore = async () => {
    if (!token) return;
    const sessionIdAtStart = gameSessionIdRef.current;
    try {
      setSaving(true);
      setSaveError(null);
      const res = await saveGameResult(token, {
        scoreTime, correctChars: CHALLENGE_LENGTH, wrongAttempts, penaltyTime,
      });

      // If the game was restarted while this request was in flight, drop
      // the result — it belongs to a game that's no longer on screen.
      if (gameSessionIdRef.current !== sessionIdAtStart) return;

      setSavedResult(res);
      if (onScoreSaved) onScoreSaved();
    } catch (err: any) {
      if (gameSessionIdRef.current !== sessionIdAtStart) return;
      setSaveError(err.message || 'Failed to save score');
    } finally {
      if (gameSessionIdRef.current === sessionIdAtStart) {
        setSaving(false);
      }
    }
  };

  useEffect(() => {
    if (isCompleted && token && !savedResult && !saving && !saveError) {
      handleSaveScore();
    }
  }, [isCompleted, token]);

  const keepFocus = () => {
    if (isAuthOpen) return;
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  return (
    <div onClick={keepFocus} onMouseDown={keepFocus} className="max-w-4xl mx-auto card-surface rounded-3xl p-5 md:p-7 shadow-xl relative cursor-pointer animate-rise">
      <input ref={inputRef} type="text" className="opacity-0 absolute w-1 h-1 pointer-events-none" onBlur={keepFocus} onChange={handleInputChange} onKeyDown={handleKeyDown} autoFocus />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-white border border-[var(--border)] rounded-2xl p-3">
          <p className="text-[10px] text-[var(--muted)] uppercase tracking-[0.14em]">Time</p>
          <p className="text-2xl font-mono font-bold text-[var(--text)]">{isCompleted ? rawTime.toFixed(3) : timer.toFixed(2)}s</p>
        </div>
        <div className="bg-white border border-[var(--border)] rounded-2xl p-3">
          <p className="text-[10px] text-[var(--muted)] uppercase tracking-[0.14em]">Wrong</p>
          <p className="text-2xl font-mono font-bold text-[var(--danger)]">{wrongAttempts}</p>
        </div>
        <div className="bg-white border border-[var(--border)] rounded-2xl p-3">
          <p className="text-[10px] text-[var(--muted)] uppercase tracking-[0.14em]">Penalty</p>
          <p className="text-2xl font-mono font-bold text-[var(--accent)]">+{penaltyTime.toFixed(1)}s</p>
        </div>
        <div className="bg-[var(--primary-soft)] border border-emerald-200 rounded-2xl p-3">
          <p className="text-[10px] text-[var(--muted)] uppercase tracking-[0.14em]">Score</p>
          <p className="text-2xl font-mono font-bold text-[var(--primary)]">{scoreTime.toFixed(3)}s</p>
        </div>
      </div>

      <div className="my-4 py-8 px-4 bg-white rounded-3xl border-2 border-[var(--border)] text-center select-none">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--muted)] mb-3">Type This Character</p>
        <p className="font-mono text-7xl md:text-8xl font-bold text-[var(--primary)] min-h-[1em] leading-none">
          {isCompleted ? '✓' : targetText[currentIndex]}
        </p>
        <div className="mt-5 max-w-md mx-auto">
          <div className="h-2 bg-[#e8efe8] rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--primary)] transition-all duration-300"
              style={{ width: `${(currentIndex / CHALLENGE_LENGTH) * 100}%` }}
            />
          </div>
          <p className="text-sm text-[var(--muted)] mt-2 font-semibold">Progress: {currentIndex} / {CHALLENGE_LENGTH}</p>
        </div>
      </div>

      {!isStarted && !isCompleted && <p className="text-[var(--muted)] text-sm mb-4 text-center">Click this card and start typing immediately.</p>}

      {isCompleted && (
        <div className="mt-4 p-4 bg-[var(--surface-soft)] rounded-2xl border border-[var(--border)] text-left space-y-3 animate-rise">
          <h3 className="text-lg font-bold text-[var(--primary)] text-center">Round Completed</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-[var(--text)] max-w-xl mx-auto">
            <div>Typing Time: <span className="font-mono font-semibold">{rawTime.toFixed(3)}s</span></div>
            <div>Wrong Attempts: <span className="font-mono font-semibold">{wrongAttempts}</span></div>
            <div>Penalty (+0.5s): <span className="font-mono font-semibold">+{penaltyTime.toFixed(3)}s</span></div>
            <div>Final Score: <span className="font-mono text-[var(--primary)] font-bold">{scoreTime.toFixed(3)}s</span></div>
          </div>
          <div className="text-center pt-2">
            <p className={`font-semibold ${isNewBest ? 'text-[var(--primary)]' : 'text-[var(--accent)]'}`}>
              {isNewBest ? 'Success: New personal best.' : 'Try again to beat your best score.'}
            </p>
            {bestScore !== null && <p className="text-xs text-[var(--muted)] mt-1">Best score: {bestScore.toFixed(3)}s</p>}
          </div>
          {user ? (
            <div className="text-center pt-2">
              {saving && <p className="text-[var(--muted)] text-xs">Saving score...</p>}
              {savedResult && <p className="text-[var(--primary)] text-xs font-semibold">Saved to your history.</p>}
              {saveError && <p className="text-[var(--danger)] text-xs">{saveError}</p>}
            </div>
          ) : (
            <div className="bg-[#f8e7de] border border-[#ebcbb9] rounded-xl p-3 text-center">
              <button onClick={onOpenAuth} className="px-4 py-1.5 bg-[var(--accent)] text-white text-xs rounded-lg font-semibold">Log In to Save</button>
            </div>
          )}
        </div>
      )}

      <div className="mt-6 flex justify-center">
        <button onClick={handleRestart} className="px-7 py-2.5 bg-[var(--text)] hover:bg-black text-white font-semibold rounded-xl transition-colors">
          {isCompleted ? 'Next ➔' : 'Restart'}
        </button>
      </div>
    </div>
  );
};