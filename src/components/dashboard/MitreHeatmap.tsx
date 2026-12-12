import React, { useState } from 'react';
import { Card } from '../common/Card';
import { Database, Info } from 'lucide-react';
import { mockMitreTacticsRows, mitreColumns } from '../../data/mockData';
import { useNavigate } from 'react-router-dom';

export const MitreHeatmap: React.FC = () => {
  const [hoveredCell, setHoveredCell] = useState<{ row: string; col: string; techniqueId?: string } | null>(null);
  const navigate = useNavigate();

  // Intensity color generator matching the screenshot's magenta/crimson heatmap
  const getCellBg = (intensity: number) => {
    switch (intensity) {
      case 4:
        return 'bg-[#ff2255] shadow-[0_0_8px_rgba(255,34,85,0.7)] text-white';
      case 3:
        return 'bg-[#d61d56] opacity-90 text-white';
      case 2:
        return 'bg-[#8c1d4a] opacity-75 text-white/90';
      case 1:
        return 'bg-[#4a1638] opacity-60 text-white/70';
      case 0:
      default:
        return 'bg-white/[0.02] border border-white/[0.02] text-transparent';
    }
  };

  return (
    <Card
      headerIcon={<Database className="w-4 h-4 text-cyber-cyan" />}
      headerTitle="MITRE ATT&CK Tactics"
      headerAction={
        <button
          onClick={() => navigate('/mitre')}
          className="text-xs text-cyber-cyan hover:underline flex items-center space-x-1"
        >
          <span>View Matrix →</span>
        </button>
      }
      className="relative overflow-hidden"
    >
      <div className="overflow-x-auto pb-1">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr>
              <th className="p-1.5 text-[10px] font-semibold text-cyber-muted uppercase tracking-wider w-24">
                Tactic
              </th>
              {mitreColumns.map((col) => (
                <th
                  key={col}
                  className="p-1 text-[9px] font-medium text-cyber-muted text-center tracking-tight leading-tight max-w-[65px] truncate"
                  title={col}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mockMitreTacticsRows.map((row) => (
              <tr key={row.tactic} className="hover:bg-white/[0.02] transition-colors">
                <td className="p-1.5 text-[11px] font-medium text-white truncate whitespace-nowrap">
                  {row.tactic}
                </td>
                {row.matrix.map((cell) => {
                  const isHovered =
                    hoveredCell?.row === row.tactic && hoveredCell?.col === cell.column;

                  return (
                    <td
                      key={cell.column}
                      className="p-0.5"
                      onMouseEnter={() =>
                        setHoveredCell({ row: row.tactic, col: cell.column, techniqueId: cell.techniqueId })
                      }
                      onMouseLeave={() => setHoveredCell(null)}
                    >
                      <div
                        className={`h-6 rounded flex items-center justify-center text-[9px] font-mono cursor-pointer transition-all duration-150 ${getCellBg(
                          cell.intensity
                        )} ${isHovered ? 'scale-110 z-10 ring-1 ring-white' : ''}`}
                        title={`${row.tactic} → ${cell.column} ${
                          cell.techniqueId ? `(${cell.techniqueId})` : ''
                        }`}
                      >
                        {cell.active && cell.techniqueId ? cell.techniqueId : ''}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer Legend */}
      <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[10px] text-cyber-muted">
        <div className="flex items-center space-x-1.5">
          <Info className="w-3.5 h-3.5 text-cyber-cyan" />
          <span>Heatmap intensity correlated to observed incident volume &amp; IoCs</span>
        </div>

        <div className="flex items-center space-x-2">
          <span>Low</span>
          <div className="flex space-x-1">
            <span className="w-3.5 h-3 rounded bg-[#4a1638]" />
            <span className="w-3.5 h-3 rounded bg-[#8c1d4a]" />
            <span className="w-3.5 h-3 rounded bg-[#d61d56]" />
            <span className="w-3.5 h-3 rounded bg-[#ff2255] shadow-[0_0_6px_rgba(255,34,85,0.8)]" />
          </div>
          <span className="text-white font-semibold">High</span>
        </div>
      </div>
    </Card>
  );
};

export default MitreHeatmap;
