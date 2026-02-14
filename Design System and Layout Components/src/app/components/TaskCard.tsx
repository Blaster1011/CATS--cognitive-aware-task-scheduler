import { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Circle, Zap, Brain, ChevronRight, Edit2, Clock, Save, X, Play, FileText } from 'lucide-react';

interface TaskCardProps {
  id: string;
  title: string;
  description?: string;
  loadScore: number;
  completed: boolean;
  type?: 'analytical' | 'creative' | 'admin';
  estimatedTime?: number;
  startedAt?: string;
  onToggleComplete: (id: string, event?: React.MouseEvent) => void;
  onScoreChange?: (id: string, newScore: number) => void;
  onTimeChange?: (id: string, newTime: number) => void;
  onStartTask?: (id: string) => void;
  onDescriptionChange?: (id: string, description: string) => void;
  onRemove?: () => void;
}

export function TaskCard({
  id,
  title,
  description,
  loadScore,
  completed,
  type = 'analytical',
  estimatedTime,
  startedAt,
  onToggleComplete,
  onScoreChange,
  onTimeChange,
  onStartTask,
  onDescriptionChange,
  onRemove,
}: TaskCardProps) {
  const [isEditingScore, setIsEditingScore] = useState(false);
  const [isEditingTime, setIsEditingTime] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [editScore, setEditScore] = useState(loadScore);
  const [editTime, setEditTime] = useState(estimatedTime || loadScore * 10);
  const [editDescription, setEditDescription] = useState(description || '');
  
  // Logic: High load tasks get a "Heavy" glow, low load get a "Soft" glow
  const getCognitiveStyle = (score: number) => {
    if (score >= 8) return { color: '#f43f5e', shadow: 'rgba(244, 63, 94, 0.2)', label: 'CRITICAL LOAD' };
    if (score >= 6) return { color: '#9333ea', shadow: 'rgba(147, 51, 234, 0.2)', label: 'DEEP WORK' };
    if (score >= 4) return { color: '#3b82f6', shadow: 'rgba(59, 130, 246, 0.2)', label: 'CORE TASK' };
    return { color: '#10b981', shadow: 'rgba(16, 185, 129, 0.2)', label: 'SHALLOW WORK' };
  };

  const style = getCognitiveStyle(loadScore);
  const displayTime = estimatedTime || loadScore * 10;

  const handleScoreSave = () => {
    if (editScore >= 1 && editScore <= 10 && onScoreChange) {
      onScoreChange(id, editScore);
    }
    setIsEditingScore(false);
  };

  const handleTimeSave = () => {
    if (editTime >= 1 && onTimeChange) {
      onTimeChange(id, editTime);
    }
    setIsEditingTime(false);
  };

  const handleDescriptionSave = () => {
    if (onDescriptionChange) {
      onDescriptionChange(id, editDescription);
    }
    setIsEditingDescription(false);
  };

  const handleStart = () => {
    if (onStartTask && !startedAt) {
      onStartTask(id);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ 
        opacity: completed ? 0.4 : 1, 
        scale: completed ? 0.98 : 1,
        borderLeftColor: style.color 
      }}
      whileHover={{ x: completed ? 0 : 4, backgroundColor: '#1e293b' }}
      className="group relative bg-[#0f172a]/60 border border-white/5 rounded-2xl p-5 backdrop-blur-sm transition-all overflow-hidden"
      style={{
        borderLeftWidth: '6px',
        boxShadow: !completed ? `0 10px 30px -10px ${style.shadow}` : 'none'
      }}
    >
      {/* Background Icon Watermark */}
      <div className="absolute -right-4 -bottom-4 opacity-[0.03] rotate-12">
        {loadScore >= 6 ? <Brain size={120} /> : <Zap size={120} />}
      </div>

      <div className="flex items-start gap-4 relative z-10">
        {/* Interaction Zone */}
        <button
          onClick={(e) => onToggleComplete(id, e)}
          className="mt-1 flex-shrink-0 transition-transform active:scale-90"
        >
          {completed ? (
            <CheckCircle2 className="w-7 h-7 text-emerald-500 fill-emerald-500/10" />
          ) : (
            <div className="relative group/circle">
               <Circle className="w-7 h-7 text-slate-700 group-hover/circle:text-indigo-500 transition-colors" />
               <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/circle:opacity-100">
                 <div className="w-2 h-2 bg-indigo-500 rounded-full" />
               </div>
            </div>
          )}
        </button>

        {/* Text Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span 
              className="text-[10px] font-black uppercase tracking-[0.2em]"
              style={{ color: style.color }}
            >
              {style.label}
            </span>
            
            <div className="flex items-center gap-2">
              {isEditingScore ? (
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={editScore}
                    onChange={(e) => setEditScore(Number(e.target.value))}
                    className="w-12 px-1 py-0.5 bg-slate-800 border border-indigo-500 rounded text-white text-[10px] font-bold text-center"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleScoreSave();
                      if (e.key === 'Escape') setIsEditingScore(false);
                    }}
                  />
                  <button
                    onClick={handleScoreSave}
                    className="p-0.5 hover:bg-indigo-500/20 rounded"
                  >
                    <Save className="w-3 h-3 text-indigo-400" />
                  </button>
                  <button
                    onClick={() => setIsEditingScore(false)}
                    className="p-0.5 hover:bg-red-500/20 rounded"
                  >
                    <X className="w-3 h-3 text-red-400" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white/5 rounded-md border border-white/5 group/score">
                  <span className="text-slate-500 text-[9px] font-bold">COST:</span>
                  <span className="text-white font-mono text-[10px] font-bold">{loadScore}/10</span>
                  {!completed && onScoreChange && (
                    <button
                      onClick={() => setIsEditingScore(true)}
                      className="opacity-0 group-hover/score:opacity-100 ml-1 p-0.5 hover:bg-white/10 rounded transition-opacity"
                    >
                      <Edit2 className="w-3 h-3 text-slate-400" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          <h3
            className={`text-lg font-bold leading-tight transition-all duration-300 ${
              completed ? 'text-slate-600 line-through' : 'text-slate-200'
            }`}
          >
            {title}
          </h3>

          {/* Description */}
          {isEditingDescription ? (
            <div className="mt-2">
              <textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="Add description..."
                rows={2}
                className="w-full bg-slate-800/50 border border-indigo-500 rounded-lg text-white placeholder-slate-500 p-2 text-sm resize-none outline-none"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.ctrlKey) handleDescriptionSave();
                  if (e.key === 'Escape') setIsEditingDescription(false);
                }}
              />
              <div className="flex items-center gap-2 mt-1">
                <button
                  onClick={handleDescriptionSave}
                  className="p-1 hover:bg-indigo-500/20 rounded"
                >
                  <Save className="w-3 h-3 text-indigo-400" />
                </button>
                <button
                  onClick={() => setIsEditingDescription(false)}
                  className="p-1 hover:bg-red-500/20 rounded"
                >
                  <X className="w-3 h-3 text-red-400" />
                </button>
                <span className="text-xs text-slate-500">Ctrl+Enter to save</span>
              </div>
            </div>
          ) : (
            <div className="mt-2 group/desc">
              {description ? (
                <p className="text-slate-400 text-sm">{description}</p>
              ) : (
                <button
                  onClick={() => setIsEditingDescription(true)}
                  className="text-slate-600 hover:text-slate-400 text-sm flex items-center gap-1 opacity-0 group-hover/desc:opacity-100 transition-opacity"
                >
                  <FileText className="w-3 h-3" />
                  Add description
                </button>
              )}
              {!completed && onDescriptionChange && (
                <button
                  onClick={() => setIsEditingDescription(true)}
                  className="ml-2 opacity-0 group-hover/desc:opacity-100 p-0.5 hover:bg-white/10 rounded transition-opacity"
                >
                  <Edit2 className="w-3 h-3 text-slate-400" />
                </button>
              )}
            </div>
          )}

          {/* Start Task Button */}
          {!completed && !startedAt && onStartTask && (
            <button
              onClick={handleStart}
              className="mt-3 flex items-center gap-2 px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 rounded-lg text-xs font-semibold transition-colors"
            >
              <Play className="w-3 h-3" />
              Start Task
            </button>
          )}
          
          {startedAt && !completed && (
            <div className="mt-2 text-xs text-slate-500 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Started {new Date(startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          )}

          <div className="mt-4 flex items-center gap-4">
             <div className="flex items-center gap-1 text-slate-500 text-[11px] font-medium italic">
                <ChevronRight className="w-3 h-3 text-slate-700" />
                {type} energy required
             </div>
             
             {isEditingTime ? (
               <div className="flex items-center gap-1">
                 <Clock className="w-3 h-3 text-slate-500" />
                 <input
                   type="number"
                   min="1"
                   value={editTime}
                   onChange={(e) => setEditTime(Number(e.target.value))}
                   className="w-16 px-1 py-0.5 bg-slate-800 border border-indigo-500 rounded text-white text-[10px] font-bold text-center"
                   autoFocus
                   onKeyDown={(e) => {
                     if (e.key === 'Enter') handleTimeSave();
                     if (e.key === 'Escape') setIsEditingTime(false);
                   }}
                 />
                 <span className="text-slate-500 text-[10px]">min</span>
                 <button
                   onClick={handleTimeSave}
                   className="p-0.5 hover:bg-indigo-500/20 rounded ml-1"
                 >
                   <Save className="w-3 h-3 text-indigo-400" />
                 </button>
                 <button
                   onClick={() => setIsEditingTime(false)}
                   className="p-0.5 hover:bg-red-500/20 rounded"
                 >
                   <X className="w-3 h-3 text-red-400" />
                 </button>
               </div>
             ) : (
               <div className="flex items-center gap-1 text-slate-500 text-[11px] font-medium group/time">
                 <Clock className="w-3 h-3 text-slate-500" />
                 <span>{displayTime} min</span>
                 {!completed && onTimeChange && (
                   <button
                     onClick={() => setIsEditingTime(true)}
                     className="opacity-0 group-hover/time:opacity-100 ml-1 p-0.5 hover:bg-white/10 rounded transition-opacity"
                   >
                     <Edit2 className="w-3 h-3 text-slate-400" />
                   </button>
                 )}
               </div>
             )}
          </div>
        </div>
      </div>

      {/* Completion Progress Overlay */}
      {completed && (
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: '100%' }}
          className="absolute bottom-0 left-0 h-1 bg-emerald-500/30"
        />
      )}
    </motion.div>
  );
}