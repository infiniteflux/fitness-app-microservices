import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  Activity, 
  Clock, 
  Flame, 
  Calendar, 
  ChevronRight, 
  Filter,
  Dumbbell,
  Timer,
  CheckCircle2
} from 'lucide-react';

const ActivityList = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const response = await axios.get('http://localhost:8080/api/activities', {
          headers: { 
            'Authorization': `Bearer ${token}`,
            'X-User-ID': userId 
          }
        });
        setActivities(response.data);
      } catch (error) {
        console.error('Error fetching activities:', error);
      } finally {
        setLoading(false);
      }
    };

    if (token && userId) fetchActivities();
  }, [token, userId]);

  const getActivityIcon = (type) => {
    switch (type) {
      case 'RUNNING': return <Timer className="text-primary" />;
      case 'WEIGHT_TRAINING': return <Dumbbell className="text-accent" />;
      case 'YOGA': return <CheckCircle2 className="text-secondary" />;
      default: return <Activity className="text-primary" />;
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center p-20">
      <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold font-heading">Recent Activities</h2>
        <button className="flex items-center gap-2 text-sm text-text-muted hover:text-white transition-colors">
          <Filter className="w-4 h-4" /> Filter
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {activities.map((activity, index) => (
          <div key={activity.id || index} className="fx-glass-card bg-surface/50 border-white/5 group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
               <ChevronRight className="w-5 h-5 text-text-muted" />
            </div>
            
            <div className="flex items-start gap-4 mb-6">
              <div className="p-3 rounded-xl bg-white/5 group-hover:bg-primary/10 transition-colors">
                {getActivityIcon(activity.type)}
              </div>
              <div>
                <h3 className="font-bold text-lg leading-tight capitalize">{activity.type.replace('_', ' ').toLowerCase()}</h3>
                <div className="flex items-center gap-2 text-text-muted text-xs mt-1">
                   <Calendar className="w-3 h-3" />
                   {new Date(activity.startTime).toLocaleDateString()}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-lg bg-white/5">
                <div className="flex items-center gap-2 text-text-muted text-xs mb-1">
                   <Clock className="w-3 h-3" /> Duration
                </div>
                <span className="font-bold text-lg">{activity.duration ?? '—'} <span className="text-xs font-normal text-text-muted">min</span></span>
              </div>
              <div className="p-3 rounded-lg bg-white/5">
                <div className="flex items-center gap-2 text-accent text-xs mb-1">
                   <Flame className="w-3 h-3" /> Calories
                </div>
                <span className="font-bold text-lg text-accent">{activity.caloriesBurned ?? activity.CaloriesBurned ?? '—'} <span className="text-xs font-normal text-text-muted">kcal</span></span>
              </div>
            </div>

            <div className="mt-4 h-1 bg-white/5 rounded-full overflow-hidden">
               <div 
                 className="h-full bg-primary/40 rounded-full" 
                 style={{ width: `${Math.min((activity.duration / 60) * 100, 100)}%` }}
               ></div>
            </div>
          </div>
        ))}
      </div>

      {activities.length === 0 && (
        <div className="fx-glass-card text-center p-12 border-dashed">
          <div className="inline-flex p-4 rounded-full bg-primary/10 mb-4">
            <Activity className="text-primary w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold mb-2">No Activities Yet</h3>
          <p className="text-text-muted max-w-xs mx-auto">Track your first workout to see your progress dashboard in action!</p>
        </div>
      )}
    </div>
  );
};

export default ActivityList;