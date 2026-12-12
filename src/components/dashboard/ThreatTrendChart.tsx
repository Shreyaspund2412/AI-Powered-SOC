import React from 'react';
import { Card } from '../common/Card';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ThreatTrendPoint } from '../../types';
import { Activity } from 'lucide-react';
import { theme } from '../../theme/colors';

interface ThreatTrendChartProps {
  data: ThreatTrendPoint[];
  title?: string;
}

export const ThreatTrendChart: React.FC<ThreatTrendChartProps> = ({
  data,
  title = 'Threat Trend (Last 24 Hours)',
}) => {
  return (
    <Card
      headerIcon={<Activity className="w-4 h-4 text-cyber-cyan" />}
      headerTitle={title}
      headerAction={
        <div className="flex items-center space-x-3 text-[11px]">
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-cyber-red shadow-[0_0_6px_rgba(255,59,92,0.8)]" />
            <span className="text-cyber-muted">Critical</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-cyber-orange shadow-[0_0_6px_rgba(255,159,28,0.8)]" />
            <span className="text-cyber-muted">High</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-cyber-yellow shadow-[0_0_6px_rgba(255,210,63,0.8)]" />
            <span className="text-cyber-muted">Medium</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-cyber-blue shadow-[0_0_6px_rgba(47,128,255,0.8)]" />
            <span className="text-cyber-muted">Low</span>
          </div>
        </div>
      }
      className="relative overflow-hidden"
    >
      <div className="w-full h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(141, 161, 198, 0.08)"
              vertical={true}
              horizontal={true}
            />
            <XAxis
              dataKey="time"
              stroke="#8da1c6"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: 'rgba(141, 161, 198, 0.15)' }}
            />
            <YAxis
              stroke="#8da1c6"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: 'rgba(141, 161, 198, 0.15)' }}
              domain={[0, 100]}
              ticks={[0, 20, 40, 60, 80, 100]}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-[#0a1630]/95 backdrop-blur-md border border-cyber-cyan/30 p-2.5 rounded-xl shadow-xl text-xs space-y-1">
                      <div className="font-mono text-white text-[11px] pb-1 border-b border-white/[0.08]">
                        Time: {label}
                      </div>
                      {payload.map((p, i) => (
                        <div key={i} className="flex items-center justify-between space-x-3 text-[11px]">
                          <span className="flex items-center space-x-1.5">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
                            <span className="text-cyber-muted capitalize">{p.name}:</span>
                          </span>
                          <span className="font-mono font-bold text-white">{p.value}</span>
                        </div>
                      ))}
                    </div>
                  );
                }
                return null;
              }}
            />
            <Line
              type="monotone"
              dataKey="critical"
              name="Critical"
              stroke="#ff3b5c"
              strokeWidth={2}
              dot={{ r: 3, fill: '#ff3b5c', stroke: '#0a1630', strokeWidth: 1.5 }}
              activeDot={{ r: 5, fill: '#ff3b5c', stroke: '#ffffff', strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="high"
              name="High"
              stroke="#ff9f1c"
              strokeWidth={2}
              dot={{ r: 3, fill: '#ff9f1c', stroke: '#0a1630', strokeWidth: 1.5 }}
              activeDot={{ r: 5, fill: '#ff9f1c', stroke: '#ffffff', strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="medium"
              name="Medium"
              stroke="#ffd23f"
              strokeWidth={2}
              dot={{ r: 3, fill: '#ffd23f', stroke: '#0a1630', strokeWidth: 1.5 }}
              activeDot={{ r: 5, fill: '#ffd23f', stroke: '#ffffff', strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="low"
              name="Low"
              stroke="#2f80ff"
              strokeWidth={2}
              dot={{ r: 3, fill: '#2f80ff', stroke: '#0a1630', strokeWidth: 1.5 }}
              activeDot={{ r: 5, fill: '#2f80ff', stroke: '#ffffff', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default ThreatTrendChart;
