import { useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { SectionHeader } from './SectionHeader';
import { useViewport } from '../hooks/ViewPort';
import { MyceliumCallGraphBeat } from './mycelium/MyceliumCallGraphBeat';
import { MyceliumNavAnimation } from './mycelium/MyceliumNavAnimation';
import { MyceliumRefactorBeat } from './mycelium/MyceliumRefactorBeat';
import './ProtoIde.css';

const TECH_PILLS = ['C++20', 'Tree-sitter', 'Python', 'Go', 'TypeScript', 'CMake'];

const ShowcaseRow = ({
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

export const Mycelium = () => {
  return (
    <section className="hero-track">
      <SectionHeader
        title="MYCELIUM"
        to="/projects/mycelium"
        showAmbient
        subtext="Graph-Native IDE & Engine for Human–AI Engineering"
      />

      <div className="track-content proto-ide">
        <div className="section-ambient-grid" aria-hidden="true" />

        <ShowcaseRow
          eyebrow="01 · Core Idea"
          title="Functions-as-a-File"
          description="Every function lives in its own atomic file—cutting mental load for developers and keeping AI context tightly bounded to a single unit, without inventing a custom language."
          visualOnRight={true}
          visual={<MyceliumCallGraphBeat />}
        />

        <ShowcaseRow
          eyebrow="02 · Call-Following Navigation"
          title="Traverse Your Codebase With Ease"
          description="Easily understand data flow by following function calls in order—stepping straight to what runs next without losing your place across tabs or nested folders."
          visualOnRight={false}
          visual={<MyceliumNavAnimation />}
        />

        <ShowcaseRow
          eyebrow="03 · Safe Refactoring"
          title="Verified Before It Touches Disk"
          description="Every rename or move is checked on an isolated copy first so connections never silently break—designed for Python, C++, Go, and TypeScript."
          visualOnRight={true}
          visual={<MyceliumRefactorBeat />}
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
          <Link to="/projects/mycelium" className="cta-pill primary">
            Try Interactive IDE &amp; Deep Dive →
          </Link>
          <span className="cta-pill muted">Private Repository · Paired with AMAR</span>
        </div>
      </div>
    </section>
  );
};
