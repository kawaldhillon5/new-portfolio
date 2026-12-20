import './TicTacTie.css';
import { TicTacToeSec } from './tictactoe/TicTacToeSec';
import { SectionHeader } from './SectionHeader';

import videoSrc1 from '../assets/visuals/edge_1.mp4';
import videoSrc2 from '../assets/visuals/chrome_1.mp4';
import videoSrc3 from '../assets/visuals/edge_2.mp4';
import videoSrc4 from '../assets/visuals/chrome_2.mp4';

const TECH_PILLS = ['React', 'TypeScript', 'Vite', 'Node.js', 'Socket.IO', 'SQLite'];

export const TicTacToe = () => {
  return (
    <section className="hero-track">
      <SectionHeader
        title="TIC TAC TOE"
        href="https://tic-tac-toe-kdhillon.netlify.app/"
        showAmbient
        subtext="Real-Time Online Multiplayer Game"
      />
      <div className="track-content tictactoe">
        <div className="section-ambient-grid" aria-hidden="true" />

        <TicTacToeSec
          videosOnRight={true}
          videoSrc1={videoSrc1}
          videoSrc2={videoSrc2}
          eyebrow="01 · Live Multiplayer"
          title="Real-Time Move Sync"
          description="Bi-directional Socket.IO event streaming keeps both players' boards locked in step turn by turn across separate browsers."
        />

        <TicTacToeSec
          videosOnRight={false}
          videoSrc1={videoSrc3}
          videoSrc2={videoSrc4}
          eyebrow="02 · Session Persistence"
          title="Reconnect Without Losing The Match"
          description="Server-backed SQLite state rehydrates active rooms and scores cleanly across refreshes and temporary disconnects."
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
          <a
            href="https://tic-tac-toe-kdhillon.netlify.app/"
            target="_blank"
            rel="noreferrer"
            className="cta-pill primary"
          >
            Play Live Online ↗
          </a>
        </div>
      </div>
    </section>
  );
};
