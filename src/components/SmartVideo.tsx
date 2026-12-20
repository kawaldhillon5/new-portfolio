import { useEffect, useRef } from 'react';

interface SmartVideoProps {
  src: string;
  shouldLoad: boolean;
  isPlaying: boolean;
  className?: string;
  width?: number | string;
}

export const SmartVideo = ({
  src,
  shouldLoad,
  isPlaying,
  className,
  width,
}: SmartVideoProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldLoad) return;

    if (isPlaying) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [shouldLoad, isPlaying, src]);

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    // Nudge past 0.0s so every browser reliably paints the static first frame while paused
    if (video && video.currentTime === 0) {
      video.currentTime = 0.01;
    }
  };

  return (
    <video
      ref={videoRef}
      className={className}
      width={width}
      src={shouldLoad ? src : undefined}
      preload={shouldLoad ? 'auto' : 'none'}
      onLoadedMetadata={handleLoadedMetadata}
      loop
      muted
      playsInline
    />
  );
};
