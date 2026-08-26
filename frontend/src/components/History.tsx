import React, { useEffect, useState } from 'react';
import { GameResult } from '../types';
import { fetchMyHistory, fetchBestScore } from '../services/api';
import { useAuth } from '../hooks/useAuth';

export const History: React.FC = () => {
  const { token } = useAuth();
  const [history, setHistory] = useState<GameResult[]>([]);
  const [bestScore, setBestScore] = useState<GameResult | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    if (!token) return;
    try {
      setLoading(true);
      setError(null);
      const [histData, bestData] = await Promise.all([
        fetchMyHistory(token),
        fetchBestScore(token),
      ]);
      setHistory(histData);
      setBestScore(bestData);
    } catch (err: any) {
      setError(err.message || 'Failed to load user history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token]);

  if (!token) {
    return (
      <div className="max-w-3xl mx-auto card-surface rounded-2xl p-6 text-center text-[var(--muted)] animate-rise">
        Please log in to view your typing history.
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto card-surface rounded-3xl p-5 md:p-7 shadow-xl animate-rise">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text)]">My History</h2>
          <p className="text-xs uppercase tracking-[0.14em] text-[var(--muted)]">Track your performance over time</p>
        </div>
        <button
          onClick={loadData}
          className="px-3 py-1.5 bg-white hover:bg-[var(--surface-soft)] border border-[var(--border)] text-[var(--text)] text-sm font-semibold rounded-lg transition-colors"
        >
          Refresh
        </button>
      </div>

      {bestScore && (
        <div className="mb-6 bg-[var(--primary-soft)] border border-emerald-200 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs text-[var(--muted)] font-semibold uppercase tracking-[0.12em]">Personal Best Score</p>
            <p className="text-2xl font-mono font-bold text-[var(--primary)]">{bestScore.scoreTime.toFixed(3)}s</p>
          </div>
          <div className="text-left sm:text-right text-xs text-[var(--muted)] space-y-1">
            <p>Wrong Attempts: <span className="font-mono text-[var(--danger)]">{bestScore.wrongAttempts}</span></p>
            <p>Penalty Time: <span className="font-mono text-[var(--accent)]">+{bestScore.penaltyTime.toFixed(1)}s</span></p>
          </div>
        </div>
      )}

      {loading && <p className="text-[var(--muted)] text-center py-8">Loading history...</p>}

      {error && (
        <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl text-center text-[var(--danger)] text-sm">
          {error}
        </div>
      )}

      {!loading && !error && history.length === 0 && (
        <p className="text-[var(--muted)] text-center py-8">No saved games yet. Play and save your first score.</p>
      )}

      {!loading && !error && history.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-white">
          <table className="w-full text-left text-sm text-[var(--text)]">
            <thead className="bg-[var(--surface-soft)] text-xs text-[var(--muted)] uppercase border-b border-[var(--border)]">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3 text-right">Score Time</th>
                <th className="px-4 py-3 text-right">Wrong</th>
                <th className="px-4 py-3 text-right">Penalty</th>
                <th className="px-4 py-3 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {history.map((item, idx) => (
                <tr key={item.id} className="hover:bg-[var(--surface-soft)] transition-colors">
                  <td className="px-4 py-3 font-semibold text-[var(--muted)]">#{idx + 1}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-[var(--primary)]">
                    {item.scoreTime.toFixed(3)}s
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-[var(--danger)]">{item.wrongAttempts}</td>
                  <td className="px-4 py-3 text-right font-mono text-[var(--accent)]">
                    +{item.penaltyTime.toFixed(1)}s
                  </td>
                  <td className="px-4 py-3 text-right text-[var(--muted)] text-xs">
                    {item.createdAt ? new Date(Number(item.createdAt) || item.createdAt).toLocaleDateString() : 'Recent'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
