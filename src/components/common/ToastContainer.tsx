import React from 'react';
import { useSocStore } from '../../store';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '../../utils';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useSocStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col space-y-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const typeConfig = {
          success: {
            icon: <CheckCircle2 className="w-4 h-4 text-cyber-green flex-shrink-0" />,
            border: 'border-cyber-green/40 shadow-[0_0_15px_rgba(34,217,138,0.2)]',
            bar: 'bg-cyber-green',
          },
          danger: {
            icon: <AlertCircle className="w-4 h-4 text-cyber-red flex-shrink-0" />,
            border: 'border-cyber-red/40 shadow-[0_0_15px_rgba(255,59,92,0.2)]',
            bar: 'bg-cyber-red',
          },
          warning: {
            icon: <AlertTriangle className="w-4 h-4 text-cyber-orange flex-shrink-0" />,
            border: 'border-cyber-orange/40 shadow-[0_0_15px_rgba(255,159,28,0.2)]',
            bar: 'bg-cyber-orange',
          },
          info: {
            icon: <Info className="w-4 h-4 text-cyber-cyan flex-shrink-0" />,
            border: 'border-cyber-cyan/40 shadow-[0_0_15px_rgba(25,211,230,0.2)]',
            bar: 'bg-cyber-cyan',
          },
        }[toast.type];

        return (
          <div
            key={toast.id}
            className={cn(
              'pointer-events-auto relative flex items-start space-x-3 p-3.5 rounded-xl bg-[#0a1630]/95 backdrop-blur-lg border text-xs text-white shadow-xl transition-all duration-300 transform translate-y-0',
              typeConfig.border
            )}
          >
            <div className="pt-0.5">{typeConfig.icon}</div>
            <div className="flex-1 pr-2">
              <h4 className="font-semibold text-white text-[13px]">{toast.title}</h4>
              <p className="text-cyber-muted text-[11px] mt-0.5 leading-relaxed">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-cyber-muted hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
              aria-label="Close notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ToastContainer;
