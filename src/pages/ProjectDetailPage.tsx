import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useLenis } from 'lenis/react';
import { PROJECTS, type ProjectCaseStudy } from '../data/projects';
import { MyceliumSandbox } from '../components/mycelium/MyceliumSandbox';
import { PcArchitectureStar } from '../components/pccontrol/PcArchitectureStar';
import './ProjectDetailPage.css';

export const ProjectDetailPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const lenis = useLenis();
  const [copiedField, setCopiedField] = useState<'username' | 'password' | null>(null);

  const project: ProjectCaseStudy | undefined = slug
    ? PROJECTS[slug as ProjectCaseStudy['slug']]
    : undefined;

  if (!project) {
    return <Navigate to="/" replace />;
  }

  const scrollToTryLive = () => {
    const el = document.getElementById('try-live');
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, { offset: -96 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleCopy = async (field: 'username' | 'password', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((curr) => (curr === field ? null : curr));
      }, 1600);
    } catch {
      // Clipboard fallback not needed; credentials remain selectable in plain text
    }
  };

  return (
    <div className="detail-page">
      <div className="detail-bg-grid" aria-hidden="true" />

      <header className="detail-topbar">
        <Link to="/" className="detail-nav-pill">
          ← Home
        </Link>
        <div className="detail-topbar-right">
          <Link to="/projects" className="detail-nav-pill subtle">
            Other Projects
          </Link>
          {project.liveUrl && project.demoAccess ? (
            <button
              type="button"
              onClick={scrollToTryLive}
              className="detail-nav-pill solid"
            >
              Try Live ↓
            </button>
          ) : project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="detail-nav-pill solid"
            >
              Live Site ↗
            </a>
          ) : (
            <span className="detail-nav-pill badge">Private Repo</span>
          )}
        </div>
      </header>

      <article className="detail-container">
        <section className="detail-hero">
          <span className="detail-category">{project.category}</span>
          <h1>{project.title}</h1>
          <p className="detail-tagline">{project.tagline}</p>
          <p className="detail-overview">{project.overview}</p>

          <div className="detail-status-row">
            <span className="detail-status-pill" style={{ borderColor: project.accent }}>
              <i style={{ backgroundColor: project.accent }} />
              {project.repoStatus}
            </span>
            {project.liveUrl && !project.demoAccess && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="cta-pill primary"
              >
                Open {project.title} ↗
              </a>
            )}
          </div>
        </section>

        <section className="detail-metrics-grid" aria-label="Key project metrics">
          {project.metrics.map((m) => (
            <div key={m.label} className="detail-metric-card">
              <strong style={{ color: project.accent }}>{m.value}</strong>
              <span>{m.label}</span>
            </div>
          ))}
        </section>

        {project.slug === 'mycelium' && (
          <section className="detail-block">
            <div className="detail-block-head">
              <span>Interactive Prototype</span>
              <h2>Experience Mycelium Live</h2>
              <p className="detail-sandbox-sub">
                Navigate a real Functions-as-a-File codebase using clicks or keyboard shortcuts (
                <code>↑↓</code> <code>→</code> <code>←</code> <code>Tab</code> <code>t</code>{' '}
                <code>Enter</code> <code>r</code>) and watch the synchronized call graph respond in
                real time.
              </p>
            </div>
            <MyceliumSandbox />
          </section>
        )}

        <section className="detail-block">
          <div className="detail-block-head">
            <span>01 · System Architecture</span>
            <h2>How the Pieces Fit Together</h2>
          </div>
          {project.slug === 'pc-control' ? (
            <PcArchitectureStar />
          ) : (
            <div className="detail-arch-grid">
              {project.architecture.map((part) => (
                <div key={part.name} className="detail-arch-card">
                  <span className="arch-tag">{part.tag}</span>
                  <h3>{part.name}</h3>
                  <p className="arch-summary">{part.summary}</p>
                  <ul>
                    {part.details.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="detail-block">
          <div className="detail-block-head">
            <span>02 · Engineering Decisions &amp; Tradeoffs</span>
            <h2>Why It Was Built This Way</h2>
          </div>
          <div className="detail-decisions-list">
            {project.decisions.map((dec, idx) => (
              <div key={dec.title} className="detail-decision-card">
                <span className="decision-num">0{idx + 1}</span>
                <div className="decision-body">
                  <h3>{dec.title}</h3>
                  <div className="decision-cols">
                    <div>
                      <strong>Challenge</strong>
                      <p>{dec.problem}</p>
                    </div>
                    <div>
                      <strong>Engineering Solution</strong>
                      <p>{dec.solution}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {project.liveUrl && project.demoAccess && (
          <section id="try-live" className="detail-block">
            <div className="detail-block-head">
              <span>03 · Live Production Access</span>
              <h2>Try {project.title} Yourself</h2>
            </div>

            <div className="detail-try-card">
              <div className="detail-try-copy">
                <span className="try-live-pill">
                  <i /> Live at {project.liveUrl.replace(/^https?:\/\//, '')}
                </span>
                <h3>Explore the Deployed App</h3>
                <p>{project.demoAccess.note}</p>
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="detail-try-launch"
                >
                  Launch {project.title} ↗
                </a>
              </div>

              <div className="detail-creds-box">
                <span className="creds-heading">Demo Account Credentials</span>

                <div className="creds-row">
                  <div className="creds-field">
                    <small>Username</small>
                    <code>{project.demoAccess.username}</code>
                  </div>
                  <button
                    type="button"
                    className={`creds-copy-btn ${copiedField === 'username' ? 'copied' : ''}`}
                    onClick={() => handleCopy('username', project.demoAccess!.username)}
                  >
                    {copiedField === 'username' ? 'Copied ✓' : 'Copy'}
                  </button>
                </div>

                <div className="creds-row">
                  <div className="creds-field">
                    <small>Password</small>
                    <code>{project.demoAccess.password}</code>
                  </div>
                  <button
                    type="button"
                    className={`creds-copy-btn ${copiedField === 'password' ? 'copied' : ''}`}
                    onClick={() => handleCopy('password', project.demoAccess!.password)}
                  >
                    {copiedField === 'password' ? 'Copied ✓' : 'Copy'}
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="detail-block">
          <div className="detail-block-head">
            <span>Technologies</span>
            <h2>Stack &amp; Tools</h2>
          </div>
          <div className="detail-stack-pills">
            {project.stack.map((tech) => (
              <span key={tech} className="detail-stack-pill">
                {tech}
              </span>
            ))}
          </div>
        </section>

        <footer className="detail-footer">
          <Link to="/projects" className="cta-pill ghost">
            Browse Other Projects
          </Link>
          <Link to={`/projects/${project.nextSlug}`} className="cta-pill primary">
            Next Project: {project.nextTitle} →
          </Link>
        </footer>
      </article>
    </div>
  );
};
