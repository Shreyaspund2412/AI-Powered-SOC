import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ShieldAlert, ArrowRight, LayoutDashboard, Terminal, Link, Activity, Radio, FileText, Database, Settings, DollarSign } from 'lucide-react';
import { useSocStore } from '../../store';
import { SeverityBadge } from './SeverityBadge';

export const CommandPalette: React.FC = () => {
  const { isCommandPaletteOpen, setCommandPaletteOpen, incidents } = useSocStore();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  // Global keydown listener for Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!isCommandPaletteOpen);
      }
      if (e.key === 'Escape' && isCommandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCommandPaletteOpen, setCommandPaletteOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isCommandPaletteOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isCommandPaletteOpen]);

  if (!isCommandPaletteOpen) return null;

  const pages = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard className="w-4 h-4 text-cyber-cyan" /> },
    { name: 'Incidents', path: '/incidents', icon: <ShieldAlert className="w-4 h-4 text-cyber-red" /> },
    { name: 'Business Impact & Financial Risk', path: '/business-impact', icon: <DollarSign className="w-4 h-4 text-cyber-orange" /> },
    { name: 'Wireshark Packet Capture', path: '/wireshark', icon: <Terminal className="w-4 h-4 text-cyber-purple" /> },
    { name: 'Phishing URL Checker', path: '/phishing', icon: <Link className="w-4 h-4 text-cyber-orange" /> },
    { name: 'Threat Intelligence', path: '/threat-intel', icon: <Activity className="w-4 h-4 text-cyber-blue" /> },
    { name: 'Analytics', path: '/analytics', icon: <Activity className="w-4 h-4 text-cyber-green" /> },
    { name: 'MITRE ATT&CK', path: '/mitre', icon: <Database className="w-4 h-4 text-cyber-yellow" /> },
    { name: 'Reports', path: '/reports', icon: <FileText className="w-4 h-4 text-cyber-muted" /> },
    { name: 'Alerts', path: '/alerts', icon: <Radio className="w-4 h-4 text-cyber-red" /> },
    { name: 'Sources', path: '/sources', icon: <Database className="w-4 h-4 text-cyber-cyan" /> },
    { name: 'Settings', path: '/settings', icon: <Settings className="w-4 h-4 text-cyber-muted" /> },
  ];

  const filteredPages = pages.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase())
  );

  const filteredIncidents = incidents.filter(
    (inc) =>
      inc.id.toLowerCase().includes(query.toLowerCase()) ||
      inc.title.toLowerCase().includes(query.toLowerCase()) ||
      inc.sourceIp.toLowerCase().includes(query.toLowerCase()) ||
      inc.asset.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 5);

  const handleSelectPage = (path: string) => {
    navigate(path);
    setCommandPaletteOpen(false);
  };

  const handleSelectIncident = (id: string) => {
    navigate(`/incidents/${id}`);
    setCommandPaletteOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        className="w-full max-w-xl bg-[#0a1630] border border-cyber-cyan/30 rounded-2xl shadow-[0_0_40px_rgba(25,211,230,0.15)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Box */}
        <div className="flex items-center px-4 py-3.5 border-b border-white/[0.08] bg-[#071228]">
          <Search className="w-5 h-5 text-cyber-cyan mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search IP, domain, hash, incident ID, or page..."
            className="flex-1 bg-transparent text-white placeholder-cyber-muted/60 text-sm focus:outline-none"
          />
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono text-cyber-muted bg-white/[0.05] border border-white/[0.1] rounded">
            ESC to close
          </kbd>
        </div>

        {/* Results Container */}
        <div className="max-h-96 overflow-y-auto p-2 divide-y divide-white/[0.04]">
          {/* Incidents Section */}
          {filteredIncidents.length > 0 && (
            <div className="py-2">
              <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-cyber-muted">
                Incidents ({filteredIncidents.length})
              </div>
              {filteredIncidents.map((inc) => (
                <button
                  key={inc.id}
                  onClick={() => handleSelectIncident(inc.id)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/[0.05] text-left transition-colors group"
                >
                  <div className="flex items-center space-x-3">
                    <span className="font-mono text-xs font-semibold text-cyber-cyan">
                      {inc.id}
                    </span>
                    <span className="text-sm text-white group-hover:text-cyber-cyan transition-colors">
                      {inc.title}
                    </span>
                    <span className="text-xs text-cyber-muted">({inc.asset})</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <SeverityBadge severity={inc.severity} size="sm" />
                    <ArrowRight className="w-3.5 h-3.5 text-cyber-muted opacity-0 group-hover:opacity-100 group-hover:text-white transition-opacity" />
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Navigation Section */}
          {filteredPages.length > 0 && (
            <div className="py-2">
              <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-cyber-muted">
                Navigation
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                {filteredPages.map((page) => (
                  <button
                    key={page.path}
                    onClick={() => handleSelectPage(page.path)}
                    className="flex items-center space-x-2.5 px-3 py-2 rounded-lg hover:bg-white/[0.05] text-left transition-colors group"
                  >
                    <span className="p-1 rounded bg-white/[0.03] border border-white/[0.06]">
                      {page.icon}
                    </span>
                    <span className="text-xs font-medium text-white group-hover:text-cyber-cyan transition-colors">
                      {page.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {filteredIncidents.length === 0 && filteredPages.length === 0 && (
            <div className="py-8 text-center text-cyber-muted text-xs">
              No matching incidents or commands found for "{query}"
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
