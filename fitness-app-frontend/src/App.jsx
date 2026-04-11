import { useContext, useEffect, useState } from "react";
import { AuthContext } from "react-oauth2-code-pkce";
import { useDispatch, useSelector } from "react-redux";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router";
import { setCredentials, logout } from "./store/authSlice";

// Components
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import ActivityList from "./components/ActivityList";
import ActivityForm from "./components/ActivityForm";
import RecommendationPanel from "./components/RecommendationPanel";
import { Trophy, Activity, LogIn, Settings, Target, CheckCircle } from "lucide-react";

// ─── Settings Page ─────────────────────────────────────────────────────────
const SettingsPage = () => {
  const [weeklyGoal, setWeeklyGoal] = useState(parseInt(localStorage.getItem('weeklyGoal') || '5', 10));
  const [saved, setSaved] = useState(false);
  const { tokenData } = useContext(AuthContext);

  const saveGoal = () => {
    localStorage.setItem('weeklyGoal', weeklyGoal);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-3xl font-bold font-heading">Settings</h2>
        <p className="text-text-muted mt-1">Personalize your Flux_Fit experience.</p>
      </div>

      {/* Weekly Goal */}
      <div className="fx-glass-card border-white/5 bg-surface/30">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-primary/10 p-3 rounded-xl">
            <Target className="text-primary w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-lg">Weekly Workout Goal</h3>
            <p className="text-text-muted text-sm">How many workouts do you want to complete each week?</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white/5 rounded-xl p-3 flex-1">
            {[1,2,3,4,5,6,7].map(n => (
              <button
                key={n}
                onClick={() => setWeeklyGoal(n)}
                className={`w-10 h-10 rounded-xl font-bold text-sm transition-all ${
                  weeklyGoal === n
                    ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-110'
                    : 'bg-white/5 text-text-muted hover:bg-white/10 hover:text-white'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          <button
            onClick={saveGoal}
            className="flex items-center gap-2 bg-primary hover:bg-primary-hover px-6 py-3 rounded-xl font-bold transition-all shadow-lg"
          >
            {saved ? <><CheckCircle className="w-4 h-4" /> Saved!</> : 'Save Goal'}
          </button>
        </div>
        <p className="text-text-muted text-xs mt-3">Current goal: <strong className="text-primary">{weeklyGoal} workouts/week</strong></p>
      </div>

      {/* Account Info */}
      <div className="fx-glass-card border-white/5 bg-surface/30">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-secondary/10 p-3 rounded-xl">
            <Settings className="text-secondary w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-lg">Account Information</h3>
            <p className="text-text-muted text-sm">Your Keycloak identity details.</p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
            <span className="text-text-muted text-sm">Name</span>
            <span className="font-bold">{tokenData?.given_name || '—'} {tokenData?.family_name || ''}</span>
          </div>
          <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
            <span className="text-text-muted text-sm">Email</span>
            <span className="font-bold">{tokenData?.email || '—'}</span>
          </div>
          <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
            <span className="text-text-muted text-sm">Sync with Keycloak</span>
            <span className="font-bold text-secondary">Active ✓</span>
          </div>
          <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
            <span className="text-text-muted text-sm">Units</span>
            <span className="font-bold text-primary">Metric (kg, km)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
// ───────────────────────────────────────────────────────────────────────────

function App() {
  const { token, tokenData, logIn, isAuthenticated } = useContext(AuthContext);
  const dispatch = useDispatch();
  const auth = useSelector(state => state.auth);

  useEffect(() => {
    if (token && tokenData) {
      dispatch(setCredentials({ token, user: tokenData }));
      // Persist to localStorage for side-effects and standard component access
      localStorage.setItem('token', token);
      localStorage.setItem('userId', tokenData.sub || tokenData.id);
    }
  }, [token, tokenData, dispatch]);

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-[#0a0f1d]">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/20 rounded-full blur-[120px]"></div>
        
        <div className="fx-glass w-full max-w-md p-10 rounded-[2.5rem] text-center relative z-10 border-white/10 shadow-2xl">
          <div className="inline-flex p-5 rounded-[1.5rem] bg-gradient-to-br from-primary to-indigo-600 shadow-xl shadow-primary/30 mb-8 transform rotate-6">
            <Activity className="text-white w-10 h-10" />
          </div>
          <h1 className="text-4xl font-black font-heading mb-4 tracking-tight">Flux<span className="text-primary">_Fit</span></h1>
          <p className="text-text-muted mb-10 text-lg leading-relaxed font-medium">Your personal microservices-powered fitness companion. Elevate your performance.</p>
          
          <button 
            onClick={() => logIn()}
            className="w-full flex items-center justify-center gap-3 bg-primary hover:bg-primary-hover text-white py-5 rounded-2xl font-black text-lg transition-all shadow-xl shadow-primary/20 group hover:scale-[1.02] active:scale-[0.98]"
          >
            <LogIn className="w-6 h-6 group-hover:translate-x-1 transition-transform" /> START JOURNEY
          </button>
          
          <p className="mt-8 text-xs font-bold text-text-muted/40 uppercase tracking-[0.2em]">Secure Authentication via Keycloak</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-background">
        <Navbar />
        <Sidebar />
        
        <main className="lg:ml-64 pt-24 px-6 pb-20 max-w-7xl mx-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/activities" element={<ActivityList />} />
            <Route path="/track" element={
              <div className="space-y-8">
                 <div className="flex items-center justify-between">
                    <div>
                       <h2 className="text-3xl font-bold font-heading">Activity Tracking</h2>
                       <p className="text-text-muted mt-1">Log your physical data for deep AI analysis.</p>
                    </div>
                    <ActivityForm onActivitiesAdded={() => window.location.href = '/activities'} />
                 </div>
                 <ActivityList />
              </div>
            } />
            <Route path="/recommendations" element={<RecommendationPanel />} />
            <Route path="/awards" element={
               <div className="fx-glass-card text-center p-20 border-dashed border-white/5 opacity-50">
                  <Trophy className="w-16 h-16 mx-auto mb-6 text-accent" />
                  <h3 className="text-2xl font-bold mb-2">Championship Feature</h3>
                  <p>Global leaderboards and awards are coming soon!</p>
               </div>
            } />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
