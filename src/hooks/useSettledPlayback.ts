import { useEffect, useRef, useState, type RefObject } from 'react';
import { useInView, type MotionValue } from 'framer-motion';

/**
 * Keeps a video paused on its static first frame while the section is scrolling
 * or spring-animating, and only enables playback once motion has settled in view.
 */
export const useSettledPlayback = (
  containerRef: RefObject<HTMLElement | null>,
  progress: MotionValue<number>,
  options?: {
    /** Progress threshold where the video has reached its final scale/position */
    minSettledProgress?: number;
    /** Quiet time (ms) after motion stops before starting playback */
    settleDelayMs?: number;
  }
) => {
  const minSettledProgress = options?.minSettledProgress ?? 0.3;
  const settleDelayMs = options?.settleDelayMs ?? 160;

  const isNear = useInView(containerRef, { margin: '800px 0px', once: true });
  const isInView = useInView(containerRef, { amount: 0.45 });

  const [isSettled, setIsSettled] = useState(false);
  const lastProgressRef = useRef<number>(progress.get());
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const clearTimer = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const scheduleSettle = () => {
      clearTimer();
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        if (progress.get() >= minSettledProgress) {
          setIsSettled(true);
        }
      }, settleDelayMs);
    };

    if (!isInView) {
      clearTimer();
      return;
    }

    // Check right away in case the user landed here with motion already stopped
    scheduleSettle();

    const unsubscribe = progress.on('change', (latest) => {
      const delta = Math.abs(latest - lastProgressRef.current);
      lastProgressRef.current = latest;

      if (delta > 0.0008) {
        setIsSettled(false);
        scheduleSettle();
      }
    });

    return () => {
      clearTimer();
      unsubscribe();
      setIsSettled(false);
    };
  }, [isInView, progress, minSettledProgress, settleDelayMs]);

  return {
    shouldLoad: isNear,
    isPlaying: isInView && isSettled,
  };
};
