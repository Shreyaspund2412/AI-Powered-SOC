import React from 'react';
import { Card } from '../common/Card';
import { SeverityBadge } from '../common/SeverityBadge';
import { Sparkles, ShieldCheck, Check, X, ArrowRight, ShieldAlert } from 'lucide-react';
import { useSocStore } from '../../store';
import { useNavigate } from 'react-router-dom';
import { mockResponseOptions } from '../../data/mockData';
import { ResponseOption } from '../../types';

export const AiInsightsCard: React.FC = () => {
  const {
    selectedResponse,
    setSelectedResponse,
    aiActionStatus,
    approveAction,
    rejectAction,
  } = useSocStore();

  const navigate = useNavigate();

  const contributingFactors = [
    { rank: 1, title: 'Unusual SQL keywords', percent: 34 },
    { rank: 2, title: 'Suspicious user agent', percent: 22 },
    { rank: 3, title: 'Abnormal request pattern', percent: 18 },
    { rank: 4, title: 'Access to sensitive endpoint', percent: 14 },
    { rank: 5, title: 'Time-based payload', percent: 12 },
  ];

  return (
    <Card
      headerIcon={<Sparkles className="w-4 h-4 text-cyber-cyan" />}
      headerTitle="AI Insights"
      headerAction={
        <button
          onClick={() => navigate('/incidents/INC-0421')}
          className="text-xs text-cyber-cyan hover:underline flex items-center space-x-1 font-medium transition-colors"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      }
      className="relative overflow-hidden"
    >
      <div className="space-y-3.5">
        {/* Detected Threat Header & Attack Probability */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-white/[0.06]">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-full bg-cyber-red/15 border border-cyber-red/30 flex items-center justify-center text-cyber-red shadow-[0_0_10px_rgba(255,59,92,0.3)]">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold text-white">
                  Detected Threat: SQL Injection
                </span>
              </div>
              <p className="text-[10px] text-cyber-muted font-mono">
                Target: Web-App-Prod-01 (/login.php)
              </p>
            </div>
          </div>
          <SeverityBadge severity="High" size="sm" />
        </div>

        {/* Attack Probability Progress Bar */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-[11px] font-medium text-cyber-muted">Attack Probability</span>
            <span className="font-bold text-cyber-red font-mono">92%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-white/[0.08] overflow-hidden p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyber-orange via-cyber-red to-[#ff2b70] shadow-[0_0_12px_rgba(255,59,92,0.6)] transition-all duration-700"
              style={{ width: '92%' }}
            />
          </div>
        </div>

        {/* Top 5 Contributing Factors */}
        <div>
          <div className="text-[11px] font-semibold text-white tracking-wide mb-2 flex items-center justify-between">
            <span>Top 5 Contributing Factors</span>
            <span className="text-[10px] text-cyber-muted font-normal font-mono">SHAP Weights</span>
          </div>
          <div className="space-y-1.5">
            {contributingFactors.map((factor) => (
              <div
                key={factor.rank}
                className="flex items-center justify-between text-xs py-1 px-2 rounded-lg bg-white/[0.02] border border-white/[0.03] hover:bg-white/[0.04] transition-colors"
              >
                <div className="flex items-center space-x-2">
                  <span className="w-4 text-[10px] text-cyber-muted font-mono">
                    {factor.rank}.
                  </span>
                  <span className="text-[11px] text-white/90 truncate max-w-[210px] sm:max-w-[280px]">
                    {factor.title}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-16 h-1 rounded-full bg-white/[0.08] overflow-hidden hidden sm:block">
                    <div
                      className="h-full bg-cyber-cyan rounded-full"
                      style={{ width: `${(factor.percent / 35) * 100}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-cyber-cyan font-mono w-7 text-right">
                    {factor.percent}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Response Options Mini-Table */}
        <div>
          <div className="flex items-center justify-between text-[11px] font-semibold text-white mb-1.5">
            <span>Response Options (Decision Engine)</span>
            <span className="text-[10px] text-cyber-muted font-mono">
              Score = 0.6·SE - 0.4·BI
            </span>
          </div>
          <div className="overflow-x-auto rounded-lg border border-white/[0.06] bg-[#071329]/80">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="border-b border-white/[0.06] text-cyber-muted text-[10px] uppercase font-semibold">
                  <th className="px-2.5 py-1.5">Action</th>
                  <th className="px-2 py-1.5 text-center">SE</th>
                  <th className="px-2 py-1.5 text-center">BI</th>
                  <th className="px-2.5 py-1.5 text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.03]">
                {mockResponseOptions.map((opt) => {
                  const isSelected = selectedResponse.action === opt.action;
                  return (
                    <tr
                      key={opt.action}
                      onClick={() => setSelectedResponse(opt)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-cyber-cyan/15 text-white font-medium'
                          : 'hover:bg-white/[0.03] text-cyber-muted'
                      }`}
                    >
                      <td className="px-2.5 py-1.5 text-white flex items-center space-x-1.5">
                        <span>{opt.action}</span>
                        {opt.isHighestScore && (
                          <span className="text-[9px] px-1 py-0.2 rounded bg-cyber-green/20 text-cyber-green border border-cyber-green/30 font-bold">
                            Best
                          </span>
                        )}
                      </td>
                      <td className="px-2 py-1.5 text-center font-mono">{opt.securityEffectiveness}%</td>
                      <td className="px-2 py-1.5 text-center font-mono">{opt.businessImpact}%</td>
                      <td className="px-2.5 py-1.5 text-right font-mono font-bold text-cyber-cyan">
                        {opt.score.toFixed(1)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recommended Action Box with Approve / Reject */}
        <div className="rounded-xl p-3 bg-gradient-to-r from-[#0c1e40] to-[#0a1835] border border-cyber-green/30 shadow-[0_0_15px_rgba(34,217,138,0.06)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-start space-x-2.5">
              <div className="w-6 h-6 rounded-md bg-cyber-green/20 border border-cyber-green/40 flex items-center justify-center text-cyber-green flex-shrink-0 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="text-[10px] uppercase font-semibold text-cyber-green tracking-wide">
                  Recommended Action
                </div>
                <div className="text-xs text-white font-medium mt-0.5 leading-snug">
                  {selectedResponse.description}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-2 self-end sm:self-auto flex-shrink-0">
              {aiActionStatus === 'approved' ? (
                <span className="px-3 py-1 rounded-lg bg-cyber-green/20 border border-cyber-green/50 text-cyber-green text-xs font-semibold flex items-center space-x-1">
                  <Check className="w-3.5 h-3.5" />
                  <span>Approved</span>
                </span>
              ) : aiActionStatus === 'rejected' ? (
                <span className="px-3 py-1 rounded-lg bg-cyber-red/20 border border-cyber-red/50 text-cyber-red text-xs font-semibold flex items-center space-x-1">
                  <X className="w-3.5 h-3.5" />
                  <span>Rejected</span>
                </span>
              ) : (
                <>
                  <button
                    onClick={approveAction}
                    className="px-3 py-1 rounded-lg bg-cyber-green text-[#040b1a] font-bold text-xs hover:bg-[#2bf09b] transition-all shadow-[0_0_12px_rgba(34,217,138,0.4)] active:scale-95 flex items-center space-x-1"
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                    <span>Approve</span>
                  </button>
                  <button
                    onClick={rejectAction}
                    className="px-3 py-1 rounded-lg bg-white/[0.05] border border-white/[0.1] text-cyber-muted font-medium text-xs hover:text-cyber-red hover:border-cyber-red/40 hover:bg-cyber-red/10 transition-all active:scale-95 flex items-center space-x-1"
                  >
                    <X className="w-3 h-3" />
                    <span>Reject</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default AiInsightsCard;
