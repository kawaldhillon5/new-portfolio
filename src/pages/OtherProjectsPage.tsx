import { Link } from 'react-router-dom';
import { BlogPost } from '../components/BlogPost';
import { TicTacToe } from '../components/TicTacToe';
import { ExtraProjects } from '../components/ExtraProjects';
import './OtherProjectsPage.css';

export const OtherProjectsPage = () => {
  const springConfig = { stiffness: 200, damping: 30, restDelta: 0.001 };

  return (
    <div className="other-projects-page">
      <div className="other-floating-nav">
        <Link to="/" className="detail-nav-pill">
          ← Home
        </Link>
      </div>

      <section className="other-intro-banner">
        <div className="other-intro-grid" aria-hidden="true" />
        <div className="other-intro-inner">
          <span>Web &amp; Full-Stack Archive</span>
          <h1>OTHER PROJECTS</h1>
          <p>
            Full-stack web apps, real-time WebSocket games, and earlier interactive builds.
          </p>
        </div>
      </section>

      <BlogPost />
      <TicTacToe />
      <ExtraProjects springConfig={springConfig} />
    </div>
  );
};
