import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DollarSign,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  Clock,
  ShieldAlert,
  Server,
  FileText,
  Sliders,
  RotateCcw,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Building,
  Scale,
  Zap,
  Calendar,
  ChevronDown,
  Download,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { PageHeader } from '../components/common/PageHeader';
import { Card } from '../components/common/Card';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { Skeleton } from '../components/common/Skeleton';
import { useSocStore } from '../store';
import { api } from '../services/api';
import { formatCurrency, cn } from '../utils';
import {
  BusinessUnitImpact,
  SlaExposureItem,
  RegulatoryComplianceRisk,
  LossProjectionPoint,
  IncidentCostAttribution,
  TimeRange,
} from '../types';

export const BusinessImpactPage: React.FC = () => {
  const navigate = useNavigate();
  const { timeRange, setTimeRange, addToast } = useSocStore();

  const [loading, setLoading] = useState<boolean>(true);
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [businessUnits, setBusinessUnits] = useState<BusinessUnitImpact[]>([]);
  const [slaExposures, setSlaExposures] = useState<SlaExposureItem[]>([]);
  const [regulatoryRisks, setRegulatoryRisks] = useState<RegulatoryComplianceRisk[]>([]);
  const [lossTrajectory, setLossTrajectory] = useState<LossProjectionPoint[]>([]);
  const [costAttributions, setCostAttributions] = useState<IncidentCostAttribution[]>([]);
  const [totalLoss, setTotalLoss] = useState<number>(125000);

  // Interactive What-If Simulator State
  const [simHours, setSimHours] = useState<number>(3.5);
  const [simRevenueRate, setSimRevenueRate] = useState<number>(65000);
  const [simWorkforce, setSimWorkforce] = useState<number>(420);
  const [simHourlyWage, setSimHourlyWage] = useState<number>(75);
  const [simChurnMultiplier, setSimChurnMultiplier] = useState<number>(1.35);

  // Load telemetry data
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    api.getBusinessImpactDetails(timeRange)
      .then((data) => {
        if (isMounted) {
          setTotalLoss(data.summary.estimatedLoss);
          setBusinessUnits(data.businessUnits);
          setSlaExposures(data.slaExposures);
          setRegulatoryRisks(data.regulatoryRisks);
          setLossTrajectory(data.lossTrajectory);
          setCostAttributions(data.costAttributions);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('Failed to load business impact data:', err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [timeRange]);

  // Calculated what-if outputs
  const simDirectLoss = Math.round(simHours * simRevenueRate);
  const simLaborLoss = Math.round(simHours * simWorkforce * simHourlyWage);
  const simReputationPenalty = Math.round(simDirectLoss * (simChurnMultiplier - 1));
  const simTotalLoss = simDirectLoss + simLaborLoss + simReputationPenalty;

  const handleResetSimulator = () => {
    setSimHours(3.5);
    setSimRevenueRate(65000);
    setSimWorkforce(420);
    setSimHourlyWage(75);
    setSimChurnMultiplier(1.35);
    addToast({
      title: 'Simulator Reset',
      message: 'Financial loss parameters reset to active incident defaults.',
      type: 'info',
    });
  };

  const handleExportBrief = () => {
    addToast({
      title: 'Executive Brief Generated',
      message: 'Executive Financial Exposure Brief (PDF) downloaded successfully.',
      type: 'success',
    });
  };

  const handleTriggerRemediation = (buName: string, action: string) => {
    // Optimistically update unit status
    setBusinessUnits((prev) =>
      prev.map((unit) =>
        unit.name === buName
          ? {
              ...unit,
              status: 'Warning',
              slaCurrent: Math.min(99.95, unit.slaCurrent + 0.1),
              timeToBreach: 'Remediation Active (Stabilizing)',
            }
          : unit
      )
    );

    addToast({
      title: 'Containment Action Dispatched',
      message: `${action} initiated for "${buName}". Failover routing active.`,
      type: 'success',
    });
  };

  const timeRangeLabels: Record<TimeRange, string> = {
    '24h': 'Last 24 Hours',
    '7d': 'Last 7 Days',
    '30d': 'Last 30 Days',
  };

  return (
    <div className="space-y-5 max-w-[1600px] mx-auto animate-in fade-in duration-200">
      {/* Page Header */}
      <PageHeader
        title="Business Impact &amp; Financial Risk Intelligence"
        subtitle="Quantified downtime exposure, contractual SLA liability &amp; automated cost containment"
        actions={
          <div className="flex items-center space-x-2.5">
            {/* Time range selector */}
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-[#0a1630] border border-cyber-border hover:border-cyber-cyan/40 text-xs font-medium text-white transition-all shadow-sm"
              >
                <Calendar className="w-3.5 h-3.5 text-cyber-cyan" />
                <span>{timeRangeLabels[timeRange]}</span>
                <ChevronDown className="w-3.5 h-3.5 text-cyber-muted ml-1" />
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-40 rounded-xl bg-[#0a1630] border border-cyber-cyan/30 shadow-2xl p-1 z-30 text-xs animate-in fade-in">
                  {(['24h', '7d', '30d'] as TimeRange[]).map((range) => (
                    <button
                      key={range}
                      onClick={() => {
                        setTimeRange(range);
                        setIsDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 rounded-lg transition-colors ${
                        timeRange === range
                          ? 'bg-cyber-cyan/20 text-cyber-cyan font-semibold'
                          : 'text-cyber-muted hover:text-white hover:bg-white/[0.04]'
                      }`}
                    >
                      {timeRangeLabels[range]}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Export Executive Brief button */}
            <button
              onClick={handleExportBrief}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-cyber-cyan/15 border border-cyber-cyan/40 hover:bg-cyber-cyan/25 text-cyber-cyan text-xs font-semibold shadow-[0_0_15px_rgba(25,211,230,0.15)] transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Executive Brief</span>
            </button>
          </div>
        }
      />

      {/* Top 4 KPI Metrics Row */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-[14px]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Estimated Loss */}
          <div className="cyber-card p-4 relative overflow-hidden group hover:border-cyber-red/50 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-cyber-muted">Total Estimated Loss</span>
              <div className="w-7 h-7 rounded-lg bg-cyber-red/15 border border-cyber-red/30 flex items-center justify-center text-cyber-red shadow-[0_0_10px_rgba(255,59,92,0.2)]">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-white tracking-tight mt-2">
              {formatCurrency(totalLoss)}
            </div>
            <div className="flex items-center justify-between text-[11px] mt-2">
              <span className="text-cyber-red flex items-center font-semibold">
                <TrendingUp className="w-3.5 h-3.5 mr-1" />
                +14.2% vs baseline
              </span>
              <span className="text-cyber-muted font-mono">Direct: $82.5k · Ind: $42.5k</span>
            </div>
            <div className="absolute top-0 right-0 w-24 h-24 bg-cyber-red/5 rounded-full blur-xl pointer-events-none" />
          </div>

          {/* Card 2: SLA Breach Penalties */}
          <div className="cyber-card p-4 relative overflow-hidden group hover:border-cyber-orange/50 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-cyber-muted">Active SLA Burn Rate</span>
              <div className="w-7 h-7 rounded-lg bg-cyber-orange/15 border border-cyber-orange/30 flex items-center justify-center text-cyber-orange shadow-[0_0_10px_rgba(255,159,28,0.2)]">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-white tracking-tight mt-2">
              $18,500 <span className="text-xs font-normal text-cyber-muted">/ hr</span>
            </div>
            <div className="flex items-center justify-between text-[11px] mt-2">
              <span className="text-cyber-orange flex items-center font-semibold">
                <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                2 Services At Risk
              </span>
              <span className="text-cyber-muted font-mono">Accrued: $20,700</span>
            </div>
            <div className="absolute top-0 right-0 w-24 h-24 bg-cyber-orange/5 rounded-full blur-xl pointer-events-none" />
          </div>

          {/* Card 3: Regulatory Liabilities */}
          <div className="cyber-card p-4 relative overflow-hidden group hover:border-cyber-purple/50 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-cyber-muted">Regulatory Fine Exposure</span>
              <div className="w-7 h-7 rounded-lg bg-cyber-purple/15 border border-cyber-purple/30 flex items-center justify-center text-cyber-purple shadow-[0_0_10px_rgba(168,85,247,0.2)]">
                <Scale className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-white tracking-tight mt-2">
              $450,000 <span className="text-xs font-normal text-cyber-muted">max cap</span>
            </div>
            <div className="flex items-center justify-between text-[11px] mt-2">
              <span className="text-cyber-purple flex items-center font-semibold">
                <ShieldAlert className="w-3.5 h-3.5 mr-1" />
                PCI-DSS &amp; GDPR Clock
              </span>
              <span className="text-cyber-muted font-mono">53h 12m left</span>
            </div>
            <div className="absolute top-0 right-0 w-24 h-24 bg-cyber-purple/5 rounded-full blur-xl pointer-events-none" />
          </div>

          {/* Card 4: Automated Mitigation Savings */}
          <div className="cyber-card p-4 relative overflow-hidden group hover:border-cyber-green/50 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-cyber-muted">AI Mitigation Savings</span>
              <div className="w-7 h-7 rounded-lg bg-cyber-green/15 border border-cyber-green/30 flex items-center justify-center text-cyber-green shadow-[0_0_10px_rgba(34,217,138,0.2)]">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-cyber-green tracking-tight mt-2">
              $765,000
            </div>
            <div className="flex items-center justify-between text-[11px] mt-2">
              <span className="text-cyber-green flex items-center font-semibold">
                <TrendingDown className="w-3.5 h-3.5 mr-1" />
                86.2% Loss Avoided
              </span>
              <span className="text-cyber-muted font-mono">Auto-containment</span>
            </div>
            <div className="absolute top-0 right-0 w-24 h-24 bg-cyber-green/5 rounded-full blur-xl pointer-events-none" />
          </div>
        </div>
      )}

      {/* Row 2: Loss Projection Chart & Interactive Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Loss Trajectory Area Chart (7 Cols) */}
        <div className="lg:col-span-7">
          <Card
            headerIcon={<TrendingDown className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="Financial Loss Trajectory: Unmitigated vs AI Containment"
            headerAction={
              <span className="text-[11px] font-mono text-cyber-green flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-cyber-green animate-pulse" />
                <span>$765k Cost Avoided</span>
              </span>
            }
          >
            <div className="pt-2">
              <div className="flex items-center justify-between text-xs text-cyber-muted mb-3 px-1">
                <span>Timeline (24-Hour Progression)</span>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-cyber-red/80" />
                    <span className="text-[11px] text-white">Unmitigated Loss Curve</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-cyber-cyan" />
                    <span className="text-[11px] text-white">AI-SOC Mitigated Loss</span>
                  </div>
                </div>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={lossTrajectory} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="unmitigatedGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ff3b5c" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#ff3b5c" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="mitigatedGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#19d3e6" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#19d3e6" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis
                      dataKey="hour"
                      stroke="#8da1c6"
                      fontSize={11}
                      tickLine={false}
                      axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                    />
                    <YAxis
                      stroke="#8da1c6"
                      fontSize={11}
                      tickLine={false}
                      axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                      tickFormatter={(val) => `$${val / 1000}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0a1630',
                        borderColor: 'rgba(25,211,230,0.3)',
                        borderRadius: '10px',
                        color: '#fff',
                        fontSize: '12px',
                        boxShadow: '0 0 20px rgba(0,0,0,0.8)',
                      }}
                      formatter={(val: number) => [`$${val.toLocaleString()}`, '']}
                    />
                    <Area
                      type="monotone"
                      dataKey="unmitigatedLoss"
                      name="Without Intervention"
                      stroke="#ff3b5c"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#unmitigatedGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="aiMitigatedLoss"
                      name="With AI-SOC Containment"
                      stroke="#19d3e6"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#mitigatedGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] flex items-center justify-between text-xs">
                <span className="text-cyber-muted">
                  Prompt automated mitigation (within 8m) prevents exponential lateral escalation into backend database clusters.
                </span>
                <span className="font-semibold text-cyber-cyan whitespace-nowrap ml-3">
                  ROI: +612%
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Interactive Cost-of-Downtime Simulator (5 Cols) */}
        <div className="lg:col-span-5">
          <Card
            headerIcon={<Sliders className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="Cost-of-Downtime Simulator"
            headerAction={
              <button
                onClick={handleResetSimulator}
                className="text-xs text-cyber-muted hover:text-white flex items-center space-x-1"
                title="Reset to incident baseline"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            }
          >
            <div className="space-y-3.5 pt-1">
              {/* Slider 1: Recovery Time */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-cyber-muted">Estimated Outage Duration (MTTR)</span>
                  <span className="font-mono text-white font-semibold">{simHours} Hours</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="12"
                  step="0.5"
                  value={simHours}
                  onChange={(e) => setSimHours(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyber-cyan"
                />
              </div>

              {/* Slider 2: Hourly Revenue Run-Rate */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-cyber-muted">Hourly Revenue Run-Rate</span>
                  <span className="font-mono text-white font-semibold">
                    {formatCurrency(simRevenueRate)} / hr
                  </span>
                </div>
                <input
                  type="range"
                  min="10000"
                  max="200000"
                  step="5000"
                  value={simRevenueRate}
                  onChange={(e) => setSimRevenueRate(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyber-orange"
                />
              </div>

              {/* Slider 3: Affected Employees */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-cyber-muted">Idled Workforce Count</span>
                  <span className="font-mono text-white font-semibold">{simWorkforce} Users</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="2000"
                  step="25"
                  value={simWorkforce}
                  onChange={(e) => setSimWorkforce(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyber-blue"
                />
              </div>

              {/* Slider 4: Customer Churn Multiplier */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-cyber-muted">Customer Churn &amp; Reputation Penalty</span>
                  <span className="font-mono text-white font-semibold">{simChurnMultiplier}x</span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="2.5"
                  step="0.05"
                  value={simChurnMultiplier}
                  onChange={(e) => setSimChurnMultiplier(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyber-purple"
                />
              </div>

              {/* Calculated Outputs Summary Card */}
              <div className="p-3.5 rounded-xl bg-[#071228] border border-cyber-cyan/20 space-y-2 mt-2">
                <div className="text-[11px] font-semibold text-cyber-cyan uppercase tracking-wider">
                  What-If Exposure Projection
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-cyber-muted block text-[10px]">Direct Revenue Lost:</span>
                    <span className="font-mono text-white font-semibold">
                      {formatCurrency(simDirectLoss)}
                    </span>
                  </div>
                  <div>
                    <span className="text-cyber-muted block text-[10px]">Labor Productivity Lost:</span>
                    <span className="font-mono text-white font-semibold">
                      {formatCurrency(simLaborLoss)}
                    </span>
                  </div>
                  <div>
                    <span className="text-cyber-muted block text-[10px]">Reputation Penalty:</span>
                    <span className="font-mono text-white font-semibold">
                      {formatCurrency(simReputationPenalty)}
                    </span>
                  </div>
                  <div>
                    <span className="text-cyber-muted block text-[10px]">Total Downtime Toll:</span>
                    <span className="font-mono text-cyber-red font-black text-sm">
                      {formatCurrency(simTotalLoss)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Row 3: Critical Business Units & Services Matrix */}
      <Card
        headerIcon={<Building className="w-4 h-4 text-cyber-cyan" />}
        headerTitle="Impacted Business Units &amp; Revenue Services"
        headerAction={
          <span className="text-xs text-cyber-muted font-mono">
            {businessUnits.length} Critical Units Monitored
          </span>
        }
        noPadding
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] text-cyber-muted uppercase text-[10px] tracking-wider font-semibold bg-[#071228]">
                <th className="px-4 py-3">Business Unit &amp; Service</th>
                <th className="px-3 py-3">Tier / Category</th>
                <th className="px-3 py-3">Hourly Run-Rate Loss</th>
                <th className="px-3 py-3">Uptime SLA</th>
                <th className="px-3 py-3">Time to SLA Breach</th>
                <th className="px-3 py-3">Triggering Threat</th>
                <th className="px-4 py-3 text-right">Containment Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.03]">
              {businessUnits.map((unit) => (
                <tr key={unit.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3 font-medium text-white">
                    <div className="flex items-center space-x-2">
                      <div
                        className={cn(
                          'w-2 h-2 rounded-full',
                          unit.status === 'Degraded'
                            ? 'bg-cyber-red animate-pulse'
                            : unit.status === 'Warning'
                            ? 'bg-cyber-orange'
                            : unit.status === 'Breached'
                            ? 'bg-cyber-red'
                            : 'bg-cyber-green'
                        )}
                      />
                      <span>{unit.name}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/[0.05] border border-white/[0.08] text-cyber-muted">
                      {unit.category}
                    </span>
                  </td>
                  <td className="px-3 py-3 font-mono font-bold text-cyber-red">
                    {formatCurrency(unit.hourlyLoss)} / hr
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-white text-[11px]">{unit.slaCurrent}%</span>
                      <span className="text-[10px] text-cyber-muted font-mono">/ {unit.slaTarget}%</span>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded-full text-[10px] font-semibold border',
                        unit.isBreached
                          ? 'bg-cyber-red/20 text-cyber-red border-cyber-red/40 animate-pulse'
                          : unit.status === 'Degraded' || unit.status === 'Warning'
                          ? 'bg-cyber-orange/15 text-cyber-orange border-cyber-orange/30'
                          : 'bg-cyber-green/15 text-cyber-green border-cyber-green/30'
                      )}
                    >
                      {unit.timeToBreach}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-cyber-muted">
                    <div className="flex items-center space-x-1.5">
                      <span className="truncate max-w-[170px]">{unit.activeThreat}</span>
                      {unit.relatedIncidentId && (
                        <button
                          onClick={() => navigate(`/incidents/${unit.relatedIncidentId}`)}
                          className="text-cyber-cyan hover:underline font-mono text-[10px] whitespace-nowrap"
                          title="Open incident"
                        >
                          ({unit.relatedIncidentId})
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleTriggerRemediation(unit.name, unit.recommendedAction)}
                      className="px-2.5 py-1 rounded-lg bg-cyber-cyan/15 hover:bg-cyber-cyan/25 border border-cyber-cyan/40 text-cyber-cyan text-[11px] font-semibold transition-colors"
                    >
                      {unit.status === 'Breached' || unit.status === 'Degraded'
                        ? 'Trigger Failover'
                        : 'Enforce Policy'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Row 4: SLA Contractual Exposure & Regulatory Frameworks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* SLA Breach Radar */}
        <Card
          headerIcon={<Clock className="w-4 h-4 text-cyber-orange" />}
          headerTitle="SLA Breach Velocity &amp; Penalty Accrual"
        >
          <div className="space-y-3 pt-1">
            {slaExposures.map((sla, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] flex items-center justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-semibold text-white">{sla.service}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/[0.05] text-cyber-muted">
                      {sla.tier}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3 text-[11px] text-cyber-muted font-mono">
                    <span>Target: {sla.slaTarget}</span>
                    <span>Current: {sla.currentUptime}</span>
                    <span className="text-cyber-orange">Rate: {sla.penaltyRate}</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-mono text-sm font-bold text-cyber-red">
                    {sla.accruedPenalty > 0 ? formatCurrency(sla.accruedPenalty) : 'No Fine Yet'}
                  </div>
                  <div
                    className={cn(
                      'text-[10px] font-semibold mt-0.5',
                      sla.status === 'breached'
                        ? 'text-cyber-red'
                        : sla.status === 'warning'
                        ? 'text-cyber-orange'
                        : 'text-cyber-green'
                    )}
                  >
                    {sla.breachDeadline}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Regulatory & Compliance Liabilities */}
        <Card
          headerIcon={<Scale className="w-4 h-4 text-cyber-purple" />}
          headerTitle="Regulatory Fines &amp; Mandatory Disclosure Windows"
        >
          <div className="space-y-3 pt-1">
            {regulatoryRisks.map((reg, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-white">{reg.framework}</span>
                    <span className="text-[10px] text-cyber-muted">({reg.jurisdiction})</span>
                  </div>
                  <span
                    className={cn(
                      'px-2 py-0.5 rounded-full text-[10px] font-semibold',
                      reg.riskLevel === 'Critical'
                        ? 'bg-cyber-red/20 text-cyber-red border border-cyber-red/40'
                        : reg.riskLevel === 'High'
                        ? 'bg-cyber-orange/20 text-cyber-orange border border-cyber-orange/40'
                        : 'bg-cyber-blue/20 text-cyber-blue border border-cyber-blue/40'
                    )}
                  >
                    {reg.riskLevel} Risk
                  </span>
                </div>

                <div className="text-[11px] text-cyber-muted">
                  <strong className="text-white/80">Exposed Data:</strong> {reg.exposedData}
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-white/[0.04] text-[11px]">
                  <div className="text-cyber-muted font-mono">
                    Disclosure Window: <span className="text-cyber-purple font-semibold">{reg.hoursRemaining}h remaining</span>
                  </div>
                  <div className="text-white font-mono font-semibold">
                    Max Statutory Cap: <span className="text-cyber-red">{formatCurrency(reg.potentialPenaltyMax)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Row 5: Financial Loss Attribution by Incident */}
      <Card
        headerIcon={<ShieldAlert className="w-4 h-4 text-cyber-cyan" />}
        headerTitle="Financial Loss Attribution by Incident"
        noPadding
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] text-cyber-muted uppercase text-[10px] tracking-wider font-semibold bg-[#071228]">
                <th className="px-4 py-2.5">Incident ID</th>
                <th className="px-3 py-2.5">Threat Title</th>
                <th className="px-3 py-2.5">Severity</th>
                <th className="px-3 py-2.5">Target Asset</th>
                <th className="px-3 py-2.5">Downtime Caused</th>
                <th className="px-3 py-2.5">Loss Contribution</th>
                <th className="px-4 py-2.5 text-right">% of Total Loss</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.03]">
              {costAttributions.map((ca) => (
                <tr
                  key={ca.incidentId}
                  onClick={() => navigate(`/incidents/${ca.incidentId}`)}
                  className="hover:bg-white/[0.03] transition-colors cursor-pointer group"
                >
                  <td className="px-4 py-2.5 font-mono font-semibold text-cyber-cyan">
                    {ca.incidentId}
                  </td>
                  <td className="px-3 py-2.5 text-white font-medium group-hover:text-cyber-cyan transition-colors">
                    {ca.title}
                  </td>
                  <td className="px-3 py-2.5">
                    <SeverityBadge severity={ca.severity} size="sm" />
                  </td>
                  <td className="px-3 py-2.5 font-mono text-cyber-muted text-[11px]">
                    {ca.asset}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-white text-[11px]">
                    {ca.downtimeMinutes > 0 ? `${ca.downtimeMinutes} mins` : 'Zero downtime'}
                  </td>
                  <td className="px-3 py-2.5 font-mono font-bold text-cyber-red">
                    {formatCurrency(ca.lossShare)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-cyber-cyan">
                    {ca.percentage}%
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

export default BusinessImpactPage;
