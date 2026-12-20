import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import './MyceliumVisuals.css';

const STEPS = [
  {
    num: '01',
    title: 'Plan',
    detail: 'Map exact edits and folder moves across every call site.',
    badge: 'charge_card → bill_card',
  },
  {
    num: '02',
    title: 'Verify on Scratch Copy',
    detail: 'Re-check every connection on an isolated copy to catch silent shadowing.',
    badge: 'all calls preserved ✓',
  },
  {
    num: '03',
    title: 'Apply Atomically',
    detail: 'Commit all-or-nothing so a refactor never leaves half-broken files behind.',
    badge: 'verified & safe',
  },
];

const LANGUAGES = [
  { name: 'Python', tag: 'Reference Engine' },
  { name: 'C++20', tag: 'Native Engine' },
  { name: 'Go', tag: 'Verified Spike' },
  { name: 'TypeScript', tag: 'Verified Spike' },
];

export const MyceliumRefactorBeat = () => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { amount: 0.35 });
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const id = window.setInterval(() => {
      setActiveStep((s) => (s + 1) % STEPS.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [isInView]);

  return (
    <div ref={ref} className="myc-card">
      <div className="myc-topbar">
        <span className="myc-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="myc-title">refactor.py · Verified AST Pipeline</span>
        <span className="myc-pill-badge green">All-or-Nothing</span>
      </div>

      <div className="myc-refactor-body">
        {STEPS.map((step, idx) => (
          <div
            key={step.num}
            className={`myc-ref-step ${idx === activeStep ? 'active' : ''}`}
          >
            <span className="myc-step-num">{step.num}</span>
            <div className="myc-step-content">
              <div className="myc-step-head">
                <h4>{step.title}</h4>
                <code>{step.badge}</code>
              </div>
              <p>{step.detail}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="myc-lang-strip">
        {LANGUAGES.map((l) => (
          <div key={l.name} className="myc-lang-chip">
            <strong>{l.name}</strong>
            <span>{l.tag}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
