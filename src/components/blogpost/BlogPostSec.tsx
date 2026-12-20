import { useScroll, useSpring, useTransform, motion } from 'framer-motion';
import { useRef } from 'react';
import { useViewport } from '../../hooks/ViewPort';
import { PhoneSvg } from '../phoneOutline';
import { SmartVideo } from '../SmartVideo';
import { useSettledPlayback } from '../../hooks/useSettledPlayback';

export const BlogPostSec = ({
  videoSrc,
  eyebrow,
  title,
  description,
  slideFromLeft,
}: {
  videoSrc: string;
  eyebrow: string;
  title: string;
  description: string;
  slideFromLeft: boolean;
}) => {
  const { isMobile } = useViewport();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 30,
    restDelta: 0.001,
  });

  const { shouldLoad, isPlaying } = useSettledPlayback(containerRef, smoothProgress, {
    minSettledProgress: 0.36,
    settleDelayMs: 160,
  });

  const videoScale = useTransform(smoothProgress, [0.14, 0.38], [0.9, 1]);
  const copyY = useTransform(smoothProgress, [0.05, 0.42], [-42, 0]);
  const videoY = useTransform(smoothProgress, [0.05, 0.42], [48, 0]);
  const videoX = useTransform(
    smoothProgress,
    [0.05, 0.42],
    [slideFromLeft ? -56 : 56, 0]
  );
  const opacity = useTransform(smoothProgress, [0.05, 0.34], [0, 1]);

  return (
    <div ref={containerRef} className="blogpost-beat">
      <motion.div style={{ y: copyY, opacity }} className="flagship-copy blogpost-copy">
        <span className="flagship-eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </motion.div>

      {isMobile ? (
        <motion.div
          style={{ y: videoY, opacity, scale: videoScale }}
          className="video-div mobile"
        >
          <SmartVideo
            className="phone-video"
            width="354"
            src={videoSrc}
            shouldLoad={shouldLoad}
            isPlaying={isPlaying}
          />
          <PhoneSvg color="silver" width={380} height={800} />
        </motion.div>
      ) : (
        <motion.div
          style={{ x: videoX, opacity, scale: videoScale }}
          className="blogpost-video-frame"
        >
          <SmartVideo
            className="desktop-video"
            src={videoSrc}
            shouldLoad={shouldLoad}
            isPlaying={isPlaying}
          />
        </motion.div>
      )}
    </div>
  );
};
