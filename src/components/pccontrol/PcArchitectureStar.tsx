import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import './PcArchitectureStar.css';

interface StarNode {
  tag: string;
  name: string;
  summary: string;
  chips: string[];
}

interface Pt {
  x: number;
  y: number;
}

interface StarGeometry {
  width: number;
  height: number;
  isStacked: boolean;
  dClientToBridge: string;
  dBridgeToEsp: string;
  dBridgeToLinux: string;
  dEspToLinux: string;
  midClientBridge: Pt;
  midBridgeEsp: Pt;
  midBridgeLinux: Pt;
  midEspLinux: Pt;
}

const STAR_NODES: {
  client: StarNode;
  bridge: StarNode;
  esp: StarNode;
  linux: StarNode;
} = {
  client: {
    tag: 'CLIENT · REACT + TS',
    name: 'Control Dashboard',
    summary: 'Triggers remote wakes, adjusts fan speed, and views live hardware stats from any browser.',
    chips: ['WSS + JWT', 'Fan PWM', 'Live Logs'],
  },
  bridge: {
    tag: 'CENTRAL HUB · NODE.JS + TS',
    name: 'Railway WebSocket Bridge',
    summary: 'Routes signed commands and live telemetry between your browser and home hardware with zero open ports.',
    chips: ['Role Auth', 'Zod Schemas', 'Presence Sync'],
  },
  esp: {
    tag: 'EMBEDDED · ESP32 (C++)',
    name: 'Always-On LAN Bridge',
    summary: 'Stays online 24/7 at ~0.5W and broadcasts 3× UDP magic packets to wake the PC on demand.',
    chips: ['~0.5W', '102B UDP ×3', '15s Keep-Alive'],
  },
  linux: {
    tag: 'WORKSTATION · PYTHON',
    name: 'Linux Telemetry Daemon',
    summary: 'Auto-connects on boot via systemd to stream CPU, NVIDIA GPU, and memory stats.',
    chips: ['systemd', 'sysfs hwmon', 'nvidia-smi'],
  },
};

type SignalPhase = 'wake' | 'wol' | 'telemetry' | 'sync';

const PHASES: { id: SignalPhase; label: string; shortLabel: string }[] = [
  {
    id: 'wake',
    label: 'Wake Command · Client → Bridge → ESP32',
    shortLabel: 'Client → Bridge → ESP32',
  },
  {
    id: 'wol',
    label: 'LAN Broadcast · ESP32 → 3× UDP Magic Packets → Linux PC',
    shortLabel: 'ESP32 → 3× UDP WoL → Linux',
  },
  {
    id: 'telemetry',
    label: 'Live Telemetry · Linux PC → Bridge → Client',
    shortLabel: 'Linux → Bridge → Client',
  },
  {
    id: 'sync',
    label: '24/7 Sync · All 3 Tiers Connected Through Railway',
    shortLabel: 'All 3 Tiers Synced Live',
  },
];

export const PcArchitectureStar = () => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const clientRef = useRef<HTMLDivElement>(null);
  const bridgeRef = useRef<HTMLDivElement>(null);
  const espRef = useRef<HTMLDivElement>(null);
  const linuxRef = useRef<HTMLDivElement>(null);

  const isInView = useInView(wrapRef, { amount: 0.15 });
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [isCompact, setIsCompact] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 820 : false
  );
  const [geom, setGeom] = useState<StarGeometry | null>(null);

  useEffect(() => {
    const check = () => setIsCompact(window.innerWidth < 820);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    if (!isInView) return;
    const id = window.setInterval(() => {
      setPhaseIdx((prev) => (prev + 1) % PHASES.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [isInView]);

  const measure = useCallback(() => {
    const root = containerRef.current;
    const cEl = clientRef.current;
    const bEl = bridgeRef.current;
    const eEl = espRef.current;
    const lEl = linuxRef.current;
    if (!root || !cEl || !bEl || !eEl || !lEl) return;

    const rr = root.getBoundingClientRect();
    const isStacked = rr.width < 820;

    const rel = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return {
        left: r.left - rr.left,
        right: r.right - rr.left,
        top: r.top - rr.top,
        bottom: r.bottom - rr.top,
        cx: r.left - rr.left + r.width / 2,
        cy: r.top - rr.top + r.height / 2,
        w: r.width,
        h: r.height,
      };
    };

    const c = rel(cEl);
    const b = rel(bEl);
    const e = rel(eEl);
    const l = rel(lEl);

    const dClientToBridge = `M ${c.cx} ${c.bottom} L ${b.cx} ${b.top}`;
    const midClientBridge = { x: (c.cx + b.cx) / 2, y: (c.bottom + b.top) / 2 };

    const bLeftX = b.left + b.w * 0.24;
    const eTopX = e.left + e.w * 0.56;
    const midYLeft = (b.bottom + e.top) / 2;
    const dBridgeToEsp = `M ${bLeftX} ${b.bottom} C ${bLeftX} ${midYLeft + 8}, ${eTopX} ${midYLeft - 8}, ${eTopX} ${e.top}`;
    const midBridgeEsp = { x: (bLeftX + eTopX) / 2 - 14, y: midYLeft };

    const bRightX = b.left + b.w * 0.76;
    const lTopX = l.left + l.w * 0.44;
    const midYRight = (b.bottom + l.top) / 2;
    const dBridgeToLinux = `M ${bRightX} ${b.bottom} C ${bRightX} ${midYRight + 8}, ${lTopX} ${midYRight - 8}, ${lTopX} ${l.top}`;
    const midBridgeLinux = { x: (bRightX + lTopX) / 2 + 14, y: midYRight };

    const lanY = Math.min(e.cy, l.cy);
    const dEspToLinux = `M ${e.right} ${lanY} L ${l.left} ${lanY}`;
    const midEspLinux = { x: (e.right + l.left) / 2, y: lanY - 14 };

    setGeom({
      width: rr.width,
      height: rr.height,
      isStacked,
      dClientToBridge,
      dBridgeToEsp,
      dBridgeToLinux,
      dEspToLinux,
      midClientBridge,
      midBridgeEsp,
      midBridgeLinux,
      midEspLinux,
    });
  }, []);

  useLayoutEffect(() => {
    if (isCompact) return;
    measure();
    const root = containerRef.current;
    if (!root) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(root);
    if (clientRef.current) ro.observe(clientRef.current);
    if (bridgeRef.current) ro.observe(bridgeRef.current);
    if (espRef.current) ro.observe(espRef.current);
    if (linuxRef.current) ro.observe(linuxRef.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [isCompact, measure]);

  const phase = PHASES[phaseIdx];
  const isWake = phase.id === 'wake';
  const isWol = phase.id === 'wol';
  const isTelem = phase.id === 'telemetry';
  const isSync = phase.id === 'sync';

  const clientActive = isWake || isTelem || isSync;
  const bridgeActive = isWake || isTelem || isSync;
  const espActive = isWake || isWol || isSync;
  const linuxActive = isWol || isTelem || isSync;

  return (
    <div ref={wrapRef} className="pc-star-wrap">
      <div className="pc-star-status">
        <span className="pc-star-dot" />
        <span className="pc-star-status-text">
          {isCompact ? phase.shortLabel : phase.label}
        </span>
      </div>

      {isCompact ? (
        /* Dedicated Compact Mobile Star: Simple Nodes + Animated Signal Lines, Zero Subtext */
        <div className="pc-star-mobile-card">
          <svg
            className="pc-star-mobile-svg"
            viewBox="0 0 360 310"
            role="img"
            aria-label="PC Control star architecture with Railway bridge at center"
          >
            {/* Signal spokes */}
            <path
              id="mob-client-bridge"
              d="M 180 58 L 180 116"
              className={`star-spoke ${isWake || isSync ? 'emerald' : isTelem ? 'cyan' : ''}`}
            />
            <path
              id="mob-bridge-esp"
              d="M 136 168 C 122 196, 92 202, 86 234"
              className={`star-spoke ${isWake || isSync ? 'emerald' : ''}`}
            />
            <path
              id="mob-bridge-linux"
              d="M 224 168 C 238 196, 268 202, 274 234"
              className={`star-spoke ${isTelem || isSync ? 'cyan' : ''}`}
            />
            <path
              id="mob-esp-linux"
              d="M 158 260 L 202 260"
              className={`star-spoke udp ${isWol ? 'amber' : ''}`}
            />

            {/* Animated glowing signal packets */}
            {(isWake || isSync) && (
              <>
                <circle r="4.5" className="star-pkt emerald">
                  <animateMotion dur="1.05s" repeatCount="indefinite">
                    <mpath href="#mob-client-bridge" />
                  </animateMotion>
                </circle>
                <circle r="4.5" className="star-pkt emerald">
                  <animateMotion dur="1.15s" repeatCount="indefinite">
                    <mpath href="#mob-bridge-esp" />
                  </animateMotion>
                </circle>
              </>
            )}

            {isWol && (
              <circle r="4.5" className="star-pkt amber">
                <animateMotion dur="0.7s" repeatCount="indefinite">
                  <mpath href="#mob-esp-linux" />
                </animateMotion>
              </circle>
            )}

            {(isTelem || isSync) && (
              <>
                <circle r="4.5" className="star-pkt cyan">
                  <animateMotion dur="1.15s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1">
                    <mpath href="#mob-bridge-linux" />
                  </animateMotion>
                </circle>
                <circle r="4.5" className="star-pkt cyan">
                  <animateMotion dur="1.05s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1">
                    <mpath href="#mob-client-bridge" />
                  </animateMotion>
                </circle>
              </>
            )}

            {isSync && (
              <circle r="4" className="star-pkt emerald">
                <animateMotion dur="1.35s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1">
                  <mpath href="#mob-bridge-esp" />
                </animateMotion>
              </circle>
            )}

            {/* Spoke protocol badges */}
            <g transform="translate(180, 87)">
              <rect x="-36" y="-9" width="72" height="18" rx="9" className="star-lbl-bg" />
              <text x="0" y="3" textAnchor="middle" className="star-lbl-txt">
                WSS + JWT
              </text>
            </g>
            <g transform="translate(88, 198)">
              <rect x="-36" y="-9" width="72" height="18" rx="9" className="star-lbl-bg" />
              <text x="0" y="3" textAnchor="middle" className="star-lbl-txt">
                CMD_WOL
              </text>
            </g>
            <g transform="translate(272, 198)">
              <rect x="-38" y="-9" width="76" height="18" rx="9" className="star-lbl-bg" />
              <text x="0" y="3" textAnchor="middle" className="star-lbl-txt">
                TELEMETRY
              </text>
            </g>
            <text x="180" y="251" textAnchor="middle" className="star-lbl-txt amber">
              UDP ×3
            </text>

            {/* Simple Node 1: React Client */}
            <g transform="translate(90, 12)" className={`mob-node ${clientActive ? 'active' : ''}`}>
              <rect width="180" height="46" rx="13" />
              <text x="90" y="21" textAnchor="middle" className="mob-node-title">Control Dashboard</text>
              <text x="90" y="36" textAnchor="middle" className="mob-node-tag">REACT + TS</text>
            </g>

            {/* Center Hub: Railway Bridge */}
            <g transform="translate(74, 116)" className={`mob-node hub ${bridgeActive ? 'active' : ''}`}>
              <rect width="212" height="52" rx="14" />
              <text x="106" y="23" textAnchor="middle" className="mob-node-title">Railway WSS Bridge</text>
              <text x="106" y="39" textAnchor="middle" className="mob-node-tag">CENTRAL HUB · 0 PORTS</text>
            </g>

            {/* Bottom-Left Node: ESP32 */}
            <g
              transform="translate(12, 234)"
              className={`mob-node ${espActive ? 'active' : ''} ${isWol ? 'amber' : ''}`}
            >
              <rect width="146" height="52" rx="13" />
              <circle cx="132" cy="14" r="3.5" className={`mob-led ${isWol ? 'pulse' : ''}`} />
              <text x="73" y="23" textAnchor="middle" className="mob-node-title">ESP32 (~0.5W)</text>
              <text x="73" y="39" textAnchor="middle" className="mob-node-tag">C++ · LAN WOL</text>
            </g>

            {/* Bottom-Right Node: Linux Daemon */}
            <g transform="translate(202, 234)" className={`mob-node ${linuxActive ? 'cyan' : ''}`}>
              <rect width="146" height="52" rx="13" />
              <text x="73" y="23" textAnchor="middle" className="mob-node-title">Linux Daemon</text>
              <text x="73" y="39" textAnchor="middle" className="mob-node-tag">PYTHON · SYSTEMD</text>
            </g>
          </svg>
        </div>
      ) : (
        /* Desktop Rich Star Architecture */
        <div ref={containerRef} className="pc-star-stage">
          {geom && !geom.isStacked && (
            <svg
              className="pc-star-svg"
              width={geom.width}
              height={geom.height}
              viewBox={`0 0 ${geom.width} ${geom.height}`}
              aria-hidden="true"
            >
              <path
                id="star-client-bridge"
                d={geom.dClientToBridge}
                className={`star-spoke ${isWake || isSync ? 'emerald' : isTelem ? 'cyan' : ''}`}
              />
              <path
                id="star-bridge-esp"
                d={geom.dBridgeToEsp}
                className={`star-spoke ${isWake || isSync ? 'emerald' : ''}`}
              />
              <path
                id="star-bridge-linux"
                d={geom.dBridgeToLinux}
                className={`star-spoke ${isTelem || isSync ? 'cyan' : ''}`}
              />
              <path
                id="star-esp-linux"
                d={geom.dEspToLinux}
                className={`star-spoke udp ${isWol ? 'amber' : ''}`}
              />

              {(isWake || isSync) && (
                <>
                  <circle r="5" className="star-pkt emerald">
                    <animateMotion dur="1.1s" repeatCount="indefinite">
                      <mpath href="#star-client-bridge" />
                    </animateMotion>
                  </circle>
                  <circle r="5" className="star-pkt emerald">
                    <animateMotion dur="1.2s" repeatCount="indefinite">
                      <mpath href="#star-bridge-esp" />
                    </animateMotion>
                  </circle>
                </>
              )}

              {isWol && (
                <>
                  <circle r="5" className="star-pkt amber">
                    <animateMotion dur="0.72s" repeatCount="indefinite">
                      <mpath href="#star-esp-linux" />
                    </animateMotion>
                  </circle>
                  <circle r="4" className="star-pkt amber">
                    <animateMotion dur="0.72s" begin="0.24s" repeatCount="indefinite">
                      <mpath href="#star-esp-linux" />
                    </animateMotion>
                  </circle>
                </>
              )}

              {(isTelem || isSync) && (
                <>
                  <circle r="5" className="star-pkt cyan">
                    <animateMotion dur="1.2s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1">
                      <mpath href="#star-bridge-linux" />
                    </animateMotion>
                  </circle>
                  <circle r="5" className="star-pkt cyan">
                    <animateMotion dur="1.1s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1">
                      <mpath href="#star-client-bridge" />
                    </animateMotion>
                  </circle>
                </>
              )}

              {isSync && (
                <circle r="4.5" className="star-pkt emerald">
                  <animateMotion dur="1.4s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1">
                    <mpath href="#star-bridge-esp" />
                  </animateMotion>
                </circle>
              )}

              <g transform={`translate(${geom.midClientBridge.x}, ${geom.midClientBridge.y})`}>
                <rect x="-44" y="-11" width="88" height="22" rx="11" className="star-lbl-bg" />
                <text x="0" y="3.5" textAnchor="middle" className="star-lbl-txt">
                  WSS + JWT
                </text>
              </g>

              <g transform={`translate(${geom.midBridgeEsp.x}, ${geom.midBridgeEsp.y})`}>
                <rect x="-56" y="-11" width="112" height="22" rx="11" className="star-lbl-bg" />
                <text x="0" y="3.5" textAnchor="middle" className="star-lbl-txt">
                  CMD_WOL · WSS
                </text>
              </g>

              <g transform={`translate(${geom.midBridgeLinux.x}, ${geom.midBridgeLinux.y})`}>
                <rect x="-58" y="-11" width="116" height="22" rx="11" className="star-lbl-bg" />
                <text x="0" y="3.5" textAnchor="middle" className="star-lbl-txt">
                  TELEMETRY · WSS
                </text>
              </g>

              <g transform={`translate(${geom.midEspLinux.x}, ${geom.midEspLinux.y})`}>
                <rect x="-44" y="-11" width="88" height="22" rx="11" className="star-lbl-bg amber" />
                <text x="0" y="3.5" textAnchor="middle" className="star-lbl-txt amber">
                  UDP WoL ×3
                </text>
              </g>
            </svg>
          )}

          {/* TOP: React Control Client */}
          <div className="pc-star-row top">
            <div ref={clientRef} className={`pc-star-card ${clientActive ? 'active' : ''}`}>
              <div className="pc-star-card-head">
                <span className="pc-star-tag">{STAR_NODES.client.tag}</span>
                <span className={`pc-star-node-dot ${clientActive ? 'on' : ''}`} />
              </div>
              <h3>{STAR_NODES.client.name}</h3>
              <p className="pc-star-summary">{STAR_NODES.client.summary}</p>
              <div className="pc-star-chips">
                {STAR_NODES.client.chips.map((c) => (
                  <span key={c}>{c}</span>
                ))}
              </div>
            </div>
          </div>

          {/* CENTER HUB: Railway WebSocket Bridge */}
          <div className="pc-star-row center">
            <div ref={bridgeRef} className={`pc-star-card hub ${bridgeActive ? 'active' : ''}`}>
              <div className="pc-star-card-head">
                <span className="pc-star-tag hub-tag">{STAR_NODES.bridge.tag}</span>
                <span className="pc-star-hub-badge">0 OPEN PORTS</span>
              </div>
              <h3>{STAR_NODES.bridge.name}</h3>
              <p className="pc-star-summary">{STAR_NODES.bridge.summary}</p>
              <div className="pc-star-chips">
                {STAR_NODES.bridge.chips.map((c) => (
                  <span key={c}>{c}</span>
                ))}
              </div>
            </div>
          </div>

          {/* BOTTOM: ESP32 & Linux Host */}
          <div className="pc-star-row bottom">
            <div
              ref={espRef}
              className={`pc-star-card ${espActive ? 'active' : ''} ${isWol ? 'wol-pulse' : ''}`}
            >
              <div className="pc-star-card-head">
                <span className="pc-star-tag">{STAR_NODES.esp.tag}</span>
                <span className={`pc-star-node-dot ${isWol ? 'amber' : espActive ? 'on' : ''}`} />
              </div>
              <h3>{STAR_NODES.esp.name}</h3>
              <p className="pc-star-summary">{STAR_NODES.esp.summary}</p>
              <div className="pc-star-chips">
                {STAR_NODES.esp.chips.map((c) => (
                  <span key={c}>{c}</span>
                ))}
              </div>
            </div>

            <div ref={linuxRef} className={`pc-star-card ${linuxActive ? 'active cyan' : ''}`}>
              <div className="pc-star-card-head">
                <span className="pc-star-tag">{STAR_NODES.linux.tag}</span>
                <span className={`pc-star-node-dot ${linuxActive ? 'cyan' : ''}`} />
              </div>
              <h3>{STAR_NODES.linux.name}</h3>
              <p className="pc-star-summary">{STAR_NODES.linux.summary}</p>
              <div className="pc-star-chips">
                {STAR_NODES.linux.chips.map((c) => (
                  <span key={c}>{c}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
