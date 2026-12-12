import { create } from 'zustand';
import {
  Incident,
  Alert,
  TimeRange,
  ToastNotification,
  ResponseOption,
  IncidentStatus,
} from '../types';
import { mockIncidents, mockRecentAlerts, mockResponseOptions } from '../data/mockData';

interface SocStore {
  // Global Time Filter
  timeRange: TimeRange;
  setTimeRange: (range: TimeRange) => void;

  // Incidents
  incidents: Incident[];
  setIncidents: (incidents: Incident[]) => void;
  updateIncidentStatus: (id: string, status: IncidentStatus) => void;
  addAuditLogEntry: (incidentId: string, action: string, user?: string) => void;
  approveIncidentAction: (incidentId: string, action: string) => void;
  rejectIncidentAction: (incidentId: string, action: string, reason?: string) => void;
  modifyIncidentResponse: (incidentId: string, updatedResponse: ResponseOption) => void;

  // Alerts
  alerts: Alert[];
  unreadAlertsCount: number;
  addAlert: (alert: Alert) => void;
  acknowledgeAlert: (id: string) => void;

  // AI Insights State (Dashboard)
  selectedResponse: ResponseOption;
  setSelectedResponse: (option: ResponseOption) => void;
  aiActionStatus: 'idle' | 'approved' | 'rejected';
  approveAction: () => void;
  rejectAction: () => void;

  // Command Palette & UI Navigation
  isCommandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;
  isMobileDrawerOpen: boolean;
  setMobileDrawerOpen: (open: boolean) => void;

  // Toast System
  toasts: ToastNotification[];
  addToast: (title: string, message: string, type?: 'success' | 'danger' | 'warning' | 'info') => void;
  removeToast: (id: string) => void;
}

export const useSocStore = create<SocStore>((set, get) => ({
  timeRange: '24h',
  setTimeRange: (range) => {
    set({ timeRange: range });
    get().addToast('Time Filter Updated', `Viewing SOC metrics for ${range === '24h' ? 'Last 24 Hours' : range === '7d' ? 'Last 7 Days' : 'Last 30 Days'}`, 'info');
  },

  incidents: mockIncidents,
  setIncidents: (incidents) => set({ incidents }),
  updateIncidentStatus: (id, status) => {
    const timestamp = 'Just now';
    set((state) => ({
      incidents: state.incidents.map((inc) =>
        inc.id === id
          ? {
              ...inc,
              status,
              updated: new Date().toISOString(),
              timeAgo: 'Just now',
              auditLog: [
                {
                  id: String(Date.now()),
                  user: 'Shreyas Pund',
                  action: `Status changed to "${status}"`,
                  timestamp,
                },
                ...inc.auditLog,
              ],
            }
          : inc
      ),
    }));
    get().addToast('Incident Updated', `${id} status changed to "${status}"`, 'success');
  },

  addAuditLogEntry: (incidentId, action, user = 'Shreyas Pund') => {
    set((state) => ({
      incidents: state.incidents.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              auditLog: [
                {
                  id: String(Date.now()),
                  user,
                  action,
                  timestamp: 'Just now',
                },
                ...inc.auditLog,
              ],
            }
          : inc
      ),
    }));
  },

  approveIncidentAction: (incidentId, action) => {
    const timestamp = 'Just now';
    set((state) => ({
      incidents: state.incidents.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              status: 'Resolved',
              updated: new Date().toISOString(),
              timeAgo: 'Just now',
              auditLog: [
                {
                  id: String(Date.now()),
                  user: 'Shreyas Pund (Lead Analyst)',
                  action: `Approved candidate response "${action}". Automated containment policy deployed to infrastructure.`,
                  timestamp,
                },
                ...inc.auditLog,
              ],
            }
          : inc
      ),
    }));
    get().addToast(
      'Action Approved & Enforced',
      `Remediation "${action}" applied to ${incidentId}. Status marked as Resolved.`,
      'success'
    );
  },

  rejectIncidentAction: (incidentId, action, reason) => {
    const timestamp = 'Just now';
    const detail = reason ? `Reason: ${reason}` : 'No reason provided';
    set((state) => ({
      incidents: state.incidents.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              status: 'Investigating',
              updated: new Date().toISOString(),
              timeAgo: 'Just now',
              auditLog: [
                {
                  id: String(Date.now()),
                  user: 'Shreyas Pund (Lead Analyst)',
                  action: `Rejected automated recommendation "${action}". ${detail}. Escalated for tier-3 manual forensics.`,
                  timestamp,
                },
                ...inc.auditLog,
              ],
            }
          : inc
      ),
    }));
    get().addToast(
      'Action Rejected',
      `Recommendation rejected for ${incidentId}. Incident retained in Investigating state.`,
      'danger'
    );
  },

  modifyIncidentResponse: (incidentId, updatedResponse) => {
    const timestamp = 'Just now';
    set((state) => ({
      incidents: state.incidents.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              candidateResponses: inc.candidateResponses.map((r) =>
                r.action === updatedResponse.action ? updatedResponse : r
              ),
              auditLog: [
                {
                  id: String(Date.now()),
                  user: 'Shreyas Pund (Lead Analyst)',
                  action: `Modified remediation parameters for "${updatedResponse.action}". Adjusted score: ${updatedResponse.score.toFixed(1)}.`,
                  timestamp,
                },
                ...inc.auditLog,
              ],
            }
          : inc
      ),
    }));
    get().addToast(
      'Remediation Policy Modified',
      `Updated parameters for "${updatedResponse.action}" in ${incidentId}`,
      'info'
    );
  },

  alerts: mockRecentAlerts,
  unreadAlertsCount: 5,
  addAlert: (alert) => {
    set((state) => ({
      alerts: [alert, ...state.alerts],
      unreadAlertsCount: state.unreadAlertsCount + 1,
    }));
    get().addToast(`New Alert: ${alert.title}`, `${alert.target} - Severity: ${alert.severity}`, 'danger');
  },
  acknowledgeAlert: (id) => {
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === id ? { ...a, status: 'acknowledged' } : a)),
      unreadAlertsCount: Math.max(0, state.unreadAlertsCount - 1),
    }));
    get().addToast('Alert Acknowledged', `Alert ${id} has been acknowledged`, 'info');
  },

  selectedResponse: mockResponseOptions[0],
  setSelectedResponse: (option) => set({ selectedResponse: option }),
  aiActionStatus: 'idle',
  approveAction: () => {
    const action = get().selectedResponse.action;
    set({ aiActionStatus: 'approved' });
    get().addToast(
      'Action Approved & Executed',
      `Auto-remediation "${action}" enforced. Firewall rule deployed to cluster edge.`,
      'success'
    );
  },
  rejectAction: () => {
    const action = get().selectedResponse.action;
    set({ aiActionStatus: 'rejected' });
    get().addToast(
      'Action Rejected',
      `Analyst rejected "${action}". Incident INC-0421 marked for manual investigation.`,
      'danger'
    );
  },

  isCommandPaletteOpen: false,
  setCommandPaletteOpen: (open) => set({ isCommandPaletteOpen: open }),
  isSidebarCollapsed: false,
  toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
  isMobileDrawerOpen: false,
  setMobileDrawerOpen: (open) => set({ isMobileDrawerOpen: open }),

  toasts: [],
  addToast: (title, message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newToast: ToastNotification = { id, title, message, type, timestamp: Date.now() };
    set((state) => ({ toasts: [...state.toasts, newToast] }));

    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 4500);
  },
  removeToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },
}));

export default useSocStore;
