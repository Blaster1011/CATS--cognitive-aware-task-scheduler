import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, Calendar, Target, BarChart3, Activity, Clock, Zap, Timer } from 'lucide-react';
import { userHistoryService, DailyStats } from '../services/userHistory';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface ReportsPageProps {
  userId: string;
}

const COLORS = ['#6366f1', '#9333ea', '#ec4899', '#f43f5e', '#10b981'];

type TimePeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';

export function ReportsPage({ userId }: ReportsPageProps) {
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('daily');
  
  // Get data based on time period
  const getStatsForPeriod = (period: TimePeriod): DailyStats[] => {
    const days = period === 'daily' ? 30 : period === 'weekly' ? 90 : period === 'monthly' ? 365 : 1095;
    return userHistoryService.getDailyStats(userId, days);
  };

  const rawStats = getStatsForPeriod(timePeriod);
  const preferences = userHistoryService.getPreferences(userId);
  
  // Get detailed completion data
  const daysForPeriod = timePeriod === 'daily' ? 30 : timePeriod === 'weekly' ? 90 : timePeriod === 'monthly' ? 365 : 1095;
  const completionTimeDistribution = userHistoryService.getCompletionTimeDistribution(userId, daysForPeriod);
  const difficultyTrends = userHistoryService.getDifficultyTrends(userId, daysForPeriod);
  const timeAnalysis = userHistoryService.getTimeAnalysis(userId, daysForPeriod);

  // Aggregate data based on time period
  const aggregatedStats = useMemo(() => {
    if (timePeriod === 'daily') {
      return rawStats.map(stat => ({
        period: new Date(stat.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        date: stat.date,
        totalTasks: stat.totalTasks,
        totalTime: stat.totalTime,
        averageScore: stat.averageScore,
        consistency: stat.consistency,
        simpleTasks: stat.simpleTasks,
        mediumTasks: stat.mediumTasks,
        hardTasks: stat.hardTasks,
      }));
    }

    // Group by week/month/year
    const grouped = new Map<string, DailyStats[]>();
    
    rawStats.forEach(stat => {
      const date = new Date(stat.date);
      let key: string;
      
      if (timePeriod === 'weekly') {
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        key = weekStart.toISOString().split('T')[0];
      } else if (timePeriod === 'monthly') {
        key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      } else {
        key = String(date.getFullYear());
      }
      
      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      grouped.get(key)!.push(stat);
    });

    return Array.from(grouped.entries()).map(([key, stats]) => {
      const totalTasks = stats.reduce((sum, s) => sum + s.totalTasks, 0);
      const totalTime = stats.reduce((sum, s) => sum + s.totalTime, 0);
      const avgScore = stats.reduce((sum, s) => sum + s.averageScore, 0) / stats.length;
      const simpleTasks = stats.reduce((sum, s) => sum + s.simpleTasks, 0);
      const mediumTasks = stats.reduce((sum, s) => sum + s.mediumTasks, 0);
      const hardTasks = stats.reduce((sum, s) => sum + s.hardTasks, 0);
      const maxConsistency = Math.max(...stats.map(s => s.consistency));

      let periodLabel: string;
      if (timePeriod === 'weekly') {
        const weekStart = new Date(key);
        periodLabel = weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      } else if (timePeriod === 'monthly') {
        const [year, month] = key.split('-');
        periodLabel = new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      } else {
        periodLabel = key;
      }

      return {
        period: periodLabel,
        date: key,
        totalTasks,
        totalTime,
        averageScore: avgScore,
        consistency: maxConsistency,
        simpleTasks,
        mediumTasks,
        hardTasks,
      };
    }).sort((a, b) => a.date.localeCompare(b.date));
  }, [rawStats, timePeriod]);

  // Prepare data for charts
  const growthData = useMemo(() => {
    return aggregatedStats.map(stat => ({
      date: stat.period,
      tasks: stat.totalTasks,
      time: Math.round(stat.totalTime / 60), // Convert to hours
      avgScore: Math.round(stat.averageScore * 10) / 10,
      consistency: stat.consistency,
    }));
  }, [aggregatedStats]);

  const workDistributionData = useMemo(() => {
    const total = preferences.simpleTaskRatio + preferences.mediumTaskRatio + preferences.hardTaskRatio;
    if (total === 0) return [];
    
    return [
      { name: 'Simple (1-3)', value: Math.round(preferences.simpleTaskRatio), color: '#10b981' },
      { name: 'Medium (4-6)', value: Math.round(preferences.mediumTaskRatio), color: '#3b82f6' },
      { name: 'Hard (7-10)', value: Math.round(preferences.hardTaskRatio), color: '#f43f5e' },
    ];
  }, [preferences]);

  const consistencyData = useMemo(() => {
    return aggregatedStats.map(stat => ({
      date: stat.period,
      streak: stat.consistency,
    }));
  }, [aggregatedStats]);

  const disciplineScore = useMemo(() => {
    if (aggregatedStats.length === 0) return 0;
    
    const recentPeriods = timePeriod === 'daily' 
      ? aggregatedStats.slice(-7)
      : timePeriod === 'weekly'
      ? aggregatedStats.slice(-4)
      : timePeriod === 'monthly'
      ? aggregatedStats.slice(-3)
      : aggregatedStats.slice(-2);
    
    const activePeriods = recentPeriods.filter(d => d.totalTasks > 0).length;
    const totalPeriods = recentPeriods.length;
    const consistency = recentPeriods[recentPeriods.length - 1]?.consistency || 0;
    const avgTasks = recentPeriods.reduce((sum, d) => sum + d.totalTasks, 0) / totalPeriods;
    
    // Calculate discipline score (0-100)
    const activityScore = (activePeriods / totalPeriods) * 40; // 40 points for activity
    const consistencyScore = Math.min(consistency / 7, 1) * 30; // 30 points for consistency
    const productivityScore = Math.min(avgTasks / 5, 1) * 30; // 30 points for productivity
    
    return Math.round(activityScore + consistencyScore + productivityScore);
  }, [aggregatedStats, timePeriod]);

  return (
    <div className="w-full max-w-7xl mx-auto px-6 py-12">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-white font-bold text-4xl tracking-tight mb-2">Performance Reports</h1>
            <p className="text-slate-400">Track your growth, consistency, and discipline</p>
          </div>
          <div className="flex items-center gap-2 bg-slate-900/50 border border-white/10 rounded-lg p-1">
            {(['daily', 'weekly', 'monthly', 'yearly'] as TimePeriod[]).map((period) => (
              <button
                key={period}
                onClick={() => setTimePeriod(period)}
                className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors capitalize ${
                  timePeriod === period
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {period}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#0f172a]/60 border border-white/5 rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-2">
            <Target className="w-5 h-5 text-indigo-400" />
            <span className="text-slate-400 text-sm">Discipline Score</span>
          </div>
          <div className="text-3xl font-bold text-white">{disciplineScore}</div>
          <div className="text-xs text-slate-500 mt-1">/ 100</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-[#0f172a]/60 border border-white/5 rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="w-5 h-5 text-emerald-400" />
            <span className="text-slate-400 text-sm">Daily Average</span>
          </div>
          <div className="text-3xl font-bold text-white">
            {Math.round(preferences.dailyAverageTasks * 10) / 10}
          </div>
          <div className="text-xs text-slate-500 mt-1">tasks per day</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-[#0f172a]/60 border border-white/5 rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-5 h-5 text-blue-400" />
            <span className="text-slate-400 text-sm">Time Invested</span>
          </div>
          <div className="text-3xl font-bold text-white">
            {Math.round(preferences.dailyAverageTime / 60 * 10) / 10}
          </div>
          <div className="text-xs text-slate-500 mt-1">hours per day</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-[#0f172a]/60 border border-white/5 rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-2">
            <Activity className="w-5 h-5 text-purple-400" />
            <span className="text-slate-400 text-sm">Avg Load</span>
          </div>
          <div className="text-3xl font-bold text-white">
            {Math.round(preferences.dailyAverageScore * 10) / 10}
          </div>
          <div className="text-xs text-slate-500 mt-1">cognitive load</div>
        </motion.div>
      </div>

      {/* Growth Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#0f172a]/60 border border-white/5 rounded-2xl p-6 mb-6"
      >
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-5 h-5 text-indigo-400" />
          <h2 className="text-white font-bold text-xl">Growth Over Time</h2>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={growthData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="date" stroke="#64748b" />
            <YAxis stroke="#64748b" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="tasks"
              stroke="#6366f1"
              strokeWidth={2}
              name="Tasks Completed"
            />
            <Line
              type="monotone"
              dataKey="time"
              stroke="#10b981"
              strokeWidth={2}
              name="Time (hours)"
            />
            <Line
              type="monotone"
              dataKey="avgScore"
              stroke="#9333ea"
              strokeWidth={2}
              name="Avg Score"
            />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Work Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#0f172a]/60 border border-white/5 rounded-2xl p-6"
        >
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
            <h2 className="text-white font-bold text-xl">Work Distribution</h2>
          </div>
          {workDistributionData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={workDistributionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {workDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-slate-500 text-center py-12">No data available yet</div>
          )}
        </motion.div>

        {/* Consistency Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#0f172a]/60 border border-white/5 rounded-2xl p-6"
        >
          <div className="flex items-center gap-2 mb-6">
            <Activity className="w-5 h-5 text-indigo-400" />
            <h2 className="text-white font-bold text-xl">Consistency Streak</h2>
          </div>
          {consistencyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={consistencyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="streak" fill="#6366f1" name="Day Streak" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-slate-500 text-center py-12">No data available yet</div>
          )}
        </motion.div>
      </div>

      {/* Completion Time Distribution by Hour */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#0f172a]/60 border border-white/5 rounded-2xl p-6 mt-6"
      >
        <div className="flex items-center gap-2 mb-6">
          <Clock className="w-5 h-5 text-indigo-400" />
          <h2 className="text-white font-bold text-xl">Completion Time Distribution</h2>
        </div>
        {completionTimeDistribution.some(d => d.count > 0) ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={completionTimeDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis 
                dataKey="hour" 
                stroke="#64748b"
                label={{ value: 'Hour of Day', position: 'insideBottom', offset: -5, fill: '#64748b' }}
              />
              <YAxis stroke="#64748b" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                }}
                formatter={(value: any, name: string) => {
                  if (name === 'count') return [`${value} tasks`, 'Tasks Completed'];
                  if (name === 'avgDifficulty') return [`${value.toFixed(1)}/10`, 'Avg Difficulty'];
                  if (name === 'avgActualTime') return [`${Math.round(value)} min`, 'Avg Time'];
                  return value;
                }}
              />
              <Legend />
              <Bar dataKey="count" fill="#6366f1" name="Tasks Completed" />
              <Bar dataKey="avgDifficulty" fill="#9333ea" name="Avg Difficulty" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-slate-500 text-center py-12">No completion data available yet</div>
        )}
      </motion.div>

      {/* Difficulty Trends */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#0f172a]/60 border border-white/5 rounded-2xl p-6 mt-6"
      >
        <div className="flex items-center gap-2 mb-6">
          <Zap className="w-5 h-5 text-indigo-400" />
          <h2 className="text-white font-bold text-xl">Difficulty Trends Over Time</h2>
        </div>
        {difficultyTrends.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={difficultyTrends.map(t => ({
              date: new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
              avgDifficulty: Math.round(t.avgDifficulty * 10) / 10,
              maxDifficulty: t.maxDifficulty,
              minDifficulty: t.minDifficulty,
            }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" stroke="#64748b" />
              <YAxis stroke="#64748b" domain={[0, 10]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="avgDifficulty"
                stroke="#6366f1"
                strokeWidth={2}
                name="Average Difficulty"
              />
              <Line
                type="monotone"
                dataKey="maxDifficulty"
                stroke="#f43f5e"
                strokeWidth={1}
                strokeDasharray="5 5"
                name="Max Difficulty"
              />
              <Line
                type="monotone"
                dataKey="minDifficulty"
                stroke="#10b981"
                strokeWidth={1}
                strokeDasharray="5 5"
                name="Min Difficulty"
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-slate-500 text-center py-12">No difficulty data available yet</div>
        )}
      </motion.div>

      {/* Actual vs Estimated Time */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#0f172a]/60 border border-white/5 rounded-2xl p-6 mt-6"
      >
        <div className="flex items-center gap-2 mb-6">
          <Timer className="w-5 h-5 text-indigo-400" />
          <h2 className="text-white font-bold text-xl">Time Efficiency Analysis</h2>
        </div>
        {timeAnalysis.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={timeAnalysis.map(t => ({
              date: new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
              actual: Math.round(t.avgActualTime),
              estimated: Math.round(t.avgEstimatedTime),
              efficiency: t.efficiency,
            }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                }}
                formatter={(value: any, name: string) => {
                  if (name === 'actual' || name === 'estimated') return [`${value} min`, name === 'actual' ? 'Actual Time' : 'Estimated Time'];
                  if (name === 'efficiency') return [`${value}%`, 'Efficiency'];
                  return value;
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="actual"
                stroke="#f43f5e"
                strokeWidth={2}
                name="Actual Time (min)"
              />
              <Line
                type="monotone"
                dataKey="estimated"
                stroke="#3b82f6"
                strokeWidth={2}
                name="Estimated Time (min)"
              />
              <Line
                type="monotone"
                dataKey="efficiency"
                stroke="#10b981"
                strokeWidth={2}
                strokeDasharray="5 5"
                name="Efficiency %"
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-slate-500 text-center py-12">No time analysis data available yet</div>
        )}
      </motion.div>

      {/* Detailed Statistics Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#0f172a]/60 border border-white/5 rounded-2xl p-6 mt-6"
      >
        <h2 className="text-white font-bold text-xl mb-6">Activity Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-900/50 rounded-lg p-4 border border-white/5">
            <div className="text-slate-400 text-sm mb-1">Peak Completion Hour</div>
            {completionTimeDistribution.length > 0 ? (() => {
              const peak = completionTimeDistribution.reduce((max, d) => d.count > max.count ? d : max, completionTimeDistribution[0]);
              return (
                <div className="text-white font-bold text-2xl">
                  {peak.hour}:00 - {peak.hour + 1}:00
                </div>
              );
            })() : (
              <div className="text-slate-500">No data</div>
            )}
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-4 border border-white/5">
            <div className="text-slate-400 text-sm mb-1">Average Difficulty</div>
            {difficultyTrends.length > 0 ? (() => {
              const avg = difficultyTrends.reduce((sum, d) => sum + d.avgDifficulty, 0) / difficultyTrends.length;
              return (
                <div className="text-white font-bold text-2xl">
                  {Math.round(avg * 10) / 10}/10
                </div>
              );
            })() : (
              <div className="text-slate-500">No data</div>
            )}
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-4 border border-white/5">
            <div className="text-slate-400 text-sm mb-1">Time Efficiency</div>
            {timeAnalysis.length > 0 ? (() => {
              const avgEfficiency = timeAnalysis.reduce((sum, t) => sum + t.efficiency, 0) / timeAnalysis.length;
              return (
                <div className="text-white font-bold text-2xl">
                  {Math.round(avgEfficiency)}%
                </div>
              );
            })() : (
              <div className="text-slate-500">No data</div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Hard Work Hours */}
      {preferences.preferredHardWorkHours.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#0f172a]/60 border border-white/5 rounded-2xl p-6 mt-6"
        >
          <h2 className="text-white font-bold text-xl mb-4">Preferred Hard Work Hours</h2>
          <div className="flex flex-wrap gap-2">
            {preferences.preferredHardWorkHours.map((hour) => (
              <div
                key={hour}
                className="px-4 py-2 bg-indigo-500/20 border border-indigo-500/30 rounded-lg"
              >
                <span className="text-indigo-400 font-semibold">
                  {hour}:00 - {hour + 1}:00
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

