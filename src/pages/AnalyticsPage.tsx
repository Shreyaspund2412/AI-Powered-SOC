import React, { useState } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { Card } from '../components/common/Card';
import { DonutChart } from '../components/common/DonutChart';
import { Sparkline } from '../components/common/Sparkline';
import {
  BarChart3,
  TrendingDown,
  TrendingUp,
  Cpu,
  CheckCircle,
  XCircle,
  Clock,
  Sparkles,
  Activity,
  Layers,
  PieChart as PieIcon,
  ShieldCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export const AnalyticsPage: React.FC = () => {
  const [timeframe, setTimeframe] = useState<'24h' | '7d' | '30d'>('24h');

  const modelMetrics = [
    { name: 'Accuracy', value: '96.4%', projected: true },
    { name: 'Precision', value: '94.8%', projected: true },
    { name: 'Recall', value: '98.1%', projected: true },
    { name: 'F1 Score', value: '96.4%', projected: true },
    { name: 'ROC-AUC', value: '0.988', projected: true },
    { name: 'MCC', value: '0.924', projected: true },
  ];

  // Alerts over time
  const alertsOverTimeData = [
    { time: '00:00', total: 18, critical: 4, high: 6 },
    { time: '03:00', total: 24, critical: 6, high: 8 },
    { time: '06:00', total: 16, critical: 3, high: 5 },
    { time: '09:00', total: 32, critical: 8, high: 10 },
    { time: '12:00', total: 28, critical: 5, high: 12 },
    { time: '15:00', total: 42, critical: 11, high: 14 },
    { time: '18:00', total: 88, critical: 24, high: 32 },
    { time: '21:00', total: 58, critical: 15, high: 22 },
    { time: '24:00', total: 64, critical: 18, high: 24 },
  ];

  // Top attack types
  const topAttackTypesData = [
    { type: 'Brute Force', count: 69, percent: 28, color: '#ff9f1c' },
    { type: 'SQL Injection', count: 55, percent: 22, color: '#19d3e6' },
    { type: 'XSS Injection', count: 37, percent: 15, color: '#2f80ff' },
    { type: 'Malware / Beacon', count: 27, percent: 11, color: '#22d98a' },
    { type: 'Phishing URLs', count: 20, percent: 8, color: '#a855f7' },
    { type: 'Port Recon Scan', count: 20, percent: 8, color: '#06b6d4' },
  ];

  // MTTD / MTTR Velocity Trend
  const mttdMttrData = [
    { month: 'May', mttd: 4.8, mttr: 18.2 },
    { month: 'Jun', mttd: 4.1, mttr: 15.6 },
    { month: 'Jul', mttd: 3.5, mttr: 13.4 },
    { month: 'Aug', mttd: 2.8, mttr: 11.2 },
    { month: 'Sep', mttd: 2.2, mttr: 8.9 },
    { month: 'Oct', mttd: 1.4, mttr: 6.5 },
  ];

  const approveRejectData = [
    { name: 'Approved', value: 94, color: '#22d98a' },
    { name: 'Rejected', value: 6, color: '#ff3b5c' },
  ];

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto animate-in fade-in">
      <PageHeader
        title="SOC Analytics &amp; Machine Learning Diagnostics"
        subtitle="Operational Efficiency, Incident Resolution Velocity (MTTD / MTTR), Threat Telemetry, and Projected ML Diagnostics"
        actions={
          <div className="flex items-center space-x-1.5 bg-white/[0.03] border border-white/[0.08] p-1 rounded-xl text-xs">
            {(['24h', '7d', '30d'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTimeframe(t)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  timeframe === t
                    ? 'bg-cyber-cyan/20 text-cyber-cyan border border-cyber-cyan/30'
                    : 'text-cyber-muted hover:text-white'
                }`}
              >
                {t === '24h' ? '24 Hours' : t === '7d' ? '7 Days' : '30 Days'}
              </button>
            ))}
          </div>
        }
      />

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* MTTD */}
        <Card glow="cyan">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-cyber-muted">Mean Time to Detect (MTTD)</span>
              <div className="text-2xl font-extrabold text-white font-mono mt-1">1.4 min</div>
              <div className="text-[11px] text-cyber-green font-semibold flex items-center mt-0.5">
                <TrendingDown className="w-3.5 h-3.5 mr-1" />
                <span>↓ 68% vs baseline</span>
              </div>
            </div>
            <Sparkline data={[4.8, 4.1, 3.5, 2.8, 2.2, 1.4]} color="#19d3e6" height={40} width={80} />
          </div>
        </Card>

        {/* MTTR */}
        <Card glow="green">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-cyber-muted">Mean Time to Respond (MTTR)</span>
              <div className="text-2xl font-extrabold text-white font-mono mt-1">6.5 min</div>
              <div className="text-[11px] text-cyber-green font-semibold flex items-center mt-0.5">
                <TrendingDown className="w-3.5 h-3.5 mr-1" />
                <span>↓ 64% vs manual baseline</span>
              </div>
            </div>
            <Sparkline data={[18.2, 15.6, 13.4, 11.2, 8.9, 6.5]} color="#22d98a" height={40} width={80} />
          </div>
        </Card>

        {/* False Positive Rate */}
        <Card glow="blue">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-cyber-muted">False Positive Rate</span>
              <div className="text-2xl font-extrabold text-white font-mono mt-1">2.1%</div>
              <div className="text-[11px] text-cyber-blue font-semibold flex items-center mt-0.5">
                <CheckCircle className="w-3.5 h-3.5 mr-1" />
                <span>Filtered by ML ensemble</span>
              </div>
            </div>
            <Sparkline data={[6.2, 5.4, 4.2, 3.8, 2.6, 2.1]} color="#2f80ff" height={40} width={80} />
          </div>
        </Card>

        {/* Approve / Reject Ratio */}
        <Card glow="orange">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-cyber-muted">Approve / Reject Ratio</span>
              <div className="text-2xl font-extrabold text-white font-mono mt-1">94.2%</div>
              <div className="text-[11px] text-cyber-orange font-semibold flex items-center mt-0.5">
                <TrendingUp className="w-3.5 h-3.5 mr-1" />
                <span>High AI confidence adherence</span>
              </div>
            </div>
            <Sparkline data={[82, 85, 88, 91, 93, 94.2]} color="#ff9f1c" height={40} width={80} />
          </div>
        </Card>
      </div>

      {/* Row 1: Alerts Over Time & Top Attack Types */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Alerts Over Time (Area Chart - 7 cols) */}
        <div className="lg:col-span-7">
          <Card
            headerIcon={<Activity className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="Alerts Volume Over Time"
            headerAction={
              <div className="flex items-center space-x-3 text-[11px]">
                <span className="flex items-center space-x-1">
                  <span className="w-2 h-2 rounded-full bg-cyber-cyan" />
                  <span className="text-cyber-muted">Total</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span className="w-2 h-2 rounded-full bg-cyber-red" />
                  <span className="text-cyber-muted">Critical</span>
                </span>
              </div>
            }
          >
            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={alertsOverTimeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="totalAlertsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#19d3e6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#19d3e6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="criticalAlertsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ff3b5c" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ff3b5c" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(141, 161, 198, 0.08)" />
                  <XAxis dataKey="time" stroke="#8da1c6" fontSize={11} />
                  <YAxis stroke="#8da1c6" fontSize={11} />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-[#0a1630] border border-cyber-cyan/30 p-2.5 rounded-xl shadow-xl text-xs space-y-1">
                            <div className="font-mono text-white font-bold">{label}</div>
                            <div className="text-cyber-cyan">Total: {payload[0]?.value} alerts</div>
                            <div className="text-cyber-red">Critical: {payload[1]?.value} alerts</div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area type="monotone" dataKey="total" stroke="#19d3e6" strokeWidth={2} fillOpacity={1} fill="url(#totalAlertsGrad)" />
                  <Area type="monotone" dataKey="critical" stroke="#ff3b5c" strokeWidth={2} fillOpacity={1} fill="url(#criticalAlertsGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Top Attack Types (5 cols) */}
        <div className="lg:col-span-5">
          <Card
            headerIcon={<PieIcon className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="Top Attack Types Breakdown"
          >
            <div className="space-y-3 pt-1">
              {topAttackTypesData.map((atk) => (
                <div key={atk.type} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-white">{atk.type}</span>
                    <span className="font-mono text-cyber-cyan font-bold">{atk.count} ({atk.percent}%)</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/[0.06] overflow-hidden p-0.5">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${atk.percent * 3.2}%`,
                        backgroundColor: atk.color,
                        boxShadow: `0 0 8px ${atk.color}66`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Row 2: MTTD / MTTR Velocity & Machine Learning Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* MTTD / MTTR Velocity Chart (6 cols) */}
        <div className="lg:col-span-6">
          <Card
            headerIcon={<Clock className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="Incident Response Velocity Trend (MTTD vs MTTR)"
            headerAction={
              <div className="flex items-center space-x-3 text-[11px]">
                <span className="flex items-center space-x-1">
                  <span className="w-2 h-2 rounded-full bg-cyber-cyan" />
                  <span className="text-cyber-muted">MTTD</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span className="w-2 h-2 rounded-full bg-cyber-green" />
                  <span className="text-cyber-muted">MTTR</span>
                </span>
              </div>
            }
          >
            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mttdMttrData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(141, 161, 198, 0.08)" />
                  <XAxis dataKey="month" stroke="#8da1c6" fontSize={11} />
                  <YAxis stroke="#8da1c6" fontSize={11} unit="m" />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-[#0a1630] border border-cyber-cyan/30 p-2.5 rounded-xl shadow-xl text-xs space-y-1">
                            <div className="text-white font-bold">{label}</div>
                            <div className="text-cyber-cyan font-mono">Mean Detect: {payload[0]?.value} min</div>
                            <div className="text-cyber-green font-mono">Mean Respond: {payload[1]?.value} min</div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="mttd" name="MTTD" fill="#19d3e6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="mttr" name="MTTR" fill="#22d98a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Projected Model Evaluation Metrics & Confusion Matrix (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <Card
            headerIcon={<Sparkles className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="AI Detection Model Performance"
            headerAction={
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/30">
                Projected
              </span>
            }
          >
            <div className="grid grid-cols-3 gap-2.5">
              {modelMetrics.map((metric) => (
                <div
                  key={metric.name}
                  className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-center"
                >
                  <span className="text-[10px] text-cyber-muted font-medium">{metric.name}</span>
                  <div className="text-lg font-black text-white font-mono mt-0.5">{metric.value}</div>
                  <span className="text-[9px] text-cyber-cyan font-mono">Projected Bench</span>
                </div>
              ))}
            </div>

            {/* Confusion Matrix Mini Grid */}
            <div className="mt-3.5 pt-3 border-t border-white/[0.06]">
              <span className="text-[11px] font-semibold text-white block mb-1.5">
                Confusion Matrix (Ensemble Validation: 10,000 Events)
              </span>
              <div className="grid grid-cols-2 gap-2 text-center text-xs font-mono">
                <div className="p-2 rounded-lg bg-cyber-green/10 border border-cyber-green/30">
                  <div className="text-cyber-green font-bold text-sm">9,480</div>
                  <div className="text-[10px] text-cyber-muted">True Positive (TP)</div>
                </div>
                <div className="p-2 rounded-lg bg-cyber-red/10 border border-cyber-red/30">
                  <div className="text-cyber-red font-bold text-sm">180</div>
                  <div className="text-[10px] text-cyber-muted">False Positive (FP)</div>
                </div>
                <div className="p-2 rounded-lg bg-cyber-orange/10 border border-cyber-orange/30">
                  <div className="text-cyber-orange font-bold text-sm">120</div>
                  <div className="text-[10px] text-cyber-muted">False Negative (FN)</div>
                </div>
                <div className="p-2 rounded-lg bg-cyber-blue/10 border border-cyber-blue/30">
                  <div className="text-cyber-blue font-bold text-sm">9,820</div>
                  <div className="text-[10px] text-cyber-muted">True Negative (TN)</div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
