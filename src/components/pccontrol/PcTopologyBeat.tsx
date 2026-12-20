import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import './PcControlVisuals.css';

interface WakeStage {
  id: number;
  label: string;
  activeNodes: string[];
  activeEdge: 'dash-bridge' | 'bridge-esp' | 'esp-pc' | 'pc-bridge' | null;
  espLed: 'armed' | 'pulse';
  pcOnline: boolean;
  packetText: string;
}

const WAKE_STAGES: WakeStage[] = [
  {
    id: 0,
    label: 'Dashboard sends signed wake command over TLS',
    activeNodes: ['dash', 'bridge'],
    activeEdge: 'dash-bridge',
    espLed: 'armed',
    pcOnline: false,
    packetText: 'CMD_WOL (WSS + JWT)',
  },
  {
    id: 1,
    label: 'Cloud bridge relays wake signal to home ESP32',
    activeNodes: ['bridge', 'esp'],
    activeEdge: 'bridge-esp',
    espLed: 'armed',
    pcOnline: false,
    packetText: 'CMD_WOL → esp32',
  },
  {
    id: 2,
    label: 'ESP32 broadcasts 3× UDP magic packets on LAN',
    activeNodes: ['esp', 'pc'],
    activeEdge: 'esp-pc',
    espLed: 'pulse',
    pcOnline: false,
    packetText: '102B UDP ×3 · Broadcast',
  },
  {
    id: 3,
    label: 'Linux PC boots and streams live hardware stats',
    activeNodes: ['pc', 'bridge', 'dash'],
    activeEdge: 'pc-bridge',
    espLed: 'armed',
    pcOnline: true,
    packetText: 'ONLINE · TELEMETRY',
  },
];

export const PcTopologyBeat = () => {
  const cardRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { amount: 0.3 });
  const [stageIdx, setStageIdx] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const timer = window.setInterval(() => {
      setStageIdx((prev) => (prev + 1) % WAKE_STAGES.length);
    }, 2300);
    return () => window.clearInterval(timer);
  }, [isInView]);

  const stage = WAKE_STAGES[stageIdx];
  const isNodeOn = (id: string) => stage.activeNodes.includes(id);

  return (
    <div ref={cardRef} className="pcv-card">
      <div className="pcv-topbar">
        <span className="pcv-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="pcv-title">pc_control · Remote Wake Signal Flow</span>
        <span className={`pcv-badge ${stage.pcOnline ? 'online' : ''}`}>
          {stage.pcOnline ? '● HOST ONLINE' : '0 OPEN PORTS'}
        </span>
      </div>

      <div className="pcv-topo-stage">
        <svg
          className="pcv-topo-svg"
          viewBox="0 0 500 280"
          role="img"
          aria-label="Animated 4-tier wake-on-lan signal flow"
        >
          {/* Connection paths */}
          <path
            id="p-dash-bridge"
            d="M 250 56 L 250 104"
            className={`pt-edge ${stage.activeEdge === 'dash-bridge' ? 'active' : ''}`}
          />
          <path
            id="p-bridge-esp"
            d="M 210 156 C 170 176, 130 176, 125 204"
            className={`pt-edge ${stage.activeEdge === 'bridge-esp' ? 'active' : ''}`}
          />
          <path
            id="p-esp-pc"
            d="M 212 232 L 288 232"
            className={`pt-edge udp ${stage.activeEdge === 'esp-pc' ? 'active' : ''}`}
          />
          <path
            id="p-pc-bridge"
            d="M 375 204 C 370 176, 330 176, 290 156"
            className={`pt-edge return ${stage.activeEdge === 'pc-bridge' ? 'active' : ''}`}
          />

          {/* Moving packet dot along active path */}
          {stage.activeEdge === 'dash-bridge' && (
            <circle r="4.5" className="pt-packet">
              <animateMotion dur="0.9s" repeatCount="indefinite">
                <mpath href="#p-dash-bridge" />
              </animateMotion>
            </circle>
          )}
          {stage.activeEdge === 'bridge-esp' && (
            <circle r="4.5" className="pt-packet">
              <animateMotion dur="0.9s" repeatCount="indefinite">
                <mpath href="#p-bridge-esp" />
              </animateMotion>
            </circle>
          )}
          {stage.activeEdge === 'esp-pc' && (
            <circle r="4.5" className="pt-packet amber">
              <animateMotion dur="0.7s" repeatCount="indefinite">
                <mpath href="#p-esp-pc" />
              </animateMotion>
            </circle>
          )}
          {stage.activeEdge === 'pc-bridge' && (
            <circle r="4.5" className="pt-packet">
              <animateMotion dur="0.9s" repeatCount="indefinite">
                <mpath href="#p-pc-bridge" />
              </animateMotion>
            </circle>
          )}

          {/* Edge labels */}
          <text x="262" y="84" className="pt-edge-lbl">WSS + JWT</text>
          <text x="48" y="180" className="pt-edge-lbl">Outbound WSS</text>
          <text x="250" y="222" textAnchor="middle" className="pt-edge-lbl amber">UDP WoL</text>
          <text x="410" y="180" textAnchor="middle" className="pt-edge-lbl">Telemetry WSS</text>

          {/* Tier 1: Dashboard */}
          <g transform="translate(150, 12)" className={`pt-node ${isNodeOn('dash') ? 'active' : ''}`}>
            <rect width="200" height="44" rx="12" />
            <text x="100" y="19" textAnchor="middle" className="pt-node-title">React Dashboard</text>
            <text x="100" y="34" textAnchor="middle" className="pt-node-sub">Web / Mobile Control</text>
          </g>

          {/* Tier 2: Cloud Bridge */}
          <g transform="translate(145, 104)" className={`pt-node bridge ${isNodeOn('bridge') ? 'active' : ''}`}>
            <rect width="210" height="52" rx="12" />
            <text x="105" y="23" textAnchor="middle" className="pt-node-title">Cloud Bridge (Railway)</text>
            <text x="105" y="39" textAnchor="middle" className="pt-node-sub">Node.js · Role Auth · Zod</text>
          </g>

          {/* Home LAN boundary */}
          <rect x="22" y="192" width="456" height="78" rx="16" className="pt-lan-box" />
          <text x="36" y="207" className="pt-lan-lbl">HOME LAN · BEHIND ROUTER NAT</text>

          {/* Tier 3: ESP32 */}
          <g transform="translate(36, 212)" className={`pt-node esp ${isNodeOn('esp') ? 'active' : ''}`}>
            <rect width="176" height="48" rx="11" />
            <circle
              cx="160"
              cy="14"
              r="4"
              className={`pt-led ${stage.espLed === 'pulse' ? 'pulse' : ''}`}
            />
            <text x="14" y="22" className="pt-node-title">ESP32 (~0.5W)</text>
            <text x="14" y="37" className="pt-node-sub">24/7 Wi-Fi · GPIO LED</text>
          </g>

          {/* Tier 4: Linux Workstation */}
          <g
            transform="translate(288, 212)"
            className={`pt-node pc ${isNodeOn('pc') ? 'active' : ''} ${stage.pcOnline ? 'online' : ''}`}
          >
            <rect width="176" height="48" rx="11" />
            <text x="14" y="22" className="pt-node-title">Omarchy Linux PC</text>
            <text x="14" y="37" className="pt-node-sub">
              {stage.pcOnline ? '● Online · systemd agent' : '○ Power Off · NIC armed'}
            </text>
          </g>
        </svg>

        <div className="pcv-stage-bar">
          <span className="pcv-packet-pill">{stage.packetText}</span>
          <AnimatePresence mode="wait">
            <motion.span
              key={stage.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="pcv-stage-caption"
            >
              {stage.label}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      <div className="pcv-metrics-bar">
        <div className="pcv-metric">
          <strong>Zero Port Forwarding</strong>
          <span>Outbound TLS WebSockets work safely behind any router or CGNAT</span>
        </div>
        <div className="pcv-metric">
          <strong>~0.5W Always-On Bridge</strong>
          <span>Dedicated ESP32 stays armed 24/7 while the workstation sleeps</span>
        </div>
      </div>
    </div>
  );
};
