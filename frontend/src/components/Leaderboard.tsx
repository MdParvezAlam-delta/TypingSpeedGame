import React, { useEffect, useState } from 'react';
import { LeaderboardEntry } from '../types';
import { fetchLeaderboard } from '../services/api';

export const Leaderboard: React.FC = () => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchLeaderboard();
      setEntries(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaderboard();
  }, []);

  return (
    <div className="max-w-4xl mx-auto card-surface rounded-3xl p-5 md:p-7 shadow-xl animate-rise">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text)]">Leaderboard</h2>
          <p className="text-xs uppercase tracking-[0.14em] text-[var(--muted)]">Top 10 fastest players</p>
        </div>
        <button
          onClick={loadLeaderboard}
          className="px-3 py-1.5 bg-white hover:bg-[var(--surface-soft)] border border-[var(--border)] text-[var(--text)] text-sm font-semibold rounded-lg transition-colors"
        >
          Refresh
        </button>
      </div>

      {loading && <p className="text-[var(--muted)] text-center py-8">Loading leaderboard...</p>}

      {error && (
        <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl text-center text-[var(--danger)] text-sm">
          {error}
        </div>
      )}

      {!loading && !error && entries.length === 0 && (
        <p className="text-[var(--muted)] text-center py-8">No game scores recorded yet. Be the first.</p>
      )}

      {!loading && !error && entries.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-white">
          <table className="w-full text-left text-sm text-[var(--text)]">
            <thead className="bg-[var(--surface-soft)] text-xs text-[var(--muted)] uppercase border-b border-[var(--border)]">
              <tr>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Player</th>
                <th className="px-4 py-3 text-right">Score Time</th>
                <th className="px-4 py-3 text-right">Wrong</th>
                <th className="px-4 py-3 text-right">Penalty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {entries.map((item, idx) => (
                <tr key={item.id} className="hover:bg-[var(--surface-soft)] transition-colors">
                  <td className="px-4 py-3 font-semibold text-[var(--muted)]">
                    {idx === 0 ? '🥇 1st' : idx === 1 ? '🥈 2nd' : idx === 2 ? '🥉 3rd' : `#${idx + 1}`}
                  </td>
                  <td className="px-4 py-3 font-medium">{item.username}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-[var(--primary)]">
                    {item.scoreTime.toFixed(3)}s
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-[var(--danger)]">{item.wrongAttempts}</td>
                  <td className="px-4 py-3 text-right font-mono text-[var(--accent)]">
                    +{item.penaltyTime.toFixed(1)}s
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
