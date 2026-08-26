import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { GameCard } from './components/GameCard';
import { Leaderboard } from './components/Leaderboard';
import { History } from './components/History';
import { AuthPage } from './pages/AuthPage';
import { AuthProvider } from './hooks/useAuth';

function AppContent() {
  const [activeTab, setActiveTab] = useState<'game' | 'history' | 'leaderboard'>('game');
  const [showAuth, setShowAuth] = useState(false);

  return (
    <div className="app-shell text-[var(--text)]">
      <div className="grain-layer" />
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onOpenAuth={() => setShowAuth(true)} 
      />

      <main className="relative z-10 max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-10">
        <section className="mb-6 animate-rise">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--muted)] mb-2">Realtime Typing Arena</p>
          <h2 className="text-2xl md:text-3xl font-bold text-[var(--text)]">Train speed, accuracy, and consistency</h2>
          <p className="text-sm md:text-base mt-2 text-[var(--muted)] max-w-3xl">
            Complete 20 randomized characters with minimal mistakes. Faster times and fewer penalties push you up the leaderboard.
          </p>
        </section>

        {activeTab === 'game' && (
          <GameCard 
            onOpenAuth={() => setShowAuth(true)}
            isAuthOpen={showAuth}
          />
        )}
        {activeTab === 'leaderboard' && <Leaderboard />}
        {activeTab === 'history' && <History />}
      </main>

      {showAuth && (
        <AuthPage 
          onSuccess={() => setShowAuth(false)} 
          onCancel={() => setShowAuth(false)} 
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
