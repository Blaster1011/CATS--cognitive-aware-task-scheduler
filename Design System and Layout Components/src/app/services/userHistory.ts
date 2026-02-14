// User history service to track task completions
export interface TaskCompletion {
  id: string;
  taskId: string;
  title: string;
  description?: string;
  loadScore: number;
  completedAt: string; // ISO timestamp
  startedAt?: string; // ISO timestamp when task was started
  hourOfDay: number; // 0-23
  estimatedTime: number; // in minutes
  actualTime: number; // in minutes (actual time taken)
}

export interface DailyStats {
  date: string; // YYYY-MM-DD
  totalTasks: number;
  totalTime: number; // minutes
  averageScore: number;
  simpleTasks: number; // score 1-3
  mediumTasks: number; // score 4-6
  hardTasks: number; // score 7-10
  hardWorkHours: number[]; // hours when hard work (>=7) was done
  consistency: number; // streak days
}

export interface UserHistory {
  userId: string;
  completions: TaskCompletion[];
  dailyStats: DailyStats[];
  preferences: {
    morningPeak: number; // Average score in morning (6-12)
    afternoonPeak: number; // Average score in afternoon (12-18)
    eveningPeak: number; // Average score in evening (18-24)
    nightPeak: number; // Average score at night (0-6)
    dailyAverageTasks: number;
    dailyAverageTime: number;
    dailyAverageScore: number;
    simpleTaskRatio: number; // percentage
    mediumTaskRatio: number; // percentage
    hardTaskRatio: number; // percentage
    preferredHardWorkHours: number[]; // hours when user typically does hard work
  };
}

class UserHistoryService {
  private storageKey = 'cognitive_timeline_history';

  // Get user history from localStorage
  getHistory(userId: string): UserHistory {
    const stored = localStorage.getItem(`${this.storageKey}_${userId}`);
    if (stored) {
      return JSON.parse(stored);
    }
    return {
      userId,
      completions: [],
      dailyStats: [],
      preferences: {
        morningPeak: 0,
        afternoonPeak: 0,
        eveningPeak: 0,
        nightPeak: 0,
        dailyAverageTasks: 0,
        dailyAverageTime: 0,
        dailyAverageScore: 0,
        simpleTaskRatio: 0,
        mediumTaskRatio: 0,
        hardTaskRatio: 0,
        preferredHardWorkHours: [],
      },
    };
  }

  // Save user history to localStorage
  saveHistory(history: UserHistory): void {
    localStorage.setItem(`${this.storageKey}_${history.userId}`, JSON.stringify(history));
  }

  // Add a task completion
  addCompletion(userId: string, completion: Omit<TaskCompletion, 'id' | 'hourOfDay'>): void {
    try {
      if (!userId) {
        console.warn('Cannot save completion: userId is missing');
        return;
      }

      const history = this.getHistory(userId);
      const hourOfDay = new Date(completion.completedAt).getHours();
      const date = new Date(completion.completedAt).toISOString().split('T')[0]; // YYYY-MM-DD
      
      const newCompletion: TaskCompletion = {
        ...completion,
        id: `completion_${Date.now()}_${Math.random()}`,
        hourOfDay,
        actualTime: completion.actualTime || completion.estimatedTime || completion.loadScore * 10, // Ensure actualTime is set
      };

      history.completions.push(newCompletion);
      
      // Update daily stats
      this.updateDailyStats(history, date, newCompletion);
      
      // Update preferences based on recent completions (last 30 days)
      this.updatePreferences(history);
      
      this.saveHistory(history);
    } catch (error) {
      console.error('Error adding completion to history:', error);
      // Don't throw - just log the error so the app doesn't crash
    }
  }

  // Update daily statistics
  private updateDailyStats(history: UserHistory, date: string, completion: TaskCompletion): void {
    let dayStats = history.dailyStats.find(s => s.date === date);
    
    if (!dayStats) {
      dayStats = {
        date,
        totalTasks: 0,
        totalTime: 0,
        averageScore: 0,
        simpleTasks: 0,
        mediumTasks: 0,
        hardTasks: 0,
        hardWorkHours: [],
        consistency: 0,
      };
      history.dailyStats.push(dayStats);
    }
    
    dayStats.totalTasks++;
    dayStats.totalTime += completion.actualTime || completion.estimatedTime || completion.loadScore * 10;
    
    const allDayCompletions = history.completions.filter(c => 
      new Date(c.completedAt).toISOString().split('T')[0] === date
    );
    
    if (allDayCompletions.length > 0) {
      dayStats.averageScore = allDayCompletions.reduce((sum, c) => sum + c.loadScore, 0) / allDayCompletions.length;
    }
    
    // Categorize tasks
    if (completion.loadScore <= 3) {
      dayStats.simpleTasks++;
    } else if (completion.loadScore <= 6) {
      dayStats.mediumTasks++;
    } else {
      dayStats.hardTasks++;
      const completionHour = new Date(completion.completedAt).getHours();
      if (!dayStats.hardWorkHours.includes(completionHour)) {
        dayStats.hardWorkHours.push(completionHour);
      }
    }
    
    // Calculate consistency (consecutive days with at least 1 task)
    this.calculateConsistency(history);
  }

  // Calculate consistency streak
  private calculateConsistency(history: UserHistory): void {
    const sortedDates = [...new Set(history.dailyStats.map(s => s.date))].sort();
    let streak = 0;
    const today = new Date().toISOString().split('T')[0];
    
    for (let i = sortedDates.length - 1; i >= 0; i--) {
      const date = sortedDates[i];
      const stats = history.dailyStats.find(s => s.date === date);
      if (stats && stats.totalTasks > 0) {
        streak++;
      } else {
        break;
      }
    }
    
    // Update consistency for today
    const todayStats = history.dailyStats.find(s => s.date === today);
    if (todayStats) {
      todayStats.consistency = streak;
    }
  }

  // Update user preferences based on completion history
  private updatePreferences(history: UserHistory): void {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentCompletions = history.completions.filter(
      c => new Date(c.completedAt) >= thirtyDaysAgo
    );

    const morning = recentCompletions.filter(c => c.hourOfDay >= 6 && c.hourOfDay < 12);
    const afternoon = recentCompletions.filter(c => c.hourOfDay >= 12 && c.hourOfDay < 18);
    const evening = recentCompletions.filter(c => c.hourOfDay >= 18 && c.hourOfDay < 24);
    const night = recentCompletions.filter(c => c.hourOfDay >= 0 && c.hourOfDay < 6);

    history.preferences.morningPeak = morning.length > 0
      ? morning.reduce((sum, c) => sum + c.loadScore, 0) / morning.length
      : 0;
    history.preferences.afternoonPeak = afternoon.length > 0
      ? afternoon.reduce((sum, c) => sum + c.loadScore, 0) / afternoon.length
      : 0;
    history.preferences.eveningPeak = evening.length > 0
      ? evening.reduce((sum, c) => sum + c.loadScore, 0) / evening.length
      : 0;
    history.preferences.nightPeak = night.length > 0
      ? night.reduce((sum, c) => sum + c.loadScore, 0) / night.length
      : 0;

    // Calculate daily averages
    const recentDays = history.dailyStats.filter(s => new Date(s.date) >= thirtyDaysAgo);
    if (recentDays.length > 0) {
      history.preferences.dailyAverageTasks = 
        recentDays.reduce((sum, d) => sum + d.totalTasks, 0) / recentDays.length;
      history.preferences.dailyAverageTime = 
        recentDays.reduce((sum, d) => sum + d.totalTime, 0) / recentDays.length;
      history.preferences.dailyAverageScore = 
        recentDays.reduce((sum, d) => sum + d.averageScore, 0) / recentDays.length;
      
      const totalTasks = recentCompletions.length;
      if (totalTasks > 0) {
        history.preferences.simpleTaskRatio = 
          (recentCompletions.filter(c => c.loadScore <= 3).length / totalTasks) * 100;
        history.preferences.mediumTaskRatio = 
          (recentCompletions.filter(c => c.loadScore > 3 && c.loadScore <= 6).length / totalTasks) * 100;
        history.preferences.hardTaskRatio = 
          (recentCompletions.filter(c => c.loadScore > 6).length / totalTasks) * 100;
      }
      
      // Find preferred hard work hours (hours when hard work is most common)
      const hardWorkHours = recentCompletions
        .filter(c => c.loadScore >= 7)
        .map(c => c.hourOfDay);
      
      const hourFrequency = new Map<number, number>();
      hardWorkHours.forEach(hour => {
        hourFrequency.set(hour, (hourFrequency.get(hour) || 0) + 1);
      });
      
      history.preferences.preferredHardWorkHours = Array.from(hourFrequency.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([hour]) => hour);
    }
  }

  // Get recent task completions (for suggestion algorithm)
  getRecentCompletions(userId: string, hours: number = 24): TaskCompletion[] {
    const history = this.getHistory(userId);
    const cutoff = new Date();
    cutoff.setHours(cutoff.getHours() - hours);
    
    return history.completions.filter(
      c => new Date(c.completedAt) >= cutoff
    );
  }

  // Get average score for current time period
  getAverageScoreForTime(userId: string, hour: number): number {
    const history = this.getHistory(userId);
    
    if (hour >= 6 && hour < 12) return history.preferences.morningPeak;
    if (hour >= 12 && hour < 18) return history.preferences.afternoonPeak;
    if (hour >= 18 && hour < 24) return history.preferences.eveningPeak;
    return history.preferences.nightPeak;
  }

  // Get daily stats for reports
  getDailyStats(userId: string, days: number = 30): DailyStats[] {
    const history = this.getHistory(userId);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    
    return history.dailyStats
      .filter(s => new Date(s.date) >= cutoff)
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  // Get user preferences
  getPreferences(userId: string) {
    const history = this.getHistory(userId);
    return history.preferences;
  }

  // Get all completions for reports
  getCompletions(userId: string, days: number = 30): TaskCompletion[] {
    const history = this.getHistory(userId);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    
    return history.completions
      .filter(c => new Date(c.completedAt) >= cutoff)
      .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime());
  }

  // Get completion time distribution by hour
  getCompletionTimeDistribution(userId: string, days: number = 30): Array<{ hour: number; count: number; avgDifficulty: number; avgActualTime: number }> {
    const completions = this.getCompletions(userId, days);
    const hourMap = new Map<number, { count: number; totalDifficulty: number; totalActualTime: number }>();
    
    // Initialize all 24 hours
    for (let i = 0; i < 24; i++) {
      hourMap.set(i, { count: 0, totalDifficulty: 0, totalActualTime: 0 });
    }
    
    completions.forEach(completion => {
      const hour = completion.hourOfDay;
      const data = hourMap.get(hour)!;
      data.count++;
      data.totalDifficulty += completion.loadScore;
      data.totalActualTime += completion.actualTime;
    });
    
    return Array.from(hourMap.entries()).map(([hour, data]) => ({
      hour,
      count: data.count,
      avgDifficulty: data.count > 0 ? data.totalDifficulty / data.count : 0,
      avgActualTime: data.count > 0 ? data.totalActualTime / data.count : 0,
    }));
  }

  // Get difficulty trends over time
  getDifficultyTrends(userId: string, days: number = 30): Array<{ date: string; avgDifficulty: number; maxDifficulty: number; minDifficulty: number }> {
    const completions = this.getCompletions(userId, days);
    const dateMap = new Map<string, number[]>();
    
    completions.forEach(completion => {
      const date = new Date(completion.completedAt).toISOString().split('T')[0];
      if (!dateMap.has(date)) {
        dateMap.set(date, []);
      }
      dateMap.get(date)!.push(completion.loadScore);
    });
    
    return Array.from(dateMap.entries())
      .map(([date, scores]) => ({
        date,
        avgDifficulty: scores.reduce((sum, s) => sum + s, 0) / scores.length,
        maxDifficulty: Math.max(...scores),
        minDifficulty: Math.min(...scores),
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  // Get actual vs estimated time analysis
  getTimeAnalysis(userId: string, days: number = 30): Array<{ date: string; avgActualTime: number; avgEstimatedTime: number; efficiency: number }> {
    const completions = this.getCompletions(userId, days);
    const dateMap = new Map<string, { actual: number[]; estimated: number[] }>();
    
    completions.forEach(completion => {
      const date = new Date(completion.completedAt).toISOString().split('T')[0];
      if (!dateMap.has(date)) {
        dateMap.set(date, { actual: [], estimated: [] });
      }
      const data = dateMap.get(date)!;
      data.actual.push(completion.actualTime);
      data.estimated.push(completion.estimatedTime);
    });
    
    return Array.from(dateMap.entries())
      .map(([date, data]) => {
        const avgActual = data.actual.reduce((sum, t) => sum + t, 0) / data.actual.length;
        const avgEstimated = data.estimated.reduce((sum, t) => sum + t, 0) / data.estimated.length;
        const efficiency = avgEstimated > 0 ? (avgEstimated / avgActual) * 100 : 100; // Higher is better (completed faster than estimated)
        
        return {
          date,
          avgActualTime: Math.round(avgActual),
          avgEstimatedTime: Math.round(avgEstimated),
          efficiency: Math.round(efficiency),
        };
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }
}

export const userHistoryService = new UserHistoryService();

