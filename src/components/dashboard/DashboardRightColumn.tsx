import React from 'react';
import { Card } from '../common/Card';
import { SeverityBadge } from '../common/SeverityBadge';
import { DonutChart } from '../common/DonutChart';
import {
  Bell,
  ArrowRight,
  ShieldAlert,
  Terminal,
  Activity,
  FileText,
  DollarSign,
  AlertTriangle,
  Flame,
  Globe,
  Radio,
  ExternalLink,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSocStore } from '../../store';
import { mockIncidentOverviewDonut, mockBusinessImpact } from '../../data/mockData';
import { formatCurrency } from '../../utils';

export const DashboardRightColumn: React.FC = () => {
  const { alerts } = useSocStore();
  const navigate = useNavigate();

  // Top 5 alerts matching the screenshot
  const displayAlerts = alerts.slice(0, 5);

  const getAlertIcon = (title: string) => {
    if (title.includes('Brute Force')) return <Terminal className="w-3.5 h-3.5 text-cyber-red" />;
    if (title.includes('SQL')) return <Flame className="w-3.5 h-3.5 text-cyber-orange" />;
    if (title.includes('Login')) return <ShieldAlert className="w-3.5 h-3.5 text-cyber-orange" />;
    if (title.includes('Phishing')) return <Globe className="w-3.5 h-3.5 text-cyber-purple" />;
    return <Radio className="w-3.5 h-3.5 text-cyber-green" />;
  };

  return (
    <div className="w-full xl:w-[280px] flex-shrink-0 flex flex-col space-y-4">
      {/* 1. Recent Alerts */}
      <Card
        headerIcon={<Bell className="w-4 h-4 text-cyber-cyan" />}
        headerTitle="Recent Alerts"
        headerAction={
          <button
            onClick={() => navigate('/alerts')}
            className="text-[11px] text-cyber-cyan hover:underline flex items-center space-x-1 font-medium"
          >
            <span>View All</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        }
        noPadding
      >
        <div className="divide-y divide-white/[0.04]">
          {displayAlerts.map((alert) => (
            <div
              key={alert.id}
              onClick={() => navigate('/alerts')}
              className="p-3 hover:bg-white/[0.03] transition-colors cursor-pointer group"
            >
              <div className="flex items-start justify-between gap-1.5">
                <div className="flex items-start space-x-2">
                  <div className="w-6 h-6 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center flex-shrink-0 mt-0.5">
                    {getAlertIcon(alert.title)}
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white group-hover:text-cyber-cyan transition-colors leading-tight">
                      {alert.title}
                    </h4>
                    <p className="text-[10px] text-cyber-muted font-mono mt-0.5 truncate max-w-[130px]">
                      {alert.target}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end space-y-1 flex-shrink-0">
                  <SeverityBadge severity={alert.severity} size="sm" />
                  <span className="text-[9px] text-cyber-muted/80">{alert.timeAgo}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* 2. Incident Overview */}
      <Card
        headerIcon={<ShieldAlert className="w-4 h-4 text-cyber-cyan" />}
        headerTitle="Incident Overview"
      >
        <DonutChart
          data={mockIncidentOverviewDonut}
          centerLabel="12"
          centerSublabel="Open"
          height={140}
          innerRadius={38}
          outerRadius={54}
          showLegend={true}
          legendLayout="vertical"
        />
      </Card>

      {/* 3. Business Impact */}
      <Card
        headerIcon={<DollarSign className="w-4 h-4 text-cyber-cyan" />}
        headerTitle="Business Impact"
        headerAction={
          <button
            onClick={() => navigate('/business-impact')}
            className="text-[11px] text-cyber-cyan hover:underline flex items-center space-x-1 font-medium"
          >
            <span>Full Analysis</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        }
      >
        <div
          onClick={() => navigate('/business-impact')}
          className="space-y-2.5 cursor-pointer group"
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="text-2xl font-extrabold text-white tracking-tight leading-none group-hover:text-cyber-cyan transition-colors">
                {formatCurrency(mockBusinessImpact.estimatedLoss)}
              </div>
              <div className="text-[11px] text-cyber-muted mt-1">
                Estimated Loss (Current)
              </div>
            </div>
            <span className="text-[10px] text-cyber-muted group-hover:text-cyber-cyan flex items-center space-x-0.5 pt-0.5 transition-colors">
              <span>Open Panel</span>
              <ArrowRight className="w-2.5 h-2.5" />
            </span>
          </div>

          {/* Progress bar */}
          <div className="w-full h-2 rounded-full bg-white/[0.08] overflow-hidden p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyber-orange via-cyber-red to-[#ff2b70] shadow-[0_0_10px_rgba(255,59,92,0.5)]"
              style={{ width: `${mockBusinessImpact.progressPercent}%` }}
            />
          </div>

          {/* Risk Badge */}
          <div className="pt-1">
            <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-cyber-red/15 border border-cyber-red/30 text-cyber-red text-[11px] font-semibold shadow-[0_0_10px_rgba(255,59,92,0.15)]">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>High · Risk to Business Operations</span>
            </div>
          </div>
        </div>
      </Card>

      {/* 4. Quick Actions */}
      <Card
        headerIcon={<Activity className="w-4 h-4 text-cyber-cyan" />}
        headerTitle="Quick Actions"
      >
        <div className="grid grid-cols-2 gap-2">
          {/* Action 1: Run Threat Scan */}
          <button
            onClick={() => navigate('/analytics')}
            className="flex flex-col items-start p-2.5 rounded-xl bg-white/[0.03] border border-cyber-cyan/20 hover:border-cyber-cyan hover:bg-cyber-cyan/10 transition-all group text-left shadow-sm"
          >
            <div className="w-6 h-6 rounded-lg bg-cyber-cyan/15 flex items-center justify-center text-cyber-cyan mb-1.5 group-hover:scale-110 transition-transform">
              <Activity className="w-3.5 h-3.5" />
            </div>
            <span className="text-[11px] font-semibold text-white group-hover:text-cyber-cyan transition-colors">
              Run Threat Scan
            </span>
            <span className="text-[9px] text-cyber-muted flex items-center space-x-0.5 mt-0.5">
              <span>Analyze new data</span>
              <ArrowRight className="w-2.5 h-2.5" />
            </span>
          </button>

          {/* Action 2: Search Threat Intel */}
          <button
            onClick={() => navigate('/threat-intel')}
            className="flex flex-col items-start p-2.5 rounded-xl bg-white/[0.03] border border-cyber-cyan/20 hover:border-cyber-cyan hover:bg-cyber-cyan/10 transition-all group text-left shadow-sm"
          >
            <div className="w-6 h-6 rounded-lg bg-cyber-cyan/15 flex items-center justify-center text-cyber-cyan mb-1.5 group-hover:scale-110 transition-transform">
              <Globe className="w-3.5 h-3.5" />
            </div>
            <span className="text-[11px] font-semibold text-white group-hover:text-cyber-cyan transition-colors">
              Search Threat Intel
            </span>
            <span className="text-[9px] text-cyber-muted flex items-center space-x-0.5 mt-0.5">
              <span>IOC / Hash / Domain</span>
            </span>
          </button>

          {/* Action 3: Generate Report */}
          <button
            onClick={() => navigate('/reports')}
            className="flex flex-col items-start p-2.5 rounded-xl bg-white/[0.03] border border-cyber-cyan/20 hover:border-cyber-cyan hover:bg-cyber-cyan/10 transition-all group text-left shadow-sm"
          >
            <div className="w-6 h-6 rounded-lg bg-cyber-cyan/15 flex items-center justify-center text-cyber-cyan mb-1.5 group-hover:scale-110 transition-transform">
              <FileText className="w-3.5 h-3.5" />
            </div>
            <span className="text-[11px] font-semibold text-white group-hover:text-cyber-cyan transition-colors">
              Generate Report
            </span>
            <span className="text-[9px] text-cyber-muted flex items-center space-x-0.5 mt-0.5">
              <span>Export PDF/CSV</span>
              <ArrowRight className="w-2.5 h-2.5" />
            </span>
          </button>

          {/* Action 4: Incident Response */}
          <button
            onClick={() => navigate('/incidents')}
            className="flex flex-col items-start p-2.5 rounded-xl bg-white/[0.03] border border-cyber-cyan/20 hover:border-cyber-cyan hover:bg-cyber-cyan/10 transition-all group text-left shadow-sm"
          >
            <div className="w-6 h-6 rounded-lg bg-cyber-cyan/15 flex items-center justify-center text-cyber-cyan mb-1.5 group-hover:scale-110 transition-transform">
              <ShieldAlert className="w-3.5 h-3.5" />
            </div>
            <span className="text-[11px] font-semibold text-white group-hover:text-cyber-cyan transition-colors">
              Incident Response
            </span>
            <span className="text-[9px] text-cyber-muted flex items-center space-x-0.5 mt-0.5">
              <span>Start investigation</span>
              <ArrowRight className="w-2.5 h-2.5" />
            </span>
          </button>
        </div>
      </Card>
    </div>
  );
};

export default DashboardRightColumn;
