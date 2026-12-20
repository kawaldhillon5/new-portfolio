import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useLenis } from 'lenis/react';

// Remembers the user's homepage scroll position across route transitions
let savedHomeScrollY = 0;

export const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  const pathnameRef = useRef(pathname);
  const isRestoringRef = useRef(false);

  const lenis = useLenis((instance) => {
    if (pathnameRef.current === '/' && !isRestoringRef.current) {
      savedHomeScrollY = instance.scroll;
    }
  });

  useLayoutEffect(() => {
    const prevPath = pathnameRef.current;
    pathnameRef.current = pathname;

    if (pathname === '/') {
      if (prevPath !== '/') {
        isRestoringRef.current = true;
      }
      const targetY = savedHomeScrollY;
      const raf1 = window.requestAnimationFrame(() => {
        if (lenis) {
          lenis.resize();
          lenis.scrollTo(targetY, { immediate: true });
        }
        window.scrollTo(0, targetY);
        isRestoringRef.current = false;
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        isRestoringRef.current = false;
      };
    }

    isRestoringRef.current = false;
    if (hash) {
      const targetId = hash.slice(1);
      const raf = window.requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) {
          if (lenis) {
            lenis.resize();
            lenis.scrollTo(el, { offset: -96 });
          } else {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      });
      return () => window.cancelAnimationFrame(raf);
    }

    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    }
    window.scrollTo(0, 0);
  }, [pathname, hash, lenis]);

  return null;
};
