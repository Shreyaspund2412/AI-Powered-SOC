import React, { useState } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { Card } from '../components/common/Card';
import {
  Link as LinkIcon,
  Search,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Send,
  Upload,
  FileText,
  Clock,
  ArrowRight,
  ExternalLink,
  FileUp,
  Sparkles,
  CheckCircle,
} from 'lucide-react';
import { analyzePhishingUrl, PhishingAnalysisResult } from '../utils/phishingScorer';
import { useSocStore } from '../store';
import { Link } from 'react-router-dom';

const samplePresets = [
  { label: 'PayPal IP Phish', url: 'http://192.168.1.100/paypal-update-account/login.php' },
  { label: 'Risky .tk TLD', url: 'https://verify-identity-corporate.tk/auth' },
  { label: 'URL Shortener Impersonation', url: 'http://bit.ly/chase-security-verify-token' },
  { label: 'Safe Corporate URL', url: 'https://github.com/microsoft/vscode/releases' },
];

const initialHistory: PhishingAnalysisResult[] = samplePresets.map((p) =>
  analyzePhishingUrl(p.url)
);

export const PhishingPage: React.FC = () => {
  const { addAlert, addToast } = useSocStore();
  const [activeTab, setActiveTab] = useState<'single' | 'bulk'>('single');
  const [inputUrl, setInputUrl] = useState<string>('http://192.168.1.100/paypal-update-account/login.php');
  const [bulkInput, setBulkInput] = useState<string>('');
  const [result, setResult] = useState<PhishingAnalysisResult>(initialHistory[0]);
  const [history, setHistory] = useState<PhishingAnalysisResult[]>(initialHistory);

  const handleAnalyze = () => {
    if (!inputUrl.trim()) return;
    const res = analyzePhishingUrl(inputUrl);
    setResult(res);
    setHistory((prev) => [res, ...prev.filter((h) => h.url !== res.url)]);
    addToast(
      'URL Heuristic Analysis Complete',
      `Score: ${res.score}/100 · Verdict: ${res.verdict}`,
      res.score >= 60 ? 'danger' : res.score >= 30 ? 'warning' : 'success'
    );
  };

  const handleSelectPreset = (url: string) => {
    setInputUrl(url);
    const res = analyzePhishingUrl(url);
    setResult(res);
    setHistory((prev) => [res, ...prev.filter((h) => h.url !== res.url)]);
  };

  const handleBulkAnalyze = () => {
    const lines = bulkInput.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
    if (lines.length === 0) return;

    const results = lines.map(analyzePhishingUrl);
    setHistory((prev) => [...results, ...prev]);
    setResult(results[0]);
    setActiveTab('single');
    addToast('Bulk Scan Complete', `Analyzed ${results.length} URLs across feature matrix`, 'info');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setBulkInput(text);
        const lines = text.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
        if (lines.length > 0) {
          const results = lines.map(analyzePhishingUrl);
          setHistory((prev) => [...results, ...prev]);
          setResult(results[0]);
          addToast('CSV Loaded & Scored', `Extracted ${results.length} URLs from ${file.name}`, 'success');
        }
      }
    };
    reader.readAsText(file);
  };

  const handleSendToSoc = () => {
    addAlert({
      id: `ALT-PHISH-${Date.now().toString().slice(-4)}`,
      title: `Phishing Detection: ${result.verdict}`,
      target: result.url,
      severity: result.score >= 60 ? 'Critical' : 'Medium',
      timestamp: new Date().toISOString(),
      timeAgo: 'Just now',
      protocol: 'HTTPS/DNS',
      mitreTactic: 'Initial Access (T1566)',
      status: 'active',
    });
    addToast('Alert Escalated to AI-SOC', `Added ${result.url} to active threat queue`, 'danger');
  };

  // Circumference for circular gauge
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (result.score / 100) * circumference;

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto animate-in fade-in">
      <PageHeader
        title="Phishing URL Inspector &amp; Heuristic Threat Scorer"
        subtitle="Zero-Network Client-Side Structural Dissector with MITRE ATT&CK T1566 Initial Access Heuristics"
        actions={
          <div className="flex items-center space-x-2 bg-white/[0.03] border border-white/[0.08] p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('single')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'single'
                  ? 'bg-cyber-cyan/20 text-cyber-cyan font-bold border border-cyber-cyan/30'
                  : 'text-cyber-muted hover:text-white'
              }`}
            >
              Single URL Check
            </button>
            <button
              onClick={() => setActiveTab('bulk')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'bulk'
                  ? 'bg-cyber-cyan/20 text-cyber-cyan font-bold border border-cyber-cyan/30'
                  : 'text-cyber-muted hover:text-white'
              }`}
            >
              Bulk / CSV Ingest
            </button>
          </div>
        }
      />

      {/* Input Section */}
      <Card noPadding className="p-4">
        {activeTab === 'single' ? (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <LinkIcon className="w-4 h-4 text-cyber-cyan absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  placeholder="Enter suspicious URL to inspect (e.g. http://192.168.1.100/paypal/login.php)..."
                  className="w-full bg-[#071329] border border-cyber-border rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-cyber-muted/60 focus:outline-none focus:border-cyber-cyan font-mono"
                />
              </div>
              <button
                onClick={handleAnalyze}
                className="w-full sm:w-auto px-5 py-2 rounded-xl bg-cyber-cyan text-[#040b1a] font-bold text-xs hover:bg-[#20e2f5] transition-all flex items-center justify-center space-x-2 shadow-[0_0_15px_rgba(25,211,230,0.3)]"
              >
                <Search className="w-4 h-4 stroke-[2.5]" />
                <span>Check URL</span>
              </button>
            </div>

            {/* Presets Row */}
            <div className="flex items-center flex-wrap gap-2 pt-1 text-xs">
              <span className="text-[10px] text-cyber-muted uppercase font-bold tracking-wider">Test Sample:</span>
              {samplePresets.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => handleSelectPreset(preset.url)}
                  className="px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/[0.08] text-[11px] text-cyber-muted hover:text-cyber-cyan hover:border-cyber-cyan/40 transition-all font-mono"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-cyber-muted">Paste a list of URLs or upload a .csv file:</span>
              <label className="cursor-pointer px-3 py-1 rounded-xl bg-white/[0.04] border border-white/[0.08] text-cyber-cyan text-xs font-semibold hover:bg-white/10 transition-colors flex items-center space-x-1.5">
                <FileUp className="w-3.5 h-3.5" />
                <span>Upload CSV / TXT</span>
                <input
                  type="file"
                  accept=".csv,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <textarea
              value={bulkInput}
              onChange={(e) => setBulkInput(e.target.value)}
              placeholder="Paste URLs (one per line)...&#10;http://phish-secure-banking.top/login&#10;http://192.168.1.50/verify-auth&#10;https://normal-corp.com/portal"
              rows={4}
              className="w-full bg-[#071329] border border-cyber-border rounded-xl p-3 text-xs text-white placeholder-cyber-muted/60 focus:outline-none focus:border-cyber-cyan font-mono resize-none"
            />

            <div className="flex items-center justify-between">
              <span className="text-[11px] text-cyber-muted">
                Safety Guarantee: URLs are parsed statically in-browser and NEVER requested or resolved over HTTP.
              </span>
              <button
                onClick={handleBulkAnalyze}
                disabled={!bulkInput.trim()}
                className="px-4 py-1.5 rounded-xl bg-cyber-cyan text-[#040b1a] font-bold text-xs hover:bg-[#20e2f5] transition-all disabled:opacity-40"
              >
                Scan Batch
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* Result Card & Feature Breakdown */}
      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Gauge & Verdict (4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            <Card
              headerIcon={<ShieldAlert className="w-4 h-4 text-cyber-cyan" />}
              headerTitle="Heuristic Risk Assessment"
            >
              <div className="flex flex-col items-center justify-center py-4 text-center">
                {/* Animated Radial Progress Gauge */}
                <div className="relative w-40 h-40 flex items-center justify-center mb-2">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 130 130">
                    <circle
                      cx="65"
                      cy="65"
                      r={radius}
                      stroke="rgba(255, 255, 255, 0.08)"
                      strokeWidth="10"
                      fill="transparent"
                    />
                    <circle
                      cx="65"
                      cy="65"
                      r={radius}
                      stroke={result.color}
                      strokeWidth="10"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      fill="transparent"
                      className="transition-all duration-700 ease-out"
                      style={{
                        filter: `drop-shadow(0 0 8px ${result.color}80)`,
                      }}
                    />
                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-black text-white font-mono tracking-tight leading-none">
                      {result.score}
                    </span>
                    <span className="text-[10px] text-cyber-muted uppercase font-bold tracking-widest mt-1">
                      / 100 Risk
                    </span>
                  </div>
                </div>

                {/* Verdict Badge */}
                <div
                  className="px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 border"
                  style={{
                    backgroundColor: `${result.color}20`,
                    borderColor: `${result.color}50`,
                    color: result.color,
                  }}
                >
                  Verdict: {result.verdict}
                </div>

                {/* MITRE Tag linking to Matrix */}
                <Link
                  to="/mitre"
                  className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-[11px] text-cyber-muted font-mono hover:border-cyber-cyan hover:text-white transition-all mb-4"
                >
                  <span>MITRE ATT&CK:</span>
                  <span className="text-cyber-cyan font-bold">{result.mitreId} ({result.mitreTactic})</span>
                  <ExternalLink className="w-3 h-3 ml-0.5" />
                </Link>

                {/* Send to AI-SOC Button */}
                <button
                  onClick={handleSendToSoc}
                  className="w-full py-2.5 rounded-xl bg-cyber-red text-white font-bold text-xs hover:bg-red-600 transition-all shadow-[0_0_15px_rgba(255,59,92,0.35)] flex items-center justify-center space-x-2 active:scale-95"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send to AI-SOC Active Queue</span>
                </button>
              </div>

              {/* Recommended Action Box */}
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] mt-2">
                <div className="text-[10px] uppercase font-bold text-cyber-cyan mb-1 flex items-center space-x-1">
                  <CheckCircle className="w-3 h-3 text-cyber-cyan" />
                  <span>Recommended Response Action</span>
                </div>
                <p className="text-xs text-white/90 leading-relaxed">{result.recommendedAction}</p>
              </div>
            </Card>
          </div>

          {/* Feature Points Matrix (8 Cols) */}
          <div className="lg:col-span-8 space-y-4">
            <Card
              headerIcon={<FileText className="w-4 h-4 text-cyber-cyan" />}
              headerTitle="Feature-Level Penalty Weight Breakdown"
              headerAction={
                <span className="text-[10px] text-cyber-muted font-mono">
                  11 Structural Signals Evaluated
                </span>
              }
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-cyber-muted uppercase text-[10px] font-semibold">
                      <th className="py-2.5 px-3">Detector Heuristic</th>
                      <th className="py-2.5 px-3">Signal Explanation</th>
                      <th className="py-2.5 px-2 text-center">Status</th>
                      <th className="py-2.5 px-3 text-right">Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.03]">
                    {result.features.map((feat) => (
                      <tr
                        key={feat.name}
                        className={feat.triggered ? 'bg-cyber-red/10' : 'hover:bg-white/[0.02]'}
                      >
                        <td className="py-2.5 px-3 font-semibold text-white">{feat.name}</td>
                        <td className="py-2.5 px-3 text-cyber-muted text-[11px]">{feat.description}</td>
                        <td className="py-2.5 px-2 text-center">
                          {feat.triggered ? (
                            <span className="px-2 py-0.5 rounded-full bg-cyber-red/20 text-cyber-red text-[10px] font-bold border border-cyber-red/30">
                              Triggered
                            </span>
                          ) : (
                            <span className="text-cyber-muted/50 text-[11px]">Clear</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold">
                          <span className={feat.triggered ? 'text-cyber-red' : 'text-cyber-muted'}>
                            +{feat.points}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Past History Table */}
            <Card
              headerIcon={<Clock className="w-4 h-4 text-cyber-cyan" />}
              headerTitle="Recent URL Inspection Log"
              noPadding
            >
              <div className="overflow-x-auto max-h-48 overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 bg-[#071329] border-b border-white/[0.08] text-cyber-muted uppercase text-[10px]">
                    <tr>
                      <th className="py-2 px-3">Inspected URL</th>
                      <th className="py-2 px-2 text-center">Score</th>
                      <th className="py-2 px-2 text-center">Verdict</th>
                      <th className="py-2 px-3 text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.03]">
                    {history.map((h, i) => (
                      <tr
                        key={i}
                        onClick={() => setResult(h)}
                        className="hover:bg-white/[0.03] cursor-pointer transition-colors"
                      >
                        <td className="py-2 px-3 font-mono text-[11px] text-white truncate max-w-sm">
                          {h.url}
                        </td>
                        <td className="py-2 px-2 text-center font-mono font-bold" style={{ color: h.color }}>
                          {h.score}
                        </td>
                        <td className="py-2 px-2 text-center">
                          <span
                            className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                            style={{ backgroundColor: `${h.color}15`, color: h.color }}
                          >
                            {h.verdict}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-right text-cyber-muted text-[11px]">{h.timestamp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default PhishingPage;
