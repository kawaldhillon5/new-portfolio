import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import './PcControlVisuals.css';

const PILLARS = [
  {
    num: '01',
    title: 'NAT-Safe Heartbeats & UDP Bursts',
    detail: 'ESP32 keeps home router NAT tables alive with 15s heartbeats and sends 3× magic packet bursts per wake.',
    badge: '15s ping · 3× WoL burst',
  },
  {
    num: '02',
    title: 'Native Linux Kernel Sensors',
    detail: 'Systemd Python daemon reads CPU thermals directly from kernel hwmon files and queries NVIDIA GPU stats.',
    badge: 'sysfs hwmon · nvidia-smi',
  },
  {
    num: '03',
    title: 'Graceful State & Reconnect Sync',
    detail: 'Exponential backoff handles server redeploys automatically, and SIGTERM reports clean host shutdowns live.',
    badge: 'SIGTERM → OFFLINE',
  },
];

const TIERS = [
  { name: 'ESP32 / C++', tag: 'WoL Firmware' },
  { name: 'Python', tag: 'systemd Daemon' },
  { name: 'Node.js / TS', tag: 'WSS Bridge' },
  { name: 'React', tag: 'Control UI' },
];

export const PcResilienceBeat = () => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { amount: 0.35 });
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const id = window.setInterval(() => {
      setActive((s) => (s + 1) % PILLARS.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [isInView]);

  return (
    <div ref={ref} className="pcv-card">
      <div className="pcv-topbar">
        <span className="pcv-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="pcv-title">firmware &amp; daemon · 24/7 Reliability</span>
        <span className="pcv-badge online">Always Armed</span>
      </div>

      <div className="pcv-pillars-body">
        {PILLARS.map((item, idx) => (
          <div key={item.num} className={`pcv-pillar ${idx === active ? 'active' : ''}`}>
            <span className="pcv-pillar-num">{item.num}</span>
            <div className="pcv-pillar-content">
              <div className="pcv-pillar-head">
                <h4>{item.title}</h4>
                <code>{item.badge}</code>
              </div>
              <p>{item.detail}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="pcv-tier-strip">
        {TIERS.map((t) => (
          <div key={t.name} className="pcv-tier-chip">
            <strong>{t.name}</strong>
            <span>{t.tag}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
