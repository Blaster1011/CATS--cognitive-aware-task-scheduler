import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lightbulb, X, Clock, TrendingUp, Brain } from 'lucide-react';
import { userHistoryService, TaskCompletion } from '../services/userHistory';

interface Task {
  id: string;
  title: string;
  loadScore: number;
  completed: boolean;
  isRecovery?: boolean;
  type?: 'analytical' | 'creative' | 'admin';
  estimatedTime?: number;
}

interface TaskSuggestionWindowProps {
  tasks: Task[];
  userId: string;
  onSelectTask: (taskId: string) => void;
}

export function TaskSuggestionWindow({ tasks, userId, onSelectTask }: TaskSuggestionWindowProps) {
  const [suggestion, setSuggestion] = useState<{
    taskId: string;
    title: string;
    loadScore: number;
    type: 'analytical' | 'creative' | 'admin';
    reason: string;
    estimatedTime: number;
  } | null>(null);

  // Generate suggestion from available tasks
  const generateSuggestion = useMemo(() => {
    const availableTasks = tasks.filter(t => !t.completed && !t.isRecovery);
    
    if (availableTasks.length === 0) {
      return null;
    }
    
    const now = new Date();
    const currentHour = now.getHours();
    const preferences = userHistoryService.getPreferences(userId);
    const recentCompletions = userHistoryService.getRecentCompletions(userId, 6);
    
    // Calculate recent task difficulty
    const recentScores = recentCompletions.map(c => c.loadScore);
    const avgRecentScore = recentScores.length > 0
      ? recentScores.reduce((sum, s) => sum + s, 0) / recentScores.length
      : 0;
    
    // Count consecutive hard tasks completed
    const consecutiveHardTasks = recentScores.filter(s => s >= 7).length;
    
    // Determine what type of task to suggest
    let targetScore: number;
    let reason: string;
    
    // If user has been doing hard tasks continuously, suggest a break
    if (consecutiveHardTasks >= 2 || avgRecentScore >= 7) {
      targetScore = Math.max(1, Math.min(4, Math.round(preferences.dailyAverageScore * 0.5) || 3));
      reason = 'Take a mental break with a lighter task';
    } else {
      // Suggest based on time of day and user's historical performance
      const avgScoreForTime = userHistoryService.getAverageScoreForTime(userId, currentHour);
      
      if (currentHour >= 6 && currentHour < 12) {
        // Morning: Suggest harder tasks if user performs well
        targetScore = avgScoreForTime > 0 
          ? Math.min(10, Math.round(avgScoreForTime * 1.2) || 7)
          : 7;
        reason = 'Morning peak - tackle challenging work';
      } else if (currentHour >= 12 && currentHour < 18) {
        // Afternoon: Moderate tasks
        targetScore = avgScoreForTime > 0
          ? Math.min(8, Math.round(avgScoreForTime) || 5)
          : 5;
        reason = 'Afternoon focus - balanced workload';
      } else if (currentHour >= 18 && currentHour < 22) {
        // Evening: Lighter tasks
        targetScore = avgScoreForTime > 0
          ? Math.max(2, Math.min(6, Math.round(avgScoreForTime * 0.8) || 4))
          : 4;
        reason = 'Evening wind-down - lighter cognitive load';
      } else {
        // Night: Very light tasks
        targetScore = Math.max(1, Math.min(4, Math.round(avgScoreForTime * 0.6) || 2));
        reason = 'Night time - minimal cognitive effort';
      }
    }
    
    // Find the best matching task from available tasks
    // Prefer tasks that match the target score, or closest to it
    const scoredTasks = availableTasks.map(task => ({
      task,
      scoreDiff: Math.abs(task.loadScore - targetScore),
    }));
    
    scoredTasks.sort((a, b) => a.scoreDiff - b.scoreDiff);
    
    const suggestedTask = scoredTasks[0].task;
    
    return {
      taskId: suggestedTask.id,
      title: suggestedTask.title,
      loadScore: suggestedTask.loadScore,
      type: suggestedTask.type || 'admin',
      reason,
      estimatedTime: suggestedTask.estimatedTime || suggestedTask.loadScore * 10,
    };
  }, [tasks, userId]);

  useEffect(() => {
    setSuggestion(generateSuggestion);
  }, [generateSuggestion]);

  if (!suggestion) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative z-30 mb-6"
    >
      <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 rounded-2xl p-6 backdrop-blur-sm shadow-xl">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-indigo-500/20 rounded-xl">
            <Lightbulb className="w-6 h-6 text-indigo-400" />
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-white font-bold text-lg">Smart Suggestion</h3>
              <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-400 text-xs font-bold rounded">
                AI RECOMMENDED
              </span>
            </div>
            
            <p className="text-slate-300 font-semibold mb-2">{suggestion.title}</p>
            <p className="text-slate-400 text-sm mb-4">{suggestion.reason}</p>
            
            <div className="flex items-center gap-4 text-xs mb-4">
              <div className="flex items-center gap-1.5 text-slate-400">
                <Brain className="w-4 h-4" />
                <span>Load: <span className="text-white font-bold">{suggestion.loadScore}/10</span></span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-400">
                <Clock className="w-4 h-4" />
                <span>Est: <span className="text-white font-bold">{suggestion.estimatedTime} min</span></span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-400">
                <TrendingUp className="w-4 h-4" />
                <span className="capitalize">{suggestion.type}</span>
              </div>
            </div>
            
            <button
              onClick={() => {
                onSelectTask(suggestion.taskId);
              }}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold text-sm transition-colors"
            >
              Focus on This Task
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

