import { useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Zap, Battery, BatteryLow, BatteryWarning } from 'lucide-react';

interface EnergyReservoirProps {
  energyLevel: number; // 100 = Fresh, 0 = Burnout
  projectedLoss?: number; // How much energy the current task will cost
  onBrainDump: () => void;
}

export function EnergyReservoir({ energyLevel, projectedLoss = 0, onBrainDump }: EnergyReservoirProps) {
  // Memoize status: 100-70 (Optimal), 69-30 (Warning), <30 (Critical)
  const status = useMemo(() => {
    if (energyLevel <= 25) return { 
      color: '#f43f5e', 
      label: 'CRITICAL EXHAUSTION', 
      gradient: 'linear-gradient(90deg, #9f1239, #f43f5e)',
      icon: <BatteryLow className="w-4 h-4" />
    };
    if (energyLevel <= 60) return { 
      color: '#f59e0b', 
      label: 'ENERGY DEPLETING', 
      gradient: 'linear-gradient(90deg, #b45309, #f59e0b)',
      icon: <BatteryWarning className="w-4 h-4" />
    };
    return { 
      color: '#10b981', 
      label: 'COGNITIVE OPTIMAL', 
      gradient: 'linear-gradient(90deg, #065f46, #10b981)',
      icon: <Battery className="w-4 h-4" />
    };
  }, [energyLevel]);

  const isCritical = energyLevel <= 25;
  const projectedLevel = Math.max(0, energyLevel - projectedLoss);

  return (
    <div className="w-full px-8 py-10 bg-[#020617] border-b border-white/5">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="flex items-end justify-between mb-8">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black tracking-[0.3em] uppercase">
              {status.icon}
              System Monitor: <span style={{ color: status.color }}>{status.label}</span>
            </div>
            <h2 className="text-white font-bold text-4xl tracking-tight">
              Mental Bandwidth
            </h2>
          </div>
          
          <div className="flex items-center gap-4">
            <AnimatePresence>
              {isCritical && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center gap-2 px-4 py-2 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-500 font-bold text-xs animate-pulse"
                >
                  <AlertTriangle className="w-4 h-4" />
                  EMERGENCY BRAIN DUMP RECOMMENDED
                </motion.div>
              )}
            </AnimatePresence>
            
            <motion.button
              onClick={onBrainDump}
              className="group relative flex items-center gap-3 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-2xl transition-all shadow-lg shadow-indigo-500/20"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <Zap className="w-4 h-4 text-white fill-white" />
              <span className="text-white font-bold text-sm uppercase tracking-wider">
                Unload Brain
              </span>
            </motion.button>
          </div>
        </div>
        
        {/* Reservoir Container */}
        <div className="relative h-20 bg-slate-900/30 rounded-[1.25rem] p-1.5 border border-white/5 backdrop-blur-xl shadow-2xl">
          
          {/* Projected Loss Bar (The "Ghost" Bar) */}
          <motion.div
            className="absolute top-1.5 bottom-1.5 left-1.5 rounded-xl bg-white/5 border-r border-white/20 border-dashed"
            initial={{ width: 0 }}
            animate={{ width: `${energyLevel}%` }}
            transition={{ type: 'spring', stiffness: 50, damping: 20 }}
          />

          {/* Main Energy Bar */}
          <motion.div
            className="relative h-full rounded-lg overflow-hidden"
            initial={{ width: 0 }}
            animate={{ width: `${projectedLevel}%` }}
            transition={{ type: 'spring', stiffness: 40, damping: 12 }}
            style={{ 
              background: status.gradient,
              boxShadow: `0 0 40px ${status.color}33`
            }}
          >
            {/* Energy Ripples */}
            <motion.div
              className="absolute inset-0 w-[200%]"
              style={{
                background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%)',
              }}
              animate={{ x: ['-100%', '100%'] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
            />
          </motion.div>
          
          {/* Floating Percentage Indicator */}
          <motion.div
            className="absolute top-1/2 -translate-y-1/2 z-20 pointer-events-none"
            animate={{ left: `calc(${projectedLevel}% + 12px)` }}
            transition={{ type: 'spring', stiffness: 40, damping: 12 }}
          >
            <div className="flex items-center gap-2">
               <div className="h-4 w-px bg-white/20" />
               <span className="text-white font-mono font-bold text-lg">
                 {projectedLevel.toFixed(0)}<span className="text-slate-500 text-xs text-[10px] ml-0.5">%</span>
               </span>
            </div>
          </motion.div>

        </div>

        {/* Legend / Metrics */}
        <div className="mt-4 flex justify-between text-[10px] font-bold tracking-widest text-slate-600 uppercase">
           <span>Burnout Zone</span>
           <div className="flex gap-8">
             <span className="flex items-center gap-1.5">
               <div className="w-2 h-2 rounded-full bg-white/10" /> Projected Drain
             </span>
             <span className="flex items-center gap-1.5">
               <div className="w-2 h-2 rounded-full" style={{ backgroundColor: status.color }} /> Available Bandwidth
             </span>
           </div>
        </div>
      </div>
    </div>
  );
}