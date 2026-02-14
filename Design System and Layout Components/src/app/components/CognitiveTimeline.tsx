import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TaskCard } from './TaskCard';
import { RecoveryCard } from './RecoveryCard';
import { TaskSuggestionWindow } from './TaskSuggestionWindow';
import { Plus, Sparkles, Clock, Zap, X } from 'lucide-react';
import { userHistoryService } from '../services/userHistory';

interface Task {
  id: string;
  title: string;
  description?: string;
  loadScore: number;
  completed: boolean;
  isRecovery?: boolean;
  type?: 'analytical' | 'creative' | 'admin';
  estimatedTime?: number;
  startedAt?: string; // When user started working on the task
}

interface CognitiveTimelineProps {
  onEnergyChange: (energy: number) => void;
  onTaskComplete: (loadScore: number, position: { x: number; y: number }) => void;
  userId: string;
}

export function CognitiveTimeline({ onEnergyChange, onTaskComplete, userId }: CognitiveTimelineProps) {
  // --- Missing State Variables ---
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newTaskScore, setNewTaskScore] = useState<number | null>(null);
  const [newTaskTime, setNewTaskTime] = useState<number | null>(null);
  const [showInput, setShowInput] = useState(false);

  // 1. CIRCADIAN MULTIPLIER LOGIC
  const getCircadianMultiplier = useCallback(() => {
    const hour = new Date().getHours();
    if (hour >= 9 && hour <= 11) return 0.8; // Peak
    if (hour >= 14 && hour <= 16) return 1.4; // Slump
    if (hour >= 21) return 1.6; // Fatigue
    return 1.0;
  }, []);

  // 2. SCORING ENGINE
  const analyzeTaskContext = (title: string) => {
    const lowTitle = title.toLowerCase();
    const multiplier = getCircadianMultiplier();
    let baseScore = 5;
    let type: 'analytical' | 'creative' | 'admin' = 'admin';

    if (/(logic|math|code|algorithm|debug|analyze|research)/i.test(lowTitle)) {
      baseScore = 8;
      type = 'analytical';
    } else if (/(design|write|create|brainstorm|ideate|art)/i.test(lowTitle)) {
      baseScore = 6;
      type = 'creative';
    }

    return {
      score: Math.min(10, Math.round(baseScore * multiplier)),
      type
    };
  };

  // 3. FATIGUE GUARD (Memoized)
  const tasksWithBreaks = useMemo(() => {
    const result: Task[] = [];
    let rollingLoad = 0;

    tasks.forEach((task, i) => {
      result.push(task);
      if (task.completed) return; // Only calculate load for active tasks
      
      rollingLoad += task.loadScore;

      if (rollingLoad >= 13 || task.loadScore >= 9) {
        // Only insert recovery if the next item isn't already a recovery card
        if (i < tasks.length - 1 && !tasks[i + 1].isRecovery) {
          result.push({
            id: `recovery-${task.id}`,
            title: task.loadScore >= 9 ? 'Deep Recovery' : 'Mental Reset',
            loadScore: 0,
            completed: false,
            isRecovery: true,
            type: task.type // Pass type to suggest specific recovery
          });
          rollingLoad = 0;
        }
      }
    });
    return result;
  }, [tasks]);

  // 4. ENERGY SYNC
  useEffect(() => {
    const activeTasks = tasks.filter(t => !t.completed && !t.isRecovery);
    const currentLoad = activeTasks.reduce((sum, t) => sum + t.loadScore, 0);
    const energyPercentage = Math.max(0, 100 - (currentLoad * 3)); // Adjusted multiplier
    onEnergyChange(energyPercentage);
  }, [tasks, onEnergyChange]);

  // --- Handlers ---
  const handleAddTask = (title?: string, loadScore?: number, type?: 'analytical' | 'creative' | 'admin', estimatedTime?: number) => {
    try {
      const taskTitle = title || newTaskTitle.trim();
      if (!taskTitle) {
        return; // Don't add empty tasks
      }

      let analysis;
      if (title && loadScore && type) {
        // From suggestion window
        analysis = { score: loadScore, type };
      } else if (newTaskScore !== null) {
        // Manual score provided
        const autoAnalysis = analyzeTaskContext(taskTitle);
        analysis = { score: newTaskScore, type: autoAnalysis.type };
      } else {
        // Auto-analyze
        analysis = analyzeTaskContext(taskTitle);
      }
      
      const time = estimatedTime || newTaskTime || (analysis.score * 10);
      
      const newTask: Task = {
        id: Date.now().toString(),
        title: taskTitle,
        description: newTaskDescription.trim() || undefined,
        loadScore: analysis.score,
        type: analysis.type,
        estimatedTime: time,
        completed: false,
      };
      
      // Add task to state
      setTasks(prev => [...prev, newTask]);
      
      // Reset form
      setNewTaskTitle('');
      setNewTaskDescription('');
      setNewTaskScore(null);
      setNewTaskTime(null);
      setShowInput(false);
    } catch (error) {
      console.error('Error adding task:', error);
      // Still reset form even if there's an error
      setNewTaskTitle('');
      setNewTaskDescription('');
      setNewTaskScore(null);
      setNewTaskTime(null);
      setShowInput(false);
    }
  };

  const handleScoreChange = (id: string, newScore: number) => {
    setTasks(prev => prev.map(t => 
      t.id === id 
        ? { ...t, loadScore: newScore, estimatedTime: t.estimatedTime || newScore * 10 }
        : t
    ));
  };

  const handleTimeChange = (id: string, newTime: number) => {
    setTasks(prev => prev.map(t => 
      t.id === id ? { ...t, estimatedTime: newTime } : t
    ));
  };

  const handleToggleComplete = (id: string, event?: React.MouseEvent) => {
    try {
      const task = tasks.find(t => t.id === id);
      if (!task || task.isRecovery) return;

      const completedAt = new Date().toISOString();
      const startedAt = task.startedAt || completedAt; // If not started, use completion time
      
      // Calculate actual time taken
      let actualTime = task.estimatedTime || task.loadScore * 10; // Default to estimated
      if (task.startedAt) {
        const startTime = new Date(task.startedAt).getTime();
        const endTime = new Date(completedAt).getTime();
        actualTime = Math.round((endTime - startTime) / (1000 * 60)); // Convert to minutes
        actualTime = Math.max(1, actualTime); // At least 1 minute
      }

      if (event) {
        const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
        onTaskComplete(task.loadScore, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      }

      // Remove task immediately (do this first so UI updates)
      setTasks(prev => prev.filter(t => t.id !== id));

      // Try to track completion in user history (but don't fail if it doesn't work)
      try {
        userHistoryService.addCompletion(userId, {
          taskId: task.id,
          title: task.title,
          description: task.description,
          loadScore: task.loadScore,
          completedAt,
          startedAt,
          estimatedTime: task.estimatedTime || task.loadScore * 10,
          actualTime,
        });
      } catch (saveError) {
        console.error('Error saving completion to history:', saveError);
        // Continue even if saving fails
      }
    } catch (error) {
      console.error('Error completing task:', error);
      // Don't crash the app, just log the error
    }
  };

  const handleTaskStart = (id: string) => {
    setTasks(prev => prev.map(t => 
      t.id === id && !t.startedAt 
        ? { ...t, startedAt: new Date().toISOString() }
        : t
    ));
  };

  const handleDescriptionChange = (id: string, description: string) => {
    setTasks(prev => prev.map(t => 
      t.id === id ? { ...t, description } : t
    ));
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <div className="flex items-center gap-2 mb-2 text-indigo-400 font-mono text-xs tracking-widest uppercase">
            <Clock className="w-4 h-4" />
            <span>Circadian Multiplier: {getCircadianMultiplier()}x</span>
          </div>
          <h2 className="text-white font-bold text-4xl tracking-tight">Cognitive Timeline</h2>
        </div>
        
        <button 
          onClick={() => setShowInput(true)} 
          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all"
        >
           <Plus className="w-5 h-5" />
           <span>Add Task</span>
        </button>
      </div>

      {/* Suggestion Window */}
      <TaskSuggestionWindow
        tasks={tasks}
        userId={userId}
        onSelectTask={(taskId) => {
          // Scroll to the suggested task
          const taskElement = document.getElementById(`task-${taskId}`);
          if (taskElement) {
            taskElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            // Highlight the task briefly
            taskElement.classList.add('ring-2', 'ring-indigo-500');
            setTimeout(() => {
              taskElement.classList.remove('ring-2', 'ring-indigo-500');
            }, 2000);
          }
        }}
      />

      {/* Input Modal */}
      <AnimatePresence>
        {showInput && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-8 p-6 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl"
          >
            <input 
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
              placeholder="Task Title"
              className="w-full bg-transparent text-white text-xl outline-none mb-3"
              autoFocus
            />
            <textarea
              value={newTaskDescription}
              onChange={(e) => setNewTaskDescription(e.target.value)}
              placeholder="Add description (optional)..."
              rows={3}
              className="w-full bg-slate-800/50 border border-white/10 rounded-lg text-white placeholder-slate-500 p-3 mb-4 resize-none outline-none focus:border-indigo-500"
            />
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-slate-400 text-sm mb-2 block">Load Score (1-10)</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={newTaskScore || ''}
                  onChange={(e) => setNewTaskScore(e.target.value ? Number(e.target.value) : null)}
                  placeholder="Auto"
                  className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded-lg text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 text-sm mb-2 block">Time (minutes)</label>
                <input
                  type="number"
                  min="1"
                  value={newTaskTime || ''}
                  onChange={(e) => setNewTaskTime(e.target.value ? Number(e.target.value) : null)}
                  placeholder="Auto (score × 10)"
                  className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded-lg text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button 
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowInput(false);
                  setNewTaskTitle('');
                  setNewTaskDescription('');
                  setNewTaskScore(null);
                  setNewTaskTime(null);
                }} 
                className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button 
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleAddTask();
                }} 
                className="px-6 py-2 bg-white text-slate-900 rounded-lg font-bold hover:bg-slate-100 transition-colors"
              >
                Schedule
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Timeline Display */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {tasksWithBreaks.map((task) => (
            <motion.div key={task.id} id={`task-${task.id}`} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {task.isRecovery ? (
                <RecoveryCard id={task.id} type={task.type} />
              ) : (
                <TaskCard
                  id={task.id}
                  title={task.title}
                  description={task.description}
                  loadScore={task.loadScore}
                  completed={task.completed}
                  type={task.type}
                  estimatedTime={task.estimatedTime}
                  startedAt={task.startedAt}
                  onToggleComplete={handleToggleComplete}
                  onScoreChange={handleScoreChange}
                  onTimeChange={handleTimeChange}
                  onStartTask={handleTaskStart}
                  onDescriptionChange={handleDescriptionChange}
                />
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}