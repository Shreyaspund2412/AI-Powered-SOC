import React, { useState, useMemo } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { Card } from '../components/common/Card';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { DataTable, Column } from '../components/common/DataTable';
import {
  ShieldAlert,
  Search,
  Filter,
  Plus,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Flame,
  AlertTriangle,
  FolderOpen,
  Clock,
  CheckCircle,
} from 'lucide-react';
import { useSocStore } from '../store';
import { Incident, SeverityLevel, IncidentStatus } from '../types';
import { useNavigate } from 'react-router-dom';

export const IncidentsPage: React.FC = () => {
  const { incidents } = useSocStore();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 8;

  // Metric summaries
  const totalCount = incidents.length;
  const criticalCount = incidents.filter((i) => i.severity === 'Critical').length;
  const highCount = incidents.filter((i) => i.severity === 'High').length;
  const openCount = incidents.filter((i) => i.status === 'Open').length;
  const investigatingCount = incidents.filter((i) => i.status === 'Investigating').length;
  const waitingCount = incidents.filter((i) => i.status === 'Waiting for Approval').length;

  const filteredIncidents = useMemo(() => {
    return incidents.filter((inc) => {
      const matchesSearch =
        inc.id.toLowerCase().includes(search.toLowerCase()) ||
        inc.title.toLowerCase().includes(search.toLowerCase()) ||
        inc.asset.toLowerCase().includes(search.toLowerCase()) ||
        inc.mitreTactic.toLowerCase().includes(search.toLowerCase()) ||
        inc.assignee.name.toLowerCase().includes(search.toLowerCase());

      const matchesSeverity = selectedSeverity === 'All' || inc.severity === selectedSeverity;
      const matchesStatus = selectedStatus === 'All' || inc.status === selectedStatus;

      return matchesSearch && matchesSeverity && matchesStatus;
    });
  }, [incidents, search, selectedSeverity, selectedStatus]);

  // Reset page when filters change
  const handleFilterChange = (type: 'severity' | 'status', value: string) => {
    if (type === 'severity') setSelectedSeverity(value);
    if (type === 'status') setSelectedStatus(value);
    setCurrentPage(1);
  };

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setCurrentPage(1);
  };

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredIncidents.length / pageSize));
  const paginatedIncidents = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredIncidents.slice(start, start + pageSize);
  }, [filteredIncidents, currentPage, pageSize]);

  const columns: Column<Incident>[] = [
    {
      key: 'id',
      header: 'Incident ID',
      sortable: true,
      width: '120px',
      render: (row) => (
        <span className="font-mono font-bold text-cyber-cyan hover:underline tracking-tight">
          {row.id}
        </span>
      ),
    },
    {
      key: 'title',
      header: 'Title / Description',
      sortable: true,
      render: (row) => (
        <div className="py-0.5">
          <div className="font-semibold text-white group-hover:text-cyber-cyan transition-colors">
            {row.title}
          </div>
          <div className="text-[11px] text-cyber-muted truncate max-w-sm mt-0.5 font-normal">
            {row.description}
          </div>
        </div>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      sortable: true,
      align: 'center',
      width: '110px',
      render: (row) => <SeverityBadge severity={row.severity} />,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      align: 'center',
      width: '140px',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'asset',
      header: 'Target Asset',
      sortable: true,
      render: (row) => (
        <span className="font-mono text-xs text-cyber-mutedLight font-medium">
          {row.asset}
        </span>
      ),
    },
    {
      key: 'mitreTactic',
      header: 'MITRE Tactic',
      sortable: true,
      render: (row) => (
        <span className="px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-[11px] text-cyber-cyan font-mono">
          {row.mitreTactic} {row.mitreId && `(${row.mitreId})`}
        </span>
      ),
    },
    {
      key: 'assignee',
      header: 'Assignee',
      render: (row) => (
        <div className="flex items-center space-x-2">
          <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-cyber-cyan/30 to-cyber-blue/50 border border-cyber-cyan/40 text-[9px] font-bold text-cyber-cyan flex items-center justify-center">
            {row.assignee.initials}
          </div>
          <span className="text-xs text-white">{row.assignee.name}</span>
        </div>
      ),
    },
    {
      key: 'timeAgo',
      header: 'Updated',
      sortable: true,
      align: 'right',
      width: '110px',
      render: (row) => (
        <span className="text-cyber-muted text-xs font-mono whitespace-nowrap">
          {row.timeAgo}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto animate-in fade-in">
      <PageHeader
        title="Incident Management"
        subtitle="Active Threat Cases, Investigation Queue, and Automated AI Remediation Orchestration"
        actions={
          <button
            onClick={() => navigate('/incidents/INC-0421')}
            className="px-3.5 py-1.5 rounded-xl bg-cyber-cyan text-[#040b1a] font-bold text-xs hover:bg-[#20e2f5] transition-all flex items-center space-x-1.5 shadow-[0_0_15px_rgba(25,211,230,0.3)]"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Create Incident</span>
          </button>
        }
      />

      {/* Metric Summary Stat Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <div className="p-2.5 rounded-xl bg-[#0a1630]/75 border border-cyber-border flex items-center justify-between">
          <div>
            <span className="text-[10px] text-cyber-muted uppercase font-semibold">Total Cases</span>
            <div className="text-lg font-black text-white font-mono leading-none mt-1">{totalCount}</div>
          </div>
          <FolderOpen className="w-5 h-5 text-cyber-cyan opacity-60" />
        </div>

        <div className="p-2.5 rounded-xl bg-[#0a1630]/75 border border-cyber-red/30 flex items-center justify-between shadow-[0_0_12px_rgba(255,59,92,0.08)]">
          <div>
            <span className="text-[10px] text-cyber-red uppercase font-semibold">Critical</span>
            <div className="text-lg font-black text-cyber-red font-mono leading-none mt-1">{criticalCount}</div>
          </div>
          <Flame className="w-5 h-5 text-cyber-red opacity-80" />
        </div>

        <div className="p-2.5 rounded-xl bg-[#0a1630]/75 border border-cyber-orange/30 flex items-center justify-between shadow-[0_0_12px_rgba(255,159,28,0.08)]">
          <div>
            <span className="text-[10px] text-cyber-orange uppercase font-semibold">High Risk</span>
            <div className="text-lg font-black text-cyber-orange font-mono leading-none mt-1">{highCount}</div>
          </div>
          <AlertTriangle className="w-5 h-5 text-cyber-orange opacity-80" />
        </div>

        <div className="p-2.5 rounded-xl bg-[#0a1630]/75 border border-cyber-cyan/30 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-cyber-cyan uppercase font-semibold">Open Triage</span>
            <div className="text-lg font-black text-cyber-cyan font-mono leading-none mt-1">{openCount}</div>
          </div>
          <ShieldAlert className="w-5 h-5 text-cyber-cyan opacity-80" />
        </div>

        <div className="p-2.5 rounded-xl bg-[#0a1630]/75 border border-cyber-blue/30 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-cyber-blue uppercase font-semibold">Investigating</span>
            <div className="text-lg font-black text-cyber-blue font-mono leading-none mt-1">{investigatingCount}</div>
          </div>
          <Clock className="w-5 h-5 text-cyber-blue opacity-80" />
        </div>

        <div className="p-2.5 rounded-xl bg-[#0a1630]/75 border border-cyber-yellow/30 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-cyber-yellow uppercase font-semibold">Approval Req</span>
            <div className="text-lg font-black text-cyber-yellow font-mono leading-none mt-1">{waitingCount}</div>
          </div>
          <CheckCircle className="w-5 h-5 text-cyber-yellow opacity-80" />
        </div>
      </div>

      {/* Filter and Search Bar */}
      <Card noPadding className="p-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-cyber-muted absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search by ID, Title, Asset, Tactic, Assignee..."
              className="w-full bg-[#071329] border border-cyber-border rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-cyber-muted/60 focus:outline-none focus:border-cyber-cyan font-sans"
            />
          </div>

          {/* Filter Chips */}
          <div className="flex items-center flex-wrap gap-2 text-xs">
            {/* Severity Filter Chips */}
            <div className="flex items-center space-x-1 bg-white/[0.02] border border-white/[0.06] p-1 rounded-xl">
              <span className="text-cyber-muted text-[10px] uppercase font-semibold px-2">Severity:</span>
              {['All', 'Critical', 'High', 'Medium', 'Low'].map((sev) => (
                <button
                  key={sev}
                  onClick={() => handleFilterChange('severity', sev)}
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-medium transition-colors ${
                    selectedSeverity === sev
                      ? 'bg-cyber-cyan/20 text-cyber-cyan font-bold border border-cyber-cyan/30'
                      : 'text-cyber-muted hover:text-white'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>

            {/* Status Filter Chips: Open, Investigating, In Progress, Waiting for Approval, Resolved */}
            <div className="flex items-center space-x-1 bg-white/[0.02] border border-white/[0.06] p-1 rounded-xl overflow-x-auto">
              <span className="text-cyber-muted text-[10px] uppercase font-semibold px-2">Status:</span>
              {['All', 'Open', 'Investigating', 'In Progress', 'Waiting for Approval', 'Resolved'].map((st) => (
                <button
                  key={st}
                  onClick={() => handleFilterChange('status', st)}
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${
                    selectedStatus === st
                      ? 'bg-cyber-cyan/20 text-cyber-cyan font-bold border border-cyber-cyan/30'
                      : 'text-cyber-muted hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Incidents Table */}
      <Card noPadding>
        <DataTable
          columns={columns}
          data={paginatedIncidents}
          onRowClick={(row) => navigate(`/incidents/${row.id}`)}
          emptyMessage="No security incidents match the specified search query or filters."
        />

        {/* Pagination Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 border-t border-white/[0.06] gap-2 text-xs">
          <div className="text-cyber-muted text-[11px]">
            Showing{' '}
            <span className="font-semibold text-white">
              {filteredIncidents.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
            </span>{' '}
            to{' '}
            <span className="font-semibold text-white">
              {Math.min(currentPage * pageSize, filteredIncidents.length)}
            </span>{' '}
            of <span className="font-semibold text-white">{filteredIncidents.length}</span> incidents
          </div>

          <div className="flex items-center space-x-1.5">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg bg-white/[0.03] border border-white/[0.08] text-cyber-muted hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-all"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-7 h-7 rounded-lg text-xs font-mono font-semibold transition-all ${
                  currentPage === page
                    ? 'bg-cyber-cyan/20 text-cyber-cyan border border-cyber-cyan/40 shadow-[0_0_10px_rgba(25,211,230,0.2)]'
                    : 'text-cyber-muted hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg bg-white/[0.03] border border-white/[0.08] text-cyber-muted hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-all"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default IncidentsPage;
