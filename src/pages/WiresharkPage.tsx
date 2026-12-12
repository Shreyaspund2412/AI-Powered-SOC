import React, { useState, useEffect, useRef } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { Card } from '../components/common/Card';
import { DonutChart } from '../components/common/DonutChart';
import { Sparkline } from '../components/common/Sparkline';
import {
  Play,
  Pause,
  Square,
  Trash2,
  Upload,
  Download,
  Filter,
  ShieldAlert,
  Terminal,
  Activity,
  Layers,
  FileCode,
  AlertTriangle,
  Send,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  Network,
  Radio,
  ArrowRight,
} from 'lucide-react';
import { useSocStore } from '../store';

interface Packet {
  id: number;
  time: string;
  source: string;
  destination: string;
  protocol: 'TCP' | 'TLS' | 'DNS' | 'HTTP' | 'SSH' | 'ICMP' | 'ARP';
  length: number;
  info: string;
  isFlagged?: boolean;
  attackProbability?: number;
  threatType?: string;
  srcPort?: number;
  dstPort?: number;
  flags?: string;
  seq?: number;
  ack?: number;
  payloadHex?: string;
  payloadAscii?: string;
}

const initialPackets: Packet[] = [
  {
    id: 1,
    time: '0.000000',
    source: '192.168.1.45',
    destination: '10.0.1.15',
    protocol: 'SSH',
    length: 108,
    srcPort: 54122,
    dstPort: 22,
    flags: '[PSH, ACK]',
    seq: 1420,
    ack: 2840,
    info: 'SSHv2 Client: Encrypted packet exchange (auth retry)',
    isFlagged: true,
    attackProbability: 94,
    threatType: 'SSH Brute Force Attack',
    payloadHex: '53 53 48 2d 32 2e 30 2d 4f 70 65 6e 53 53 48 5f 38 2e 39 70 31 0d 0a',
    payloadAscii: 'SSH-2.0-OpenSSH_8.9p1..',
  },
  {
    id: 2,
    time: '0.042120',
    source: '10.10.10.5',
    destination: '172.16.0.4',
    protocol: 'HTTP',
    length: 428,
    srcPort: 48920,
    dstPort: 80,
    flags: '[PSH, ACK]',
    seq: 382,
    ack: 1024,
    info: "GET /login.php?user=admin' UNION SELECT 1,password FROM users--",
    isFlagged: true,
    attackProbability: 98,
    threatType: 'SQL Injection Attempt',
    payloadHex: '47 45 54 20 2f 6c 6f 67 69 6e 2e 70 68 70 3f 75 73 65 72 3d 61 64 6d 69 6e 27 20 55 4e 49 4f 4e',
    payloadAscii: "GET /login.php?user=admin' UNION",
  },
  {
    id: 3,
    time: '0.089410',
    source: '192.168.1.100',
    destination: '1.1.1.1',
    protocol: 'DNS',
    length: 78,
    srcPort: 60124,
    dstPort: 53,
    flags: '[QUERY]',
    seq: 0,
    ack: 0,
    info: 'Standard query 0x12a4 A verify-identity-corp.tk',
    isFlagged: true,
    attackProbability: 86,
    threatType: 'DNS to Phishing Domain',
    payloadHex: '12 a4 01 00 00 01 00 00 00 00 00 00 13 76 65 72 69 66 79 2d 69 64 65 6e 74 69 74 79 2d 63 6f 72 70',
    payloadAscii: '..verify-identity-corp',
  },
  {
    id: 4,
    time: '0.124800',
    source: '10.0.1.5',
    destination: '10.0.1.20',
    protocol: 'TLS',
    length: 1420,
    srcPort: 443,
    dstPort: 58210,
    flags: '[ACK]',
    seq: 82190,
    ack: 4120,
    info: 'TLSv1.3 Application Data [Encrypted Payload]',
    isFlagged: false,
    payloadHex: '17 03 03 05 8b 00 00 00 00 00 00 00 01 8c a4 b3 c2 d1 e0 f1 22 4f 99 82 a1 b4 c7 d8 e9 f0 11 22',
    payloadAscii: '............"O........"',
  },
  {
    id: 5,
    time: '0.210540',
    source: '203.0.113.7',
    destination: '198.51.100.1',
    protocol: 'TCP',
    length: 64,
    srcPort: 49152,
    dstPort: 80,
    flags: '[SYN]',
    seq: 10482,
    ack: 0,
    info: '49152 → 80 [SYN] Seq=0 Win=64240 Len=0 MSS=1460 SACK_PERM=1',
    isFlagged: true,
    attackProbability: 72,
    threatType: 'Port Scan Sweep',
    payloadHex: '00 00 00 00 00 00 00 00 00 00 00 00 08 00 45 00 00 3c 1a 2b 40 00 40 06 b2 c1 cb 00 71 07 c6 33',
    payloadAscii: '......E..<.+@.@.......q..3',
  },
  {
    id: 6,
    time: '0.312900',
    source: '172.16.0.4',
    destination: '10.10.10.5',
    protocol: 'HTTP',
    length: 320,
    srcPort: 80,
    dstPort: 48920,
    flags: '[PSH, ACK]',
    seq: 1024,
    ack: 810,
    info: 'HTTP/1.1 500 Internal Server Error (syntax error near UNION)',
    isFlagged: false,
    payloadHex: '48 54 54 50 2f 31 2e 31 20 35 30 30 20 49 6e 74 65 72 6e 61 6c 20 53 65 72 76 65 72 20 45 72 72 6f 72',
    payloadAscii: 'HTTP/1.1 500 Internal Server Error',
  },
  {
    id: 7,
    time: '0.450120',
    source: '192.168.1.1',
    destination: '192.168.1.255',
    protocol: 'ARP',
    length: 42,
    info: 'Who has 192.168.1.15? Tell 192.168.1.1',
    isFlagged: false,
    payloadHex: '00 01 08 00 06 04 00 01 00 1a 2b 3c 4d 5e c0 a8 01 01 00 00 00 00 00 00 c0 a8 01 0f',
    payloadAscii: '...+<M^...........',
  },
  {
    id: 8,
    time: '0.512000',
    source: '10.0.1.15',
    destination: '8.8.8.8',
    protocol: 'ICMP',
    length: 84,
    info: 'Echo (ping) request id=0x0014, seq=1/256, ttl=64',
    isFlagged: false,
    payloadHex: '08 00 4d 5a 00 14 00 01 61 62 63 64 65 66 67 68 69 6a 6b 6c 6d 6e 6f 70 71 72 73 74 75 76 77 61 62',
    payloadAscii: '..MZ....abcdefghijklmnopqrstuvwab',
  },
];

export const WiresharkPage: React.FC = () => {
  const { addAlert, addToast } = useSocStore();
  const [packets, setPackets] = useState<Packet[]>(initialPackets);
  const [selectedPacket, setSelectedPacket] = useState<Packet>(initialPackets[1]);
  const [isCapturing, setIsCapturing] = useState<boolean>(true);
  const [autoScroll, setAutoScroll] = useState<boolean>(true);
  const [captureFilter, setCaptureFilter] = useState<string>('port 80 or port 443 or port 22');
  const [filterText, setFilterText] = useState<string>('');
  const [selectedInterface, setSelectedInterface] = useState<string>('eth0 (WAN Edge Primary)');
  const [sparklineHistory, setSparklineHistory] = useState<number[]>([
    1240, 1310, 1280, 1420, 1482, 1390, 1450, 1510, 1482,
  ]);
  const tableEndRef = useRef<HTMLDivElement>(null);

  // Expanded tree branches in packet details
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    frame: true,
    eth: true,
    ip: true,
    tcp: true,
    payload: true,
  });

  const toggleNode = (node: string) => {
    setExpandedNodes((prev) => ({ ...prev, [node]: !prev[node] }));
  };

  // Simulated packet generator: adds packet ~every 1.1s while capturing
  useEffect(() => {
    if (!isCapturing) return;

    const interval = setInterval(() => {
      setPackets((prev) => {
        const id = prev.length + 1;
        const time = (prev.length * 0.18 + Math.random() * 0.1).toFixed(6);
        const protocols: Packet['protocol'][] = ['TCP', 'TLS', 'DNS', 'HTTP', 'SSH', 'ICMP'];
        const randomProtocol = protocols[Math.floor(Math.random() * protocols.length)];

        // Simulate periodic threats matching prompt
        const threatTriggers = [
          { type: 'Port Scan Sweep', prob: 78, info: `SYN probe scan on port ${Math.floor(Math.random() * 8000) + 1024}`, proto: 'TCP' as const },
          { type: 'SSH Brute Force Attack', prob: 96, info: 'Failed password for invalid user root from port 52190', proto: 'SSH' as const },
          { type: 'SQL Injection Attempt', prob: 95, info: "POST /auth/login ' OR '1'='1'-- payload detected", proto: 'HTTP' as const },
          { type: 'DNS to Phishing Domain', prob: 88, info: 'A lookup query for update-security-login.xyz', proto: 'DNS' as const },
        ];

        const shouldFlag = Math.random() > 0.65;
        const selectedThreat = shouldFlag
          ? threatTriggers[Math.floor(Math.random() * threatTriggers.length)]
          : null;

        const proto = selectedThreat ? selectedThreat.proto : randomProtocol;

        const newPacket: Packet = {
          id,
          time,
          source: selectedThreat
            ? selectedThreat.type.includes('SSH')
              ? '192.168.1.45'
              : selectedThreat.type.includes('SQL')
              ? '10.10.10.5'
              : '203.0.113.7'
            : `192.168.${Math.floor(Math.random() * 5)}.${Math.floor(Math.random() * 250)}`,
          destination: `10.0.1.${Math.floor(Math.random() * 20) + 1}`,
          protocol: proto,
          length: Math.floor(Math.random() * 1100) + 60,
          srcPort: Math.floor(Math.random() * 40000) + 10000,
          dstPort: proto === 'HTTP' ? 80 : proto === 'TLS' ? 443 : proto === 'SSH' ? 22 : proto === 'DNS' ? 53 : 8080,
          flags: proto === 'TCP' ? '[SYN, ACK]' : '[PSH, ACK]',
          seq: Math.floor(Math.random() * 50000),
          ack: Math.floor(Math.random() * 50000),
          info: selectedThreat
            ? selectedThreat.info
            : `${proto} Data stream exchange [Seq=${Math.floor(Math.random() * 10000)}]`,
          isFlagged: shouldFlag,
          attackProbability: selectedThreat ? selectedThreat.prob : undefined,
          threatType: selectedThreat ? selectedThreat.type : undefined,
          payloadHex: '54 48 52 45 41 54 20 49 4e 53 50 45 43 54 20 41 49 2d 53 4f 43 20 50 41 43 4b 45 54',
          payloadAscii: 'THREAT INSPECT AI-SOC PACKET',
        };

        const updated = [...prev, newPacket];
        // Keep buffer bounded
        if (updated.length > 150) updated.shift();
        return updated;
      });

      // Update live rate sparkline
      setSparklineHistory((prev) => {
        const nextVal = Math.floor(Math.random() * 300) + 1350;
        const nextArr = [...prev.slice(1), nextVal];
        return nextArr;
      });
    }, 1100);

    return () => clearInterval(interval);
  }, [isCapturing]);

  // Auto scroll to latest packet
  useEffect(() => {
    if (autoScroll && tableEndRef.current) {
      tableEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [packets, autoScroll]);

  // Protocol badge color helper matching prompt:
  // TCP blue, TLS cyan, DNS green, HTTP orange, SSH purple, ICMP/ARP grey
  const getProtocolColor = (proto: Packet['protocol']) => {
    switch (proto) {
      case 'TCP':
        return 'text-[#2f80ff] bg-[#2f80ff]/15 border-[#2f80ff]/30';
      case 'TLS':
        return 'text-[#19d3e6] bg-[#19d3e6]/15 border-[#19d3e6]/30';
      case 'DNS':
        return 'text-[#22d98a] bg-[#22d98a]/15 border-[#22d98a]/30';
      case 'HTTP':
        return 'text-[#ff9f1c] bg-[#ff9f1c]/15 border-[#ff9f1c]/30';
      case 'SSH':
        return 'text-[#a855f7] bg-[#a855f7]/15 border-[#a855f7]/30';
      case 'ICMP':
      case 'ARP':
      default:
        return 'text-[#8da1c6] bg-white/[0.05] border-white/10';
    }
  };

  // Real-time Display Filter support: "tcp", "dns", "http", "tls", "ssh", "ip.addr==x"
  const filteredPackets = packets.filter((p) => {
    if (!filterText.trim()) return true;
    const f = filterText.toLowerCase().trim();

    if (f === 'tcp') return p.protocol === 'TCP';
    if (f === 'dns') return p.protocol === 'DNS';
    if (f === 'http') return p.protocol === 'HTTP';
    if (f === 'tls') return p.protocol === 'TLS';
    if (f === 'ssh') return p.protocol === 'SSH';
    if (f === 'icmp') return p.protocol === 'ICMP';
    if (f === 'arp') return p.protocol === 'ARP';

    if (f.startsWith('ip.addr==')) {
      const targetIp = f.split('==')[1]?.trim();
      return p.source.includes(targetIp) || p.destination.includes(targetIp);
    }

    return (
      p.source.toLowerCase().includes(f) ||
      p.destination.toLowerCase().includes(f) ||
      p.protocol.toLowerCase().includes(f) ||
      p.info.toLowerCase().includes(f)
    );
  });

  const handleSendToSoc = (packet: Packet) => {
    addAlert({
      id: `ALT-PCAP-${packet.id}`,
      title: packet.threatType || 'Live Network Capture Anomaly',
      target: `${packet.source} → ${packet.destination}`,
      severity: packet.attackProbability && packet.attackProbability >= 90 ? 'Critical' : 'High',
      timestamp: new Date().toISOString(),
      timeAgo: 'Just now',
      protocol: packet.protocol,
      status: 'active',
    });
    addToast(
      'Alert Created from Wireshark',
      `Sent packet #${packet.id} (${packet.threatType || packet.protocol}) to active AI-SOC queue.`,
      'danger'
    );
  };

  const handleSavePcap = () => {
    addToast(
      'Exporting PCAP Dump',
      `Captured ${packets.length} packets serialized to ai_soc_capture_${Date.now()}.pcap`,
      'success'
    );
  };

  const handleImportPcap = () => {
    addToast(
      'PCAP Import Replay',
      'Replaying historical packet capture trace: "external_attack_dump.pcap"',
      'info'
    );
  };

  const flaggedCount = packets.filter((p) => p.isFlagged).length;

  const protocolData = [
    { name: 'TCP', value: 38, color: '#2f80ff' },
    { name: 'TLS', value: 26, color: '#19d3e6' },
    { name: 'HTTP', value: 16, color: '#ff9f1c' },
    { name: 'DNS', value: 12, color: '#22d98a' },
    { name: 'SSH', value: 8, color: '#a855f7' },
  ];

  const topTalkers = [
    { ip: '10.10.10.5', label: 'Attacker Host (SQLi)', packets: 420, percent: 34, risk: 'High' },
    { ip: '192.168.1.45', label: 'Bastion Target (SSH)', packets: 310, percent: 25, risk: 'High' },
    { ip: '172.16.0.4', label: 'Internal Web App', packets: 240, percent: 19, risk: 'Medium' },
    { ip: '203.0.113.7', label: 'External Scanner', packets: 160, percent: 13, risk: 'Low' },
    { ip: '1.1.1.1', label: 'Cloudflare DNS', packets: 110, percent: 9, risk: 'Low' },
  ];

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto animate-in fade-in">
      {/* Header with simulation disclaimer note */}
      <PageHeader
        title="Wireshark · Live Packet Capture & Deep Packet Inspection"
        subtitle="Real-Time Network Telemetry, Protocol Dissector, and Automated AI Heuristic Sniffer"
        actions={
          <div className="flex items-center space-x-2">
            <span className="text-[11px] font-semibold text-cyber-yellow bg-cyber-yellow/10 border border-cyber-yellow/30 px-3 py-1 rounded-full flex items-center space-x-1.5 shadow-[0_0_10px_rgba(255,210,63,0.15)]">
              <Radio className="w-3 h-3 text-cyber-yellow animate-pulse" />
              <span>Simulated feed. Live capture needs the backend sensor.</span>
            </span>
          </div>
        }
      />

      {/* Toolbar: Interface, Capture Filter, Controls, Import/Save, Display Filter */}
      <Card noPadding className="p-3">
        <div className="flex flex-col gap-3">
          {/* Top Row: Interface, Capture Filter & Action Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
            <div className="flex items-center flex-wrap gap-2 text-xs">
              {/* Interface Selector */}
              <div className="flex items-center space-x-1.5 bg-[#071329] border border-cyber-border rounded-xl px-2.5 py-1">
                <Network className="w-3.5 h-3.5 text-cyber-cyan" />
                <select
                  value={selectedInterface}
                  onChange={(e) => setSelectedInterface(e.target.value)}
                  className="bg-transparent text-white text-xs focus:outline-none cursor-pointer"
                >
                  <option value="eth0 (WAN Edge Primary)" className="bg-[#071329]">eth0 (WAN Edge Primary)</option>
                  <option value="ens192 (Internal Core LAN)" className="bg-[#071329]">ens192 (Internal Core LAN)</option>
                  <option value="wlan0 (Wireless Access Point)" className="bg-[#071329]">wlan0 (Wireless Access Point)</option>
                  <option value="tun0 (Corp VPN Gateway)" className="bg-[#071329]">tun0 (Corp VPN Gateway)</option>
                </select>
              </div>

              {/* Capture Filter Input */}
              <div className="flex items-center space-x-1.5 bg-[#071329] border border-cyber-border rounded-xl px-2.5 py-1">
                <span className="text-cyber-muted text-[10px] uppercase font-bold font-mono">Capture Filter:</span>
                <input
                  type="text"
                  value={captureFilter}
                  onChange={(e) => setCaptureFilter(e.target.value)}
                  placeholder="e.g. port 80 or host 10.0.1.15"
                  className="bg-transparent text-white text-xs font-mono w-44 sm:w-56 focus:outline-none placeholder-cyber-muted/40"
                />
              </div>

              <div className="h-5 w-[1px] bg-white/[0.1] mx-0.5 hidden sm:block" />

              {/* Start / Pause / Stop Buttons */}
              {isCapturing ? (
                <button
                  onClick={() => setIsCapturing(false)}
                  className="px-3 py-1.5 rounded-xl bg-cyber-orange/20 border border-cyber-orange/40 text-cyber-orange font-semibold hover:bg-cyber-orange hover:text-[#040b1a] transition-all flex items-center space-x-1.5 active:scale-95 shadow-sm"
                >
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause</span>
                </button>
              ) : (
                <button
                  onClick={() => setIsCapturing(true)}
                  className="px-3 py-1.5 rounded-xl bg-cyber-green text-[#040b1a] font-bold hover:bg-[#2bf09b] transition-all flex items-center space-x-1.5 shadow-[0_0_12px_rgba(34,217,138,0.3)] active:scale-95"
                >
                  <Play className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Start Capture</span>
                </button>
              )}

              <button
                onClick={() => {
                  setIsCapturing(false);
                  addToast('Capture Stopped', 'Packet sniffer stopped by analyst', 'info');
                }}
                className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-cyber-muted hover:text-white hover:bg-white/10 transition-colors flex items-center space-x-1"
              >
                <Square className="w-3.5 h-3.5" />
                <span>Stop</span>
              </button>

              <button
                onClick={() => setPackets([])}
                className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-cyber-muted hover:text-cyber-red hover:border-cyber-red/30 transition-colors flex items-center space-x-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>

              {/* PCAP Import / Save */}
              <button
                onClick={handleImportPcap}
                className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-cyber-muted hover:text-white transition-colors flex items-center space-x-1"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Import .pcap</span>
              </button>

              <button
                onClick={handleSavePcap}
                className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-cyber-muted hover:text-white transition-colors flex items-center space-x-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save .pcap</span>
              </button>
            </div>
          </div>

          {/* Bottom Row: Display Filter Bar & Auto-Scroll Toggle */}
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/[0.06]">
            {/* Display Filter Input */}
            <div className="relative flex-1">
              <Filter className="w-3.5 h-3.5 text-cyber-cyan absolute left-3 top-2.5" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder='Display filter: "tcp", "dns", "http", "tls", "ssh", "ip.addr==10.10.10.5"...'
                className="w-full bg-[#071329] border border-cyber-border rounded-xl pl-9 pr-4 py-1.5 text-xs text-white placeholder-cyber-muted/50 focus:outline-none focus:border-cyber-cyan font-mono"
              />
            </div>

            {/* Auto-Scroll Toggle */}
            <button
              onClick={() => setAutoScroll(!autoScroll)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center space-x-1.5 ${
                autoScroll
                  ? 'bg-cyber-cyan/20 border-cyber-cyan/40 text-cyber-cyan shadow-[0_0_10px_rgba(25,211,230,0.15)]'
                  : 'bg-white/[0.04] border-white/[0.08] text-cyber-muted'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${autoScroll ? 'bg-cyber-cyan animate-pulse' : 'bg-cyber-muted'}`} />
              <span>Auto-scroll: {autoScroll ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>
      </Card>

      {/* Main Work Area: Packet Table & Dissector (9 cols) + Side Widgets (3 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Packet Table & Deep Packet Inspection (9 Cols) */}
        <div className="xl:col-span-9 space-y-4">
          {/* Packet Table */}
          <Card noPadding className="relative overflow-hidden">
            <div className="max-h-[340px] overflow-y-auto">
              <table className="w-full text-left border-collapse font-mono text-[11px]">
                <thead className="sticky top-0 bg-[#071329] z-10 border-b border-white/[0.08] text-cyber-muted uppercase text-[10px] select-none shadow-sm">
                  <tr>
                    <th className="py-2.5 px-3 w-14">No.</th>
                    <th className="py-2.5 px-3 w-24">Time</th>
                    <th className="py-2.5 px-3">Source</th>
                    <th className="py-2.5 px-3">Destination</th>
                    <th className="py-2.5 px-2 text-center w-20">Protocol</th>
                    <th className="py-2.5 px-2 text-right w-16">Length</th>
                    <th className="py-2.5 px-3">Info</th>
                    <th className="py-2.5 px-3 text-right w-28">AI-SOC Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.03]">
                  {filteredPackets.map((pkt) => {
                    const isSelected = selectedPacket?.id === pkt.id;
                    return (
                      <tr
                        key={pkt.id}
                        onClick={() => setSelectedPacket(pkt)}
                        className={`cursor-pointer transition-colors ${
                          pkt.isFlagged
                            ? isSelected
                              ? 'bg-cyber-red/25 border-l-4 border-cyber-red text-white'
                              : 'bg-cyber-red/10 border-l-2 border-cyber-red hover:bg-cyber-red/15 text-white/90'
                            : isSelected
                            ? 'bg-cyber-cyan/20 border-l-4 border-cyber-cyan text-white'
                            : 'hover:bg-white/[0.02] text-cyber-mutedLight'
                        }`}
                      >
                        <td className="py-1.5 px-3 font-semibold text-cyber-muted">{pkt.id}</td>
                        <td className="py-1.5 px-3 text-cyber-muted">{pkt.time}</td>
                        <td className="py-1.5 px-3 text-white truncate max-w-[120px] font-semibold">
                          {pkt.source}
                        </td>
                        <td className="py-1.5 px-3 text-white truncate max-w-[120px] font-semibold">
                          {pkt.destination}
                        </td>
                        <td className="py-1.5 px-2 text-center">
                          <span
                            className={`inline-block px-1.5 py-0.2 rounded border text-[10px] font-bold ${getProtocolColor(
                              pkt.protocol
                            )}`}
                          >
                            {pkt.protocol}
                          </span>
                        </td>
                        <td className="py-1.5 px-2 text-right text-cyber-muted">{pkt.length}</td>
                        <td className="py-1.5 px-3 truncate max-w-sm font-sans text-xs">
                          {pkt.isFlagged && (
                            <span className="mr-1.5 px-1 py-0.2 rounded bg-cyber-red/20 text-cyber-red font-bold font-mono text-[10px]">
                              [{pkt.attackProbability}% RISK]
                            </span>
                          )}
                          <span className={pkt.isFlagged ? 'text-cyber-red font-medium' : 'text-white/85'}>
                            {pkt.info}
                          </span>
                        </td>
                        <td className="py-1.5 px-3 text-right">
                          {pkt.isFlagged && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSendToSoc(pkt);
                              }}
                              className="px-2 py-0.5 rounded bg-cyber-red text-white text-[10px] font-bold hover:bg-red-600 transition-colors shadow-[0_0_8px_rgba(255,59,92,0.4)] whitespace-nowrap"
                            >
                              Send to AI-SOC
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div ref={tableEndRef} />
            </div>
          </Card>

          {/* Packet Details (Protocol Tree Dissector) & Hex Dump View */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Protocol Tree Dissector */}
            <Card
              headerIcon={<Layers className="w-4 h-4 text-cyber-cyan" />}
              headerTitle={`Packet Details · Frame #${selectedPacket?.id || 1}`}
              headerAction={
                <span className="text-[10px] font-mono text-cyber-cyan">
                  {selectedPacket?.length} bytes captured
                </span>
              }
            >
              <div className="space-y-1.5 text-xs font-mono">
                {/* 1. Frame Node */}
                <div className="rounded-lg bg-white/[0.02] border border-white/[0.04] overflow-hidden">
                  <button
                    onClick={() => toggleNode('frame')}
                    className="w-full flex items-center justify-between p-2 text-left hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="flex items-center space-x-1.5 text-cyber-cyan font-semibold">
                      {expandedNodes.frame ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                      <span>Frame #{selectedPacket?.id} ({selectedPacket?.length} bytes on wire)</span>
                    </div>
                  </button>
                  {expandedNodes.frame && (
                    <div className="px-5 pb-2 text-[11px] text-cyber-muted space-y-0.5 border-t border-white/[0.02] pt-1">
                      <div>Arrival Time: {selectedPacket?.time} s</div>
                      <div>Frame Number: {selectedPacket?.id}</div>
                      <div>Frame Length: {selectedPacket?.length} bytes (1024 bits)</div>
                      <div>Capture Length: {selectedPacket?.length} bytes</div>
                    </div>
                  )}
                </div>

                {/* 2. Ethernet II Node */}
                <div className="rounded-lg bg-white/[0.02] border border-white/[0.04] overflow-hidden">
                  <button
                    onClick={() => toggleNode('eth')}
                    className="w-full flex items-center justify-between p-2 text-left hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="flex items-center space-x-1.5 text-white font-semibold">
                      {expandedNodes.eth ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                      <span>Ethernet II, Src: 00:1a:2b:3c:4d:5e, Dst: ff:ff:ff:ff:ff:ff</span>
                    </div>
                  </button>
                  {expandedNodes.eth && (
                    <div className="px-5 pb-2 text-[11px] text-cyber-muted space-y-0.5 border-t border-white/[0.02] pt-1">
                      <div>Destination: Broadcast (ff:ff:ff:ff:ff:ff)</div>
                      <div>Source: Gateway_Router (00:1a:2b:3c:4d:5e)</div>
                      <div>Type: IPv4 (0x0800)</div>
                    </div>
                  )}
                </div>

                {/* 3. IP Node */}
                <div className="rounded-lg bg-white/[0.02] border border-white/[0.04] overflow-hidden">
                  <button
                    onClick={() => toggleNode('ip')}
                    className="w-full flex items-center justify-between p-2 text-left hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="flex items-center space-x-1.5 text-white font-semibold">
                      {expandedNodes.ip ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                      <span>IPv4, Src: {selectedPacket?.source}, Dst: {selectedPacket?.destination}</span>
                    </div>
                  </button>
                  {expandedNodes.ip && (
                    <div className="px-5 pb-2 text-[11px] text-cyber-muted space-y-0.5 border-t border-white/[0.02] pt-1">
                      <div>Version: 4 · Header Length: 20 bytes</div>
                      <div>Differentiated Services Field: 0x00 (Default)</div>
                      <div>Total Length: {selectedPacket?.length} bytes</div>
                      <div>Time to Live (TTL): 64 hops</div>
                      <div>Protocol: {selectedPacket?.protocol}</div>
                    </div>
                  )}
                </div>

                {/* 4. TCP / UDP Layer Node */}
                <div className="rounded-lg bg-white/[0.02] border border-white/[0.04] overflow-hidden">
                  <button
                    onClick={() => toggleNode('tcp')}
                    className="w-full flex items-center justify-between p-2 text-left hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="flex items-center space-x-1.5 text-white font-semibold">
                      {expandedNodes.tcp ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                      <span>{selectedPacket?.protocol} Layer, Src Port: {selectedPacket?.srcPort || 49152}, Dst Port: {selectedPacket?.dstPort || 80}</span>
                    </div>
                  </button>
                  {expandedNodes.tcp && (
                    <div className="px-5 pb-2 text-[11px] text-cyber-muted space-y-0.5 border-t border-white/[0.02] pt-1">
                      <div>Flags: {selectedPacket?.flags || '[ACK]'}</div>
                      <div>Sequence Number: {selectedPacket?.seq || 1}</div>
                      <div>Acknowledgment Number: {selectedPacket?.ack || 1}</div>
                      <div>Window: 64240 (calculated)</div>
                    </div>
                  )}
                </div>

                {/* 5. Payload Node */}
                <div className="rounded-lg bg-white/[0.02] border border-white/[0.04] overflow-hidden">
                  <button
                    onClick={() => toggleNode('payload')}
                    className="w-full flex items-center justify-between p-2 text-left hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="flex items-center space-x-1.5 text-cyber-orange font-semibold">
                      {expandedNodes.payload ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                      <span>Application Payload ({selectedPacket?.info.slice(0, 32)}...)</span>
                    </div>
                  </button>
                  {expandedNodes.payload && (
                    <div className="px-5 pb-2 text-[11px] text-white/90 space-y-0.5 border-t border-white/[0.02] pt-1">
                      <div className="text-cyber-muted">Full Protocol Info:</div>
                      <div className="p-1.5 rounded bg-black/40 text-cyber-cyan break-all">
                        {selectedPacket?.info}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Hex Dump View (Wireshark 3-column Layout) */}
            <Card
              headerIcon={<FileCode className="w-4 h-4 text-cyber-cyan" />}
              headerTitle="Hex &amp; ASCII Payload Inspection"
            >
              <div className="p-3 bg-[#050e1f] border border-white/[0.06] rounded-xl font-mono text-[11px] text-cyber-muted space-y-1 overflow-x-auto leading-relaxed">
                <div className="text-cyber-cyan font-bold pb-1 border-b border-white/[0.06] flex justify-between">
                  <span>Offset</span>
                  <span>Hexadecimal Byte Representation</span>
                  <span>ASCII</span>
                </div>
                <div className="flex justify-between hover:bg-white/[0.04] px-1 py-0.5 rounded">
                  <span className="text-cyber-muted">0000</span>
                  <span className="text-white font-medium tracking-wider">
                    {selectedPacket?.payloadHex?.slice(0, 47) || '47 45 54 20 2f 6c 6f 67 69 6e 2e 70 68 70 3f 75'}
                  </span>
                  <span className="text-cyber-cyan font-bold">{selectedPacket?.payloadAscii?.slice(0, 16) || 'GET /login.php?u'}</span>
                </div>
                <div className="flex justify-between hover:bg-white/[0.04] px-1 py-0.5 rounded">
                  <span className="text-cyber-muted">0010</span>
                  <span className="text-white font-medium tracking-wider">
                    73 65 72 3d 61 64 6d 69 6e 27 20 55 4e 49 4f 4e
                  </span>
                  <span className="text-cyber-cyan font-bold">ser=admin' UNION</span>
                </div>
                <div className="flex justify-between hover:bg-white/[0.04] px-1 py-0.5 rounded">
                  <span className="text-cyber-muted">0020</span>
                  <span className="text-white font-medium tracking-wider">
                    20 53 45 4c 45 43 54 20 31 2c 70 61 73 73 2d 2d
                  </span>
                  <span className="text-cyber-cyan font-bold"> SELECT 1,pass--</span>
                </div>
                <div className="flex justify-between hover:bg-white/[0.04] px-1 py-0.5 rounded">
                  <span className="text-cyber-muted">0030</span>
                  <span className="text-white font-medium tracking-wider">
                    0d 0a 48 6f 73 74 3a 20 63 6f 72 70 2e 6c 61 6e
                  </span>
                  <span className="text-cyber-cyan font-bold">..Host: corp.lan</span>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Side Widgets: Flagged count, Protocol Distribution, Top Talkers, Sparkline (3 Cols) */}
        <div className="xl:col-span-3 space-y-4">
          {/* 1. Flagged Count Card */}
          <Card
            headerIcon={<AlertTriangle className="w-4 h-4 text-cyber-red" />}
            headerTitle="Flagged Anomalies"
            glow="red"
          >
            <div className="space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-extrabold text-cyber-red font-mono">{flaggedCount}</span>
                <span className="text-xs text-cyber-muted font-medium">Flagged Packets</span>
              </div>
              <p className="text-[11px] text-cyber-muted leading-relaxed">
                Packets matched by threat heuristics: SQLi keywords, SSH velocity, and known malicious domains.
              </p>
            </div>
          </Card>

          {/* 2. Top Talkers List */}
          <Card
            headerIcon={<Network className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="Top Talkers (Bandwidth)"
          >
            <div className="space-y-2.5">
              {topTalkers.map((talker) => (
                <div key={talker.ip} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-white">{talker.ip}</span>
                    <span className="text-[10px] text-cyber-muted">{talker.packets} pkts</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        talker.risk === 'High' ? 'bg-cyber-red' : talker.risk === 'Medium' ? 'bg-cyber-orange' : 'bg-cyber-blue'
                      }`}
                      style={{ width: `${talker.percent}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-cyber-muted">
                    <span>{talker.label}</span>
                    <span className="font-mono">{talker.percent}%</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* 3. Protocol Distribution Donut */}
          <Card
            headerIcon={<Activity className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="Protocol Distribution"
          >
            <DonutChart
              data={protocolData}
              centerLabel="100%"
              centerSublabel="Traffic"
              height={135}
              innerRadius={36}
              outerRadius={52}
              showLegend={true}
              legendLayout="vertical"
            />
          </Card>

          {/* 4. Packets / Second Sparkline */}
          <Card
            headerIcon={<Terminal className="w-4 h-4 text-cyber-cyan" />}
            headerTitle="Packets / Second Rate"
          >
            <div className="space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold text-white font-mono">
                  {sparklineHistory[sparklineHistory.length - 1]?.toLocaleString()} pps
                </span>
                <span className="text-xs text-cyber-green font-semibold">Normal</span>
              </div>
              <Sparkline
                data={sparklineHistory}
                color="#19d3e6"
                height={38}
                width="100%"
                fillOpacity={0.25}
              />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default WiresharkPage;
