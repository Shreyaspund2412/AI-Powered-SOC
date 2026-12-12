import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import {
  Search,
  Bell,
  ChevronDown,
  Menu,
  Shield,
  User,
  LogOut,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { useSocStore } from '../../store';
import { useNavigate } from 'react-router-dom';

export const TopBar: React.FC = () => {
  const {
    setCommandPaletteOpen,
    setMobileDrawerOpen,
    unreadAlertsCount,
    alerts,
    acknowledgeAlert,
  } = useSocStore();

  const [currentTime, setCurrentTime] = useState(new Date());
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const navigate = useNavigate();

  // Live ticking clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="sticky top-0 z-20 h-14 bg-[#040b1a]/85 backdrop-blur-md border-b border-cyber-border px-4 flex items-center justify-between select-none">
      {/* Left: Mobile hamburger & Global Search input */}
      <div className="flex items-center space-x-3 flex-1 max-w-xl">
        <button
          onClick={() => setMobileDrawerOpen(true)}
          className="md:hidden text-cyber-muted hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors"
          aria-label="Open sidebar navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Search Button triggering Command Palette */}
        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="flex-1 flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#0a1630]/80 border border-cyber-border hover:border-cyber-cyan/40 hover:bg-[#0c1a3a] text-xs text-cyber-muted transition-all group shadow-sm text-left"
          aria-label="Search telemetry records"
        >
          <div className="flex items-center space-x-2">
            <Search className="w-3.5 h-3.5 text-cyber-muted group-hover:text-cyber-cyan transition-colors" />
            <span className="truncate group-hover:text-white/90">
              Search IP, domain, hash, incident ID...
            </span>
          </div>
          <div className="flex items-center space-x-1.5 ml-2">
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono text-cyber-muted/80 bg-white/[0.05] border border-white/[0.1] rounded">
              Ctrl + K
            </kbd>
          </div>
        </button>

        {/* Demo Data Pill */}
        <div className="hidden lg:flex items-center px-2 py-0.5 rounded-full bg-cyber-cyan/10 border border-cyber-cyan/25 text-[10px] font-semibold text-cyber-cyan whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-cyber-cyan mr-1.5 animate-pulse" />
          Demo data
        </div>
      </div>

      {/* Right Side: System Online with clock, Notification Bell, User Menu */}
      <div className="flex items-center space-x-3 sm:space-x-4 pl-3">
        {/* System Online & Live Clock */}
        <div className="hidden sm:flex flex-col items-end text-right">
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-cyber-green animate-pulse shadow-[0_0_8px_rgba(34,217,138,0.8)]" />
            <span className="text-[11px] font-semibold text-white tracking-wide">
              System Online
            </span>
          </div>
          <span className="text-[10px] text-cyber-muted font-mono leading-tight mt-0.5">
            {format(currentTime, 'dd MMM yyyy, HH:mm:ss')}
          </span>
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="relative p-2 rounded-xl text-cyber-muted hover:text-white hover:bg-white/5 border border-transparent hover:border-white/10 transition-colors"
            aria-label="View notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadAlertsCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-cyber-red text-white text-[9px] font-bold flex items-center justify-center border border-[#040b1a] shadow-[0_0_8px_rgba(255,59,92,0.8)]">
                {unreadAlertsCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl bg-[#0a1630] border border-cyber-cyan/30 shadow-[0_4px_25px_rgba(0,0,0,0.7)] p-3 text-xs z-50 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-2 border-b border-white/[0.08]">
                <div className="font-semibold text-white flex items-center space-x-1.5">
                  <Bell className="w-3.5 h-3.5 text-cyber-cyan" />
                  <span>Unresolved Alerts</span>
                </div>
                <span className="text-[10px] text-cyber-muted">{alerts.length} total</span>
              </div>
              <div className="divide-y divide-white/[0.04] max-h-64 overflow-y-auto mt-1">
                {alerts.slice(0, 4).map((alert) => (
                  <div key={alert.id} className="py-2.5 flex items-start justify-between space-x-2">
                    <div>
                      <div className="font-medium text-white text-[11px]">{alert.title}</div>
                      <div className="text-[10px] text-cyber-muted font-mono mt-0.5">{alert.target}</div>
                      <div className="text-[9px] text-cyber-muted/70 mt-0.5">{alert.timeAgo}</div>
                    </div>
                    {alert.status === 'active' && (
                      <button
                        onClick={() => acknowledgeAlert(alert.id)}
                        className="text-[10px] text-cyber-cyan hover:underline flex items-center space-x-0.5 pt-0.5"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Ack</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-white/[0.08] text-center">
                <button
                  onClick={() => {
                    setIsNotificationsOpen(false);
                    navigate('/alerts');
                  }}
                  className="text-cyber-cyan hover:underline text-[11px] font-medium"
                >
                  View All Alerts →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center space-x-2.5 pl-1.5 pr-2 py-1 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/10 transition-all text-left"
            aria-label="User account menu"
          >
            {/* Avatar */}
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-cyber-cyan/40 to-cyber-blue/60 border border-cyber-cyan/50 flex items-center justify-center text-white text-xs font-bold shadow-[0_0_10px_rgba(25,211,230,0.3)]">
              SP
            </div>

            {/* Analyst Info */}
            <div className="hidden md:block leading-tight">
              <div className="text-xs font-semibold text-white tracking-wide">Shreyas Pund</div>
              <div className="text-[10px] text-cyber-muted font-medium">SOC Analyst</div>
            </div>

            <ChevronDown className="w-3.5 h-3.5 text-cyber-muted" />
          </button>

          {/* User Dropdown */}
          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl bg-[#0a1630] border border-cyber-cyan/30 shadow-[0_4px_25px_rgba(0,0,0,0.7)] p-1.5 text-xs z-50 animate-in fade-in zoom-in-95">
              <div className="px-3 py-2 border-b border-white/[0.08] mb-1">
                <div className="font-semibold text-white">Shreyas Pund</div>
                <div className="text-[10px] text-cyber-muted">shreyas.pund@corp.ai-soc</div>
              </div>

              <button
                onClick={() => {
                  setIsUserMenuOpen(false);
                  navigate('/settings');
                }}
                className="w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg hover:bg-white/5 text-cyber-muted hover:text-white transition-colors text-left"
              >
                <User className="w-3.5 h-3.5 text-cyber-cyan" />
                <span>Profile &amp; Preferences</span>
              </button>

              <button
                onClick={() => {
                  setIsUserMenuOpen(false);
                  navigate('/settings');
                }}
                className="w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg hover:bg-white/5 text-cyber-muted hover:text-white transition-colors text-left"
              >
                <Shield className="w-3.5 h-3.5 text-cyber-green" />
                <span>Security Credentials</span>
              </button>

              <div className="my-1 border-t border-white/[0.06]" />

              <button
                onClick={() => {
                  setIsUserMenuOpen(false);
                  window.location.reload();
                }}
                className="w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg hover:bg-cyber-red/10 text-cyber-red transition-colors text-left"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopBar;
