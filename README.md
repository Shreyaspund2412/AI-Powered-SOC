# AI-SOC: Intelligent Threat Detection & Response

A cyber-futuristic Security Operations Center (SOC) dashboard frontend engineered with **React 18 + Vite + TypeScript + Tailwind CSS**, replicating the high-contrast dark glassmorphic cybersecurity operations console.

![AI-SOC Preview](public/preview.png)

---

## 🚀 Quick Start

### 1. Installation
```bash
# Clone or navigate into the workspace
cd AI-SOC

# Install dependencies
npm install
```

### 2. Development Server
```bash
# Launch the Vite live dev server
npm run dev
```
The application will be accessible at: `http://localhost:5173/`

### 3. Production Build
```bash
# Type check and build optimized bundle
npm run build

# Preview production build locally
npm run preview
```

---

## 🛠️ Tech Stack

- **Framework**: [React 18](https://react.dev/) + [Vite](https://vitejs.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v3](https://tailwindcss.com/) with custom Cyber Glassmorphism & Accent Glow tokens
- **Routing**: [React Router v6](https://reactrouter.com/)
- **Visualizations**: [Recharts v2](https://recharts.org/) (Interactive Multi-Line Charts, Concentric Donut Charts) & Custom SVG Cyber Telemetry
- **State Management**: [Zustand v5](https://github.com/pmndrs/zustand) (Reactive time filters, live incident statuses, alert escalations, toast alerts)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Date Handling**: [date-fns v4](https://date-fns.org/)

---

## 🎨 Cyber Design System

| Element | Specification | Hex / Value |
|---|---|---|
| **Background** | Deep cyber navy gradient with radial flares | `#040b1a` to `#071530` |
| **Cards** | Glassmorphic semi-transparent navy | `rgba(10, 22, 48, 0.75)` with `backdrop-blur-md` |
| **Card Borders** | Subtle cyan glow stroke | `1px solid rgba(25, 211, 230, 0.16)` |
| **Primary Accent** | Cyber Cyan (active links, glowing focus) | `#19d3e6` |
| **Critical Severity** | Crimson Red | `#ff3b5c` |
| **High Severity** | Security Amber / Orange | `#ff9f1c` |
| **Medium Severity** | Threat Gold / Yellow | `#ffd23f` |
| **Low / Info Severity** | Secure Blue | `#2f80ff` |
| **Success / Resolved** | Cyber Emerald Green | `#22d98a` |
| **Special / Phishing** | Violet / Purple | `#a855f7` |
| **Typography** | Inter & JetBrains Mono | Headers `#ffffff`, Metadata `#8da1c6` |

---

## 📁 Project Structure

```
c:\Users\ASUS\OneDrive\Desktop\AI-SOC/
├── index.html                   # HTML entrypoint with cyber fonts and favicon
├── package.json                 # Dependency manifest
├── postcss.config.js            # PostCSS configuration
├── tailwind.config.js           # Custom Tailwind theme, colors & glow shadows
├── tsconfig.json                # TypeScript compiler configuration
├── vite.config.ts               # Vite configuration with path aliases (@ -> /src)
├── src/
│   ├── main.tsx                 # Application DOM mount
│   ├── App.tsx                  # React Router routes definition
│   ├── index.css                # Global cyber gradients, glow utilities & scrollbars
│   ├── types/
│   │   └── index.ts             # Domain interfaces (Incident, Alert, KPI, Telemetry)
│   ├── theme/
│   │   └── colors.ts            # Central design tokens, severity & status styles
│   ├── services/
│   │   └── api.ts               # Simulated async API with latency for backend readiness
│   ├── store/
│   │   └── index.ts             # Zustand global state (alerts, incidents, toasts, filters)
│   ├── data/
│   │   └── mockData.ts          # Comprehensive dataset (20+ realistic incidents, KPIs, MITRE)
│   ├── utils/
│   │   ├── index.ts             # Utility helpers (cn, formatters)
│   │   └── phishingScorer.ts    # Client-side 11-feature Phishing URL analysis engine
│   ├── layouts/
│   │   └── AppLayout.tsx        # Persistent shell layout (Sidebar, TopBar, ToastContainer)
│   ├── components/
│   │   ├── common/              # Reusable shared components
│   │   │   ├── Card.tsx         # Cyber glassmorphic card with accent glow options
│   │   │   ├── KpiCard.tsx      # Large bold KPI stat card with sparkline & trend
│   │   │   ├── SeverityBadge.tsx# Rounded pill with glow dot and severity tint
│   │   │   ├── StatusBadge.tsx  # Incident lifecycle badge (Open, Investigating, Resolved)
│   │   │   ├── DonutChart.tsx   # Recharts donut with center value & side legend
│   │   │   ├── Sparkline.tsx    # Smooth curved glowing SVG sparkline with gradient fill
│   │   │   ├── DataTable.tsx    # Sortable cyber table with hover and empty states
│   │   │   ├── PageHeader.tsx   # Header with title, subtitle, and action controls
│   │   │   ├── CommandPalette.tsx # Ctrl+K global search modal for incidents and pages
│   │   │   ├── ToastContainer.tsx # Floating notification system
│   │   │   └── Skeleton.tsx     # Cyber pulse shimmer placeholder
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx      # Cyber sidebar with badge indicators & system health
│   │   │   └── TopBar.tsx       # Live ticking clock, search, notifications & profile
│   │   └── dashboard/           # Dashboard page components matching screenshot
│   │       ├── ThreatTrendChart.tsx     # 24h multi-line chart (Critical, High, Med, Low)
│   │       ├── ThreatDistributionCard.tsx # 248 total threat breakdown donut
│   │       ├── GlobalThreatMap.tsx      # SVG world map with hotspots & attack arcs
│   │       ├── AiInsightsCard.tsx       # SQLi threat factors & Response Options table
│   │       ├── MitreHeatmap.tsx         # ATT&CK tactics matrix with intensity legend
│   │       ├── RecentIncidentsTable.tsx # Top 5 recent incidents (INC-0421 to INC-0408)
│   │       └── DashboardRightColumn.tsx # Recent Alerts, Overview, Impact & Quick Actions
│   └── pages/                   # Application views
│       ├── DashboardPage.tsx    # Core SOC overview reproducing the screenshot
│       ├── IncidentsPage.tsx    # Filterable incident triage queue
│       ├── IncidentDetailPage.tsx # Deep incident forensics, SHAP weights & remediation
│       ├── WiresharkPage.tsx    # Live packet sniffer, dissector & hex dump viewer
│       ├── PhishingPage.tsx     # URL threat inspector with 11 heuristic detectors
│       ├── ThreatIntelPage.tsx  # IoC database & threat actor reputation search
│       ├── AnalyticsPage.tsx    # MTTD / MTTR velocity & ML evaluation metrics
│       ├── MitrePage.tsx        # Complete ATT&CK matrix with mitigation side panel
│       ├── ReportsPage.tsx      # Report compilation engine with progress animations
│       ├── AlertsPage.tsx       # Live alert feed with acknowledge & escalation actions
│       ├── SourcesPage.tsx      # Sensor EPS telemetry & ingestion switches
│       └── SettingsPage.tsx     # Dynamic decision score formula weight tuner
```

---

## ⚡ Key Highlights & Features

1. **Exact Screenshot Recreation**:
   - Recreated identical spacing, glowing borders, typography hierarchy, and cyber glassmorphism.
   - Header with "Security Operations Center / AI-Powered Threat Detection & Incident Response".
   - 4 KPI cards matching Total Alerts (248), High Risk (36), Open Incidents (12), and Resolved Today (18).
   - Multi-line Threat Trend chart with vertex dots and legend.
   - Global Threat Map with curved attack arcs, pulsing nodes, and Top Attack Sources panel.
   - AI Insights card with SQL injection detection, 92% probability bar, SHAP factors, and interactive Response Options table with `Score = 0.6*SE - 0.4*BI`.
   - MITRE ATT&CK heatmap matrix with intensity color grading.
   - Right-hand telemetry column with Recent Alerts, Incident Overview donut, Business Impact ($125,000), and 4 Quick Action buttons.

2. **Full Responsive Architecture**:
   - Desktop (1440px+): Full multi-column dashboard with right telemetry rail.
   - Laptop / Tablet (1024px / 768px): Stacking grids and collapsible navigation.
   - Mobile (390px): Touch drawer navigation and single-column responsive flow.

3. **Interactive Capabilities**:
   - **Command Palette (`Ctrl + K`)**: Global modal to instantly find incidents, IPs, or navigate pages.
   - **Remediation Engine**: Click Approve/Reject on AI recommendations to trigger real-time toast confirmations and audit state updates.
   - **Wireshark Live Packet Sniffer**: Simulates real-time packet generation, protocol coloring, hex view, and automated "Send to AI-SOC" alert creation.
   - **Phishing URL Inspector**: 11-feature heuristic scorer calculating risk points safely in-browser without network requests.
