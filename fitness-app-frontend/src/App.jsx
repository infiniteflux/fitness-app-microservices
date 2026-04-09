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
import { Trophy, Activity, LogIn } from "lucide-react";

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
          <h1 className="text-4xl font-black font-heading mb-4 tracking-tight">Fitness<span className="text-primary">Flow</span></h1>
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
            <Route path="/settings" element={
               <div className="fx-glass-card p-12 max-w-2xl">
                   <h2 className="text-2xl font-bold mb-8">System Settings</h2>
                   <div className="space-y-6">
                      <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                         <span>Units</span>
                         <span className="font-bold text-primary">Metric (kg, km)</span>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                         <span>Sync with Keycloak</span>
                         <span className="font-bold text-secondary">Active</span>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl opacity-50 cursor-not-allowed">
                         <span>Language</span>
                         <span>English</span>
                      </div>
                   </div>
               </div>
            } />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
