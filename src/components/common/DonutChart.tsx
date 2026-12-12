import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { cn } from '../../utils';

export interface DonutDataItem {
  name: string;
  value: number;
  color: string;
  count?: number;
}

interface DonutChartProps {
  data: DonutDataItem[];
  centerLabel?: string;
  centerSublabel?: string;
  height?: number;
  innerRadius?: number;
  outerRadius?: number;
  showLegend?: boolean;
  legendLayout?: 'vertical' | 'horizontal';
  className?: string;
}

export const DonutChart: React.FC<DonutChartProps> = ({
  data,
  centerLabel,
  centerSublabel,
  height = 170,
  innerRadius = 45,
  outerRadius = 65,
  showLegend = true,
  legendLayout = 'vertical',
  className,
}) => {
  return (
    <div
      className={cn(
        'flex items-center justify-between',
        legendLayout === 'vertical' ? 'flex-row' : 'flex-col',
        className
      )}
    >
      {/* Chart with Center Text */}
      <div className="relative flex items-center justify-center flex-shrink-0" style={{ height, width: height + 20 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const item = payload[0].payload as DonutDataItem;
                  return (
                    <div className="bg-[#0a1630]/95 backdrop-blur-md border border-cyber-cyan/30 px-3 py-1.5 rounded-lg text-xs shadow-lg">
                      <div className="flex items-center space-x-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-white font-medium">{item.name}</span>
                        <span className="text-cyber-cyan font-bold">{item.value}%</span>
                      </div>
                      {item.count !== undefined && (
                        <div className="text-[10px] text-cyber-muted mt-0.5">
                          {item.count} events
                        </div>
                      )}
                    </div>
                  );
                }
                return null;
              }}
            />
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={innerRadius}
              outerRadius={outerRadius}
              paddingAngle={2}
              dataKey="value"
              stroke="#0a1630"
              strokeWidth={2}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        {/* Center label */}
        {(centerLabel || centerSublabel) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            {centerLabel && (
              <span className="text-xl font-bold text-white tracking-tight leading-none">
                {centerLabel}
              </span>
            )}
            {centerSublabel && (
              <span className="text-[10px] uppercase font-medium text-cyber-muted mt-0.5 tracking-wider">
                {centerSublabel}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Legend list */}
      {showLegend && (
        <div
          className={cn(
            'flex-1 pl-4 space-y-1.5',
            legendLayout === 'horizontal' && 'w-full flex flex-wrap gap-2 pl-0 pt-3 space-y-0'
          )}
        >
          {data.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between text-xs py-0.5 group">
              <div className="flex items-center space-x-2">
                <span
                  className="w-2 h-2 rounded-full transition-transform group-hover:scale-125"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-cyber-muted text-[11px] group-hover:text-white transition-colors">
                  {item.name}
                </span>
              </div>
              <span className="text-white text-[11px] font-semibold pl-2">
                {item.value}%
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DonutChart;
