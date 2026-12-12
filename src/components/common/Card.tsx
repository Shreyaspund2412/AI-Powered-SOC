import React from 'react';
import { cn } from '../../utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: 'cyan' | 'red' | 'orange' | 'green' | 'blue' | 'purple' | 'none';
  headerTitle?: React.ReactNode;
  headerSubtitle?: string;
  headerIcon?: React.ReactNode;
  headerAction?: React.ReactNode;
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  glow = 'none',
  headerTitle,
  headerSubtitle,
  headerIcon,
  headerAction,
  noPadding = false,
  ...props
}) => {
  const glowClasses = {
    cyan: 'border-cyber-cyan/30 shadow-[0_0_20px_rgba(25,211,230,0.12)]',
    red: 'border-cyber-red/30 shadow-[0_0_20px_rgba(255,59,92,0.12)]',
    orange: 'border-cyber-orange/30 shadow-[0_0_20px_rgba(255,159,28,0.12)]',
    green: 'border-cyber-green/30 shadow-[0_0_20px_rgba(34,217,138,0.12)]',
    blue: 'border-cyber-blue/30 shadow-[0_0_20px_rgba(47,128,255,0.12)]',
    purple: 'border-cyber-purple/30 shadow-[0_0_20px_rgba(168,85,247,0.12)]',
    none: 'border-cyber-border hover:border-cyber-cyan/30',
  };

  return (
    <div
      className={cn(
        'relative rounded-[14px] bg-[#0a1630]/75 backdrop-blur-md border transition-all duration-300',
        glowClasses[glow],
        className
      )}
      {...props}
    >
      {(headerTitle || headerAction) && (
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
          <div className="flex items-center space-x-2.5">
            {headerIcon && <span className="text-cyber-cyan">{headerIcon}</span>}
            <div>
              <h3 className="text-sm font-semibold tracking-wide text-white">{headerTitle}</h3>
              {headerSubtitle && (
                <p className="text-[11px] text-cyber-muted font-normal">{headerSubtitle}</p>
              )}
            </div>
          </div>
          {headerAction && <div className="flex items-center space-x-2">{headerAction}</div>}
        </div>
      )}
      <div className={cn(!noPadding && 'p-4')}>{children}</div>
    </div>
  );
};

export default Card;
