import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { NavLink } from 'react-router';
import { 
  LayoutDashboard, 
  Activity, 
  Sparkles, 
  History, 
  Settings, 
  Trophy,
  ChevronRight,
  Target
} from 'lucide-react';

const Sidebar = () => {
  const [activities, setActivities] = useState([]);
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  // Read weekly goal from localStorage (set in Settings)
  const weeklyGoal = parseInt(localStorage.getItem('weeklyGoal') || '5', 10);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const res = await axios.get('http://localhost:8080/api/activities', {
          headers: { 'Authorization': `Bearer ${token}`, 'X-User-ID': userId }
        });
        setActivities(res.data);
      } catch (e) {
        // silently fail - sidebar is non-critical
      }
    };
    if (token && userId) fetchActivities();
  }, [token, userId]);

  // Count workouts this week
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  const thisWeekCount = activities.filter(a => new Date(a.startTime) >= startOfWeek).length;
  const progress = Math.min(Math.round((thisWeekCount / weeklyGoal) * 100), 100);

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Track Activity', icon: Activity, path: '/track' },
    { name: 'Recommendations', icon: Sparkles, path: '/recommendations' },
    { name: 'Activity History', icon: History, path: '/activities' },
    { name: 'Awards', icon: Trophy, path: '/awards' },
    { name: 'Settings', icon: Settings, path: '/settings' },
  ];

  return (
    <aside className="fixed left-0 top-18 h-[calc(100vh-4.5rem)] w-64 bg-background border-r border-white/5 py-8 px-4 hidden lg:block">
      <div className="space-y-2">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) => `
              flex items-center justify-between group px-4 py-3 rounded-xl transition-all
              ${isActive 
                ? 'bg-primary/10 text-primary border border-primary/20 shadow-[0_0_20px_rgba(99,102,241,0.1)]' 
                : 'text-text-muted hover:bg-white/5 hover:text-white'}
            `}
          >
            <div className="flex items-center gap-3">
              <item.icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${item.path === '/recommendations' ? 'text-accent' : ''}`} />
              <span className="font-medium text-sm">{item.name}</span>
            </div>
            <ChevronRight className={`w-4 h-4 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0`} />
          </NavLink>
        ))}
      </div>

      <div className="absolute bottom-8 left-4 right-4">
        <div className="fx-glass-card bg-primary/5 border-primary/10 p-4 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-all"></div>
          <div className="flex items-center gap-2 mb-1">
            <Target className="w-3 h-3 text-primary" />
            <p className="text-xs text-primary font-bold uppercase tracking-wider">Weekly Goal</p>
          </div>
          <div className="flex items-end justify-between mb-2">
             <span className="text-2xl font-bold">{thisWeekCount}<span className="text-base text-text-muted font-normal">/{weeklyGoal}</span></span>
             <span className="text-xs text-text-muted">{progress}%</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
             <div 
               className="h-full bg-gradient-to-r from-primary to-secondary rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)] transition-all duration-700"
               style={{ width: `${progress}%` }}
             ></div>
          </div>
          {thisWeekCount >= weeklyGoal && (
            <p className="text-xs text-secondary font-bold mt-2">🎉 Goal Achieved!</p>
          )}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
