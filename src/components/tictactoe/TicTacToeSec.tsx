import { useScroll, useSpring, useTransform, motion } from 'framer-motion';
import { useRef } from 'react';
import { PhoneSvg } from '../phoneOutline';
import { SmartVideo } from '../SmartVideo';
import { useViewport } from '../../hooks/ViewPort';
import { useSettledPlayback } from '../../hooks/useSettledPlayback';

export const TicTacToeSec = ({
  videoSrc1,
  videoSrc2,
  eyebrow,
  title,
  description,
  videosOnRight,
}: {
  videosOnRight: boolean;
  videoSrc1: string;
  videoSrc2: string;
  eyebrow: string;
  title: string;
  description: string;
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

  const videoScale = useTransform(smoothProgress, [0.12, 0.38], [0.88, 1]);
  const copyY = useTransform(smoothProgress, [0.05, 0.42], [-48, 0]);
  const phonesY = useTransform(smoothProgress, [0.05, 0.42], [56, 0]);
  const opacity = useTransform(smoothProgress, [0.05, 0.34], [0, 1]);

  const textBlock = (
    <motion.div style={{ y: copyY, opacity }} className="flagship-copy ttt-copy">
      <span className="flagship-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      <p>{description}</p>
    </motion.div>
  );

  const phonesBlock = (
    <motion.div
      style={{ y: phonesY, opacity, scale: videoScale }}
      className={`ttt-phones-pair ${isMobile ? 'mobile' : ''}`}
    >
      <div className="video-div">
        <SmartVideo
          className="phone-video tictactoe"
          width="330"
          src={videoSrc1}
          shouldLoad={shouldLoad}
          isPlaying={isPlaying}
        />
        <PhoneSvg color="silver" width={350} height={678} />
      </div>

      <div className="video-div">
        <SmartVideo
          className="phone-video tictactoe"
          width="310"
          src={videoSrc2}
          shouldLoad={shouldLoad}
          isPlaying={isPlaying}
        />
        <PhoneSvg color="silver" width={330} height={687} />
      </div>
    </motion.div>
  );

  return (
    <div
      ref={containerRef}
      className={`ttt-row ${!videosOnRight ? 'flip' : ''} ${isMobile ? 'mobile' : ''}`}
    >
      {videosOnRight || isMobile ? (
        <>
          {textBlock}
          {phonesBlock}
        </>
      ) : (
        <>
          {phonesBlock}
          {textBlock}
        </>
      )}
    </div>
  );
};
