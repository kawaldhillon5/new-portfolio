import { BlogPostSec } from './blogpost/BlogPostSec';
import { SectionHeader } from './SectionHeader';
import { useViewport } from '../hooks/ViewPort';

import './BlogPost.css';

import videoSrc1 from '../assets/visuals/HomePage.mp4';
import videoSrc3 from '../assets/visuals/NewBlog.mp4';
import videoSrc4 from '../assets/visuals/SearchAndSort.mp4';

import videoSrc1M from '../assets/visuals/BlogHomePageMobile.mp4';
import videoSrc3M from '../assets/visuals/SearchandViewMobile.mp4';
import videoSrc4M from '../assets/visuals/SortingMobile.mp4';

const TECH_PILLS = ['React', 'JavaScript', 'Vite', 'Node.js', 'Express', 'MongoDB'];

export const BlogPost = () => {
  const { isMobile } = useViewport();

  return (
    <section className="hero-track">
      <SectionHeader
        title="BLOGPOST"
        href="https://blogpostsite-kawal.netlify.app/"
        showAmbient
        subtext="Full-Stack Rich Text Blog Publishing Platform"
      />
      <div className="track-content blogpost">
        <div className="section-ambient-grid" aria-hidden="true" />

        <BlogPostSec
          eyebrow="01 · Publishing Feed"
          title="Responsive Reading Experience"
          description="A clean, card-driven publishing feed that adapts seamlessly between desktop and mobile viewports."
          slideFromLeft={false}
          videoSrc={isMobile ? videoSrc1M : videoSrc1}
        />

        <BlogPostSec
          eyebrow="02 · Rich Text Authoring"
          title="Safe WYSIWYG Post Creation"
          description="Integrated TinyMCE authoring paired with HTML sanitization before saving structured articles to MongoDB."
          slideFromLeft={true}
          videoSrc={isMobile ? videoSrc3M : videoSrc3}
        />

        <BlogPostSec
          eyebrow="03 · Instant Discovery"
          title="Live Search & Multi-Key Sorting"
          description="Query posts dynamically with regex search and flexible multi-key sorting across publish dates and titles."
          slideFromLeft={false}
          videoSrc={isMobile ? videoSrc4M : videoSrc4}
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
            href="https://blogpostsite-kawal.netlify.app/"
            target="_blank"
            rel="noreferrer"
            className="cta-pill primary"
          >
            Visit Live Site ↗
          </a>
        </div>
      </div>
    </section>
  );
};
