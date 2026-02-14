import { motion } from 'motion/react';
import { Coffee, Sparkles, Wind, Eye, Footprints } from 'lucide-react';

interface RecoveryCardProps {
  id: string;
  type?: 'analytical' | 'creative' | 'admin'; // Passed from the preceding task
  duration?: string;
}

export function RecoveryCard({ id, type = 'analytical', duration = '15 min' }: RecoveryCardProps) {
  
  // Adaptive content based on the "Fatigue Source"
  const recoveryDetails = {
    analytical: {
      title: 'Sensory Reset',
      subtitle: 'Look away from screens • 20-20-20 rule',
      icon: <Eye className="w-5 h-5 text-emerald-400" />,
      color: '#10b981',
    },
    creative: {
      title: 'Physical Calibration',
      subtitle: 'Light stretching or a short walk',
      icon: <Footprints className="w-5 h-5 text-emerald-400" />,
      color: '#10b981',
    },
    admin: {
      title: 'Mindfulness Slot',
      subtitle: 'Box breathing • 4-4-4-4 rhythm',
      icon: <Wind className="w-5 h-5 text-emerald-400" />,
      color: '#10b981',
    }
  }[type];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="relative bg-[#020617]/40 backdrop-blur-md rounded-2xl p-5 border border-dashed border-emerald-500/30 overflow-hidden"
    >
      {/* Background Breathing Glow */}
      <motion.div 
        className="absolute inset-0 bg-emerald-500/5 pointer-events-none"
        animate={{ opacity: [0, 0.15, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="flex items-center gap-5 relative z-10">
        {/* Adaptive Icon Container */}
        <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
          {recoveryDetails.icon}
        </div>

        {/* Content Section */}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-0.5">
            <h3 className="text-emerald-400 font-bold text-lg tracking-tight">
              {recoveryDetails.title}
            </h3>
            <Sparkles className="w-3.5 h-3.5 text-emerald-500/50" />
          </div>
          
          <p className="text-slate-500 text-sm font-medium">
            {recoveryDetails.subtitle}
          </p>
        </div>

        {/* Dynamic Metadata */}
        <div className="text-right flex flex-col items-end gap-1">
          <span className="px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">
            {duration}
          </span>
          <span className="text-slate-600 text-[9px] font-bold uppercase tracking-tighter">
            Auto-Guard Active
          </span>
        </div>
      </div>

      {/* Progress Bar (Visual representation of the break duration) */}
      <div className="absolute bottom-0 left-0 h-1 bg-emerald-500/20 w-full overflow-hidden">
        <motion.div 
          className="h-full bg-emerald-500"
          initial={{ x: "-100%" }}
          animate={{ x: "0%" }}
          transition={{ duration: 900, ease: "linear" }} // Example: 15 min (900s)
        />
      </div>
    </motion.div>
  );
}