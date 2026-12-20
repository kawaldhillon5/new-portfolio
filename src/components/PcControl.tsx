import { useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { SectionHeader } from './SectionHeader';
import { useViewport } from '../hooks/ViewPort';
import { PcTopologyBeat } from './pccontrol/PcTopologyBeat';
import { PcTelemetryBeat } from './pccontrol/PcTelemetryBeat';
import { PcResilienceBeat } from './pccontrol/PcResilienceBeat';
import './PcControl.css';

const TECH_PILLS = ['C++ / ESP32', 'Python / asyncio', 'Node.js / TS', 'WebSockets', 'Linux / systemd', 'React'];

const PcRow = ({
  eyebrow,
  title,
  description,
  visualOnRight,
  visual,
}: {
  eyebrow: string;
  title: string;
  description: string;
  visualOnRight: boolean;
  visual: ReactNode;
}) => {
  const { isMobile } = useViewport();
  const rowRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ['start end', 'end start'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 30,
    restDelta: 0.001,
  });

  const textY = useTransform(smooth, [0.05, 0.42], [-48, 0]);
  const visualY = useTransform(smooth, [0.05, 0.42], [56, 0]);
  const visualScale = useTransform(smooth, [0.08, 0.4], [0.92, 1]);
  const opacity = useTransform(smooth, [0.05, 0.34], [0, 1]);

  const textEl = (
    <motion.div style={{ y: textY, opacity }} className="flagship-copy">
      <span className="flagship-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      <p>{description}</p>
    </motion.div>
  );

  const visualEl = (
    <motion.div
      style={{ y: visualY, opacity, scale: visualScale }}
      className="flagship-visual"
    >
      {visual}
    </motion.div>
  );

  return (
    <div ref={rowRef} className={`flagship-row ${isMobile ? 'mobile' : ''}`}>
      {visualOnRight || isMobile ? (
        <>
          {textEl}
          {visualEl}
        </>
      ) : (
        <>
          {visualEl}
          {textEl}
        </>
      )}
    </div>
  );
};

export const PcControl = () => {
  return (
    <section className="hero-track">
      <SectionHeader
        title="PC CONTROL"
        to="/projects/pc-control"
        showAmbient
        subtext="ESP32 Wake-on-LAN & Real-Time Linux Telemetry Suite"
      />

      <div className="track-content pc-control">
        <div className="section-ambient-grid" aria-hidden="true" />

        <PcRow
          eyebrow="01 · Remote Wake Topology"
          title="Wake Your PC From Anywhere"
          description="Trigger a cold boot from any browser with zero open router ports—a cloud relay routes signed commands to an always-on ESP32 that wakes your workstation over your home network."
          visualOnRight={true}
          visual={<PcTopologyBeat />}
        />

        <PcRow
          eyebrow="02 · Live Hardware Telemetry"
          title="Thermals & Fan Control In Real Time"
          description="Monitor CPU, NVIDIA GPU, memory, and uptime as your machine boots—while tuning update intervals and case fan speed directly from the dashboard."
          visualOnRight={false}
          visual={<PcTelemetryBeat />}
        />

        <PcRow
          eyebrow="03 · 24/7 Reliability"
          title="Built Across Four Independent Tiers"
          description="Engineered from embedded C++ firmware to a Linux background daemon so connections self-heal across router drops, redeploys, and clean host shutdowns."
          visualOnRight={true}
          visual={<PcResilienceBeat />}
        />

        <div className="flagship-tech-strip">
          <div className="flagship-tech-label">Core Stack</div>
          <div className="flagship-tech-pills">
            {TECH_PILLS.map((tech) => (
              <span key={tech} className="flagship-tech-pill">
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="section-cta-bar">
          <Link to="/projects/pc-control" className="cta-pill primary">
            Read Architecture Deep Dive →
          </Link>
          <span className="cta-pill muted">Private Repository · 4-Tier Suite</span>
        </div>
      </div>
    </section>
  );
};
