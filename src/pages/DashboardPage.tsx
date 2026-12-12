import React, { useState, useEffect } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { KpiCard } from '../components/common/KpiCard';
import { ThreatTrendChart } from '../components/dashboard/ThreatTrendChart';
import { ThreatDistributionCard } from '../components/dashboard/ThreatDistributionCard';
import { GlobalThreatMap } from '../components/dashboard/GlobalThreatMap';
import { AiInsightsCard } from '../components/dashboard/AiInsightsCard';
import { MitreHeatmap } from '../components/dashboard/MitreHeatmap';
import { RecentIncidentsTable } from '../components/dashboard/RecentIncidentsTable';
import { DashboardRightColumn } from '../components/dashboard/DashboardRightColumn';
import { Skeleton } from '../components/common/Skeleton';
import {
  AlertTriangle,
  ShieldAlert,
  FolderKanban,
  CheckCircle2,
  Calendar,
  ChevronDown,
} from 'lucide-react';
import { useSocStore } from '../store';
import { api } from '../services/api';
import { KpiData, ThreatTrendPoint, TimeRange } from '../types';

export const DashboardPage: React.FC = () => {
  const { timeRange, setTimeRange } = useSocStore();
  const [kpiData, setKpiData] = useState<KpiData | null>(null);
  const [trends, setTrends] = useState<ThreatTrendPoint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    Promise.all([api.getKpis(timeRange), api.getThreatTrends(timeRange)])
      .then(([kpis, trendData]) => {
        if (isMounted) {
          setKpiData(kpis);
          setTrends(trendData);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('Error fetching dashboard data:', err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [timeRange]);

  const handleSelectTimeRange = (range: TimeRange) => {
    setTimeRange(range);
    setIsDropdownOpen(false);
  };

  const timeRangeLabels: Record<TimeRange, string> = {
    '24h': 'Last 24 Hours',
    '7d': 'Last 7 Days',
    '30d': 'Last 30 Days',
  };

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto animate-in fade-in duration-200">
      {/* Page Header */}
      <PageHeader
        title="Security Operations Center"
        subtitle="AI-Powered Threat Detection &amp; Incident Response"
        actions={
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-[#0a1630] border border-cyber-border hover:border-cyber-cyan/40 text-xs font-medium text-white transition-all shadow-sm"
            >
              <Calendar className="w-3.5 h-3.5 text-cyber-cyan" />
              <span>{timeRangeLabels[timeRange]}</span>
              <ChevronDown className="w-3.5 h-3.5 text-cyber-muted ml-1" />
            </button>

            {/* Time range dropdown */}
            {isDropdownOpen && (
              <div className="absolute right-0 mt-1.5 w-40 rounded-xl bg-[#0a1630] border border-cyber-cyan/30 shadow-2xl p-1 z-30 text-xs animate-in fade-in">
                {(['24h', '7d', '30d'] as TimeRange[]).map((range) => (
                  <button
                    key={range}
                    onClick={() => handleSelectTimeRange(range)}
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
        }
      />

      {/* 4 KPI Cards Row */}
      {loading || !kpiData ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-[14px]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Total Alerts */}
          <KpiCard
            title="Total Alerts"
            value={kpiData.totalAlerts.count}
            icon={<AlertTriangle className="w-4 h-4" />}
            trend={kpiData.totalAlerts.trend}
            isUp={kpiData.totalAlerts.isUp}
            sparklineData={kpiData.totalAlerts.sparkline}
            color="red"
          />

          {/* 2. High Risk */}
          <KpiCard
            title="High Risk"
            value={kpiData.highRisk.count}
            icon={<ShieldAlert className="w-4 h-4" />}
            trend={kpiData.highRisk.trend}
            isUp={kpiData.highRisk.isUp}
            sparklineData={kpiData.highRisk.sparkline}
            color="orange"
          />

          {/* 3. Open Incidents */}
          <KpiCard
            title="Open Incidents"
            value={kpiData.openIncidents.count}
            icon={<FolderKanban className="w-4 h-4" />}
            trend={kpiData.openIncidents.trend}
            isUp={kpiData.openIncidents.isUp}
            sparklineData={kpiData.openIncidents.sparkline}
            color="blue"
          />

          {/* 4. Resolved Today */}
          <KpiCard
            title="Resolved Today"
            value={kpiData.resolvedToday.count}
            icon={<CheckCircle2 className="w-4 h-4" />}
            trend={kpiData.resolvedToday.trend}
            isUp={kpiData.resolvedToday.isUp}
            sparklineData={kpiData.resolvedToday.sparkline}
            color="green"
          />
        </div>
      )}

      {/* Main Grid: Left Column (Charts, Map, AI Insights, Tables) + Right Column (~280px) */}
      <div className="flex flex-col xl:flex-row gap-4 items-start">
        {/* Main 2-Column Content Area */}
        <div className="flex-1 w-full space-y-4 min-w-0">
          {/* Row 1: Threat Trend & Threat Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 xl:col-span-8">
              <ThreatTrendChart data={trends} />
            </div>
            <div className="lg:col-span-5 xl:col-span-4">
              <ThreatDistributionCard />
            </div>
          </div>

          {/* Row 2: Global Threat Map & AI Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <GlobalThreatMap />
            <AiInsightsCard />
          </div>

          {/* Row 3: MITRE ATT&CK Tactics & Recent Incidents */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <MitreHeatmap />
            <RecentIncidentsTable />
          </div>
        </div>

        {/* Right Column: Recent Alerts, Incident Overview, Business Impact, Quick Actions */}
        <DashboardRightColumn />
      </div>
    </div>
  );
};

export default DashboardPage;
