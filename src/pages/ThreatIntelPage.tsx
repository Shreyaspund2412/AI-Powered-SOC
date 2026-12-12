import React, { useState } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { Card } from '../components/common/Card';
import { SeverityBadge } from '../components/common/SeverityBadge';
import {
  Search,
  Globe,
  ShieldAlert,
  Database,
  ExternalLink,
  Activity,
  AlertTriangle,
  Clock,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  Hash,
  Server,
} from 'lucide-react';
import { useSocStore } from '../store';
import { Link } from 'react-router-dom';

interface IocItem {
  indicator: string;
  type: 'IPv4' | 'Domain' | 'SHA-256' | 'URL';
  reputation: 'Malicious' | 'Suspicious' | 'High Risk' | 'Clean';
  score: number;
  firstSeen: string;
  lastSeen: string;
  threatActor: string;
  country?: string;
  tags: string[];
  relatedIncidents: { id: string; title: string; severity: 'Critical' | 'High' | 'Medium' | 'Low' }[];
}

const mockIocs: IocItem[] = [
  {
    indicator: '185.220.101.5',
    type: 'IPv4',
    reputation: 'Malicious',
    score: 94,
    firstSeen: '12 Sep 2026',
    lastSeen: '10 min ago',
    threatActor: 'APT29 / Cozy Bear',
    country: 'Russia (RU)',
    tags: ['Tor Exit Node', 'SSH Brute Force', 'Known Botnet'],
    relatedIncidents: [
      { id: 'INC-0419', title: 'Brute Force Attack on Auth Gateway', severity: 'Critical' },
      { id: 'INC-0382', title: 'Password Spraying against O365', severity: 'Medium' },
    ],
  },
  {
    indicator: 'malicious-site.com',
    type: 'Domain',
    reputation: 'Suspicious',
    score: 78,
    firstSeen: '01 Oct 2026',
    lastSeen: '46 min ago',
    threatActor: 'FIN7 / Carbanak',
    country: 'Panama (PA)',
    tags: ['Phishing Gateway', 'Credential Harvester', 'Fast Flux'],
    relatedIncidents: [
      { id: 'INC-0416', title: 'Phishing Campaign Targeting Helpdesk', severity: 'Medium' },
    ],
  },
  {
    indicator: '45.154.255.89',
    type: 'IPv4',
    reputation: 'Malicious',
    score: 91,
    firstSeen: '20 Aug 2026',
    lastSeen: '12 min ago',
    threatActor: 'Unknown Scanner Cluster',
    country: 'Bulgaria (BG)',
    tags: ['SQLi Probe', 'WAF Bypass Heuristics', 'C2 Node'],
    relatedIncidents: [
      { id: 'INC-0421', title: 'SQL Injection Attempt on /login.php', severity: 'High' },
    ],
  },
  {
    indicator: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    type: 'SHA-256',
    reputation: 'High Risk',
    score: 99,
    firstSeen: '14 Oct 2026',
    lastSeen: '1 hr ago',
    threatActor: 'Lazarus Group',
    tags: ['Cobalt Strike Beacon', 'Trojan Downloader', 'Encrypted Payload'],
    relatedIncidents: [
      { id: 'INC-0412', title: 'Malware Detected on Finance Workstation', severity: 'High' },
    ],
  },
  {
    indicator: 'verify-identity-corporate.tk',
    type: 'Domain',
    reputation: 'Malicious',
    score: 88,
    firstSeen: '15 Oct 2026',
    lastSeen: '3 hr ago',
    threatActor: 'PhishKit v4 Operator',
    country: 'Netherlands (NL)',
    tags: ['Lookalike Domain', 'OAuth Intercept', 'Free TLD'],
    relatedIncidents: [
      { id: 'INC-0416', title: 'Phishing Campaign with OAuth Stealer', severity: 'Medium' },
    ],
  },
  {
    indicator: '194.26.29.112',
    type: 'IPv4',
    reputation: 'Suspicious',
    score: 65,
    firstSeen: '05 Oct 2026',
    lastSeen: '2 hr ago',
    threatActor: 'Automated Shodan Probe',
    country: 'Seychelles (SC)',
    tags: ['Port Scanner', 'Reconnaissance', 'SYN Flood'],
    relatedIncidents: [
      { id: 'INC-0408', title: 'Port Scan on Edge Firewall', severity: 'Low' },
    ],
  },
  {
    indicator: 'c4ca4238a0b923820dcc509a6f75849b',
    type: 'SHA-256',
    reputation: 'Malicious',
    score: 96,
    firstSeen: '16 Oct 2026',
    lastSeen: '4 hr ago',
    threatActor: 'LockBit 3.0 Affiliate',
    tags: ['Ransomware Encryptor', 'Shadow Copy Deletion'],
    relatedIncidents: [
      { id: 'INC-0405', title: 'Ransomware Canary Triggered', severity: 'Critical' },
    ],
  },
];

export const ThreatIntelPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedIoc, setSelectedIoc] = useState<IocItem>(mockIocs[0]);
  const { addToast } = useSocStore();

  const filtered = mockIocs.filter((ioc) => {
    const matchesSearch =
      ioc.indicator.toLowerCase().includes(search.toLowerCase()) ||
      ioc.threatActor.toLowerCase().includes(search.toLowerCase()) ||
      ioc.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));

    const matchesType = selectedType === 'All' || ioc.type === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto animate-in fade-in">
      <PageHeader
        title="Threat Intelligence Platform (TIP)"
        subtitle="Global Indicator of Compromise (IoC) Feeds, Adversary Dossiers, Reputation Scoring, and Attack Correlation"
      />

      {/* Global IOC Search Bar & Type Filter Chips */}
      <Card noPadding className="p-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-cyber-cyan absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search IP, Domain, Hash (SHA256/MD5), Threat Group, or Attack Tag..."
              className="w-full bg-[#071329] border border-cyber-border rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-cyber-muted/60 focus:outline-none focus:border-cyber-cyan font-mono"
            />
          </div>

          <div className="flex items-center space-x-1.5 text-xs">
            {['All', 'IPv4', 'Domain', 'SHA-256'].map((t) => (
              <button
                key={t}
                onClick={() => setSelectedType(t)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  selectedType === t
                    ? 'bg-cyber-cyan/20 text-cyber-cyan font-bold border border-cyber-cyan/30'
                    : 'text-cyber-muted hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* IoC Table (7 cols) */}
        <div className="lg:col-span-7">
          <Card
            headerIcon={<Globe className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="Active Indicator of Compromise (IoC) Database"
            headerAction={
              <span className="text-[10px] text-cyber-muted font-mono">
                {filtered.length} Indicators Listed
              </span>
            }
            noPadding
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/[0.08] text-cyber-muted uppercase text-[10px] font-semibold">
                    <th className="py-2.5 px-3">Indicator</th>
                    <th className="py-2.5 px-2">Type</th>
                    <th className="py-2.5 px-2 text-center">Reputation</th>
                    <th className="py-2.5 px-3">Actor</th>
                    <th className="py-2.5 px-3 text-right">Last Seen</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.03]">
                  {filtered.map((ioc, idx) => (
                    <tr
                      key={idx}
                      onClick={() => setSelectedIoc(ioc)}
                      className={`cursor-pointer transition-colors ${
                        selectedIoc.indicator === ioc.indicator
                          ? 'bg-cyber-cyan/15 text-white'
                          : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <td className="py-2.5 px-3 font-mono font-semibold text-cyber-cyan truncate max-w-xs">
                        {ioc.indicator}
                      </td>
                      <td className="py-2.5 px-2 text-cyber-muted font-mono text-[11px]">{ioc.type}</td>
                      <td className="py-2.5 px-2 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            ioc.score >= 90
                              ? 'bg-cyber-red/20 text-cyber-red border border-cyber-red/30'
                              : ioc.score >= 70
                              ? 'bg-cyber-orange/20 text-cyber-orange border border-cyber-orange/30'
                              : 'bg-cyber-yellow/20 text-cyber-yellow'
                          }`}
                        >
                          {ioc.score} / 100
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-white font-medium">{ioc.threatActor}</td>
                      <td className="py-2.5 px-3 text-right text-cyber-muted text-[11px] font-mono">
                        {ioc.lastSeen}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Selected IoC Detail Dossier (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card
            headerIcon={<ShieldAlert className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="IoC Reputation &amp; Threat Dossier"
            headerAction={
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                  selectedIoc.score >= 90
                    ? 'bg-cyber-red/20 text-cyber-red border border-cyber-red/40'
                    : 'bg-cyber-orange/20 text-cyber-orange border border-cyber-orange/40'
                }`}
              >
                {selectedIoc.reputation}
              </span>
            }
          >
            <div className="space-y-3.5">
              <div>
                <span className="text-[10px] text-cyber-muted uppercase font-bold tracking-wider">
                  Target Indicator ({selectedIoc.type})
                </span>
                <div className="font-mono text-sm font-bold text-white break-all mt-0.5 p-2 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  {selectedIoc.indicator}
                </div>
              </div>

              {/* Stats Grid: Threat Actor, Score, First Seen, Last Seen */}
              <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                  <span className="text-[10px] text-cyber-muted uppercase block">Threat Actor</span>
                  <span className="font-semibold text-cyber-cyan text-xs mt-0.5 block truncate">
                    {selectedIoc.threatActor}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                  <span className="text-[10px] text-cyber-muted uppercase block">Reputation Score</span>
                  <span className="font-mono font-black text-cyber-red text-sm mt-0.5 block">
                    {selectedIoc.score} / 100 Risk
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                  <span className="text-[10px] text-cyber-muted uppercase block">First Seen</span>
                  <span className="font-mono text-white text-[11px] mt-0.5 block">
                    {selectedIoc.firstSeen}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                  <span className="text-[10px] text-cyber-muted uppercase block">Last Activity</span>
                  <span className="font-mono text-white text-[11px] mt-0.5 block">
                    {selectedIoc.lastSeen}
                  </span>
                </div>
              </div>

              {/* Tags */}
              <div>
                <span className="text-[10px] text-cyber-muted uppercase font-bold tracking-wider block mb-1.5">
                  Threat Classification &amp; IOC Tags
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedIoc.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.08] text-[10px] text-cyber-cyan font-mono"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Related Incidents */}
              <div className="pt-2 border-t border-white/[0.06]">
                <span className="text-[10px] text-cyber-muted uppercase font-bold tracking-wider block mb-1.5">
                  Related Incidents ({selectedIoc.relatedIncidents.length})
                </span>
                <div className="space-y-1.5">
                  {selectedIoc.relatedIncidents.map((inc) => (
                    <Link
                      key={inc.id}
                      to={`/incidents/${inc.id}`}
                      className="p-2 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-cyber-cyan/40 hover:bg-white/[0.06] transition-all flex items-center justify-between group"
                    >
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-bold text-cyber-cyan text-xs">{inc.id}</span>
                        <span className="text-white text-xs font-medium group-hover:text-cyber-cyan transition-colors truncate max-w-[200px]">
                          {inc.title}
                        </span>
                      </div>
                      <SeverityBadge severity={inc.severity} size="sm" />
                    </Link>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-white/[0.06]">
                <button
                  onClick={() =>
                    addToast(
                      'Edge Firewall Policy Dispatched',
                      `Blacklisted indicator "${selectedIoc.indicator}" across perimeter firewalls.`,
                      'danger'
                    )
                  }
                  className="w-full py-2.5 rounded-xl bg-cyber-red text-white text-xs font-bold hover:bg-red-600 transition-all shadow-[0_0_12px_rgba(255,59,92,0.3)] active:scale-95"
                >
                  Block Indicator Globally at Perimeter
                </button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ThreatIntelPage;
