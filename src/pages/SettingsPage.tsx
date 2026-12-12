import React, { useState } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { Card } from '../components/common/Card';
import {
  Settings,
  Sliders,
  Users,
  Shield,
  Bell,
  Database,
  User,
  Save,
  Check,
  Plus,
  Server,
  Key,
  Smartphone,
  Mail,
  MessageSquare,
  AlertTriangle,
  Lock,
  Search,
} from 'lucide-react';
import { useSocStore } from '../store';

export const SettingsPage: React.FC = () => {
  const { addToast } = useSocStore();
  const [activeTab, setActiveTab] = useState<'decision' | 'profile' | 'roles' | 'thresholds' | 'cmdb' | 'notifications'>('decision');

  // Decision Score Weights (Score = wSE * SE - wBI * BI)
  const [wSE, setWSE] = useState(0.6);
  const [wBI, setWBI] = useState(0.4);

  // Live candidates calculated based on weights
  const candidates = [
    { action: 'Block IP', se: 95, bi: 15 },
    { action: 'Rate Limit', se: 70, bi: 10 },
    { action: 'Isolate Host', se: 90, bi: 75 },
    { action: 'Monitor Only', se: 20, bi: 5 },
  ].map((c) => ({
    ...c,
    score: +(wSE * c.se - wBI * c.bi).toFixed(1),
  })).sort((a, b) => b.score - a.score);

  // Thresholds state
  const [criticalThreshold, setCriticalThreshold] = useState(90);
  const [highThreshold, setHighThreshold] = useState(70);
  const [autoContainmentEnabled, setAutoContainmentEnabled] = useState(true);
  const [twoPersonRule, setTwoPersonRule] = useState(true);

  // Notifications state
  const [slackWebhook, setSlackWebhook] = useState('https://hooks.slack.com/services/T00/B00/XXXX');
  const [slackEnabled, setSlackEnabled] = useState(true);
  const [pagerDutyEnabled, setPagerDutyEnabled] = useState(true);
  const [emailDigest, setEmailDigest] = useState('Daily Executive Summary');
  const [smsUrgent, setSmsUrgent] = useState(true);

  // CMDB search
  const [cmdbSearch, setCmdbSearch] = useState('');

  const cmdbAssets = [
    { name: 'Web-App-Prod-01', ip: '172.16.0.4', os: 'Ubuntu 22.04 LTS', env: 'Production', crit: 'High', owner: 'DevOps / SRE' },
    { name: 'DB-Cluster-Primary', ip: '172.16.0.12', os: 'PostgreSQL 15 on RHEL 9', env: 'Production', crit: 'Critical', owner: 'Data Platform' },
    { name: 'Auth-Gateway-02', ip: '10.0.1.15', os: 'RHEL 9.2', env: 'Production', crit: 'Critical', owner: 'SecOps' },
    { name: 'Finance-Wkstation-09', ip: '192.168.4.112', os: 'Windows 11 Enterprise', env: 'Internal Corp', crit: 'High', owner: 'Finance IT' },
    { name: 'Edge-Firewall-Primary', ip: '198.51.100.1', os: 'PAN-OS 11.0', env: 'Perimeter', crit: 'Critical', owner: 'Network Eng' },
    { name: 'Dev-Cluster-Node-04', ip: '10.244.2.19', os: 'Alpine Linux', env: 'Staging', crit: 'Medium', owner: 'Eng QA' },
  ];

  const filteredCmdb = cmdbAssets.filter((a) =>
    a.name.toLowerCase().includes(cmdbSearch.toLowerCase()) ||
    a.ip.toLowerCase().includes(cmdbSearch.toLowerCase()) ||
    a.owner.toLowerCase().includes(cmdbSearch.toLowerCase())
  );

  const handleSaveSettings = (section: string) => {
    addToast('Configuration Saved', `${section} parameters updated and persisted.`, 'success');
  };

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto animate-in fade-in">
      <PageHeader
        title="SOC Platform Settings &amp; Engine Tuning"
        subtitle="Decision Score Optimization, Role-Based Access Control, Alert Severity Thresholds, CMDB Assets, and Notification Channels"
      />

      {/* Settings Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-white/[0.08] pb-2 overflow-x-auto text-xs">
        {[
          { id: 'decision', label: 'Decision Score Weights', icon: <Sliders className="w-4 h-4" /> },
          { id: 'profile', label: 'Analyst Profile', icon: <User className="w-4 h-4" /> },
          { id: 'roles', label: 'Users & Roles', icon: <Users className="w-4 h-4" /> },
          { id: 'thresholds', label: 'Severity Thresholds & Approval Rules', icon: <Shield className="w-4 h-4" /> },
          { id: 'cmdb', label: 'CMDB Asset Catalog', icon: <Database className="w-4 h-4" /> },
          { id: 'notifications', label: 'Notification Channels', icon: <Bell className="w-4 h-4" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl transition-all whitespace-nowrap font-medium ${
              activeTab === tab.id
                ? 'bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/40 shadow-[0_0_12px_rgba(25,211,230,0.15)] font-bold'
                : 'text-cyber-muted hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* 1. Tab: Decision Score Weights */}
      {activeTab === 'decision' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-6 space-y-4">
            <Card
              headerIcon={<Sliders className="w-4 h-4 text-cyber-cyan" />}
              headerTitle="Autonomous Remediation Scoring Formula"
            >
              <div className="space-y-5">
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.06] font-mono text-xs">
                  <div className="text-cyber-muted text-[10px] uppercase font-bold">Dynamic Engine Objective Function</div>
                  <div className="text-sm font-bold text-cyber-cyan mt-1">
                    Score = ({wSE.toFixed(2)} × Security Effectiveness) - ({wBI.toFixed(2)} × Business Impact)
                  </div>
                </div>

                {/* Weight SE Slider */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">Security Effectiveness Weight (α)</span>
                    <span className="font-mono text-cyber-cyan font-bold text-sm">{wSE.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1.0"
                    step="0.05"
                    value={wSE}
                    onChange={(e) => setWSE(parseFloat(e.target.value))}
                    className="w-full accent-cyber-cyan cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-cyber-muted font-mono">
                    <span>0.10 (Cautious)</span>
                    <span>1.00 (Max Security Stance)</span>
                  </div>
                </div>

                {/* Weight BI Slider */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">Business Impact Penalty Weight (β)</span>
                    <span className="font-mono text-cyber-orange font-bold text-sm">{wBI.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.0"
                    max="1.0"
                    step="0.05"
                    value={wBI}
                    onChange={(e) => setWBI(parseFloat(e.target.value))}
                    className="w-full accent-cyber-orange cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-cyber-muted font-mono">
                    <span>0.00 (Tolerate Disruptions)</span>
                    <span>1.00 (Strict Zero-Downtime)</span>
                  </div>
                </div>

                <button
                  onClick={() => handleSaveSettings('Decision weights')}
                  className="px-5 py-2.5 rounded-xl bg-cyber-cyan text-[#040b1a] font-bold text-xs hover:bg-[#20e2f5] transition-all flex items-center space-x-2 shadow-[0_0_12px_rgba(25,211,230,0.3)] active:scale-95"
                >
                  <Save className="w-4 h-4 stroke-[2.5]" />
                  <span>Save Engine Parameters</span>
                </button>
              </div>
            </Card>
          </div>

          {/* Live Preview Ranking */}
          <div className="lg:col-span-6">
            <Card
              headerIcon={<Shield className="w-4 h-4 text-cyber-cyan" />}
              headerTitle="Live Action Ranking Preview"
            >
              <div className="space-y-2">
                <span className="text-[11px] text-cyber-muted">
                  How recommendations dynamically rank under current slider coefficients:
                </span>
                <div className="space-y-2 mt-2">
                  {candidates.map((cand, idx) => (
                    <div
                      key={cand.action}
                      className={`p-3 rounded-xl border transition-all ${
                        idx === 0
                          ? 'bg-cyber-cyan/15 border-cyber-cyan shadow-[0_0_15px_rgba(25,211,230,0.15)] text-white'
                          : 'bg-white/[0.02] border-white/[0.06] text-cyber-muted'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="w-5 text-xs font-mono font-bold text-cyber-muted">#{idx + 1}</span>
                          <span className="font-semibold text-white text-xs">{cand.action}</span>
                          {idx === 0 && (
                            <span className="px-1.5 py-0.2 rounded bg-cyber-green/20 text-cyber-green border border-cyber-green/40 text-[9px] font-bold">
                              Selected by AI Engine
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-sm font-black text-cyber-cyan">
                          {cand.score} pts
                        </div>
                      </div>
                      <div className="flex items-center space-x-4 text-[10px] text-cyber-muted mt-1 font-mono">
                        <span>SE: {cand.se}%</span>
                        <span>BI: {cand.bi}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* 2. Tab: Profile */}
      {activeTab === 'profile' && (
        <Card headerIcon={<User className="w-4 h-4 text-cyber-cyan" />} headerTitle="SOC Analyst Profile">
          <div className="max-w-xl space-y-4 text-xs">
            <div className="flex items-center space-x-4 pb-3 border-b border-white/[0.06]">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyber-cyan/40 to-cyber-blue/60 border border-cyber-cyan/50 flex items-center justify-center text-white text-xl font-bold shadow-[0_0_15px_rgba(25,211,230,0.3)]">
                SP
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Shreyas Pund</h3>
                <span className="text-xs text-cyber-cyan font-mono">Lead Incident Responder (Tier 3)</span>
                <div className="text-[10px] text-cyber-muted mt-0.5">Security Operations Center · ID: SEC-84920</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-cyber-muted block mb-1">Full Legal Name</label>
                <input
                  type="text"
                  defaultValue="Shreyas Pund"
                  className="w-full bg-[#071329] border border-cyber-border rounded-xl p-2.5 text-white focus:outline-none focus:border-cyber-cyan"
                />
              </div>
              <div>
                <label className="text-cyber-muted block mb-1">Corporate Email</label>
                <input
                  type="text"
                  defaultValue="shreyas.pund@corp.ai-soc"
                  className="w-full bg-[#071329] border border-cyber-border rounded-xl p-2.5 text-white focus:outline-none focus:border-cyber-cyan"
                />
              </div>
            </div>

            <div>
              <label className="text-cyber-muted block mb-1">Active Timezone</label>
              <input
                type="text"
                defaultValue="UTC+05:30 (India Standard Time / IST)"
                className="w-full bg-[#071329] border border-cyber-border rounded-xl p-2.5 text-white focus:outline-none focus:border-cyber-cyan"
              />
            </div>

            <div className="pt-2">
              <button
                onClick={() => handleSaveSettings('Analyst Profile')}
                className="px-5 py-2 rounded-xl bg-cyber-cyan text-[#040b1a] font-bold text-xs hover:bg-[#20e2f5] transition-all"
              >
                Save Profile Details
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* 3. Tab: Users and Roles */}
      {activeTab === 'roles' && (
        <Card
          headerIcon={<Users className="w-4 h-4 text-cyber-cyan" />}
          headerTitle="Role-Based Access Control (RBAC) &amp; SOC Team Roster"
          headerAction={
            <button
              onClick={() => addToast('Invite Sent', 'Sent SOC invitation email to team member', 'info')}
              className="px-3 py-1.5 rounded-xl bg-cyber-cyan text-[#040b1a] font-bold text-xs flex items-center space-x-1"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Invite Analyst</span>
            </button>
          }
          noPadding
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] text-cyber-muted uppercase text-[10px] font-semibold">
                  <th className="py-2.5 px-3">Team Member</th>
                  <th className="py-2.5 px-3">Assigned Role</th>
                  <th className="py-2.5 px-2 text-center">Containment Authority</th>
                  <th className="py-2.5 px-2 text-center">Policy Edit</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.03]">
                {[
                  { name: 'Shreyas Pund', email: 'shreyas.pund@corp.ai-soc', role: 'Lead SOC Analyst / Admin', contain: true, policy: true, status: 'Active (On Duty)' },
                  { name: 'Elena Rostova', email: 'elena.rostova@corp.ai-soc', role: 'Tier 3 Forensics Lead', contain: true, policy: true, status: 'Active (On Duty)' },
                  { name: 'David Kim', email: 'david.kim@corp.ai-soc', role: 'Tier 2 Triage Analyst', contain: true, policy: false, status: 'Active' },
                  { name: 'Marcus Vance', email: 'marcus.vance@corp.ai-soc', role: 'Network Security Responder', contain: true, policy: false, status: 'Offline' },
                ].map((user, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.02]">
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-white">{user.name}</div>
                      <div className="text-[10px] text-cyber-muted font-mono">{user.email}</div>
                    </td>
                    <td className="py-2.5 px-3 font-medium text-cyber-cyan">{user.role}</td>
                    <td className="py-2.5 px-2 text-center">
                      <span className="text-cyber-green font-bold">Enabled</span>
                    </td>
                    <td className="py-2.5 px-2 text-center">
                      {user.policy ? (
                        <span className="text-cyber-green font-bold">Granted</span>
                      ) : (
                        <span className="text-cyber-muted">Read-Only</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <span className="px-2 py-0.5 rounded-full bg-cyber-green/15 text-cyber-green text-[10px] font-semibold">
                        {user.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* 4. Tab: Severity Thresholds & Approval Rules */}
      {activeTab === 'thresholds' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card
            headerIcon={<AlertTriangle className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="Automated Alert Escalation Thresholds"
          >
            <div className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-white font-medium">Critical Incident Escalation Threshold</span>
                  <span className="font-mono text-cyber-red font-bold">{criticalThreshold}% Attack Probability</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={criticalThreshold}
                  onChange={(e) => setCriticalThreshold(parseInt(e.target.value))}
                  className="w-full accent-cyber-red cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-white font-medium">High Risk Escalation Threshold</span>
                  <span className="font-mono text-cyber-orange font-bold">{highThreshold}% Attack Probability</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="90"
                  value={highThreshold}
                  onChange={(e) => setHighThreshold(parseInt(e.target.value))}
                  className="w-full accent-cyber-orange cursor-pointer"
                />
              </div>

              <button
                onClick={() => handleSaveSettings('Escalation Thresholds')}
                className="px-4 py-2 rounded-xl bg-cyber-cyan text-[#040b1a] font-bold text-xs hover:bg-[#20e2f5] transition-all"
              >
                Save Thresholds
              </button>
            </div>
          </Card>

          <Card
            headerIcon={<Lock className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="Containment Governance &amp; Multi-Party Approval"
          >
            <div className="space-y-3.5 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <div>
                  <div className="font-semibold text-white">Autonomous Host Isolation</div>
                  <div className="text-[11px] text-cyber-muted mt-0.5">Allow AI Engine to quarantine infected endpoints below 50ms</div>
                </div>
                <input
                  type="checkbox"
                  checked={autoContainmentEnabled}
                  onChange={(e) => setAutoContainmentEnabled(e.target.checked)}
                  className="w-4 h-4 accent-cyber-cyan cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <div>
                  <div className="font-semibold text-white">Two-Analyst Rule for Primary DBs</div>
                  <div className="text-[11px] text-cyber-muted mt-0.5">Require dual signoff before isolating core production database nodes</div>
                </div>
                <input
                  type="checkbox"
                  checked={twoPersonRule}
                  onChange={(e) => setTwoPersonRule(e.target.checked)}
                  className="w-4 h-4 accent-cyber-cyan cursor-pointer"
                />
              </div>

              <button
                onClick={() => handleSaveSettings('Governance Rules')}
                className="px-4 py-2 rounded-xl bg-cyber-cyan text-[#040b1a] font-bold text-xs hover:bg-[#20e2f5] transition-all"
              >
                Update Approval Rules
              </button>
            </div>
          </Card>
        </div>
      )}

      {/* 5. Tab: CMDB Assets */}
      {activeTab === 'cmdb' && (
        <Card
          headerIcon={<Server className="w-4 h-4 text-cyber-cyan" />}
          headerTitle="Configuration Management Database (CMDB) Assets"
          headerAction={
            <div className="relative w-56">
              <Search className="w-3.5 h-3.5 text-cyber-muted absolute left-2.5 top-2" />
              <input
                type="text"
                value={cmdbSearch}
                onChange={(e) => setCmdbSearch(e.target.value)}
                placeholder="Search assets, IP, owner..."
                className="w-full bg-[#071329] border border-cyber-border rounded-xl pl-8 pr-3 py-1 text-xs text-white focus:outline-none focus:border-cyber-cyan"
              />
            </div>
          }
          noPadding
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] text-cyber-muted uppercase text-[10px] font-semibold">
                  <th className="py-2.5 px-3">Asset Hostname</th>
                  <th className="py-2.5 px-3">IP Address</th>
                  <th className="py-2.5 px-3">Operating System</th>
                  <th className="py-2.5 px-2">Environment</th>
                  <th className="py-2.5 px-2 text-center">Criticality</th>
                  <th className="py-2.5 px-3 text-right">Service Owner</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.03]">
                {filteredCmdb.map((ast) => (
                  <tr key={ast.name} className="hover:bg-white/[0.02]">
                    <td className="py-2.5 px-3 font-semibold text-white">{ast.name}</td>
                    <td className="py-2.5 px-3 font-mono text-cyber-cyan">{ast.ip}</td>
                    <td className="py-2.5 px-3 text-cyber-muted">{ast.os}</td>
                    <td className="py-2.5 px-2 text-white">{ast.env}</td>
                    <td className="py-2.5 px-2 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          ast.crit === 'Critical'
                            ? 'bg-cyber-red/20 text-cyber-red border border-cyber-red/30'
                            : ast.crit === 'High'
                            ? 'bg-cyber-orange/20 text-cyber-orange border border-cyber-orange/30'
                            : 'bg-cyber-blue/20 text-cyber-blue border border-cyber-blue/30'
                        }`}
                      >
                        {ast.crit}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right text-cyber-muted text-[11px]">{ast.owner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* 6. Tab: Notifications */}
      {activeTab === 'notifications' && (
        <Card
          headerIcon={<Bell className="w-4 h-4 text-cyber-cyan" />}
          headerTitle="Alert Paging &amp; Integration Webhooks"
        >
          <div className="max-w-xl space-y-4 text-xs">
            {/* Slack */}
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <MessageSquare className="w-4 h-4 text-cyber-cyan" />
                  <span className="font-semibold text-white">Slack SOC Channel Webhook</span>
                </div>
                <input
                  type="checkbox"
                  checked={slackEnabled}
                  onChange={(e) => setSlackEnabled(e.target.checked)}
                  className="w-4 h-4 accent-cyber-cyan cursor-pointer"
                />
              </div>
              <input
                type="text"
                value={slackWebhook}
                onChange={(e) => setSlackWebhook(e.target.value)}
                className="w-full bg-[#071329] border border-cyber-border rounded-xl p-2 text-white text-xs font-mono focus:outline-none focus:border-cyber-cyan"
              />
            </div>

            {/* PagerDuty */}
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Smartphone className="w-4 h-4 text-cyber-green" />
                <div>
                  <span className="font-semibold text-white">PagerDuty On-Call Rotation</span>
                  <div className="text-[10px] text-cyber-muted">Page on-duty analyst during Critical incidents</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={pagerDutyEnabled}
                onChange={(e) => setPagerDutyEnabled(e.target.checked)}
                className="w-4 h-4 accent-cyber-green cursor-pointer"
              />
            </div>

            {/* Email Digest */}
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-2">
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-cyber-yellow" />
                <span className="font-semibold text-white">Email Digest Frequency</span>
              </div>
              <select
                value={emailDigest}
                onChange={(e) => setEmailDigest(e.target.value)}
                className="w-full bg-[#071329] border border-cyber-border rounded-xl p-2 text-white text-xs focus:outline-none focus:border-cyber-cyan"
              >
                <option value="Real-time Alert Delivery">Real-time Alert Delivery</option>
                <option value="Daily Executive Summary">Daily Executive Summary</option>
                <option value="Weekly SOC Intelligence Digest">Weekly SOC Intelligence Digest</option>
              </select>
            </div>

            <button
              onClick={() => handleSaveSettings('Notification Integrations')}
              className="px-5 py-2.5 rounded-xl bg-cyber-cyan text-[#040b1a] font-bold text-xs hover:bg-[#20e2f5] transition-all"
            >
              Save Notification Preferences
            </button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default SettingsPage;
