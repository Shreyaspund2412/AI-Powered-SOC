import React from 'react';
import { Card } from '../common/Card';
import { SeverityBadge } from '../common/SeverityBadge';
import { StatusBadge } from '../common/StatusBadge';
import { ShieldAlert, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSocStore } from '../../store';

export const RecentIncidentsTable: React.FC = () => {
  const { incidents } = useSocStore();
  const navigate = useNavigate();

  // Show top 5 recent incidents matching the screenshot exactly
  const displayIncidents = incidents.slice(0, 5);

  return (
    <Card
      headerIcon={<ShieldAlert className="w-4 h-4 text-cyber-cyan" />}
      headerTitle="Recent Incidents"
      headerAction={
        <button
          onClick={() => navigate('/incidents')}
          className="text-xs text-cyber-cyan hover:underline flex items-center space-x-1 font-medium"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      }
      noPadding
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-white/[0.06] text-cyber-muted uppercase text-[10px] tracking-wider font-semibold">
              <th className="px-4 py-2.5">ID</th>
              <th className="px-3 py-2.5">Title</th>
              <th className="px-3 py-2.5 text-center">Severity</th>
              <th className="px-3 py-2.5 text-center">Status</th>
              <th className="px-4 py-2.5 text-right">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.03]">
            {displayIncidents.map((incident) => (
              <tr
                key={incident.id}
                onClick={() => navigate(`/incidents/${incident.id}`)}
                className="hover:bg-white/[0.03] transition-colors cursor-pointer group"
              >
                <td className="px-4 py-2.5 font-mono font-semibold text-cyber-cyan text-xs">
                  {incident.id}
                </td>
                <td className="px-3 py-2.5 text-white font-medium group-hover:text-cyber-cyan transition-colors">
                  {incident.title}
                </td>
                <td className="px-3 py-2.5 text-center">
                  <SeverityBadge severity={incident.severity} size="sm" />
                </td>
                <td className="px-3 py-2.5 text-center">
                  <StatusBadge status={incident.status} size="sm" />
                </td>
                <td className="px-4 py-2.5 text-right text-cyber-muted text-[11px] whitespace-nowrap">
                  {incident.timeAgo}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

export default RecentIncidentsTable;
