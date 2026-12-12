export type SeverityLevel = 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';

export type IncidentStatus = 
  | 'Open'
  | 'Investigating'
  | 'In Progress'
  | 'Waiting for Approval'
  | 'Resolved';

export type TimeRange = '24h' | '7d' | '30d';

export interface Alert {
  id: string;
  title: string;
  target: string;
  sourceIp?: string;
  destIp?: string;
  destinationPort?: number;
  severity: SeverityLevel;
  timestamp: string;
  timeAgo: string;
  protocol?: string;
  mitreTactic?: string;
  status: 'active' | 'acknowledged' | 'escalated';
  score?: number;
}

export interface Incident {
  id: string;
  title: string;
  severity: SeverityLevel;
  status: IncidentStatus;
  asset: string;
  mitreTactic: string;
  mitreId?: string;
  assignee: {
    name: string;
    avatar?: string;
    initials: string;
  };
  updated: string;
  timeAgo: string;
  timestamp: string;
  description: string;
  sourceIp: string;
  destIp: string;
  attackProbability: number;
  contributingFactors: {
    id: number;
    factor: string;
    percentage: number;
  }[];
  candidateResponses: ResponseOption[];
  auditLog: {
    id: string;
    user: string;
    action: string;
    timestamp: string;
  }[];
  affectedAssets: {
    name: string;
    ip: string;
    os: string;
    criticality: 'High' | 'Medium' | 'Low';
  }[];
  shapFeatures: {
    feature: string;
    importance: number;
    impact: 'positive' | 'negative';
  }[];
}

export interface ResponseOption {
  action: 'Block IP' | 'Rate Limit' | 'Isolate Host' | 'Monitor Only';
  securityEffectiveness: number; // SE (0-100)
  businessImpact: number;        // BI (0-100)
  score: number;                 // 0.6 * SE - 0.4 * BI
  description: string;
  isHighestScore?: boolean;
}

export interface KpiData {
  totalAlerts: {
    count: number;
    trend: number;
    isUp: boolean;
    sparkline: number[];
  };
  highRisk: {
    count: number;
    trend: number;
    isUp: boolean;
    sparkline: number[];
  };
  openIncidents: {
    count: number;
    trend: number;
    isUp: boolean;
    sparkline: number[];
  };
  resolvedToday: {
    count: number;
    trend: number;
    isUp: boolean;
    sparkline: number[];
  };
}

export interface ThreatTrendPoint {
  time: string;
  critical: number;
  high: number;
  medium: number;
  low: number;
}

export interface ThreatDistributionItem {
  name: string;
  value: number;
  color: string;
  count: number;
}

export interface AttackSource {
  country: string;
  code: string;
  percentage: number;
  count: number;
  lat: number;
  lng: number;
  risk: 'High' | 'Medium' | 'Low';
}

export interface MitreTacticRow {
  tactic: string;
  matrix: {
    column: string;
    active: boolean;
    intensity: number; // 0 to 4
    techniqueId?: string;
  }[];
}

export interface SystemHealthData {
  status: 'Healthy' | 'Degraded' | 'Critical';
  sparkline: number[];
  cpuUsage: number;
  memoryUsage: number;
  eventRate: number;
  lastSync: string;
}

export interface BusinessImpactData {
  estimatedLoss: number;
  progressPercent: number;
  riskLevel: 'High' | 'Critical' | 'Medium';
  affectedRevenueStream: string;
}

export interface BusinessUnitImpact {
  id: string;
  name: string;
  category: 'Revenue Core' | 'Customer Facing' | 'Internal Ops' | 'Partner API';
  hourlyLoss: number;
  status: 'Healthy' | 'Warning' | 'Degraded' | 'Breached';
  slaCurrent: number;
  slaTarget: number;
  timeToBreach: string;
  isBreached: boolean;
  activeThreat: string;
  relatedIncidentId?: string;
  recommendedAction: string;
}

export interface SlaExposureItem {
  service: string;
  tier: 'Tier 1 Critical' | 'Tier 2 High' | 'Tier 3 Standard';
  slaTarget: string;
  currentUptime: string;
  breachDeadline: string;
  penaltyRate: string;
  accruedPenalty: number;
  status: 'normal' | 'warning' | 'breached';
}

export interface RegulatoryComplianceRisk {
  framework: string;
  jurisdiction: string;
  exposedData: string;
  riskLevel: 'Critical' | 'High' | 'Medium';
  reportingDeadlineHours: number;
  hoursRemaining: number;
  potentialPenaltyMax: number;
  status: string;
}

export interface LossProjectionPoint {
  hour: string;
  unmitigatedLoss: number;
  aiMitigatedLoss: number;
  mitigationSavings: number;
}

export interface IncidentCostAttribution {
  incidentId: string;
  title: string;
  severity: Severity;
  asset: string;
  lossShare: number;
  percentage: number;
  downtimeMinutes: number;
}

export interface ToastNotification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'danger' | 'warning' | 'info';
  timestamp?: number;
}
