import {
  Incident,
  Alert,
  KpiData,
  ThreatTrendPoint,
  ThreatDistributionItem,
  AttackSource,
  MitreTacticRow,
  SystemHealthData,
  BusinessImpactData,
  ResponseOption,
  TimeRange,
} from '../types';

import {
  mockKpiData24h,
  mockKpiData7d,
  mockKpiData30d,
  mockThreatTrends24h,
  mockThreatTrends7d,
  mockThreatTrends30d,
  mockThreatDistribution,
  mockAttackSources,
  mockMitreTacticsRows,
  mockRecentAlerts,
  mockIncidents,
  mockIncidentOverviewDonut,
  mockBusinessImpact,
  mockSystemHealth,
  mockResponseOptions,
  mockBusinessUnitsImpact,
  mockSlaExposures,
  mockRegulatoryRisks,
  mockLossProjectionTrajectory,
  mockIncidentCostAttributions,
} from '../data/mockData';

// Simulated latency helper
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const api = {
  // Fetch KPI Cards
  async getKpis(timeRange: TimeRange = '24h'): Promise<KpiData> {
    await delay(180);
    switch (timeRange) {
      case '7d':
        return mockKpiData7d;
      case '30d':
        return mockKpiData30d;
      case '24h':
      default:
        return mockKpiData24h;
    }
  },

  // Fetch Threat Trends
  async getThreatTrends(timeRange: TimeRange = '24h'): Promise<ThreatTrendPoint[]> {
    await delay(200);
    switch (timeRange) {
      case '7d':
        return mockThreatTrends7d;
      case '30d':
        return mockThreatTrends30d;
      case '24h':
      default:
        return mockThreatTrends24h;
    }
  },

  // Fetch Threat Distribution
  async getThreatDistribution(): Promise<ThreatDistributionItem[]> {
    await delay(150);
    return mockThreatDistribution;
  },

  // Fetch Global Attack Sources
  async getAttackSources(): Promise<AttackSource[]> {
    await delay(220);
    return mockAttackSources;
  },

  // Fetch MITRE Heatmap
  async getMitreHeatmap(): Promise<MitreTacticRow[]> {
    await delay(190);
    return mockMitreTacticsRows;
  },

  // Fetch Recent Incidents
  async getIncidents(): Promise<Incident[]> {
    await delay(250);
    return [...mockIncidents];
  },

  // Fetch Incident by ID
  async getIncidentById(id: string): Promise<Incident | null> {
    await delay(180);
    const incident = mockIncidents.find((i) => i.id.toLowerCase() === id.toLowerCase());
    return incident ? { ...incident } : null;
  },

  // Fetch Alerts
  async getAlerts(): Promise<Alert[]> {
    await delay(170);
    return [...mockRecentAlerts];
  },

  // Fetch Incident Overview Donut Data
  async getIncidentOverview() {
    await delay(140);
    return mockIncidentOverviewDonut;
  },

  // Fetch Business Impact summary
  async getBusinessImpact(): Promise<BusinessImpactData> {
    await delay(160);
    return mockBusinessImpact;
  },

  // Fetch Full Business Impact Intelligence Suite
  async getBusinessImpactDetails(timeRange: TimeRange = '24h') {
    await delay(200);
    const multiplier = timeRange === '30d' ? 5.2 : timeRange === '7d' ? 2.4 : 1.0;
    return {
      summary: {
        ...mockBusinessImpact,
        estimatedLoss: Math.round(mockBusinessImpact.estimatedLoss * multiplier),
      },
      businessUnits: mockBusinessUnitsImpact.map((bu) => ({
        ...bu,
        hourlyLoss: Math.round(bu.hourlyLoss * (timeRange === '24h' ? 1.0 : multiplier * 0.7)),
      })),
      slaExposures: mockSlaExposures,
      regulatoryRisks: mockRegulatoryRisks,
      lossTrajectory: mockLossProjectionTrajectory.map((pt) => ({
        ...pt,
        unmitigatedLoss: Math.round(pt.unmitigatedLoss * multiplier),
        aiMitigatedLoss: Math.round(pt.aiMitigatedLoss * multiplier),
        mitigationSavings: Math.round(pt.mitigationSavings * multiplier),
      })),
      costAttributions: mockIncidentCostAttributions.map((ca) => ({
        ...ca,
        lossShare: Math.round(ca.lossShare * multiplier),
      })),
    };
  },

  // Fetch System Health
  async getSystemHealth(): Promise<SystemHealthData> {
    await delay(100);
    return mockSystemHealth;
  },

  // Execute Recommended Response Action
  async executeResponseAction(action: string, incidentId?: string): Promise<{ success: boolean; message: string }> {
    await delay(300);
    return {
      success: true,
      message: `Action "${action}" successfully executed for incident ${incidentId || 'INC-0421'}. Firewall rule deployed.`,
    };
  },
};

export default api;
