import { useRef } from 'react';
import { easeOut, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import './Title.css';
import { APIIcon, AuthIcon, DatabaseIcon, GuiIcon, WebIcon } from './svgs';
import { useViewport } from '../hooks/ViewPort';
import { SectionHeader } from './SectionHeader';
import { SubtextPill } from './hero/SubtextPill';

const SKILL_GROUPS = [
    {
        label: 'Systems & Languages',
        Icon: WebIcon,
        skills: ['C++', 'Python', 'TypeScript', 'Go'],
    },
    {
        label: 'Embedded & Linux',
        Icon: AuthIcon,
        skills: ['ESP32 / IoT', 'Linux / systemd', 'Wake-on-LAN', 'Hardware Telemetry'],
    },
    {
        label: 'Compilers & Tooling',
        Icon: APIIcon,
        skills: ['Tree-sitter', 'AST Analysis', 'Language Adapters', 'CMake'],
    },
    {
        label: 'Backend & Data',
        Icon: DatabaseIcon,
        skills: ['FastAPI', 'Node.js', 'WebSockets', 'PostgreSQL'],
    },
    {
        label: 'Frontend & Motion',
        Icon: GuiIcon,
        skills: ['React', 'Vite', 'Framer Motion'],
    },
];

export const Title = () => {
    const { isMobile } = useViewport();
    const containerRef = useRef<HTMLDivElement>(null);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ['start start', 'end end'],
    });

    const smoothScroll = useSpring(scrollYProgress, {
        stiffness: 120,
        damping: 24,
        restDelta: 0.001,
    });
    const hintOpacity = useTransform(smoothScroll, [0, 0.14], [1, 0], { ease: easeOut });

    const contentProgress = useSpring(scrollYProgress, {
        stiffness: 120,
        damping: 28,
        restDelta: 0.001,
    });

    // Quote eases gently down from slightly above while subtly scaling up
    const quoteY = useTransform(
        contentProgress,
        [0.25, 0.92],
        [isMobile ? -26 : -40, 0],
        { ease: easeOut }
    );
    const quoteScale = useTransform(contentProgress, [0.25, 0.92], [0.93, 1], {
        ease: easeOut,
    });
    const quoteOpacity = useTransform(contentProgress, [0.2, 0.65], [0, 1], {
        ease: easeOut,
    });

    // Hairline divider blooms gently as the two sections converge
    const dividerScaleX = useTransform(contentProgress, [0.4, 0.9], [0.2, 1], {
        ease: easeOut,
    });
    const dividerOpacity = useTransform(contentProgress, [0.35, 0.8], [0, 1], {
        ease: easeOut,
    });

    // Skills pills ease gently up from slightly below to close the gap
    const pillsY = useTransform(
        contentProgress,
        [0.25, 0.92],
        [isMobile ? 36 : 56, 0],
        { ease: easeOut }
    );
    const pillsScale = useTransform(contentProgress, [0.25, 0.92], [0.92, 1], {
        ease: easeOut,
    });
    const pillsOpacity = useTransform(contentProgress, [0.25, 0.72], [0, 1], {
        ease: easeOut,
    });

    return (
        <section ref={containerRef} className="hero-track">
            <SectionHeader
                title="KAWAL DHILLON"
                showAmbient
                subtext={<SubtextPill />}
            />

            <div className={`track-content hero ${isMobile ? 'mobile' : ''}`}>
                <div className="hero-bg-grid" aria-hidden="true" />
                <div className="hero-bg-glow" aria-hidden="true" />

                <div className={`hero-inner ${isMobile ? 'mobile' : ''}`}>
                    <motion.div
                        className="hero-quote-section"
                        style={{ y: quoteY, scale: quoteScale, opacity: quoteOpacity }}
                    >
                        <blockquote className={`hero-quote ${isMobile ? 'mobile' : ''}`}>
                            <span className="hero-quote-mark" aria-hidden="true">“</span>
                            My background in telecommunications taught me that the most complex problems
                            are solved through{' '}
                            <span className="hero-quote-accent">careful listening</span> and{' '}
                            <span className="hero-quote-accent">methodical troubleshooting</span>.
                            <span className="hero-quote-mark" aria-hidden="true">”</span>
                        </blockquote>
                    </motion.div>

                    <motion.div
                        className="hero-divider"
                        style={{ scaleX: dividerScaleX, opacity: dividerOpacity }}
                        aria-hidden="true"
                    />

                    <motion.div
                        className="hero-skills-section"
                        style={{ y: pillsY, scale: pillsScale, opacity: pillsOpacity }}
                    >
                        <div className={`hero-skills-grid ${isMobile ? 'mobile' : ''}`}>
                            {SKILL_GROUPS.map(({ label, Icon, skills }) => (
                                <div key={label} className="skill-group-pill" aria-label={label}>
                                    <span className="skill-icon-badge" aria-hidden="true">
                                        <Icon size={isMobile ? 18 : 22} />
                                    </span>
                                    <div className="skill-pills-row">
                                        {skills.map((skill) => (
                                            <span key={skill} className="skill-pill">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>

            <motion.div
                animate={{ y: [0, -8] }}
                transition={{
                    repeat: Infinity,
                    repeatType: 'mirror',
                    duration: 1.4,
                    ease: 'easeInOut',
                }}
                className="scroll-hint"
                style={{ opacity: hintOpacity }}
            >
                ↓ Scroll to Explore
            </motion.div>
        </section>
    );
};
