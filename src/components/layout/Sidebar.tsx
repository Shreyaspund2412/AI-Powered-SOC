import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ShieldAlert,
  Activity,
  BarChart3,
  Database,
  FileText,
  Bell,
  Cpu,
  Settings,
  Terminal,
  Link,
  Shield,
  Radio,
  X,
  DollarSign,
} from 'lucide-react';
import { useSocStore } from '../../store';
import { Sparkline } from '../common/Sparkline';
import { cn } from '../../utils';
import { mockSystemHealth } from '../../data/mockData';

export const Sidebar: React.FC = () => {
  const { isSidebarCollapsed, isMobileDrawerOpen, setMobileDrawerOpen } = useSocStore();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard className="w-4 h-4" /> },
    { name: 'Incidents', path: '/incidents', icon: <ShieldAlert className="w-4 h-4" />, badge: '3', badgeColor: 'bg-cyber-red text-white' },
    { name: 'Business Impact', path: '/business-impact', icon: <DollarSign className="w-4 h-4" />, isNew: true },
    { name: 'Threat Intelligence', path: '/threat-intel', icon: <Activity className="w-4 h-4" /> },
    { name: 'Analytics', path: '/analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { name: 'MITRE ATT&CK', path: '/mitre', icon: <Database className="w-4 h-4" /> },
    { name: 'Reports', path: '/reports', icon: <FileText className="w-4 h-4" /> },
    { name: 'Alerts', path: '/alerts', icon: <Bell className="w-4 h-4" /> },
    { name: 'Sources', path: '/sources', icon: <Cpu className="w-4 h-4" /> },
    { name: 'Wireshark', path: '/wireshark', icon: <Terminal className="w-4 h-4" />, isNew: true },
    { name: 'Phishing URL', path: '/phishing', icon: <Link className="w-4 h-4" />, isNew: true },
    { name: 'Settings', path: '/settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const content = (
    <div className="flex flex-col h-full justify-between py-4 px-3 select-none">
      {/* Top Section: Logo & Brand */}
      <div>
        <div className="flex items-center justify-between px-1 mb-5">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyber-cyan/15 border border-cyber-cyan/40 flex items-center justify-center text-cyber-cyan shadow-[0_0_12px_rgba(25,211,230,0.3)]">
              <span className="text-xs font-black tracking-tighter font-mono">AI</span>
            </div>
            {!isSidebarCollapsed && (
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="font-extrabold text-base tracking-wide text-white font-sans">
                    AI-SOC
                  </span>
                </div>
                <p className="text-[10px] text-cyber-muted font-normal leading-none mt-0.5 whitespace-nowrap">
                  Intelligent Threat Detection &amp; Response
                </p>
              </div>
            )}
          </div>

          {/* Mobile close button */}
          <button
            onClick={() => setMobileDrawerOpen(false)}
            className="md:hidden text-cyber-muted hover:text-white p-1 rounded-lg"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileDrawerOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 group relative',
                  isActive
                    ? 'bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/40 shadow-[0_0_15px_rgba(25,211,230,0.15)] font-semibold'
                    : 'text-cyber-muted hover:text-white hover:bg-white/[0.04] border border-transparent'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'mr-2.5 transition-colors',
                      isActive ? 'text-cyber-cyan' : 'text-cyber-muted group-hover:text-white'
                    )}
                  >
                    {item.icon}
                  </span>
                  {!isSidebarCollapsed && (
                    <span className="flex-1 truncate">{item.name}</span>
                  )}
                  {!isSidebarCollapsed && item.badge && (
                    <span
                      className={cn(
                        'ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none',
                        item.badgeColor
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                  {!isSidebarCollapsed && item.isNew && (
                    <span className="ml-auto text-[9px] font-bold px-1.5 py-0.2 rounded bg-cyber-purple/20 text-cyber-purple border border-cyber-purple/40">
                      NEW
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom Section: AI-SOC branding card & System Health card */}
      {!isSidebarCollapsed && (
        <div className="space-y-3 pt-3 border-t border-white/[0.06]">
          {/* AI-SOC / Detect Analyze Respond Card */}
          <div className="relative rounded-xl p-3 bg-gradient-to-br from-[#0c1a3a]/80 to-[#071329]/90 border border-cyber-cyan/25 shadow-[0_0_15px_rgba(25,211,230,0.08)] overflow-hidden text-center group">
            <div className="flex flex-col items-center space-y-1.5">
              <div className="w-7 h-7 rounded-full bg-cyber-cyan/15 border border-cyber-cyan/40 flex items-center justify-center text-cyber-cyan shadow-[0_0_10px_rgba(25,211,230,0.25)]">
                <Shield className="w-3.5 h-3.5" />
              </div>
              <div className="text-xs font-bold tracking-wide text-white">AI-SOC</div>
              <div className="text-[10px] text-cyber-muted flex items-center space-x-1">
                <span>Detect</span>
                <span>·</span>
                <span>Analyze</span>
                <span>·</span>
                <span>Respond</span>
              </div>
            </div>
          </div>

          {/* System Health Card */}
          <div className="rounded-xl p-2.5 bg-[#0a1630]/90 border border-cyber-green/25 shadow-[0_0_15px_rgba(34,217,138,0.08)]">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-medium text-cyber-muted">System Health</span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-cyber-green/15 text-cyber-green border border-cyber-green/30">
                Healthy
              </span>
            </div>
            <div className="py-0.5 flex justify-center">
              <Sparkline
                data={mockSystemHealth.sparkline}
                color="#22d98a"
                height={26}
                width={160}
                fillOpacity={0.2}
              />
            </div>
            <div className="text-[10px] text-cyber-muted/80 text-center mt-1">
              All systems operational
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop / Tablet Sidebar */}
      <aside
        className={cn(
          'hidden md:flex flex-col flex-shrink-0 z-30 transition-all duration-300 border-r border-cyber-border bg-[#040b1a]/90 backdrop-blur-xl h-screen sticky top-0',
          isSidebarCollapsed ? 'w-[70px]' : 'w-[200px] lg:w-[210px]'
        )}
      >
        {content}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm md:hidden animate-in fade-in"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div
            className="w-[240px] h-full bg-[#040b1a] border-r border-cyber-cyan/30 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {content}
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
