import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Trophy, Star, Zap, Activity, Brain } from 'lucide-react';

interface DailyTargetProps {
  collectedEnergy: number; // Mental Focus Units earned
  targetEnergy: number;
  floatingBalls: Array<{ id: string; x: number; y: number; type?: 'focus' | 'recovery' }>;
  onBallCollected: (id: string) => void;
}

export function DailyTarget({ collectedEnergy, targetEnergy, floatingBalls, onBallCollected }: DailyTargetProps) {
  const progress = Math.min(100, (collectedEnergy / targetEnergy) * 100);
  const ballCount = Math.floor(collectedEnergy / 10);

  // Dynamic status message based on cognitive progress
  const getStatusMessage = () => {
    if (progress >= 100) return "Peak Cognitive State Achieved";
    if (progress >= 70) return "Flow State Sustained";
    if (progress >= 40) return "Momentum Building";
    return "Initializing Focus...";
  };

  return (
    <div className="relative flex justify-center items-center py-20">
      {/* Floating Energy Balls - Updated with Types */}
      <AnimatePresence>
        {floatingBalls.map((ball) => (
          <motion.div
            key={ball.id}
            className="absolute w-10 h-10 rounded-full pointer-events-none z-50 flex items-center justify-center"
            style={{
              background: ball.type === 'recovery' 
                ? 'radial-gradient(circle, #10b981 0%, #064e3b 100%)' 
                : 'radial-gradient(circle, #9333ea 0%, #4c1d95 100%)',
              boxShadow: ball.type === 'recovery' ? '0 0 25px #10b981' : '0 0 25px #9333ea',
              left: ball.x,
              top: ball.y,
            }}
            initial={{ scale: 0, opacity: 0, y: 0 }}
            animate={{
              y: [-20, -100],
              x: [0, (Math.random() - 0.5) * 40],
              scale: [0, 1.2, 0.8],
              opacity: [0, 1, 0],
            }}
            transition={{ duration: 2, ease: 'easeOut' }}
            onAnimationComplete={() => onBallCollected(ball.id)}
          >
             {ball.type === 'recovery' ? <Activity className="w-4 h-4 text-white" /> : <Zap className="w-4 h-4 text-white" />}
          </motion.div>
        ))}
      </AnimatePresence>

      <motion.div
        className="relative group"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/* Multilayered Cognitive Glow */}
        <motion.div
          className="absolute inset-0 rounded-full blur-3xl"
          style={{ background: 'rgba(147, 51, 234, 0.15)' }}
          animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 3, repeat: Infinity }}
        />

        {/* Header Label */}
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 text-center w-64">
          <div className="flex items-center gap-2 justify-center mb-1">
            <Brain className="w-5 h-5 text-indigo-400" />
            <h3 className="text-white font-bold text-xl tracking-tight">Cognitive Surplus</h3>
          </div>
          <p className="text-slate-500 text-[10px] uppercase tracking-[0.2em] font-bold">{getStatusMessage()}</p>
        </div>

        {/* Circular Progress Engine */}
        <div className="relative">
          <svg width="240" height="240" className="transform -rotate-90">
            <circle cx="120" cy="120" r="100" fill="none" stroke="#1e293b" strokeWidth="4" />
            <motion.circle
              cx="120"
              cy="120"
              r="100"
              fill="none"
              stroke="url(#cogGradient)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 100}
              initial={{ strokeDashoffset: 2 * Math.PI * 100 }}
              animate={{ strokeDashoffset: 2 * Math.PI * 100 * (1 - progress / 100) }}
              transition={{ duration: 1.5, ease: "circOut" }}
            />
            <defs>
              <linearGradient id="cogGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#9333ea" />
              </linearGradient>
            </defs>
          </svg>

          {/* Central Statistics */}
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#020617]/40 rounded-full backdrop-blur-sm m-6 border border-white/5">
            <motion.div
              key={collectedEnergy}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-white font-black text-6xl tracking-tighter"
            >
              {collectedEnergy}
            </motion.div>
            <div className="text-slate-500 text-xs font-bold mt-1">/ {targetEnergy} MFUs</div>
            <div className="mt-2 px-3 py-1 bg-indigo-500/10 rounded-full border border-indigo-500/20">
               <span className="text-indigo-400 text-[10px] font-bold">FLOW_INDEX: {Math.round(progress)}%</span>
            </div>
          </div>
        </div>

        {/* Adaptive Footer Status */}
        <div className="absolute -bottom-14 left-1/2 -translate-x-1/2 whitespace-nowrap">
           <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl transition-all duration-500 ${
             progress > 80 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-800/50 text-slate-400'
           }`}>
             <Star className={`w-4 h-4 ${progress > 80 ? 'fill-emerald-400' : ''}`} />
             <span className="text-sm font-bold tracking-wide">
               {progress >= 100 ? "SYNERGY REACHED" : `${targetEnergy - collectedEnergy} more to target`}
             </span>
           </div>
        </div>
      </motion.div>
    </div>
  );
}