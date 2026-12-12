import React from 'react';
import { Card } from './Card';
import { Sparkline } from './Sparkline';
import { ArrowUp, ArrowDown } from 'lucide-react';
import { cn } from '../../utils';

interface KpiCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  trend: number;
  isUp: boolean;
  timeframeLabel?: string;
  sparklineData: number[];
  color: 'red' | 'orange' | 'blue' | 'green' | 'cyan';
  className?: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  icon,
  trend,
  isUp,
  timeframeLabel = 'vs. previous 24h',
  sparklineData,
  color,
  className,
}) => {
  const colorMap = {
    red: {
      text: 'text-cyber-red',
      bgIcon: 'bg-cyber-red/15 text-cyber-red border-cyber-red/30',
      sparklineColor: '#ff3b5c',
      glow: 'red' as const,
    },
    orange: {
      text: 'text-cyber-orange',
      bgIcon: 'bg-cyber-orange/15 text-cyber-orange border-cyber-orange/30',
      sparklineColor: '#ff9f1c',
      glow: 'orange' as const,
    },
    blue: {
      text: 'text-cyber-blue',
      bgIcon: 'bg-cyber-blue/15 text-cyber-blue border-cyber-blue/30',
      sparklineColor: '#2f80ff',
      glow: 'blue' as const,
    },
    green: {
      text: 'text-cyber-green',
      bgIcon: 'bg-cyber-green/15 text-cyber-green border-cyber-green/30',
      sparklineColor: '#22d98a',
      glow: 'green' as const,
    },
    cyan: {
      text: 'text-cyber-cyan',
      bgIcon: 'bg-cyber-cyan/15 text-cyber-cyan border-cyber-cyan/30',
      sparklineColor: '#19d3e6',
      glow: 'cyan' as const,
    },
  };

  const themeConfig = colorMap[color] || colorMap.cyan;

  return (
    <Card
      glow={themeConfig.glow}
      className={cn('relative overflow-hidden p-4 group hover:translate-y-[-2px] transition-all duration-200', className)}
    >
      <div className="flex items-start justify-between">
        {/* Left Side: Icon, Label, Number, Trend */}
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center space-x-2.5">
            <div
              className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center border text-base transition-transform group-hover:scale-105',
                themeConfig.bgIcon
              )}
            >
              {icon}
            </div>
            <span className="text-xs font-medium text-cyber-muted tracking-wide">{title}</span>
          </div>

          <div className="pt-1">
            <span className="text-3xl font-extrabold text-white tracking-tight leading-none">
              {value}
            </span>
          </div>

          <div className="flex items-center space-x-1.5 pt-0.5 text-[11px]">
            <span
              className={cn(
                'flex items-center font-semibold',
                themeConfig.text
              )}
            >
              {isUp ? (
                <ArrowUp className="w-3.5 h-3.5 mr-0.5 stroke-[2.5]" />
              ) : (
                <ArrowDown className="w-3.5 h-3.5 mr-0.5 stroke-[2.5]" />
              )}
              {trend}%
            </span>
            <span className="text-cyber-muted/80">{timeframeLabel}</span>
          </div>
        </div>

        {/* Right Side: Glowing Sparkline */}
        <div className="self-end pb-1 pl-2">
          <Sparkline
            data={sparklineData}
            color={themeConfig.sparklineColor}
            height={46}
            width={100}
            fillOpacity={0.25}
          />
        </div>
      </div>
    </Card>
  );
};

export default KpiCard;
