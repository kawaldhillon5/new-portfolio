import { Link } from 'react-router-dom';
import './OtherProjectsTeaser.css';

export const OtherProjectsTeaser = () => {
  return (
    <section className="other-teaser-section">
      <div className="other-teaser-grid-bg" aria-hidden="true" />
      <div className="other-teaser-card">
        <span className="other-teaser-eyebrow">Web &amp; Experiments Archive</span>
        <h2>Other Projects</h2>
        <p>
          Explore earlier full-stack web apps and interactive builds—including the{' '}
          <strong>BlogPost</strong> publishing platform, real-time multiplayer{' '}
          <strong>Tic Tac Toe</strong> over Socket.IO, Snake, Messaging API, Storefront, and more.
        </p>

        <div className="other-teaser-tags">
          <span>BlogPost</span>
          <span>Tic Tac Toe · Socket.IO</span>
          <span>Snake Game</span>
          <span>Messaging API</span>
          <span>Merch Store</span>
          <span>Weather &amp; ToDo</span>
        </div>

        <div className="other-teaser-actions">
          <Link to="/projects" className="cta-pill primary">
            Explore Other Projects →
          </Link>
          <a
            href="https://github.com/kawaldhillon5"
            target="_blank"
            rel="noreferrer"
            className="cta-pill ghost"
          >
            GitHub Profile ↗
          </a>
        </div>
      </div>
    </section>
  );
};
