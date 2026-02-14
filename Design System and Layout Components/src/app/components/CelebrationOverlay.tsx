import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Star, Sparkles, Zap, Award, Crown, PartyPopper, BatteryCharging } from 'lucide-react';
import { useEffect, useState } from 'react';

interface CelebrationOverlayProps {
  isActive: boolean;
  onComplete: () => void;
  taskLoad?: number; // New prop: How intense was the task?
}

interface CelebrationBall {
  id: string;
  x: number;
  y: number;
  color: string;
  size: number;
  delay: number;
}

export function CelebrationOverlay({ isActive, onComplete, taskLoad = 5 }: CelebrationOverlayProps) {
  const [balls, setBalls] = useState<CelebrationBall[]>([]);

  // Scaling factors based on task intensity
  const intensityMultiplier = taskLoad / 5; // 10 load = 2x particles
  const particleCount = Math.floor(30 * intensityMultiplier);

  useEffect(() => {
    if (isActive) {
      const newBalls: CelebrationBall[] = [];
      // If load is high, use "Power" colors. If low, use "Zen" colors.
      const colors = taskLoad > 7 
        ? ['rgba(147, 51, 234, 0.8)', 'rgba(234, 179, 8, 0.8)', 'rgba(255, 255, 255, 0.9)'] 
        : ['rgba(16, 185, 129, 0.8)', 'rgba(59, 130, 246, 0.8)', 'rgba(255, 255, 255, 0.9)'];

      for (let i = 0; i < particleCount; i++) {
        newBalls.push({
          id: `celebration-${i}`,
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: (15 + Math.random() * 25) * intensityMultiplier,
          delay: Math.random() * 0.5,
        });
      }

      setBalls(newBalls);

      const timer = setTimeout(() => {
        setBalls([]);
        onComplete();
      }, 3500);

      return () => clearTimeout(timer);
    }
  }, [isActive, onComplete, taskLoad, particleCount, intensityMultiplier]);

  if (!isActive) return null;

  return (
    <AnimatePresence>
      {isActive && (
        <>
          {/* Dynamic Background Glow based on Task Load */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] pointer-events-none"
            style={{
              background: taskLoad > 7 
                ? 'radial-gradient(circle at center, rgba(147, 51, 234, 0.3) 0%, transparent 70%)'
                : 'radial-gradient(circle at center, rgba(16, 185, 129, 0.2) 0%, transparent 70%)',
            }}
          />

          {/* Victory Card */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 50 }}
            animate={{ 
              scale: [0.8, 1.05, 1], 
              opacity: [0, 1, 1, 0],
              y: [50, 0, 0, -20],
            }}
            transition={{ duration: 3.2, times: [0, 0.2, 0.8, 1] }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[101] pointer-events-none w-full max-w-md"
          >
            <div className="relative bg-[#0f172a] p-8 rounded-[2rem] shadow-2xl border border-white/10 overflow-hidden text-center">
              {/* Animated Inner Shine */}
              <motion.div 
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12"
              />

              <div className="flex justify-center gap-3 mb-4">
                {taskLoad > 7 ? <Crown className="w-10 h-10 text-yellow-400" /> : <BatteryCharging className="w-10 h-10 text-emerald-400" />}
              </div>

              <h1 className="text-white font-black text-5xl mb-2 tracking-tight">
                {taskLoad > 7 ? 'ELITE FOCUS' : 'TASK DONE'}
              </h1>
              <p className="text-slate-400 text-lg font-medium">
                {taskLoad > 7 
                  ? "You conquered a high-load peak!" 
                  : "Steady progress builds the mind."}
              </p>
              
              <div className="mt-6 py-2 px-4 bg-white/5 rounded-full inline-flex items-center gap-2 border border-white/5">
                <Zap className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                <span className="text-white font-bold">+{taskLoad * 10} Focus XP</span>
              </div>
            </div>
          </motion.div>

          {/* Energy Particles: Now imploding toward the center card to represent "Recollecting Focus" */}
          {balls.map((ball) => (
            <motion.div
              key={ball.id}
              className="fixed rounded-full pointer-events-none z-[100] blur-[2px]"
              style={{
                width: ball.size,
                height: ball.size,
                left: ball.x,
                top: ball.y,
                backgroundColor: ball.color,
                boxShadow: `0 0 20px ${ball.color}`,
              }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{
                scale: [0, 1, 0.5, 0],
                opacity: [0, 1, 0.8, 0],
                x: [0, (window.innerWidth / 2 - ball.x) * 0.9],
                y: [0, (window.innerHeight / 2 - ball.y) * 0.9],
              }}
              transition={{
                duration: 2.5,
                delay: ball.delay,
                ease: [0.23, 1, 0.32, 1],
              }}
            />
          ))}
        </>
      )}
    </AnimatePresence>
  );
}