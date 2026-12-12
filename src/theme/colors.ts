export const theme = {
  colors: {
    // Primary Cyber Colors
    bgDark: '#040b1a',
    bgEnd: '#071530',
    cardNavy: '#0a1630',
    cardNavyRgb: '10, 22, 48',
    cardBorder: 'rgba(25, 211, 230, 0.16)',
    cardBorderHover: 'rgba(25, 211, 230, 0.35)',
    cardBorderSubtle: 'rgba(141, 161, 198, 0.12)',

    // Accents
    cyan: '#19d3e6',     // Primary accent / active link / glow
    red: '#ff3b5c',      // Critical
    orange: '#ff9f1c',   // High
    yellow: '#ffd23f',   // Medium
    blue: '#2f80ff',     // Low / Info
    green: '#22d98a',    // Success / Resolved
    purple: '#a855f7',   // Phishing / Special / In Progress
    
    // Neutrals
    white: '#ffffff',
    textPrimary: '#f8fafc',
    textSecondary: '#8da1c6',
    textMuted: '#627d98',
  },

  severity: {
    Critical: {
      label: 'Critical',
      color: '#ff3b5c',
      bg: 'rgba(255, 59, 92, 0.15)',
      border: 'rgba(255, 59, 92, 0.35)',
      glow: '0 0 10px rgba(255, 59, 92, 0.3)',
      text: '#ff3b5c',
    },
    High: {
      label: 'High',
      color: '#ff9f1c',
      bg: 'rgba(255, 159, 28, 0.15)',
      border: 'rgba(255, 159, 28, 0.35)',
      glow: '0 0 10px rgba(255, 159, 28, 0.3)',
      text: '#ff9f1c',
    },
    Medium: {
      label: 'Medium',
      color: '#ffd23f',
      bg: 'rgba(255, 210, 63, 0.15)',
      border: 'rgba(255, 210, 63, 0.35)',
      glow: '0 0 10px rgba(255, 210, 63, 0.3)',
      text: '#ffd23f',
    },
    Low: {
      label: 'Low',
      color: '#22d98a',
      bg: 'rgba(34, 217, 138, 0.15)',
      border: 'rgba(34, 217, 138, 0.35)',
      glow: '0 0 10px rgba(34, 217, 138, 0.3)',
      text: '#22d98a',
    },
    Info: {
      label: 'Info',
      color: '#2f80ff',
      bg: 'rgba(47, 128, 255, 0.15)',
      border: 'rgba(47, 128, 255, 0.35)',
      glow: '0 0 10px rgba(47, 128, 255, 0.3)',
      text: '#2f80ff',
    },
  },

  status: {
    Open: {
      label: 'Open',
      color: '#19d3e6',
      bg: 'rgba(25, 211, 230, 0.14)',
      border: 'rgba(25, 211, 230, 0.3)',
      text: '#19d3e6',
    },
    Investigating: {
      label: 'Investigating',
      color: '#ff9f1c',
      bg: 'rgba(255, 159, 28, 0.14)',
      border: 'rgba(255, 159, 28, 0.3)',
      text: '#ff9f1c',
    },
    'In Progress': {
      label: 'In Progress',
      color: '#2f80ff',
      bg: 'rgba(47, 128, 255, 0.14)',
      border: 'rgba(47, 128, 255, 0.3)',
      text: '#2f80ff',
    },
    'Waiting for Approval': {
      label: 'Waiting for Approval',
      color: '#ffd23f',
      bg: 'rgba(255, 210, 63, 0.14)',
      border: 'rgba(255, 210, 63, 0.3)',
      text: '#ffd23f',
    },
    Resolved: {
      label: 'Resolved',
      color: '#22d98a',
      bg: 'rgba(34, 217, 138, 0.14)',
      border: 'rgba(34, 217, 138, 0.3)',
      text: '#22d98a',
    },
  },

  charts: {
    critical: '#ff3b5c',
    high: '#ff9f1c',
    medium: '#ffd23f',
    low: '#2f80ff',
    cyan: '#19d3e6',
    green: '#22d98a',
    purple: '#a855f7',
    grid: 'rgba(141, 161, 198, 0.08)',
    tickText: '#8da1c6',
  },
};

export default theme;
