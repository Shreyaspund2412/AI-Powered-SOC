import React, { useState } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { Card } from '../components/common/Card';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { Bell, CheckCircle2, ShieldAlert, ArrowUpRight, Search } from 'lucide-react';
import { useSocStore } from '../store';
import { useNavigate } from 'react-router-dom';

export const AlertsPage: React.FC = () => {
  const { alerts, acknowledgeAlert, addToast } = useSocStore();
  const navigate = useNavigate();
  const [selectedSeverity, setSelectedSeverity] = useState('All');
  const [search, setSearch] = useState('');

  const filteredAlerts = alerts.filter((a) => {
    const matchesSev = selectedSeverity === 'All' || a.severity === selectedSeverity;
    const matchesSearch =
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.target.toLowerCase().includes(search.toLowerCase());
    return matchesSev && matchesSearch;
  });

  const handleEscalate = (alert: any) => {
    addToast('Alert Escalated to Incident', `Incident drafted for ${alert.title}`, 'danger');
    navigate('/incidents');
  };

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto animate-in fade-in">
      <PageHeader
        title="Live Alert Feed &amp; Triage Stream"
        subtitle="Real-Time Detection Ingest from Network Sensors, EDR Agents, CloudTrails, and Firewalls"
      />

      {/* Filter and Search Bar */}
      <Card noPadding className="p-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-cyber-muted absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search alerts by title or target IP/port..."
              className="w-full bg-[#071329] border border-cyber-border rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-cyber-muted/60 focus:outline-none focus:border-cyber-cyan"
            />
          </div>

          <div className="flex items-center space-x-1.5 text-xs">
            {['All', 'Critical', 'High', 'Medium', 'Low'].map((sev) => (
              <button
                key={sev}
                onClick={() => setSelectedSeverity(sev)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  selectedSeverity === sev
                    ? 'bg-cyber-cyan/20 text-cyber-cyan font-bold border border-cyber-cyan/30'
                    : 'text-cyber-muted hover:text-white'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Alerts Table */}
      <Card noPadding>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] text-cyber-muted uppercase text-[10px] font-semibold">
                <th className="py-2.5 px-3">Alert ID</th>
                <th className="py-2.5 px-3">Event Signature</th>
                <th className="py-2.5 px-3">Target Asset / Port</th>
                <th className="py-2.5 px-2 text-center">Severity</th>
                <th className="py-2.5 px-2 text-center">Status</th>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3 text-right">Triage Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.03]">
              {filteredAlerts.map((alert) => (
                <tr key={alert.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-2.5 px-3 font-mono font-bold text-cyber-cyan">{alert.id}</td>
                  <td className="py-2.5 px-3 text-white font-medium">{alert.title}</td>
                  <td className="py-2.5 px-3 text-cyber-muted font-mono">{alert.target}</td>
                  <td className="py-2.5 px-2 text-center">
                    <SeverityBadge severity={alert.severity} />
                  </td>
                  <td className="py-2.5 px-2 text-center">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        alert.status === 'acknowledged'
                          ? 'bg-cyber-green/15 text-cyber-green'
                          : 'bg-cyber-red/15 text-cyber-red'
                      }`}
                    >
                      {alert.status === 'acknowledged' ? 'Acknowledged' : 'Active'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-cyber-muted text-[11px]">{alert.timeAgo}</td>
                  <td className="py-2.5 px-3 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      {alert.status === 'active' && (
                        <button
                          onClick={() => acknowledgeAlert(alert.id)}
                          className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-cyber-cyan hover:bg-cyber-cyan/10 transition-colors text-[11px] font-semibold"
                        >
                          Acknowledge
                        </button>
                      )}
                      <button
                        onClick={() => handleEscalate(alert)}
                        className="px-2.5 py-1 rounded-lg bg-cyber-red text-white hover:bg-red-600 transition-colors text-[11px] font-bold shadow-[0_0_8px_rgba(255,59,92,0.3)]"
                      >
                        Escalate
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default AlertsPage;
