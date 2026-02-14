import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Brain, Lock, LogOut, BarChart3, List } from 'lucide-react';
import { EnergyReservoir } from './components/EnergyReservoir';
import { CognitiveTimeline } from './components/CognitiveTimeline';
import { DailyTarget } from './components/DailyTarget';
import { BrainDumpModal } from './components/BrainDumpModal';
import { CelebrationOverlay } from './components/CelebrationOverlay';
import { LoginPage } from './components/LoginPage';
import { RegisterPage } from './components/RegisterPage';
import { ReportsPage } from './components/ReportsPage';
import { CatLogo } from './components/CatLogo';
import { authService } from './services/auth';

interface FloatingBall {
  id: string;
  x: number;
  y: number;
  type: 'focus' | 'recovery';
}

interface DumpEntry {
  text: string;
  timestamp: string;
  load: number;
}

export default function App() {
  // Authentication state
  const [user, setUser] = useState<{ id: string; email: string; name: string } | null>(() => authService.getCurrentUser());
  const [showRegister, setShowRegister] = useState(false);
  const [currentView, setCurrentView] = useState<'timeline' | 'reports'>('timeline');
  
  // energyLevel: 100 = Optimal, 0 = Burnout
  const [energyLevel, setEnergyLevel] = useState(100);
  const [collectedEnergy, setCollectedEnergy] = useState(0);
  const [floatingBalls, setFloatingBalls] = useState<FloatingBall[]>([]);
  const [showBrainDump, setShowBrainDump] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [allDumps, setAllDumps] = useState<DumpEntry[]>([]);
  
  const targetEnergy = 100;

  // Handle login
  const handleLogin = (loggedInUser: { id: string; email: string; name: string }) => {
    setUser(loggedInUser);
    setShowRegister(false);
  };

  // Handle register
  const handleRegister = (registeredUser: { id: string; email: string; name: string }) => {
    setUser(registeredUser);
    setShowRegister(false);
  };

  // Handle logout
  const handleLogout = () => {
    authService.logout();
    setUser(null);
  };

  // Show auth pages if not logged in
  if (!user) {
    return showRegister ? (
      <RegisterPage onRegister={handleRegister} onSwitchToLogin={() => setShowRegister(false)} />
    ) : (
      <LoginPage onLogin={handleLogin} onSwitchToRegister={() => setShowRegister(true)} />
    );
  }

  // Sync Global Energy based on Timeline Load
  const handleEnergySync = useCallback((level: number) => {
    setEnergyLevel(level);
  }, []);

  // Handle Task Completion: Spawns "Focus" energy
  const handleTaskComplete = useCallback((loadScore: number, position: { x: number; y: number }) => {
    const newBall: FloatingBall = {
      id: `ball-${Date.now()}`,
      x: position.x,
      y: position.y,
      type: 'focus'
    };
    setFloatingBalls(prev => [...prev, newBall]);
  }, []);

  // Handle Ball Collection: Adds to the Daily Progress
  const handleBallCollected = useCallback((ballId: string) => {
    setFloatingBalls(prev => prev.filter(ball => ball.id !== ballId));
    setCollectedEnergy(prev => {
      const newTotal = Math.min(targetEnergy, prev + 15);
      if (prev < targetEnergy && newTotal >= targetEnergy) {
        setCelebrating(true);
      }
      return newTotal;
    });
  }, [targetEnergy]);

  // Handle Brain Dump: Actually restores 5% energy level immediately
  const handleSaveDump = (text: string, metadata: { load: number }) => {
    const newEntry: DumpEntry = {
      text,
      load: metadata.load,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setAllDumps(prev => [newEntry, ...prev]);
    setEnergyLevel(prev => Math.min(100, prev + 5)); // Mental relief bonus
  };

  return (
    <div className="min-h-screen relative bg-[#020617] text-slate-200 overflow-x-hidden font-sans">
      {/* Top Fixed Energy Monitor */}
      <div className="sticky top-0 z-40">
        <div className="flex items-center justify-between px-6 py-2 bg-[#020617]/80 backdrop-blur-sm border-b border-white/5">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <CatLogo size={32} />
              <span className="text-xl font-bold text-white">CATs</span>
            </div>
            <span className="text-sm text-slate-300">Welcome, <span className="font-semibold text-white">{user.name}</span></span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentView('timeline')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors text-sm ${
                currentView === 'timeline'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <List className="w-4 h-4" />
              Timeline
            </button>
            <button
              onClick={() => setCurrentView('reports')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors text-sm ${
                currentView === 'reports'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              Reports
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors text-sm"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
        <EnergyReservoir 
          energyLevel={energyLevel} 
          onBrainDump={() => setShowBrainDump(true)} 
        />
      </div>
      
      <main className="w-full max-w-6xl mx-auto py-8 pb-32">
        {currentView === 'timeline' ? (
          <>
            {/* Progress Tracker */}
            <DailyTarget
              collectedEnergy={collectedEnergy}
              targetEnergy={targetEnergy}
              floatingBalls={floatingBalls}
              onBallCollected={handleBallCollected}
            />

            {/* Task Engine */}
            <CognitiveTimeline 
              onEnergyChange={handleEnergySync} 
              onTaskComplete={handleTaskComplete}
              userId={user.id}
            />
          </>
        ) : (
          <ReportsPage userId={user.id} />
        )}

        {/* Cognitive Archive Section */}
        <section className="px-6 mt-20">
          <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-4">
            <h2 className="text-xl font-bold flex items-center gap-3">
              <Brain className="text-indigo-500 w-5 h-5" /> 
              Cognitive Archive
            </h2>
            <div className="text-xs font-mono text-slate-500 tracking-widest uppercase">
              Instance_History.log
            </div>
          </div>

          <AnimatePresence mode="wait">
            {collectedEnergy >= targetEnergy ? (
              <motion.div 
                key="unlocked"
                initial={{ opacity: 0, filter: "blur(10px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                {allDumps.length > 0 ? (
                  allDumps.map((dump, i) => (
                    <motion.div 
                      key={i} 
                      whileHover={{ scale: 1.02 }}
                      className="p-5 bg-[#0f172a] rounded-2xl border border-white/5 hover:border-indigo-500/30 transition-all shadow-xl"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <span className="text-[10px] font-black text-indigo-400 uppercase tracking-tighter bg-indigo-500/10 px-2 py-0.5 rounded">
                          Load: {dump.load}/10
                        </span>
                        <span className="text-[10px] font-mono text-slate-600">{dump.timestamp}</span>
                      </div>
                      <p className="text-slate-300 text-sm leading-relaxed italic">"{dump.text}"</p>
                    </motion.div>
                  ))
                ) : (
                  <div className="col-span-full py-12 text-center text-slate-500">
                    Archive unlocked, but no thoughts captured yet.
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div 
                key="locked"
                className="group relative p-12 bg-slate-900/20 border border-dashed border-slate-800 rounded-3xl text-center overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative z-10">
                  <div className="w-16 h-16 bg-slate-800/50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/5">
                    <Lock className="w-6 h-6 text-slate-500" />
                  </div>
                  <h3 className="text-slate-300 font-bold mb-1">Archive Locked</h3>
                  <p className="text-slate-500 text-sm max-w-xs mx-auto">
                    Accumulate <span className="text-indigo-400 font-bold">{targetEnergy - collectedEnergy} more</span> MFUs today to decrypt your cognitive history.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      {/* Overlays */}
      <BrainDumpModal 
        isOpen={showBrainDump} 
        onClose={() => setShowBrainDump(false)} 
        onSave={handleSaveDump} 
      />

      <CelebrationOverlay 
        isActive={celebrating} 
        onComplete={() => setCelebrating(false)} 
        taskLoad={8} // High energy celebration for daily target hit
      />
    </div>
  );
}