import React, { useState } from 'react';
import axios from 'axios';
import { 
  Plus, 
  X, 
  Save, 
  Dumbbell, 
  Timer, 
  Flame, 
  Calendar,
  AlertCircle
} from 'lucide-react';

const ActivityForm = ({ onActivitiesAdded }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    type: 'RUNNING',
    duration: '',
    caloriesBurned: '',
    startTime: new Date().toISOString().slice(0, 16),
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      if (!userId) {
        throw new Error("User Identity not found. Please try logging in again.");
      }

      console.log('Submitting activity for user:', userId);
      
      await axios.post('http://localhost:8080/api/activities', {
        type: formData.type,
        duration: parseInt(formData.duration, 10),
        caloriesBurned: parseInt(formData.caloriesBurned, 10),
        userId: userId,
        startTime: new Date(formData.startTime).toISOString(),
        additionalMetrics: {}
      }, {
        headers: { 
          'Authorization': `Bearer ${token}`
        }
      });
      
      setIsOpen(false);
      if (onActivitiesAdded) onActivitiesAdded();
      
      setFormData({
        type: 'RUNNING',
        duration: '',
        caloriesBurned: '',
        startTime: new Date().toISOString().slice(0, 16),
      });
    } catch (error) {
      console.error('Activity Tracking Error:', error);
      const msg = error.response?.data?.message || error.message || "Unreachable service";
      setError(`Failed to save: ${msg}. (Make sure Activity Service & Gateway are running at port 8080)`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 bg-primary hover:bg-primary-hover px-6 py-3 rounded-xl font-bold transition-all shadow-lg hover:shadow-primary/20"
      >
        <Plus className="w-5 h-5" /> Track Workout
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 bg-background/80 backdrop-blur-sm">
          <div className="fx-glass w-full max-w-lg rounded-2xl p-8 animate-fade-in relative">
            <button 
              onClick={() => setIsOpen(false)}
              className="absolute top-6 right-6 p-2 text-text-muted hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <h2 className="text-2xl font-bold font-heading mb-6">Log New Activity</h2>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl mb-6 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-text-muted flex items-center gap-2">
                  <Dumbbell className="w-4 h-4" /> Activity Type
                </label>
                <select 
                  className="w-full"
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                >
                  <option value="RUNNING">Running</option>
                  <option value="WALKING">Walking</option>
                  <option value="CYCLING">Cycling</option>
                  <option value="WEIGHT_TRAINING">Weight Training</option>
                  <option value="YOGA">Yoga</option>
                  <option value="HIIT">HIIT</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-text-muted flex items-center gap-2">
                    <Timer className="w-4 h-4" /> Duration (min)
                  </label>
                  <input 
                    type="number"
                    required
                    className="w-full"
                    placeholder="e.g. 45"
                    value={formData.duration}
                    onChange={(e) => setFormData({...formData, duration: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-text-muted flex items-center gap-2">
                    <Flame className="w-4 h-4" /> Calories
                  </label>
                  <input 
                    type="number"
                    required
                    className="w-full"
                    placeholder="e.g. 350"
                    value={formData.caloriesBurned}
                    onChange={(e) => setFormData({...formData, caloriesBurned: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-text-muted flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> Start Time
                </label>
                <input 
                  type="datetime-local"
                  required
                  className="w-full"
                  value={formData.startTime}
                  onChange={(e) => setFormData({...formData, startTime: e.target.value})}
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsOpen(false)}
                  className="flex-1 bg-white/5 hover:bg-white/10 px-6 py-3 rounded-xl font-bold transition-all text-text-muted hover:text-white"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={submitting}
                  className="flex-1 flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover px-6 py-3 rounded-xl font-bold transition-all shadow-lg hover:shadow-primary/20 disabled:opacity-50"
                >
                  {submitting ? (
                    <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Save className="w-5 h-5" /> Save Workout
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ActivityForm;