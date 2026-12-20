import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import './PcControlVisuals.css';

interface TelemetrySnapshot {
  cpuTemp: number;
  cpuLoad: number;
  gpuTemp: number;
  gpuLoad: number;
  memPct: number;
  uptime: string;
  rate: '1s' | '2s' | '5s' | '10s';
  fanPct: number;
  logTag: string;
  logText: string;
}

const SNAPSHOTS: TelemetrySnapshot[] = [
  {
    cpuTemp: 29.8,
    cpuLoad: 82.9,
    gpuTemp: 28.3,
    gpuLoad: 3,
    memPct: 24.2,
    uptime: '0h 0m 34s',
    rate: '2s',
    fanPct: 60,
    logTag: '[SYS]',
    logText: 'Omarchy PC host is now ONLINE · systemd agent connected',
  },
  {
    cpuTemp: 26.4,
    cpuLoad: 38.5,
    gpuTemp: 29.6,
    gpuLoad: 6,
    memPct: 27.4,
    uptime: '0h 0m 42s',
    rate: '2s',
    fanPct: 60,
    logTag: '[TELEM]',
    logText: 'Live stream active · CPU 26.4°C · GPU 29.6°C',
  },
  {
    cpuTemp: 25.8,
    cpuLoad: 17.0,
    gpuTemp: 30.1,
    gpuLoad: 4,
    memPct: 28.3,
    uptime: '0h 0m 49s',
    rate: '1s',
    fanPct: 60,
    logTag: '[RATE]',
    logText: 'Telemetry update rate set to 1s via remote dashboard',
  },
  {
    cpuTemp: 24.6,
    cpuLoad: 12.4,
    gpuTemp: 28.9,
    gpuLoad: 2,
    memPct: 27.9,
    uptime: '0h 1m 04s',
    rate: '5s',
    fanPct: 80,
    logTag: '[PWM]',
    logText: 'Case fan duty cycle raised to 80% · thermals dropping',
  },
];

const RATES: ('1s' | '2s' | '5s' | '10s')[] = ['1s', '2s', '5s', '10s'];

export const PcTelemetryBeat = () => {
  const cardRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { amount: 0.3 });
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const timer = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % SNAPSHOTS.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [isInView]);

  const snap = SNAPSHOTS[idx];

  return (
    <div ref={cardRef} className="pcv-card">
      <div className="pcv-topbar">
        <span className="pcv-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="pcv-title">pc_control_client · Live Hardware Telemetry</span>
        <span className="pcv-badge online">● STREAM ACTIVE</span>
      </div>

      <div className="pcv-telem-body">
        <div className="pcv-telem-controls">
          <div className="pcv-status-pills">
            <span className="pcv-chip online">● ESP32 Armed</span>
            <span className="pcv-chip online">● Omarchy Linux</span>
            <span className="pcv-chip">Fan PWM {snap.fanPct}%</span>
          </div>

          <div className="pcv-rate-group" aria-label="Telemetry update rate">
            {RATES.map((r) => (
              <span key={r} className={`pcv-rate-pill ${snap.rate === r ? 'active' : ''}`}>
                {r}
              </span>
            ))}
          </div>
        </div>

        <div className="pcv-gauge-grid">
          <div className="pcv-gauge-card">
            <div className="pcv-g-head">
              <span>CPU Package</span>
              <strong>{snap.cpuTemp.toFixed(1)}°C</strong>
            </div>
            <div className="pcv-g-bar">
              <div className="pcv-g-fill emerald" style={{ width: `${Math.min(100, snap.cpuTemp * 1.4)}%` }} />
            </div>
            <span className="pcv-g-src">sysfs / hwmon</span>
          </div>

          <div className="pcv-gauge-card">
            <div className="pcv-g-head">
              <span>CPU Load</span>
              <strong>{snap.cpuLoad.toFixed(1)}%</strong>
            </div>
            <div className="pcv-g-bar">
              <div className="pcv-g-fill white" style={{ width: `${snap.cpuLoad}%` }} />
            </div>
            <span className="pcv-g-src">psutil.cpu_percent()</span>
          </div>

          <div className="pcv-gauge-card">
            <div className="pcv-g-head">
              <span>NVIDIA GPU</span>
              <strong>
                {snap.gpuTemp.toFixed(1)}°C · {snap.gpuLoad}%
              </strong>
            </div>
            <div className="pcv-g-bar">
              <div className="pcv-g-fill cyan" style={{ width: `${Math.min(100, snap.gpuTemp * 1.3)}%` }} />
            </div>
            <span className="pcv-g-src">nvidia-smi</span>
          </div>

          <div className="pcv-gauge-card">
            <div className="pcv-g-head">
              <span>Memory · Uptime</span>
              <strong>
                {snap.memPct.toFixed(1)}% · {snap.uptime}
              </strong>
            </div>
            <div className="pcv-g-bar">
              <div className="pcv-g-fill white" style={{ width: `${snap.memPct}%` }} />
            </div>
            <span className="pcv-g-src">Arch Linux · boot_time</span>
          </div>
        </div>

        <div className="pcv-live-log">
          <AnimatePresence mode="wait">
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="pcv-log-row"
            >
              <span className="pcv-log-tag">{snap.logTag}</span>
              <span>{snap.logText}</span>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
