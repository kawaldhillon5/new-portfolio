import { Link } from 'react-router-dom';
import './Caliber.css';

import videoSrc1 from '../assets/visuals/LogIn.mp4';
import videoSrc2 from '../assets/visuals/WorkOutEdit.mp4';
import videoSrc3 from '../assets/visuals/LogOut.mp4';

import { CaliberSec } from './caliber/CaliberSec';
import { SectionHeader } from './SectionHeader';

const TECH_PILLS = ['React', 'TypeScript', 'Vite', 'Python', 'FastAPI', 'SQLModel', 'PostgreSQL'];

const CaliberTrack = () => {
  return (
    <section className="hero-track">
      <SectionHeader
        title="CALIBERTRACK"
        to="/projects/calibertrack"
        showAmbient
        subtext="Clean Modern Exercise Tracker · Shipped in Production"
      />
      <div className="track-content caliber">
        <div className="section-ambient-grid" aria-hidden="true" />

        <CaliberSec
          videoOnRight={true}
          videoSrc={videoSrc1}
          eyebrow="01 · Mobile-First Experience"
          title="Zero Friction From Login to First Set"
          description="Sign in once and jump straight into your session—built with persistent authentication and a dark interface tailored for one-handed gym use."
        />

        <CaliberSec
          videoOnRight={false}
          videoSrc={videoSrc2}
          eyebrow="02 · Fast Workout Editing"
          title="Log Sets & Weight Without Breaking Flow"
          description="Add exercises, update reps, and tweak active workouts directly in place without buried modals—powered by a typed FastAPI backend."
        />

        <CaliberSec
          videoOnRight={true}
          videoSrc={videoSrc3}
          eyebrow="03 · End-to-End Persistence"
          title="Built For Real Daily Tracking"
          description="Every workout, exercise, and set stays cleanly synchronized to PostgreSQL so your full training history is ready whenever you come back."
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
          <Link to="/projects/calibertrack" className="cta-pill primary">
            Read Case Study →
          </Link>
          <Link to="/projects/calibertrack#try-live" className="cta-pill ghost">
            Try With Demo Account →
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CaliberTrack;
