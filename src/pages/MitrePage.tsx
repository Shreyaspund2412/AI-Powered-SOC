import React, { useState } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { Card } from '../components/common/Card';
import { Database, ShieldCheck, ExternalLink, X, Info } from 'lucide-react';
import { mockMitreTacticsRows, mitreColumns } from '../data/mockData';
import { useSocStore } from '../store';

export const MitrePage: React.FC = () => {
  const { incidents } = useSocStore();
  const [selectedCell, setSelectedCell] = useState<{
    tactic: string;
    column: string;
    techniqueId: string;
    intensity: number;
  } | null>({
    tactic: 'SQL Injection',
    column: 'Initial Access',
    techniqueId: 'T1190',
    intensity: 4,
  });

  const relatedIncidents = incidents.filter(
    (inc) => inc.mitreId === selectedCell?.techniqueId || inc.mitreTactic === selectedCell?.column
  );

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto animate-in fade-in">
      <PageHeader
        title="MITRE ATT&CK Matrix for Enterprise (v14.1)"
        subtitle="Adversary Tactics, Techniques &amp; Common Knowledge Framework Mapped to Active SOC Detection Coverage"
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Full Heatmap Matrix (8 cols) */}
        <div className="xl:col-span-8">
          <Card
            headerIcon={<Database className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="Tactic × Technique Matrix (Click Cell to Inspect Mitigations)"
            noPadding
          >
            <div className="overflow-x-auto p-3">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr>
                    <th className="p-2 text-[10px] font-semibold text-cyber-muted uppercase w-28">Threat Vector</th>
                    {mitreColumns.map((col) => (
                      <th key={col} className="p-1 text-[9px] font-medium text-cyber-muted text-center max-w-[70px] truncate" title={col}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {mockMitreTacticsRows.map((row) => (
                    <tr key={row.tactic} className="hover:bg-white/[0.02]">
                      <td className="p-2 text-xs font-semibold text-white whitespace-nowrap">{row.tactic}</td>
                      {row.matrix.map((cell) => {
                        const isSelected =
                          selectedCell?.tactic === row.tactic && selectedCell?.column === cell.column;

                        const colors = [
                          'bg-white/[0.02] text-transparent',
                          'bg-[#4a1638] text-white/70',
                          'bg-[#8c1d4a] text-white/90',
                          'bg-[#d61d56] text-white font-semibold',
                          'bg-[#ff2255] text-white font-bold shadow-[0_0_8px_rgba(255,34,85,0.7)]',
                        ];

                        return (
                          <td key={cell.column} className="p-1">
                            <button
                              onClick={() =>
                                cell.active &&
                                setSelectedCell({
                                  tactic: row.tactic,
                                  column: cell.column,
                                  techniqueId: cell.techniqueId || 'T1000',
                                  intensity: cell.intensity,
                                })
                              }
                              className={`w-full h-8 rounded text-[10px] font-mono flex items-center justify-center transition-all ${
                                colors[cell.intensity]
                              } ${isSelected ? 'ring-2 ring-cyber-cyan scale-105' : 'hover:scale-105'}`}
                            >
                              {cell.active ? cell.techniqueId : ''}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Selected Technique Drawer / Side Panel (4 cols) */}
        <div className="xl:col-span-4">
          {selectedCell ? (
            <Card
              headerIcon={<ShieldCheck className="w-4 h-4 text-cyber-cyan" />}
              headerTitle={`Technique: ${selectedCell.techniqueId}`}
              headerAction={
                <span className="text-[10px] px-2 py-0.5 rounded bg-cyber-red/20 text-cyber-red border border-cyber-red/30 font-bold">
                  Level {selectedCell.intensity}/4 Severity
                </span>
              }
            >
              <div className="space-y-3.5">
                <div>
                  <div className="text-xs font-semibold text-white">
                    {selectedCell.tactic} → {selectedCell.column}
                  </div>
                  <p className="text-[11px] text-cyber-muted mt-1 leading-relaxed">
                    Adversaries may attempt to exploit public-facing applications or access control tokens using technique {selectedCell.techniqueId}.
                  </p>
                </div>

                {/* Mitigations */}
                <div className="pt-2 border-t border-white/[0.06]">
                  <span className="text-[10px] text-cyber-muted uppercase font-bold tracking-wider">
                    Recommended Mitigations
                  </span>
                  <ul className="mt-1.5 space-y-1.5 text-xs text-white/90">
                    <li className="flex items-start space-x-2">
                      <span className="text-cyber-cyan">•</span>
                      <span>Deploy WAF with SQLi virtual patching rules (CRS 3.3).</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <span className="text-cyber-cyan">•</span>
                      <span>Enforce least-privilege DB service roles and input sanitization.</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <span className="text-cyber-cyan">•</span>
                      <span>Network segmentation to isolate application tier from data tier.</span>
                    </li>
                  </ul>
                </div>

                {/* Correlated Incidents */}
                <div className="pt-2 border-t border-white/[0.06]">
                  <span className="text-[10px] text-cyber-muted uppercase font-bold tracking-wider">
                    Correlated Active Incidents ({relatedIncidents.length})
                  </span>
                  <div className="mt-1.5 space-y-1.5 max-h-40 overflow-y-auto">
                    {relatedIncidents.map((inc) => (
                      <div
                        key={inc.id}
                        className="p-2 rounded-lg bg-white/[0.03] border border-white/[0.06] text-xs flex items-center justify-between"
                      >
                        <div>
                          <span className="font-mono text-cyber-cyan font-bold">{inc.id}</span>
                          <span className="text-white ml-2">{inc.title}</span>
                        </div>
                        <span className="text-[10px] text-cyber-muted">{inc.timeAgo}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          ) : (
            <Card>
              <div className="text-center py-12 text-cyber-muted text-xs">
                Select an active technique cell in the matrix to view mitigation controls and linked incidents.
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default MitrePage;
