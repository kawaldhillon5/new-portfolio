import { useScroll, useSpring, useTransform, motion } from 'framer-motion';
import { useRef } from 'react';
import { PhoneSvg } from '../phoneOutline';
import { SmartVideo } from '../SmartVideo';
import { useViewport } from '../../hooks/ViewPort';
import { useSettledPlayback } from '../../hooks/useSettledPlayback';

export const CaliberSec = ({
  videoSrc,
  eyebrow,
  title,
  description,
  videoOnRight,
}: {
  videoSrc: string;
  eyebrow: string;
  title: string;
  description: string;
  videoOnRight: boolean;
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
    minSettledProgress: 0.34,
    settleDelayMs: 160,
  });

  const videoScale = useTransform(smoothProgress, [0.12, 0.38], [0.86, 1]);
  const textY = useTransform(smoothProgress, [0.05, 0.42], [-48, 0]);
  const visualY = useTransform(smoothProgress, [0.05, 0.42], [56, 0]);
  const opacity = useTransform(smoothProgress, [0.05, 0.34], [0, 1]);

  const textBlock = (
    <motion.div style={{ y: textY, opacity }} className="flagship-copy">
      <span className="flagship-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      <p>{description}</p>
    </motion.div>
  );

  const videoBlock = (
    <motion.div
      style={{ y: visualY, opacity, scale: videoScale }}
      className="caliber-phone-stage"
    >
      <div className="video-div">
        <SmartVideo
          className="phone-video"
          width="356"
          src={videoSrc}
          shouldLoad={shouldLoad}
          isPlaying={isPlaying}
        />
        <PhoneSvg color="silver" width={380} height={810} />
      </div>
    </motion.div>
  );

  return (
    <div ref={containerRef} className={`caliber-row ${isMobile ? 'mobile' : ''}`}>
      {videoOnRight || isMobile ? (
        <>
          {textBlock}
          {videoBlock}
        </>
      ) : (
        <>
          {videoBlock}
          {textBlock}
        </>
      )}
    </div>
  );
};
