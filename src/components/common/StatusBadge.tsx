import React from 'react';
import { IncidentStatus } from '../../types';
import { theme } from '../../theme/colors';
import { cn } from '../../utils';

interface StatusBadgeProps {
  status: IncidentStatus;
  className?: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  className,
  size = 'sm',
}) => {
  const config = theme.status[status] || theme.status.Open;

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
      }}
    >
      {config.label}
    </span>
  );
};

export default StatusBadge;
