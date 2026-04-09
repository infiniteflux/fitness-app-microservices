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
  Cell
} from 'recharts';
import { 
  TrendingUp, 
  Zap, 
  Target, 
  Activity,
  Flame,
  Award,
  ArrowUpRight
} from 'lucide-react';

const Dashboard = () => {
  const [data, setData] = useState([]);
  const [stats, setStats] = useState({
    totalCalories: 0,
    totalMinutes: 0,
    completedWorkouts: 0,
    avgIntensity: 0
  });

  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get('http://localhost:8080/api/activities', {
          headers: { 
            'Authorization': `Bearer ${token}`,
            'X-User-ID': userId 
          }
        });
        const activities = response.data;
        
        // Calculate stats
        const calories = activities.reduce((sum, a) => sum + (a.caloriesBurned || 0), 0);
        const minutes = activities.reduce((sum, a) => sum + (a.duration || 0), 0);
        
        setStats({
          totalCalories: calories,
          totalMinutes: minutes,
          completedWorkouts: activities.length,
          avgIntensity: activities.length > 0 ? Math.round(calories / minutes) : 0
        });

        // Format for chart (last 7 days or activities)
        const formatForChart = activities.slice(-7).map(a => ({
          name: new Date(a.startTime).toLocaleDateString([], { weekday: 'short' }),
          calories: a.caloriesBurned,
          duration: a.duration
        }));
        setData(formatForChart);

      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      }
    };

    if (token && userId) fetchStats();
  }, [token, userId]);

  const cards = [
    { title: 'Calories Burned', value: stats.totalCalories, unit: 'kcal', icon: Flame, color: 'text-accent', bg: 'bg-accent/10' },
    { title: 'Active Minutes', value: stats.totalMinutes, unit: 'min', icon: Zap, color: 'text-primary', bg: 'bg-primary/10' },
    { title: 'Workouts', value: stats.completedWorkouts, unit: 'total', icon: Activity, color: 'text-secondary', bg: 'bg-secondary/10' },
    { title: 'Intensity', value: stats.avgIntensity, unit: 'kcal/m', icon: TrendingUp, color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading">Performance Dashboard</h1>
          <p className="text-text-muted mt-1">Track your fitness journey and reach your goals.</p>
        </div>
        <div className="flex items-center gap-3 bg-white/5 border border-white/10 p-2 rounded-2xl">
           <button className="bg-primary text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg shadow-primary/20">Daily</button>
           <button className="text-text-muted px-4 py-2 hover:text-white transition-colors text-sm font-bold">Weekly</button>
           <button className="text-text-muted px-4 py-2 hover:text-white transition-colors text-sm font-bold">Monthly</button>
        </div>
      </div>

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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 fx-glass-card bg-surface/30 border-white/5 p-6 h-[400px]">
           <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-bold flex items-center gap-2">
                 <ArrowUpRight className="text-primary w-5 h-5" /> Activity Intensity
              </h3>
              <select className="bg-transparent border-none text-xs font-bold text-text-muted hover:text-white cursor-pointer outline-none">
                 <option>Last 7 Activities</option>
              </select>
           </div>
           <ResponsiveContainer width="100%" height="80%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorCalories" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 12}}
                  dy={10}
                />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', fontSize: '12px', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                  itemStyle={{color: '#f8fafc'}}
                />
                <Area 
                  type="monotone" 
                  dataKey="calories" 
                  stroke="#6366f1" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorCalories)" 
                />
              </AreaChart>
           </ResponsiveContainer>
        </div>

        <div className="fx-glass-card bg-gradient-to-br from-indigo-500/20 to-emerald-500/20 border-white/10 p-8 flex flex-col justify-between overflow-hidden relative">
           <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
           <div>
              <div className="bg-white/10 w-fit p-3 rounded-2xl mb-6">
                <Target className="text-emerald-400 w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold mb-2 leading-tight">Elite Performance <br/>Streak Active!</h3>
              <p className="text-indigo-200/60 text-sm leading-relaxed">You've completed 4 high-intensity workouts this week. You're in the top 10% of users.</p>
           </div>
           
           <div className="mt-8 space-y-4">
              <div className="flex items-center justify-between text-sm font-bold">
                 <span>Level 12</span>
                 <span className="text-emerald-400">Next: 2,450 XP</span>
              </div>
              <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 w-[78%] rounded-full"></div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
