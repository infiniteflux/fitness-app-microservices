import React, { useContext } from 'react';
import { AuthContext } from 'react-oauth2-code-pkce';
import { LogOut, User, Bell, Search, Zap } from 'lucide-react';

const Navbar = () => {
  const { tokenData, logOut } = useContext(AuthContext);

  return (
    <nav className="fx-glass fixed top-0 w-full z-50 px-6 py-4 flex items-center justify-between border-b border-white/10">
      <div className="flex items-center gap-2">
        <div className="bg-gradient-to-br from-primary to-indigo-600 p-2 rounded-lg shadow-lg shadow-primary/30">
          <Zap className="w-5 h-5 text-white" />
        </div>
        <span className="text-2xl font-bold tracking-tight font-heading">Flux<span className="text-primary">_Fit</span></span>
      </div>

      <div className="flex-1 max-w-xl mx-12 hidden md:block">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
          <input 
            type="text" 
            placeholder="Search activities, stats, or advice..." 
            className="w-full bg-white/5 border-white/10 rounded-full py-2 pl-10 pr-4 text-sm focus:ring-1 ring-primary outline-none transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <button className="text-text-muted hover:text-white transition-colors relative">
          <Bell className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-accent rounded-full border-2 border-background"></span>
        </button>
        
        <div className="flex items-center gap-4 pl-6 border-l border-white/10">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold">{tokenData?.given_name || 'Fitness User'}</p>
            <p className="text-xs text-text-muted capitalize">{tokenData?.email || 'Athlete'}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center border-2 border-white/20">
             <User className="text-white w-5 h-5" />
          </div>
          <button 
            onClick={logOut}
            className="bg-white/5 hover:bg-white/10 p-2 rounded-lg text-text-muted hover:text-white transition-all"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
