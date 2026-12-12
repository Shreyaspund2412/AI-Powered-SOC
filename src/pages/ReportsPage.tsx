import React, { useState } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { Card } from '../components/common/Card';
import { FileText, Download, Calendar, CheckCircle2, Clock, ShieldCheck, Printer, FileSpreadsheet } from 'lucide-react';
import { useSocStore } from '../store';

const reportTypes = [
  { id: 'exec', title: 'Executive Cyber Risk Briefing', desc: 'High-level KPI summaries, business impact exposure, and trendlines for CISO/Board.', format: 'PDF (12 pages)' },
  { id: 'soc2', title: 'SOC 2 Type II / ISO 27001 Audit', desc: 'Control verification, incident audit logs, access privilege reviews, and mitigation SLA records.', format: 'PDF & CSV' },
  { id: 'ti', title: 'Weekly Threat Intelligence Feed', desc: 'Correlated IoCs, emerging zero-day vulnerabilities, and MITRE heatmap drift.', format: 'PDF (6 pages)' },
  { id: 'postmortem', title: 'Incident INC-0421 Post-Mortem', desc: 'Forensic root-cause analysis, timeline breakdown, and preventative recommendations.', format: 'PDF (8 pages)' },
];

export const ReportsPage: React.FC = () => {
  const { addToast } = useSocStore();
  const [selectedReport, setSelectedReport] = useState('exec');
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleGenerate = () => {
    setIsGenerating(true);
    setProgress(15);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsGenerating(false);
          addToast('Report Compiled & Downloaded', `Successfully generated report for ${dateRange}.`, 'success');
          return 100;
        }
        return prev + 25;
      });
    }, 350);
  };

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto animate-in fade-in">
      <PageHeader
        title="Compliance &amp; Threat Reports"
        subtitle="Automated SOC Reporting Engine, Executive Summaries, and Forensic Audit Exports"
      />

      {/* Report Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {reportTypes.map((rep) => (
          <Card
            key={rep.id}
            onClick={() => setSelectedReport(rep.id)}
            className={`cursor-pointer transition-all ${
              selectedReport === rep.id
                ? 'border-cyber-cyan shadow-[0_0_20px_rgba(25,211,230,0.2)] bg-cyber-cyan/10'
                : 'hover:border-white/20'
            }`}
          >
            <div className="space-y-2">
              <div className="w-8 h-8 rounded-lg bg-cyber-cyan/15 flex items-center justify-center text-cyber-cyan">
                <FileText className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-white">{rep.title}</h3>
              <p className="text-[11px] text-cyber-muted leading-relaxed">{rep.desc}</p>
              <div className="text-[10px] font-mono text-cyber-cyan pt-2 border-t border-white/[0.06]">
                {rep.format}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Generation Controller & Date Range Selector */}
      <Card
        headerIcon={<Printer className="w-4 h-4 text-cyber-cyan" />}
        headerTitle="Compile &amp; Generate Report Package"
      >
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] text-cyber-muted uppercase font-bold">Selected Template:</span>
                <div className="font-bold text-white uppercase text-xs">
                  {reportTypes.find((r) => r.id === selectedReport)?.title}
                </div>
              </div>

              {/* Date Range Selector */}
              <div className="space-y-1 pl-4 lg:border-l border-white/[0.08]">
                <span className="text-[10px] text-cyber-muted uppercase font-bold flex items-center space-x-1">
                  <Calendar className="w-3 h-3 text-cyber-cyan" />
                  <span>Report Timeframe:</span>
                </span>
                <div className="flex items-center space-x-1">
                  {['Last 24 Hours', 'Last 7 Days', 'Last 30 Days', 'Quarter-to-Date'].map((range) => (
                    <button
                      key={range}
                      onClick={() => setDateRange(range)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                        dateRange === range
                          ? 'bg-cyber-cyan/20 text-cyber-cyan border border-cyber-cyan/30 font-bold'
                          : 'text-cyber-muted hover:text-white bg-white/[0.03]'
                      }`}
                    >
                      {range}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              disabled={isGenerating}
              onClick={handleGenerate}
              className="px-5 py-2.5 rounded-xl bg-cyber-cyan text-[#040b1a] font-bold text-xs hover:bg-[#20e2f5] transition-all disabled:opacity-50 flex items-center justify-center space-x-2 shadow-[0_0_15px_rgba(25,211,230,0.3)] active:scale-95"
            >
              <Download className="w-4 h-4 stroke-[2.5]" />
              <span>{isGenerating ? `Generating (${progress}%)...` : 'Generate & Export Report'}</span>
            </button>
          </div>

          {/* Progress Bar when Generating */}
          {isGenerating && (
            <div className="space-y-1.5 animate-in fade-in pt-2 border-t border-white/[0.06]">
              <div className="flex items-center justify-between text-xs text-cyber-muted font-mono">
                <span>Compiling metrics, audit checksums, and executive graphics...</span>
                <span className="text-cyber-cyan font-bold">{progress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/[0.08] overflow-hidden p-0.5">
                <div
                  className="h-full bg-gradient-to-r from-cyber-cyan to-cyber-blue rounded-full transition-all duration-300 shadow-[0_0_12px_rgba(25,211,230,0.8)]"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Historical Generated Reports Table */}
      <Card
        headerIcon={<Clock className="w-4 h-4 text-cyber-cyan" />}
        headerTitle="Archived Report History"
        noPadding
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] text-cyber-muted uppercase text-[10px] font-semibold">
                <th className="py-2.5 px-3">Report Document</th>
                <th className="py-2.5 px-2">Timeframe</th>
                <th className="py-2.5 px-2">Generated Date</th>
                <th className="py-2.5 px-2">Author</th>
                <th className="py-2.5 px-2 text-center">Status</th>
                <th className="py-2.5 px-3 text-right">Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.03]">
              {[
                { title: 'Executive_Risk_Report_Q3_2026.pdf', timeframe: 'Last 30 Days', date: '15 Oct 2026', author: 'Shreyas Pund', size: '4.2 MB' },
                { title: 'SOC2_Compliance_Audit_Log_Sept.csv', timeframe: 'Last 30 Days', date: '30 Sept 2026', author: 'Elena Rostova', size: '1.8 MB' },
                { title: 'Incident_INC-0419_Forensics_Summary.pdf', timeframe: 'Last 24 Hours', date: '16 Oct 2026', author: 'AI Engine', size: '2.5 MB' },
                { title: 'Weekly_Threat_Intel_Briefing_W41.pdf', timeframe: 'Last 7 Days', date: '12 Oct 2026', author: 'Marcus Vance', size: '3.1 MB' },
              ].map((rep, idx) => (
                <tr key={idx} className="hover:bg-white/[0.02]">
                  <td className="py-2.5 px-3 font-mono font-medium text-white flex items-center space-x-2">
                    <FileText className="w-3.5 h-3.5 text-cyber-cyan" />
                    <span>{rep.title}</span>
                  </td>
                  <td className="py-2.5 px-2 text-cyber-muted font-mono">{rep.timeframe}</td>
                  <td className="py-2.5 px-2 text-cyber-muted">{rep.date}</td>
                  <td className="py-2.5 px-2 text-white">{rep.author}</td>
                  <td className="py-2.5 px-2 text-center">
                    <span className="px-2 py-0.5 rounded-full bg-cyber-green/15 text-cyber-green text-[10px] font-bold">
                      Verified
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      onClick={() => addToast('File Download Initiated', `Downloaded ${rep.title}`, 'success')}
                      className="text-cyber-cyan hover:underline text-[11px] font-semibold"
                    >
                      Download ({rep.size})
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default ReportsPage;
