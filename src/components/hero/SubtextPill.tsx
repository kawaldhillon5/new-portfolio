import './SubtextPill.css';

const SHERIDAN_URL = 'https://www.sheridancollege.ca/programs/bachelor-computer-science';

export const SubtextPill = () => (
  <div className="subtext-pill">
    <span className="subtext-pill-dot" aria-hidden="true" />
    <span>Computer Science</span>
    <span className="subtext-sep" aria-hidden="true">·</span>
    <a className="subtext-pill-link" href={SHERIDAN_URL} target="_blank" rel="noreferrer">
      Sheridan <span className="subtext-arrow">↗</span>
    </a>
  </div>
);
