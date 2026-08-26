import React from 'react';
import { useAuth } from '../hooks/useAuth';

interface NavbarProps {
  activeTab: 'game' | 'history' | 'leaderboard';
  setActiveTab: (tab: 'game' | 'history' | 'leaderboard') => void;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onOpenAuth }) => {
  const { user, logout } = useAuth();
  const tabs: Array<{ id: 'game' | 'leaderboard' | 'history'; label: string }> = [
    { id: 'game', label: 'Game' },
    { id: 'leaderboard', label: 'Leaderboard' },
    { id: 'history', label: 'My History' },
  ];

  return (
    <header className="relative z-20 pt-4 px-4 md:px-6">
      <div className="max-w-6xl mx-auto card-surface rounded-2xl px-4 md:px-5 py-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('game')}>
          <div className="bg-[var(--primary)] text-white h-10 w-10 rounded-xl font-bold text-xl grid place-items-center shadow-md shadow-emerald-900/20">
            T
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-bold text-[var(--text)]">SpeedTyper Pro</h1>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">20-Character Speed Challenge</p>
          </div>
        </div>

        <nav className="flex items-center flex-wrap gap-2">
          {tabs
            .filter((tab) => (tab.id === 'history' ? Boolean(user) : true))
            .map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg font-semibold text-sm transition-all ${
                  activeTab === tab.id
                    ? 'bg-[var(--primary)] text-white shadow-sm shadow-emerald-900/20'
                    : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-white'
                }`}
              >
                {tab.label}
              </button>
            ))}

          <div className="h-6 w-px bg-[var(--border)] mx-1 hidden md:block" />

          {user ? (
            <div className="flex items-center gap-2 ml-auto md:ml-0">
              <span className="text-sm font-semibold text-[var(--text)] bg-[var(--primary-soft)] px-3 py-1 rounded-full">
                {user.username}
              </span>
              <button
                onClick={logout}
                className="px-3 py-1.5 text-xs bg-white hover:bg-rose-50 border border-[var(--border)] hover:border-rose-200 text-[var(--text)] rounded-lg transition-colors font-semibold"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-4 py-1.5 text-sm bg-[var(--text)] hover:bg-black text-white font-semibold rounded-lg shadow-sm transition-colors"
            >
              Login / Register
            </button>
          )}
        </nav>
      </div>
    </header>
  );
};
