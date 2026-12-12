import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { IncidentsPage } from './pages/IncidentsPage';
import { IncidentDetailPage } from './pages/IncidentDetailPage';
import { BusinessImpactPage } from './pages/BusinessImpactPage';
import { WiresharkPage } from './pages/WiresharkPage';
import { PhishingPage } from './pages/PhishingPage';
import { ThreatIntelPage } from './pages/ThreatIntelPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { MitrePage } from './pages/MitrePage';
import { ReportsPage } from './pages/ReportsPage';
import { AlertsPage } from './pages/AlertsPage';
import { SourcesPage } from './pages/SourcesPage';
import { SettingsPage } from './pages/SettingsPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="incidents" element={<IncidentsPage />} />
          <Route path="incidents/:id" element={<IncidentDetailPage />} />
          <Route path="business-impact" element={<BusinessImpactPage />} />
          <Route path="wireshark" element={<WiresharkPage />} />
          <Route path="phishing" element={<PhishingPage />} />
          <Route path="threat-intel" element={<ThreatIntelPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="mitre" element={<MitrePage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="alerts" element={<AlertsPage />} />
          <Route path="sources" element={<SourcesPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
