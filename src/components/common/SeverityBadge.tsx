import React from 'react';
import { SeverityLevel } from '../../types';
import { theme } from '../../theme/colors';
import { cn } from '../../utils';

interface SeverityBadgeProps {
  severity: SeverityLevel;
  className?: string;
  size?: 'sm' | 'md';
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({
  severity,
  className,
  size = 'sm',
}) => {
  const config = theme.severity[severity] || theme.severity.Info;

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full border transition-all',
        size === 'sm' ? 'px-2 py-0.5 text-[11px] leading-tight' : 'px-2.5 py-1 text-xs',
        className
      )}
      style={{
        backgroundColor: config.bg,
        borderColor: config.border,
        color: config.text,
        boxShadow: config.glow,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full mr-1.5 animate-pulse"
        style={{ backgroundColor: config.color }}
      />
      {config.label}
    </span>
  );
};

export default SeverityBadge;
