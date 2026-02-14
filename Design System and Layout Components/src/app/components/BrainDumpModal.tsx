import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Zap, Brain, Activity, Leaf } from 'lucide-react';

interface BrainDumpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (thought: string, metadata: { load: number; type: 'task' | 'note' }) => void;
}

export function BrainDumpModal({ isOpen, onClose, onSave }: BrainDumpModalProps) {
  const [thoughts, setThoughts] = useState('');
  const [estimatedLoad, setEstimatedLoad] = useState(0);

  // Simple heuristic to show the user their "Mental Weight" in real-time
  useEffect(() => {
    const wordCount = thoughts.trim().split(/\s+/).length;
    const hasUrgentWords = /now|today|urgent|must|deadline/i.test(thoughts);
    const load = Math.min(10, Math.ceil(wordCount / 5) + (hasUrgentWords ? 3 : 0));
    setEstimatedLoad(thoughts ? load : 0);
  }, [thoughts]);

  const handleSave = () => {
    if (thoughts.trim()) {
      // Logic: If it contains verbs like "do" or "finish", it's a task. Otherwise, a note.
      const isTask = /do|finish|complete|study|write|build/i.test(thoughts);
      onSave(thoughts.trim(), { 
        load: estimatedLoad, 
        type: isTask ? 'task' : 'note' 
      });
      setThoughts('');
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#020617]/80 backdrop-blur-md z-50"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-[#0f172a] border border-[#1e293b] rounded-2xl shadow-2xl z-50 p-8"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors duration-500 ${
                  estimatedLoad > 7 ? 'bg-rose-500/20 text-rose-500' : 'bg-indigo-500/20 text-indigo-400'
                }`}>
                  {estimatedLoad > 7 ? <Activity className="w-6 h-6" /> : <Brain className="w-6 h-6" />}
                </div>
                <div>
                  <h2 className="text-white font-bold text-2xl tracking-tight">Unload Your Mind</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs font-medium uppercase tracking-wider px-2 py-0.5 rounded-full ${
                       estimatedLoad > 7 ? 'bg-rose-500/10 text-rose-400' : 'bg-indigo-500/10 text-indigo-400'
                    }`}>
                      Estimated Load: {estimatedLoad}/10
                    </span>
                  </div>
                </div>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors text-slate-400">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="relative">
              <textarea
                value={thoughts}
                onChange={(e) => setThoughts(e.target.value)}
                placeholder="Type everything on your mind... the scheduler will handle the complexity."
                className="w-full h-64 bg-[#020617] border border-[#1e293b] rounded-xl p-5 text-lg text-slate-200 resize-none outline-none focus:border-indigo-500/50 transition-all placeholder:text-slate-600"
                autoFocus
              />
              
              {/* Floating Brain-Aware Indicator */}
              <div className="absolute bottom-4 right-4 flex items-center gap-2 text-xs text-slate-500 font-mono">
                <Zap className={`w-3 h-3 ${estimatedLoad > 5 ? 'text-yellow-400 fill-yellow-400' : ''}`} />
                COGNITIVE_SENSE_ACTIVE
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mt-8">
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSave} 
                className="flex-[2] flex items-center justify-center gap-2 px-6 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-lg shadow-lg shadow-indigo-500/20 transition-all"
              >
                <Leaf className="w-5 h-5" />
                Commit & Decelerate
              </motion.button>
              <button 
                onClick={onClose} 
                className="flex-1 px-6 py-4 bg-[#1e293b] hover:bg-[#334155] text-slate-300 rounded-xl font-semibold transition-colors"
              >
                Just Close
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}