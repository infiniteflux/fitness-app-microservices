import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  Legend
} from 'recharts';
import { 
  TrendingUp, 
  Zap, 
  Target, 
  Activity,
  Flame,
  Award,
  ArrowUpRight,
  Star,
  Trophy
} from 'lucide-react';

// Milestones / Achievements
const MILESTONES = [
  { id: 'first_workout',   label: 'First Step',        desc: 'Complete your first workout',            xp: 100,  threshold: (w) => w.total >= 1 },
  { id: 'five_workouts',   label: 'Getting Warmed Up', desc: 'Complete 5 workouts',                    xp: 300,  threshold: (w) => w.total >= 5 },
  { id: 'ten_workouts',    label: 'Dedicated Athlete',  desc: 'Complete 10 workouts',                   xp: 600,  threshold: (w) => w.total >= 10 },
  { id: 'calorie_1k',      label: 'Calorie Crusher',    desc: 'Burn 1,000 total calories',              xp: 500,  threshold: (w) => w.calories >= 1000 },
  { id: 'calorie_5k',      label: 'Inferno Mode',       desc: 'Burn 5,000 total calories',              xp: 1000, threshold: (w) => w.calories >= 5000 },
  { id: 'week_goal',       label: 'Weekly Warrior',     desc: 'Hit your weekly workout goal',           xp: 400,  threshold: (w) => w.thisWeek >= w.weekGoal && w.weekGoal > 0 },
  { id: 'streak_3',        label: 'On Fire 🔥',         desc: 'Work out 3 days in a row',               xp: 350,  threshold: (w) => w.streak >= 3 },
  { id: 'hour_total',      label: 'Time Master',        desc: 'Log 60+ total active minutes',          xp: 250,  threshold: (w) => w.minutes >= 60 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-surface border border-white/10 rounded-xl p-3 shadow-xl text-xs">
        <p className="font-bold text-white mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }} className="font-semibold">
            {p.name}: {p.value} {p.name === 'Calories' ? 'kcal' : 'min'}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const Dashboard = () => {
  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState({ totalCalories: 0, totalMinutes: 0, completedWorkouts: 0, avgIntensity: 0, thisWeekCount: 0, streak: 0 });
  const [chartData, setChartData] = useState([]);
  const [unlockedMilestones, setUnlockedMilestones] = useState([]);
  const [xp, setXp] = useState(0);
  const [period, setPeriod] = useState('weekly'); // 'weekly' | 'monthly' | 'all'

  const token  = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');
  const weeklyGoal = parseInt(localStorage.getItem('weeklyGoal') || '5', 10);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get('http://localhost:8080/api/activities', {
          headers: { 'Authorization': `Bearer ${token}`, 'X-User-ID': userId }
        });
        const acts = response.data || [];
        setActivities(acts);

        // Filter by period
        const now = new Date();
        const getFilter = () => {
          if (period === 'weekly') {
            const start = new Date(now); start.setDate(now.getDate() - 7); return start;
          } else if (period === 'monthly') {
            const start = new Date(now); start.setMonth(now.getMonth() - 1); return start;
          }
          return new Date(0); // all time
        };
        const filtered = acts.filter(a => new Date(a.startTime) >= getFilter());

        const calories = filtered.reduce((s, a) => s + (a.caloriesBurned ?? a.CaloriesBurned ?? 0), 0);
        const minutes  = filtered.reduce((s, a) => s + (a.duration ?? 0), 0);

        // This-week count (always from full list for goal tracking)
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        const thisWeek = acts.filter(a => new Date(a.startTime) >= startOfWeek).length;

        // Streak: consecutive days
        const daySet = new Set(acts.map(a => new Date(a.startTime).toDateString()));
        let streak = 0;
        const today = new Date();
        for (let i = 0; i < 365; i++) {
          const d = new Date(today); d.setDate(today.getDate() - i);
          if (daySet.has(d.toDateString())) streak++; else break;
        }

        setStats({
          totalCalories: calories,
          totalMinutes: minutes,
          completedWorkouts: filtered.length,
          avgIntensity: minutes > 0 ? Math.round(calories / minutes * 10) / 10 : 0,
          thisWeekCount: thisWeek,
          streak
        });

        // Chart: last 7 filtered activities
        const chartItems = filtered.slice(-7).map(a => ({
          name: new Date(a.startTime).toLocaleDateString([], { weekday: 'short', month: 'numeric', day: 'numeric' }),
          Calories: a.caloriesBurned ?? a.CaloriesBurned ?? 0,
          Duration: a.duration ?? 0,
        }));
        setChartData(chartItems);

        // Milestones (always from full activity list)
        const workloadData = { total: acts.length, calories: acts.reduce((s,a) => s + (a.caloriesBurned ?? a.CaloriesBurned ?? 0), 0), minutes: acts.reduce((s,a) => s + (a.duration ?? 0), 0), thisWeek, weekGoal: weeklyGoal, streak };
        const unlocked = MILESTONES.filter(m => m.threshold(workloadData));
        setUnlockedMilestones(unlocked);
        setXp(unlocked.reduce((s, m) => s + m.xp, 0));

      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      }
    };

    if (token && userId) fetchStats();
  }, [token, userId, weeklyGoal, period]);

  const cards = [
    { title: 'Calories Burned', value: stats.totalCalories, unit: 'kcal', icon: Flame,      color: 'text-accent',    bg: 'bg-accent/10' },
    { title: 'Active Minutes',  value: stats.totalMinutes,  unit: 'min',  icon: Zap,         color: 'text-primary',   bg: 'bg-primary/10' },
    { title: 'Workouts',        value: stats.completedWorkouts, unit: 'total', icon: Activity, color: 'text-secondary', bg: 'bg-secondary/10' },
    { title: 'Day Streak',      value: stats.streak,        unit: 'days', icon: TrendingUp,  color: 'text-indigo-400',bg: 'bg-indigo-400/10' },
  ];

  // XP level calculation
  const level = Math.floor(xp / 500) + 1;
  const xpToNext = 500 - (xp % 500);
  const xpProgress = ((xp % 500) / 500) * 100;
  const weekProgress = Math.min(Math.round((stats.thisWeekCount / weeklyGoal) * 100), 100);

  const topMilestone = unlockedMilestones[unlockedMilestones.length - 1];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading">Performance Dashboard</h1>
          <p className="text-text-muted mt-1">Track your fitness journey and reach your goals.</p>
        </div>
        <div className="flex items-center gap-3 bg-white/5 border border-white/10 p-2 rounded-2xl">
           <button onClick={() => setPeriod('weekly')} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${ period === 'weekly' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-text-muted hover:text-white'}`}>Weekly</button>
           <button onClick={() => setPeriod('monthly')} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${ period === 'monthly' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-text-muted hover:text-white'}`}>Monthly</button>
           <button onClick={() => setPeriod('all')} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${ period === 'all' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-text-muted hover:text-white'}`}>All Time</button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div key={card.title} className="fx-glass-card bg-surface/30 border-white/5 flex items-center justify-between group hover:border-white/10">
            <div>
              <p className="text-xs text-text-muted font-bold uppercase tracking-wider mb-2">{card.title}</p>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold">{card.value}</span>
                <span className="text-sm text-text-muted font-medium">{card.unit}</span>
              </div>
            </div>
            <div className={`p-4 rounded-2xl ${card.bg} ${card.color} group-hover:scale-110 transition-transform`}>
              <card.icon className="w-6 h-6" />
            </div>
          </div>
        ))}
      </div>

      {/* Chart + Achievement Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Intensity Chart */}
        <div className="lg:col-span-2 fx-glass-card bg-surface/30 border-white/5 p-6">
           <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold flex items-center gap-2">
                 <ArrowUpRight className="text-primary w-5 h-5" /> Activity Intensity
              </h3>
              <span className="text-xs font-bold text-text-muted">Last 7 Activities</span>
           </div>

           {chartData.length === 0 ? (
             <div className="h-64 flex flex-col items-center justify-center text-text-muted">
               <Activity className="w-12 h-12 opacity-20 mb-3" />
               <p className="text-sm">No activities yet — track your first workout!</p>
             </div>
           ) : (
             <ResponsiveContainer width="100%" height={260}>
               <BarChart data={chartData} barGap={4} barSize={20}>
                 <defs>
                   <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="0%" stopColor="#6366f1" stopOpacity={0.9} />
                     <stop offset="100%" stopColor="#6366f1" stopOpacity={0.3} />
                   </linearGradient>
                   <linearGradient id="durGrad" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="0%" stopColor="#10b981" stopOpacity={0.9} />
                     <stop offset="100%" stopColor="#10b981" stopOpacity={0.3} />
                   </linearGradient>
                 </defs>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                 <XAxis 
                   dataKey="name"
                   axisLine={false}
                   tickLine={false}
                   tick={{ fill: '#94a3b8', fontSize: 11 }}
                   dy={8}
                 />
                 <YAxis
                   axisLine={false}
                   tickLine={false}
                   tick={{ fill: '#94a3b8', fontSize: 11 }}
                   width={40}
                 />
                 <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)', radius: 6 }} />
                 <Legend
                   iconType="circle"
                   iconSize={8}
                   wrapperStyle={{ fontSize: '11px', color: '#94a3b8', paddingTop: '12px' }}
                 />
                 <Bar dataKey="Calories" fill="url(#calGrad)" radius={[6, 6, 0, 0]} />
                 <Bar dataKey="Duration" fill="url(#durGrad)" radius={[6, 6, 0, 0]} />
               </BarChart>
             </ResponsiveContainer>
           )}
        </div>

        {/* Achievement / Elite Card */}
        <div className="fx-glass-card bg-gradient-to-br from-indigo-500/20 to-emerald-500/20 border-white/10 p-8 flex flex-col justify-between overflow-hidden relative">
           <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
           <div>
              <div className="bg-white/10 w-fit p-3 rounded-2xl mb-4">
                {unlockedMilestones.length > 0 ? (
                  <Trophy className="text-accent w-8 h-8" />
                ) : (
                  <Target className="text-emerald-400 w-8 h-8" />
                )}
              </div>
              {unlockedMilestones.length > 0 ? (
                <>
                  <h3 className="text-xl font-bold mb-1 leading-tight">{topMilestone.label}</h3>
                  <p className="text-indigo-200/60 text-sm leading-relaxed">{topMilestone.desc}</p>
                  <div className="mt-4 flex flex-wrap gap-1">
                    {unlockedMilestones.slice(-3).map(m => (
                      <span key={m.id} className="text-[10px] bg-white/10 text-white/70 px-2 py-0.5 rounded-full font-bold">
                        {m.label}
                      </span>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <h3 className="text-xl font-bold mb-1 leading-tight">Start Your Journey!</h3>
                  <p className="text-indigo-200/60 text-sm leading-relaxed">Track your first workout to unlock achievements and earn XP.</p>
                </>
              )}
           </div>
           
           {/* Weekly goal mini-progress */}
           <div className="mt-4 p-3 bg-white/5 rounded-xl">
             <div className="flex items-center justify-between text-xs font-bold mb-2">
               <span className="text-text-muted">This week's goal</span>
               <span className="text-secondary">{stats.thisWeekCount}/{weeklyGoal} workouts</span>
             </div>
             <div className="h-2 bg-white/10 rounded-full overflow-hidden mb-4">
               <div className="h-full bg-gradient-to-r from-secondary to-emerald-400 rounded-full transition-all duration-700"
                 style={{ width: `${weekProgress}%` }} />
             </div>
             <div className="flex items-center justify-between text-sm font-bold">
                <span className="flex items-center gap-1"><Star className="w-4 h-4 text-accent" /> Level {level}</span>
                <span className="text-emerald-400 text-xs">+{xpToNext} XP to next</span>
             </div>
             <div className="h-3 bg-white/10 rounded-full overflow-hidden mt-2">
               <div className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full transition-all duration-700"
                 style={{ width: `${xpProgress}%` }} />
             </div>
             <p className="text-xs text-text-muted mt-2">{xp} XP earned — {unlockedMilestones.length} achievements</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
