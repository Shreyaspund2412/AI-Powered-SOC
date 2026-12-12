import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { PageHeader } from '../components/common/PageHeader';
import { Card } from '../components/common/Card';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import {
  ArrowLeft,
  ShieldAlert,
  Server,
  Activity,
  CheckCircle2,
  XCircle,
  Sliders,
  Clock,
  Sparkles,
  FileText,
  User,
  ShieldCheck,
  AlertTriangle,
  Radio,
  ExternalLink,
  Flame,
  Check,
  X,
  Send,
} from 'lucide-react';
import { useSocStore } from '../store';
import { mockResponseOptions } from '../data/mockData';
import { ResponseOption, IncidentStatus } from '../types';

export const IncidentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    incidents,
    updateIncidentStatus,
    approveIncidentAction,
    rejectIncidentAction,
    modifyIncidentResponse,
    addAuditLogEntry,
    addToast,
  } = useSocStore();

  const incident = incidents.find((i) => i.id.toLowerCase() === id?.toLowerCase()) || incidents[0];
  const [analystNote, setAnalystNote] = useState('');
  const [selectedResponse, setSelectedResponse] = useState<ResponseOption>(
    incident.candidateResponses[0] || mockResponseOptions[0]
  );

  // Dialog Modals State
  const [activeModal, setActiveModal] = useState<'approve' | 'reject' | 'modify' | null>(null);
  const [rejectReason, setRejectReason] = useState('Requires deeper memory forensics and packet inspection');

  // Modify parameters state
  const [modifySE, setModifySE] = useState<number>(selectedResponse.securityEffectiveness);
  const [modifyBI, setModifyBI] = useState<number>(selectedResponse.businessImpact);
  const [modifyDesc, setModifyDesc] = useState<string>(selectedResponse.description);

  // Dynamic score based on weights
  const calculatedModifiedScore = +(0.6 * modifySE - 0.4 * modifyBI).toFixed(1);

  const handleOpenModifyModal = (res: ResponseOption) => {
    setSelectedResponse(res);
    setModifySE(res.securityEffectiveness);
    setModifyBI(res.businessImpact);
    setModifyDesc(res.description);
    setActiveModal('modify');
  };

  const handleConfirmApprove = () => {
    approveIncidentAction(incident.id, selectedResponse.action);
    setActiveModal(null);
  };

  const handleConfirmReject = () => {
    rejectIncidentAction(incident.id, selectedResponse.action, rejectReason);
    setActiveModal(null);
  };

  const handleConfirmModify = () => {
    const updated: ResponseOption = {
      ...selectedResponse,
      securityEffectiveness: modifySE,
      businessImpact: modifyBI,
      score: calculatedModifiedScore,
      description: modifyDesc,
    };
    modifyIncidentResponse(incident.id, updated);
    setSelectedResponse(updated);
    setActiveModal(null);
  };

  const handleSaveNote = () => {
    if (!analystNote.trim()) return;
    addAuditLogEntry(incident.id, `Analyst Note: ${analystNote}`);
    addToast('Forensic Note Appended', `Saved to audit trail for ${incident.id}`, 'success');
    setAnalystNote('');
  };

  // Chronological timeline
  const timelineEvents = [
    {
      time: '12 min ago',
      title: 'Anomaly Trigger Ingested',
      desc: `High velocity HTTP payloads matched signature on ${incident.asset}. Attack confidence flagged at ${incident.attackProbability}%.`,
      icon: <Flame className="w-3.5 h-3.5 text-cyber-red" />,
      color: 'border-cyber-red text-cyber-red',
    },
    {
      time: '10 min ago',
      title: 'SHAP Feature Weighting Calculated',
      desc: 'Model ensemble evaluated 5 dominant contributing indicators against training baseline.',
      icon: <Sparkles className="w-3.5 h-3.5 text-cyber-cyan" />,
      color: 'border-cyber-cyan text-cyber-cyan',
    },
    {
      time: '8 min ago',
      title: 'Candidate Remediation Orchestrated',
      desc: `Autonomous engine generated candidate responses. Top rank: "${incident.candidateResponses[0]?.action || 'Block IP'}" (Score: ${incident.candidateResponses[0]?.score || 51.0}).`,
      icon: <ShieldCheck className="w-3.5 h-3.5 text-cyber-green" />,
      color: 'border-cyber-green text-cyber-green',
    },
    {
      time: '5 min ago',
      title: 'Triage Assigned to Analyst',
      desc: `Assigned to ${incident.assignee.name}. Investigation state active.`,
      icon: <User className="w-3.5 h-3.5 text-cyber-blue" />,
      color: 'border-cyber-blue text-cyber-blue',
    },
  ];

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto animate-in fade-in">
      {/* Back button and Header */}
      <div>
        <button
          onClick={() => navigate('/incidents')}
          className="text-xs text-cyber-muted hover:text-white flex items-center space-x-1.5 mb-2 transition-colors group"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to Incident Queue</span>
        </button>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#0a1630] border border-cyber-border p-4 rounded-2xl shadow-xl">
          <div className="flex items-start space-x-3.5">
            <div className="w-11 h-11 rounded-xl bg-cyber-red/15 border border-cyber-red/30 flex items-center justify-center text-cyber-red flex-shrink-0 mt-0.5 shadow-[0_0_15px_rgba(255,59,92,0.25)]">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2.5 flex-wrap gap-y-1">
                <span className="font-mono text-sm font-bold text-cyber-cyan tracking-wider">
                  {incident.id}
                </span>
                <h1 className="text-lg font-bold text-white">{incident.title}</h1>
                <SeverityBadge severity={incident.severity} />
                <StatusBadge status={incident.status} />
              </div>
              <p className="text-xs text-cyber-muted mt-1 leading-relaxed max-w-2xl">
                {incident.description}
              </p>
              <div className="flex items-center space-x-4 mt-2 text-[11px] text-cyber-muted font-mono">
                <span>Source: <span className="text-white font-semibold">{incident.sourceIp}</span></span>
                <span>Destination: <span className="text-white font-semibold">{incident.destIp}</span></span>
                <span>Asset: <span className="text-cyber-cyan font-semibold">{incident.asset}</span></span>
              </div>
            </div>
          </div>

          {/* Action Buttons: Approve, Reject, Modify */}
          <div className="flex items-center flex-wrap gap-2 flex-shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-white/[0.06]">
            {/* Approve Button */}
            <button
              onClick={() => setActiveModal('approve')}
              className="px-3.5 py-2 rounded-xl bg-cyber-green text-[#040b1a] text-xs font-bold hover:bg-[#2bf09b] transition-all flex items-center space-x-1.5 shadow-[0_0_15px_rgba(34,217,138,0.35)] active:scale-95"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Approve Action</span>
            </button>

            {/* Reject Button */}
            <button
              onClick={() => setActiveModal('reject')}
              className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-cyber-red/40 text-cyber-red hover:bg-cyber-red/10 text-xs font-semibold transition-all flex items-center space-x-1.5 active:scale-95"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
              <span>Reject</span>
            </button>

            {/* Modify Button */}
            <button
              onClick={() => handleOpenModifyModal(selectedResponse)}
              className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-cyber-cyan/40 text-cyber-cyan hover:bg-cyber-cyan/10 text-xs font-semibold transition-all flex items-center space-x-1.5 active:scale-95"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Modify</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-column Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column (8 cols): Candidate Responses, SHAP Features, Timeline */}
        <div className="lg:col-span-8 space-y-4">
          {/* Candidate Responses Table with SE, BI, Score */}
          <Card
            headerIcon={<ShieldCheck className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="Automated Candidate Remediation Responses"
            headerAction={
              <span className="text-[10px] text-cyber-muted font-mono">
                Formula: Score = 0.6·SE - 0.4·BI
              </span>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/[0.08] text-cyber-muted uppercase text-[10px] font-semibold">
                    <th className="py-2.5 px-3">Candidate Action</th>
                    <th className="py-2.5 px-3">Description</th>
                    <th className="py-2.5 px-2 text-center">SE</th>
                    <th className="py-2.5 px-2 text-center">BI</th>
                    <th className="py-2.5 px-3 text-right">Score</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {incident.candidateResponses.map((res) => {
                    const isSelected = selectedResponse.action === res.action;
                    return (
                      <tr
                        key={res.action}
                        onClick={() => setSelectedResponse(res)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-cyber-cyan/15 text-white' : 'hover:bg-white/[0.02]'
                        }`}
                      >
                        <td className="py-2.5 px-3 font-semibold text-white">
                          <div className="flex items-center space-x-1.5">
                            <span>{res.action}</span>
                            {res.isHighestScore && (
                              <span className="px-1.5 py-0.2 rounded bg-cyber-green/20 text-cyber-green border border-cyber-green/30 text-[9px] font-bold">
                                Recommended
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-cyber-muted text-[11px] max-w-xs">{res.description}</td>
                        <td className="py-2.5 px-2 text-center font-mono text-cyber-green font-semibold">
                          {res.securityEffectiveness}%
                        </td>
                        <td className="py-2.5 px-2 text-center font-mono text-cyber-orange font-semibold">
                          {res.businessImpact}%
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-cyber-cyan text-sm">
                          {res.score.toFixed(1)}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="flex items-center justify-end space-x-1.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedResponse(res);
                                setActiveModal('approve');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-cyber-green/20 text-cyber-green border border-cyber-green/40 hover:bg-cyber-green hover:text-[#040b1a] transition-all text-[11px] font-semibold"
                            >
                              Approve
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenModifyModal(res);
                              }}
                              className="px-2 py-1 rounded-lg bg-white/[0.04] text-cyber-cyan border border-cyber-cyan/30 hover:bg-cyber-cyan/20 transition-all text-[11px]"
                            >
                              Edit
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* AI Feature Importance (SHAP Analysis) */}
          <Card
            headerIcon={<Sparkles className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="AI Feature Importance & Detection Signals (SHAP Analysis)"
            headerAction={
              <div className="flex items-center space-x-2">
                <span className="text-[10px] text-cyber-muted">Model Confidence:</span>
                <span className="font-bold text-cyber-red font-mono text-xs">
                  {incident.attackProbability}% Probability
                </span>
              </div>
            }
          >
            <div className="space-y-3">
              <div className="space-y-2">
                {incident.shapFeatures.map((feat, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-white text-[11px] font-medium">{feat.feature}</span>
                      <span className="font-mono text-cyber-cyan text-xs font-semibold">
                        +{(feat.importance * 100).toFixed(0)}% Weight
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/[0.06] overflow-hidden p-0.5">
                      <div
                        className="h-full bg-gradient-to-r from-cyber-cyan via-cyber-blue to-cyber-purple rounded-full shadow-[0_0_8px_rgba(25,211,230,0.4)]"
                        style={{ width: `${feat.importance * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Incident Timeline */}
          <Card
            headerIcon={<Clock className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="Incident Forensic Timeline"
          >
            <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-white/[0.08]">
              {timelineEvents.map((evt, idx) => (
                <div key={idx} className="relative flex items-start space-x-3 text-xs group">
                  <div className="absolute -left-6 top-1 w-5 h-5 rounded-full bg-[#0a1630] border-2 border-cyber-cyan flex items-center justify-center flex-shrink-0 shadow-[0_0_10px_rgba(25,211,230,0.5)]">
                    <div className="w-1.5 h-1.5 rounded-full bg-cyber-cyan" />
                  </div>
                  <div className="flex-1 bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl hover:border-white/10 transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center space-x-2">
                        {evt.icon}
                        <span className="font-semibold text-white">{evt.title}</span>
                      </div>
                      <span className="text-[10px] text-cyber-muted font-mono">{evt.time}</span>
                    </div>
                    <p className="text-cyber-muted text-[11px] leading-relaxed">{evt.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Audit Log List (who, when, what) */}
          <Card
            headerIcon={<FileText className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="Incident Audit Log &amp; Governance Trail"
          >
            <div className="space-y-2.5 max-h-60 overflow-y-auto">
              {incident.auditLog.map((log) => (
                <div
                  key={log.id}
                  className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04] text-xs flex items-start justify-between space-x-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-white">{log.user}</span>
                      <span className="text-[10px] text-cyber-cyan font-mono">• Action Logged</span>
                    </div>
                    <p className="text-cyber-muted text-[11px] leading-relaxed">{log.action}</p>
                  </div>
                  <span className="text-[10px] text-cyber-muted font-mono whitespace-nowrap pt-0.5">
                    {log.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column (4 cols): MITRE Tags, Affected Assets, Analyst Notes */}
        <div className="lg:col-span-4 space-y-4">
          {/* MITRE Tags Section */}
          <Card
            headerIcon={<Radio className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="MITRE ATT&CK Framework Tags"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-cyber-muted">Mapped Tactic:</span>
                <span className="text-xs font-semibold text-white">{incident.mitreTactic}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  to="/mitre"
                  className="px-2.5 py-1 rounded-lg bg-cyber-red/15 border border-cyber-red/30 text-cyber-red text-xs font-mono font-bold flex items-center space-x-1 hover:bg-cyber-red/25 transition-all shadow-sm"
                >
                  <span>{incident.mitreId || 'T1190'}</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
                <Link
                  to="/mitre"
                  className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-cyber-cyan text-xs font-mono flex items-center space-x-1 hover:border-cyber-cyan transition-all"
                >
                  <span>T1059 (Execution)</span>
                </Link>
                <Link
                  to="/mitre"
                  className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-cyber-cyan text-xs font-mono flex items-center space-x-1 hover:border-cyber-cyan transition-all"
                >
                  <span>T1078 (Valid Accounts)</span>
                </Link>
              </div>
            </div>
          </Card>

          {/* Affected Assets (CMDB) */}
          <Card
            headerIcon={<Server className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="Target Assets &amp; CMDB Context"
          >
            <div className="space-y-2.5">
              {incident.affectedAssets.map((asset, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{asset.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyber-red/20 text-cyber-red border border-cyber-red/30 font-bold">
                      {asset.criticality} Priority
                    </span>
                  </div>
                  <div className="text-[11px] text-cyber-muted font-mono flex items-center justify-between">
                    <span>IP: {asset.ip}</span>
                    <span className="text-white/80">{asset.os}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Analyst Notes Box */}
          <Card
            headerIcon={<FileText className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="Analyst Forensic Notes"
          >
            <div className="space-y-2.5">
              <textarea
                value={analystNote}
                onChange={(e) => setAnalystNote(e.target.value)}
                placeholder="Log forensic findings, root cause notes, IoC pivot traces, or containment verification..."
                rows={4}
                className="w-full bg-[#071329] border border-cyber-border rounded-xl p-3 text-xs text-white placeholder-cyber-muted/60 focus:outline-none focus:border-cyber-cyan resize-none font-sans"
              />
              <button
                onClick={handleSaveNote}
                disabled={!analystNote.trim()}
                className="w-full py-2 rounded-xl bg-cyber-cyan/20 border border-cyber-cyan/40 text-cyber-cyan font-bold text-xs hover:bg-cyber-cyan hover:text-[#040b1a] transition-all disabled:opacity-40 flex items-center justify-center space-x-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Save Note to Audit Trail</span>
              </button>
            </div>
          </Card>
        </div>
      </div>

      {/* =========================================
          CONFIRMATION & MODIFICATION MODALS
         ========================================= */}

      {/* 1. Approve Confirmation Modal */}
      {activeModal === 'approve' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-md bg-[#0a1630] border border-cyber-green/40 rounded-2xl p-5 shadow-[0_0_40px_rgba(34,217,138,0.25)] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center space-x-3 text-cyber-green">
              <div className="w-10 h-10 rounded-xl bg-cyber-green/15 border border-cyber-green/30 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Confirm Remediation Approval</h3>
                <p className="text-xs text-cyber-muted">Execution will trigger automated network policy</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-cyber-muted">Action:</span>
                <span className="font-bold text-white">{selectedResponse.action}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-cyber-muted">Incident Target:</span>
                <span className="font-mono text-cyber-cyan">{incident.id} ({incident.asset})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-cyber-muted">Calculated Decision Score:</span>
                <span className="font-mono font-bold text-cyber-green">{selectedResponse.score.toFixed(1)} pts</span>
              </div>
              <p className="text-[11px] text-white/90 pt-1 border-t border-white/[0.06] leading-relaxed">
                {selectedResponse.description}
              </p>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] border border-white/[0.1] text-cyber-muted text-xs font-semibold hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmApprove}
                className="px-4 py-2 rounded-xl bg-cyber-green text-[#040b1a] text-xs font-bold hover:bg-[#2bf09b] transition-all shadow-[0_0_12px_rgba(34,217,138,0.4)]"
              >
                Confirm &amp; Enforce Rule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Reject Confirmation Modal */}
      {activeModal === 'reject' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-md bg-[#0a1630] border border-cyber-red/40 rounded-2xl p-5 shadow-[0_0_40px_rgba(255,59,92,0.25)] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center space-x-3 text-cyber-red">
              <div className="w-10 h-10 rounded-xl bg-cyber-red/15 border border-cyber-red/30 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Reject Remediation Action</h3>
                <p className="text-xs text-cyber-muted">Requires rationale for governance trail</p>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="text-cyber-muted block">Rejection Justification</label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={3}
                className="w-full bg-[#071329] border border-cyber-border rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyber-red resize-none"
              />
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] border border-white/[0.1] text-cyber-muted text-xs font-semibold hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                className="px-4 py-2 rounded-xl bg-cyber-red text-white text-xs font-bold hover:bg-red-600 transition-all shadow-[0_0_12px_rgba(255,59,92,0.4)]"
              >
                Reject &amp; Escalate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Modify Response Modal */}
      {activeModal === 'modify' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-lg bg-[#0a1630] border border-cyber-cyan/40 rounded-2xl p-5 shadow-[0_0_40px_rgba(25,211,230,0.25)] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center space-x-3 text-cyber-cyan">
              <div className="w-10 h-10 rounded-xl bg-cyber-cyan/15 border border-cyber-cyan/30 flex items-center justify-center">
                <Sliders className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Modify Remediation Parameters</h3>
                <p className="text-xs text-cyber-muted">Adjust Security Effectiveness &amp; Business Impact weights</p>
              </div>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="text-cyber-muted block mb-1">Target Action</label>
                <div className="font-semibold text-white bg-white/[0.04] p-2 rounded-xl border border-white/[0.08]">
                  {selectedResponse.action}
                </div>
              </div>

              <div>
                <label className="text-cyber-muted block mb-1">Custom Action Policy Description</label>
                <input
                  type="text"
                  value={modifyDesc}
                  onChange={(e) => setModifyDesc(e.target.value)}
                  className="w-full bg-[#071329] border border-cyber-border rounded-xl p-2.5 text-white focus:outline-none focus:border-cyber-cyan"
                />
              </div>

              {/* Slider SE */}
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-cyber-muted">Security Effectiveness (SE):</span>
                  <span className="font-mono font-bold text-cyber-green">{modifySE}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={modifySE}
                  onChange={(e) => setModifySE(parseInt(e.target.value))}
                  className="w-full accent-cyber-green cursor-pointer"
                />
              </div>

              {/* Slider BI */}
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-cyber-muted">Business Impact (BI):</span>
                  <span className="font-mono font-bold text-cyber-orange">{modifyBI}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={modifyBI}
                  onChange={(e) => setModifyBI(parseInt(e.target.value))}
                  className="w-full accent-cyber-orange cursor-pointer"
                />
              </div>

              {/* Recalculated Score */}
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between font-mono">
                <span className="text-cyber-muted text-xs">Recalculated Score (0.6·SE - 0.4·BI):</span>
                <span className="text-base font-bold text-cyber-cyan">{calculatedModifiedScore} pts</span>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] border border-white/[0.1] text-cyber-muted text-xs font-semibold hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmModify}
                className="px-4 py-2 rounded-xl bg-cyber-cyan text-[#040b1a] text-xs font-bold hover:bg-[#20e2f5] transition-all shadow-[0_0_12px_rgba(25,211,230,0.4)]"
              >
                Apply Modifications
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IncidentDetailPage;
