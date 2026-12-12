import React, { useState } from 'react';
import { Card } from '../common/Card';
import { Globe, ShieldAlert } from 'lucide-react';
import { mockAttackSources, mockAttackArcs } from '../../data/mockData';

export const GlobalThreatMap: React.FC = () => {
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);

  // Geographic coordinates mapped to SVG canvas 800x420
  const project = (lng: number, lat: number) => {
    const x = ((lng + 180) / 360) * 800;
    const y = ((90 - lat) / 180) * 420;
    return { x, y };
  };

  // Pre-calculated target hub (e.g. US East DC / HQ)
  const targetHub = project(-74.006, 40.7128);

  const hotspots = [
    { name: 'United States', code: 'US', lng: -95.7129, lat: 37.0902, risk: 'High', color: '#ff3b5c', radius: 10 },
    { name: 'China', code: 'CN', lng: 104.1954, lat: 35.8617, risk: 'High', color: '#ff3b5c', radius: 9 },
    { name: 'Russia', code: 'RU', lng: 105.3188, lat: 61.524, risk: 'High', color: '#ff3b5c', radius: 8 },
    { name: 'Germany', code: 'DE', lng: 10.4515, lat: 51.1657, risk: 'Medium', color: '#ff9f1c', radius: 6 },
    { name: 'India', code: 'IN', lng: 78.9629, lat: 20.5937, risk: 'Medium', color: '#ff9f1c', radius: 6 },
    { name: 'Japan', code: 'JP', lng: 139.6917, lat: 35.6895, risk: 'Low', color: '#2f80ff', radius: 5 },
    { name: 'Brazil', code: 'BR', lng: -51.9253, lat: -14.235, risk: 'Low', color: '#2f80ff', radius: 5 },
    { name: 'Australia', code: 'AU', lng: 133.7751, lat: -25.2744, risk: 'Low', color: '#2f80ff', radius: 4 },
  ];

  return (
    <Card
      headerIcon={<Globe className="w-4 h-4 text-cyber-cyan" />}
      headerTitle="Global Threat Map"
      className="relative overflow-hidden"
      noPadding
    >
      <div className="relative w-full h-[320px] bg-[#071328] overflow-hidden flex items-center justify-center">
        {/* SVG World Map */}
        <svg
          viewBox="0 0 800 420"
          className="w-full h-full object-contain"
          style={{ filter: 'drop-shadow(0 0 10px rgba(25,211,230,0.05))' }}
        >
          <defs>
            {/* Grid Pattern */}
            <pattern id="threat-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(25,211,230,0.06)" strokeWidth="0.5" />
            </pattern>

            {/* Glowing filters */}
            <filter id="map-red-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#ff3b5c" floodOpacity="0.8" />
            </filter>
            <filter id="map-cyan-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#19d3e6" floodOpacity="0.8" />
            </filter>
          </defs>

          {/* Background cyber grid */}
          <rect width="800" height="420" fill="#061126" />
          <rect width="800" height="420" fill="url(#threat-grid)" />

          {/* Continental Stylized Landmasses */}
          <g fill="#0e234a" stroke="#1c3a6b" strokeWidth="0.75" opacity="0.85">
            {/* North America */}
            <path d="M 120 70 Q 180 50 250 80 Q 280 120 230 160 Q 180 190 160 170 Q 120 180 90 140 Q 80 100 120 70 Z" />
            {/* South America */}
            <path d="M 210 200 Q 260 210 270 270 Q 250 330 220 370 Q 200 350 190 280 Q 180 230 210 200 Z" />
            {/* Europe */}
            <path d="M 370 70 Q 440 60 460 100 Q 440 140 400 130 Q 370 120 360 90 Z" />
            {/* Africa */}
            <path d="M 370 150 Q 450 150 460 230 Q 430 300 400 320 Q 360 260 360 200 Z" />
            {/* Asia */}
            <path d="M 470 60 Q 640 50 680 120 Q 640 210 560 200 Q 520 160 470 130 Z" />
            {/* Australia */}
            <path d="M 620 260 Q 700 260 710 320 Q 660 350 620 320 Z" />
          </g>

          {/* Curved Attack Lines (Arcs) */}
          {mockAttackArcs.map((arc, i) => {
            const p1 = project(arc.from[0], arc.from[1]);
            const p2 = targetHub;
            const midX = (p1.x + p2.x) / 2;
            const midY = Math.min(p1.y, p2.y) - 35;
            const pathData = `M ${p1.x} ${p1.y} Q ${midX} ${midY} ${p2.x} ${p2.y}`;

            return (
              <g key={i}>
                <path
                  d={pathData}
                  fill="none"
                  stroke={arc.color}
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  opacity="0.75"
                  className="animate-pulse"
                />
                <circle cx={p1.x} cy={p1.y} r="2.5" fill={arc.color} />
              </g>
            );
          })}

          {/* Central Target Hub (HQ SOC Sensor) */}
          <g>
            <circle cx={targetHub.x} cy={targetHub.y} r="12" fill="none" stroke="#19d3e6" strokeWidth="1" opacity="0.4" className="animate-ping" />
            <circle cx={targetHub.x} cy={targetHub.y} r="5" fill="#19d3e6" filter="url(#map-cyan-glow)" />
          </g>

          {/* Hotspot Nodes with Pulsing Rings */}
          {hotspots.map((spot, idx) => {
            const pos = project(spot.lng, spot.lat);
            const isHovered = hoveredCountry === spot.name;

            return (
              <g
                key={idx}
                className="cursor-pointer transition-all"
                onMouseEnter={() => setHoveredCountry(spot.name)}
                onMouseLeave={() => setHoveredCountry(null)}
              >
                {/* Outer pulsing ring */}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={spot.radius * 2}
                  fill="none"
                  stroke={spot.color}
                  strokeWidth="1"
                  opacity="0.35"
                  className="animate-ping"
                />

                {/* Core dot */}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={isHovered ? spot.radius + 2 : spot.radius}
                  fill={spot.color}
                  filter={spot.risk === 'High' ? 'url(#map-red-glow)' : undefined}
                />

                {/* Country label on hover */}
                {isHovered && (
                  <g>
                    <rect
                      x={pos.x - 40}
                      y={pos.y - 28}
                      width="80"
                      height="20"
                      rx="4"
                      fill="#0a1630"
                      stroke={spot.color}
                      strokeWidth="1"
                    />
                    <text
                      x={pos.x}
                      y={pos.y - 14}
                      fill="#ffffff"
                      fontSize="9"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      {spot.name}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        {/* Top Attack Sources Overlay Panel (Top-Right) */}
        <div className="absolute top-2.5 right-2.5 w-48 rounded-xl bg-[#0a1630]/90 backdrop-blur-md border border-cyber-border p-2.5 shadow-xl text-xs select-none">
          <div className="flex items-center justify-between pb-1.5 border-b border-white/[0.08] mb-1.5">
            <span className="font-semibold text-white text-[11px] tracking-wide">
              Top Attack Sources
            </span>
          </div>

          <div className="space-y-1.5">
            {mockAttackSources.map((source) => (
              <div
                key={source.country}
                className="flex items-center justify-between py-0.5 hover:bg-white/[0.04] px-1 rounded transition-colors"
              >
                <div className="flex items-center space-x-1.5">
                  <span className="text-[10px] font-mono text-cyber-muted font-bold">
                    {source.code}
                  </span>
                  <span className="text-white text-[11px] truncate max-w-[85px]">
                    {source.country}
                  </span>
                </div>
                <span className="font-semibold text-cyber-cyan text-[11px]">
                  {source.percentage}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Legend */}
        <div className="absolute bottom-2.5 left-3 flex items-center space-x-4 bg-[#0a1630]/85 backdrop-blur-sm border border-cyber-border px-3 py-1 rounded-full text-[10px]">
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-cyber-red" />
            <span className="text-cyber-muted">High Risk</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-cyber-orange" />
            <span className="text-cyber-muted">Medium Risk</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-cyber-blue" />
            <span className="text-cyber-muted">Low Risk</span>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default GlobalThreatMap;
