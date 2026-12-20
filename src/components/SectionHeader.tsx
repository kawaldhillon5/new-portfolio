import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  cubicBezier,
  easeInOut,
  easeOut,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useViewport } from '../hooks/ViewPort';

const arcYEase = cubicBezier(0.2, 0.82, 0.36, 1);
const arcXEase = cubicBezier(0.68, 0.02, 0.42, 1);
const arcScaleEase = cubicBezier(0.24, 0.82, 0.36, 1);
const boxHeightEase = cubicBezier(0.12, 0.95, 0.22, 1);

const TITLE_SPRING = { stiffness: 170, damping: 50, restDelta: 0.001 };

interface BoxLayout {
  startW: number;
  startH: number;
  endW: number;
  endH: number;
  endRadius: number;
  targetX: number;
  targetY: number;
  targetScale: number;
  subtextOffsetY: number;
  eyebrowOffsetY: number;
}

interface SectionHeaderProps {
  title: string;
  to?: string;
  href?: string;
  eyebrow?: ReactNode;
  subtext?: ReactNode;
  showAmbient?: boolean;
}

export const SectionHeader = ({
  title,
  to,
  href,
  eyebrow,
  subtext,
  showAmbient = false,
}: SectionHeaderProps) => {
  const { isMobile } = useViewport();

  const triggerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const [layout, setLayout] = useState<BoxLayout>(() => ({
    startW: typeof window !== 'undefined' ? window.innerWidth : 1440,
    startH: typeof window !== 'undefined' ? window.innerHeight : 900,
    endW: 260,
    endH: 60,
    endRadius: 30,
    targetX: 0,
    targetY: 0,
    targetScale: 1,
    subtextOffsetY: 80,
    eyebrowOffsetY: 80,
  }));

  useLayoutEffect(() => {
    const measure = () => {
      const stickyEl = stickyRef.current;
      const titleEl = titleRef.current;
      if (!stickyEl || !titleEl) return;

      const stickyW = stickyEl.clientWidth;
      const stickyH = stickyEl.clientHeight;
      const titleW = titleEl.offsetWidth;
      const titleH = titleEl.offsetHeight;
      const baseFontSize = parseFloat(getComputedStyle(titleEl).fontSize);

      if (!titleW || !titleH || !baseFontSize) return;

      const paddingRight = isMobile ? 20 : 36;
      const paddingTop = isMobile ? 18 : 26;
      const pillPadX = isMobile ? 18 : 26;
      const pillPadY = isMobile ? 10 : 14;
      const dockedFontSize = isMobile ? 28 : 38;

      const desiredScale = dockedFontSize / baseFontSize;
      const maxScale = (stickyW - paddingRight * 2 - pillPadX * 2) / titleW;
      const targetScale = Math.min(desiredScale, maxScale, 1);

      const endW = titleW * targetScale + pillPadX * 2;
      const endH = titleH * targetScale + pillPadY * 2;
      const endRadius = Math.min(40, Math.round(endH / 2));

      const targetX = stickyW / 2 - paddingRight - endW / 2;
      const targetY = -(stickyH / 2) + paddingTop + endH / 2;

      setLayout({
        startW: stickyW,
        startH: stickyH,
        endW,
        endH,
        endRadius,
        targetX,
        targetY,
        targetScale,
        subtextOffsetY: titleH / 2 + (isMobile ? 22 : 28),
        eyebrowOffsetY: titleH / 2 + (isMobile ? 18 : 24),
      });
    };

    measure();

    const resizeObserver = new ResizeObserver(measure);
    if (stickyRef.current) resizeObserver.observe(stickyRef.current);
    if (titleRef.current) resizeObserver.observe(titleRef.current);
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [isMobile]);

  const { scrollYProgress } = useScroll({
    target: triggerRef,
    offset: ['start start', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, TITLE_SPRING);

  const boxX = useTransform(smoothProgress, [0, 1], [0, layout.targetX], {
    ease: arcXEase,
  });
  const boxY = useTransform(smoothProgress, [0, 1], [0, layout.targetY], {
    ease: arcYEase,
  });
  const boxWidth = useTransform(smoothProgress, [0, 1], [layout.startW, layout.endW], {
    ease: arcScaleEase,
  });
  const boxHeight = useTransform(smoothProgress, [0, 1], [layout.startH, layout.endH], {
    ease: boxHeightEase,
  });
  const titleScale = useTransform(smoothProgress, [0, 1], [1, layout.targetScale], {
    ease: arcScaleEase,
  });
  const borderRadius = useTransform(smoothProgress, [0, 1], [0, layout.endRadius], {
    ease: easeInOut,
  });

  const ambientOpacity = useTransform(smoothProgress, [0, 0.42], [1, 0], {
    ease: easeOut,
  });

  const boxBackground = useTransform(
    smoothProgress,
    [0.4, 0.8],
    ['rgba(0, 0, 0, 1)', 'rgba(255, 255, 255, 1)'],
    { ease: easeInOut }
  );
  const titleColor = useTransform(
    smoothProgress,
    [0.4, 0.8],
    ['#ffffff', '#000000'],
    { ease: easeInOut }
  );
  const boxBorderColor = useTransform(
    smoothProgress,
    [0.2, 0.4],
    ['rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 0.15)'],
    { ease: easeInOut }
  );
  const boxShadow = useTransform(
    smoothProgress,
    [0, 0.4, 0.8],
    [
      '0 0px 0px rgba(0, 0, 0, 0)',
      '0 8px 28px rgba(0, 0, 0, 0.35)',
      '0 10px 30px rgba(0, 0, 0, 0.35)',
    ]
  );

  const subtextOpacity = useTransform(smoothProgress, [0, 0.25], [1, 0], {
    ease: easeOut,
  });
  const subtextY = useTransform(smoothProgress, [0, 0.25], [0, 14], {
    ease: easeOut,
  });
  const eyebrowY = useTransform(smoothProgress, [0, 0.25], [0, -14], {
    ease: easeOut,
  });
  const metaPointerEvents = useTransform(smoothProgress, (p) =>
    p > 0.15 ? 'none' : 'auto'
  );

  const isInteractive = Boolean(to || href);

  const titleContent = to ? (
    <Link to={to} title={`Explore ${title}`}>
      {title}
    </Link>
  ) : href ? (
    <a href={href} target="_blank" rel="noreferrer">
      {title}
    </a>
  ) : (
    title
  );

  return (
    <>
      <div
        ref={triggerRef}
        className="title-scroll-trigger"
        style={{ height: '90vh' }}
        aria-hidden="true"
      />

      <div ref={stickyRef} className="sticky-container">
        <motion.div
          className={`hero-box ${isInteractive ? 'is-link' : ''}`}
          style={{
            x: boxX,
            y: boxY,
            width: boxWidth,
            height: boxHeight,
            borderRadius,
            backgroundColor: boxBackground,
            borderWidth: 1,
            borderStyle: 'solid',
            borderColor: boxBorderColor,
            boxShadow,
          }}
        >
          {showAmbient && (
            <motion.div
              className="hero-box-ambient"
              style={{ opacity: ambientOpacity }}
              aria-hidden="true"
            />
          )}

          <motion.h1
            ref={titleRef}
            className="hero-name"
            style={{ scale: titleScale, color: titleColor }}
          >
            {titleContent}
          </motion.h1>
        </motion.div>

        {eyebrow && (
          <motion.div
            className="hero-eyebrow"
            style={{
              marginBottom: layout.eyebrowOffsetY,
              opacity: subtextOpacity,
              y: eyebrowY,
              pointerEvents: metaPointerEvents,
            }}
          >
            {eyebrow}
          </motion.div>
        )}

        {subtext && (
          <motion.div
            className="hero-subtext"
            style={{
              marginTop: layout.subtextOffsetY,
              opacity: subtextOpacity,
              y: subtextY,
              pointerEvents: metaPointerEvents,
            }}
          >
            {subtext}
          </motion.div>
        )}
      </div>
    </>
  );
};
