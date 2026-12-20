import { useScroll, useSpring, useTransform, motion, type SpringOptions } from 'framer-motion';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import * as AllIcons from './svgs';

import './ExtraProjects.css';
import { SectionHeader } from './SectionHeader';

interface ExtraProjectItem {
  name: string;
  link: string;
  iconName: string;
  kind: 'Live App' | 'GitHub Repo';
  summary: string;
  tags: string[];
}

const EXTRA_PROJECTS: ExtraProjectItem[] = [
  {
    name: 'Classic Snake Game',
    iconName: 'Snake',
    kind: 'Live App',
    summary: 'Browser-based arcade Snake built with responsive keyboard controls and score tracking.',
    tags: ['React', 'Game Loop'],
    link: 'https://react-snake-kawal.netlify.app/',
  },
  {
    name: 'Messaging App API',
    iconName: 'Message',
    kind: 'GitHub Repo',
    summary: 'Backend messaging service with authenticated user threads, conversations, and REST endpoints.',
    tags: ['Node.js', 'Express', 'REST API'],
    link: 'https://github.com/kawaldhillon5/messaging-app-api',
  },
  {
    name: 'Merchandise Store',
    iconName: 'Cloth',
    kind: 'GitHub Repo',
    summary: 'Interactive e-commerce storefront prototype with product catalog browsing and cart state.',
    tags: ['React', 'State Mgmt'],
    link: 'https://github.com/kawaldhillon5/My-Store',
  },
  {
    name: 'Weather Dashboard',
    iconName: 'Weather',
    kind: 'Live App',
    summary: 'City search and live weather forecast dashboard fetching dynamic external API data.',
    tags: ['JavaScript', 'Weather API'],
    link: 'https://kawaldhillon5.github.io/TOP_Weather/',
  },
  {
    name: 'ToDo List Manager',
    iconName: 'ToDo',
    kind: 'Live App',
    summary: 'Project-grouped task organizer with priorities, due dates, and persistent local storage.',
    tags: ['JavaScript', 'LocalStorage'],
    link: 'https://kawaldhillon5.github.io/TOP_Todo_list/',
  },
];

export const ExtraProjects = ({ springConfig }: { springConfig?: SpringOptions }) => {
  const gridRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: gridRef,
    offset: ['start end', 'center center'],
  });

  const smooth = useSpring(
    scrollYProgress,
    springConfig ?? { stiffness: 120, damping: 28, restDelta: 0.001 }
  );

  const gridScale = useTransform(smooth, [0, 1], [0.94, 1]);
  const gridY = useTransform(smooth, [0, 1], [40, 0]);
  const gridOpacity = useTransform(smooth, [0, 0.7], [0, 1]);

  return (
    <section className="hero-track extra-projects-div">
      <SectionHeader
        title="EXTRA PROJECTS"
        href="https://github.com/kawaldhillon5"
        showAmbient
        subtext="Earlier Interactive Builds & Practice Repositories"
      />
      <div className="track-content extra-projects">
        <div className="section-ambient-grid" aria-hidden="true" />

        <div ref={gridRef} className="extra-projects-container">
          <motion.div
            style={{ scale: gridScale, y: gridY, opacity: gridOpacity }}
            className="extra-projects-grid"
          >
            {EXTRA_PROJECTS.map((item) => {
              const iconComponentName = `${item.iconName.replace(/[\s.]+/g, '')}Icon`;
              const IconComponent =
                (AllIcons as Record<string, React.ComponentType<{ size?: number }>>)[
                  iconComponentName
                ] || AllIcons.DefaultIcon;

              return (
                <a
                  key={item.name}
                  className="extra-project-card"
                  href={item.link}
                  target="_blank"
                  rel="noreferrer"
                >
                  <div className="extra-card-top">
                    <span className="extra-card-icon">
                      <IconComponent size={26} />
                    </span>
                    <span className="extra-card-kind">
                      {item.kind} ↗
                    </span>
                  </div>

                  <h3>{item.name}</h3>
                  <p>{item.summary}</p>

                  <div className="extra-card-tags">
                    {item.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </a>
              );
            })}
          </motion.div>

          <div className="section-cta-bar">
            <Link to="/" className="cta-pill primary">
              ← Back to Main Portfolio
            </Link>
            <a
              href="https://github.com/kawaldhillon5"
              target="_blank"
              rel="noreferrer"
              className="cta-pill ghost"
            >
              View All on GitHub ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
