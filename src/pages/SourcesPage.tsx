import React, { useState } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { Card } from '../components/common/Card';
import { Cpu, CheckCircle2, AlertCircle, RefreshCw, Radio, Terminal, Link, Globe, Server } from 'lucide-react';
import { useSocStore } from '../store';

const initialSources = [
  { id: 'src-1', name: 'Windows Event Forwarding (WEF)', type: 'OS Logs', eps: 4520, status: 'Online', latency: '4ms', enabled: true, icon: <Server className="w-5 h-5 text-cyber-blue" /> },
  { id: 'src-2', name: 'Linux Auditd & Syslog Collector', type: 'OS Logs', eps: 3840, status: 'Online', latency: '6ms', enabled: true, icon: <Terminal className="w-5 h-5 text-cyber-cyan" /> },
  { id: 'src-3', name: 'Palo Alto Perimeter Firewalls', type: 'Network', eps: 8900, status: 'Online', latency: '2ms', enabled: true, icon: <Radio className="w-5 h-5 text-cyber-green" /> },
  { id: 'src-4', name: 'AWS CloudTrail & GuardDuty', type: 'Cloud Infrastructure', eps: 2150, status: 'Online', latency: '12ms', enabled: true, icon: <Globe className="w-5 h-5 text-cyber-yellow" /> },
  { id: 'src-5', name: 'Nginx / Cloudflare Edge Web Access', type: 'Application Tier', eps: 6420, status: 'Online', latency: '5ms', enabled: true, icon: <Server className="w-5 h-5 text-cyber-orange" /> },
  { id: 'src-6', name: 'Wireshark Live Packet Sniffer', type: 'Network Deep Inspection', eps: 1482, status: 'Online', latency: '1ms', enabled: true, icon: <Terminal className="w-5 h-5 text-cyber-purple" /> },
  { id: 'src-7', name: 'Phishing Threat Intel Feeds', type: 'Intelligence Feeds', eps: 120, status: 'Online', latency: '45ms', enabled: true, icon: <Link className="w-5 h-5 text-cyber-red" /> },
];

export const SourcesPage: React.FC = () => {
  const [sources, setSources] = useState(initialSources);
  const { addToast } = useSocStore();

  const handleToggle = (id: string, name: string) => {
    setSources((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const nextState = !s.enabled;
          addToast(
            nextState ? 'Log Ingestion Enabled' : 'Log Ingestion Suspended',
            `Collector "${name}" is now ${nextState ? 'active' : 'paused'}.`,
            nextState ? 'success' : 'warning'
          );
          return { ...s, enabled: nextState, status: nextState ? 'Online' : 'Paused' };
        }
        return s;
      })
    );
  };

  const totalEps = sources.filter((s) => s.enabled).reduce((acc, s) => acc + s.eps, 0);

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto animate-in fade-in">
      <PageHeader
        title="Telemetry Ingestion &amp; Log Sources"
        subtitle={`Active Sensor Integrations (${sources.filter((s) => s.enabled).length}/${sources.length} Online) · Total Ingest Rate: ${totalEps.toLocaleString()} Events / Sec`}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sources.map((src) => (
          <Card key={src.id} className="relative overflow-hidden">
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center">
                    {src.icon}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white leading-snug">{src.name}</h3>
                    <span className="text-[10px] text-cyber-muted font-mono">{src.type}</span>
                  </div>
                </div>

                {/* Status Toggle Switch */}
                <button
                  onClick={() => handleToggle(src.id, src.name)}
                  className={`w-10 h-5 flex items-center rounded-full p-0.5 transition-colors ${
                    src.enabled ? 'bg-cyber-cyan' : 'bg-white/10'
                  }`}
                >
                  <div
                    className={`bg-[#040b1a] w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      src.enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/[0.06] text-center font-mono">
                <div className="p-1.5 rounded bg-white/[0.02]">
                  <span className="text-[9px] text-cyber-muted uppercase block">Events/Sec</span>
                  <span className="text-xs font-bold text-cyber-cyan">
                    {src.enabled ? src.eps.toLocaleString() : '0'}
                  </span>
                </div>
                <div className="p-1.5 rounded bg-white/[0.02]">
                  <span className="text-[9px] text-cyber-muted uppercase block">Latency</span>
                  <span className="text-xs font-bold text-white">{src.latency}</span>
                </div>
                <div className="p-1.5 rounded bg-white/[0.02]">
                  <span className="text-[9px] text-cyber-muted uppercase block">Status</span>
                  <span
                    className={`text-[10px] font-bold ${
                      src.enabled ? 'text-cyber-green' : 'text-cyber-muted'
                    }`}
                  >
                    {src.status}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default SourcesPage;
