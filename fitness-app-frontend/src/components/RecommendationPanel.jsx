import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  Sparkles, 
  Brain, 
  Lightbulb, 
  RefreshCcw,
  Clock,
  Zap,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const RecommendationPanel = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:8080/api/recommendation/user/${userId}`, {
        headers: { 
          'Authorization': `Bearer ${token}`
        }
      });
      setRecommendations(response.data);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && userId) fetchRecommendations();
  }, [token, userId]);

  return (
    <div className="space-y-8 max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-accent/20 p-3 rounded-2xl">
            <Sparkles className="text-accent w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold font-heading">AI Health Insights</h2>
            <p className="text-text-muted text-sm capitalize">Personalized advice powered by Gemini AI</p>
          </div>
        </div>
        <button 
          onClick={fetchRecommendations}
          disabled={loading}
          className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-4 py-2 rounded-xl text-sm font-bold transition-all disabled:opacity-50"
        >
          <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map(n => (
            <div key={n} className="fx-glass-card h-64 bg-surface/30 animate-pulse border-white/5"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence>
            {recommendations.map((rec, index) => (
              <motion.div 
                key={rec.id || index}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="fx-glass-card bg-surface/50 border-white/5 group relative overflow-hidden flex flex-col justify-between"
              >
                <div className="absolute -right-12 -top-12 w-32 h-32 bg-accent/5 rounded-full blur-3xl group-hover:bg-accent/10 transition-all"></div>
                
                <div>
                  <div className="flex items-center justify-between mb-4">
                     <div className="bg-accent/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter text-accent border border-accent/20">
                        {rec.activityType ? rec.activityType.replace('_', ' ') : 'Smart Advice'}
                     </div>
                     <Clock className="w-4 h-4 text-text-muted" />
                  </div>
                  <h3 className="text-lg font-bold mb-3 leading-tight">AI Insight — {rec.activityType || 'General'}</h3>
                  <p className="text-sm text-text-muted leading-relaxed line-clamp-3">{rec.recommendation}</p>

                  {rec.improvements && rec.improvements.length > 0 && (
                    <div className="mt-4">
                      <p className="text-xs font-bold text-primary mb-2 uppercase tracking-wide">Improvements</p>
                      <ul className="space-y-1">
                        {rec.improvements.slice(0, 2).map((item, i) => (
                          <li key={i} className="text-xs text-text-muted flex items-start gap-2">
                            <Zap className="w-3 h-3 text-primary mt-0.5 flex-shrink-0" />{item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {rec.suggestions && rec.suggestions.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs font-bold text-secondary mb-2 uppercase tracking-wide">Suggestions</p>
                      <ul className="space-y-1">
                        {rec.suggestions.slice(0, 2).map((item, i) => (
                          <li key={i} className="text-xs text-text-muted flex items-start gap-2">
                            <ChevronRight className="w-3 h-3 text-secondary mt-0.5 flex-shrink-0" />{item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {rec.safety && rec.safety.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-white/5">
                    <p className="text-xs text-amber-400/80 flex items-start gap-1">
                      <span className="font-bold flex-shrink-0">⚠ Safety:</span> {rec.safety[0]}
                    </p>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {recommendations.length === 0 && (
            <div className="col-span-full fx-glass-card text-center p-16 border-white/5 bg-surface/20">
              <Brain className="w-16 h-16 text-text-muted mx-auto mb-6 opacity-20" />
              <h3 className="text-xl font-bold mb-2">Analyzing your patterns...</h3>
              <p className="text-text-muted max-w-sm mx-auto">Gemini AI is currently processing your recent activities to generate personalized health insights. Check back soon!</p>
            </div>
          )}
        </div>
      )}

      <div className="fx-glass-card bg-gradient-to-r from-primary/10 to-accent/10 border-white/10 p-8 flex items-center gap-8 overflow-hidden relative">
         <div className="flex-1 space-y-4">
            <h3 className="text-xl font-bold flex items-center gap-2">
               <Lightbulb className="text-accent" /> Why this works?
            </h3>
            <p className="text-sm text-text-muted leading-relaxed">
               Our AI models analyze your heart rate trends, workout frequency, and caloric output to suggest the most effective recovery and training cycles tailored to your current fitness level.
            </p>
         </div>
         <div className="hidden lg:block relative z-10">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full"></div>
              <Brain className="w-24 h-24 text-primary relative z-20" />
            </div>
         </div>
      </div>
    </div>
  );
};

export default RecommendationPanel;
