import { useEffect } from 'react';

/**
 * Mobile Optimizer - handles viewport meta and mobile-specific optimizations
 */
export function MobileOptimizer() {
  useEffect(() => {
    // Prevent pull-to-refresh on mobile
    let startY = 0;
    const preventDefault = (e: TouchEvent) => {
      if (e.touches.length > 1) return;
      
      const scrollY = window.scrollY;
      const touch = e.touches[0];
      
      if (scrollY === 0 && touch.clientY > startY) {
        e.preventDefault();
      }
    };

    const touchStart = (e: TouchEvent) => {
      startY = e.touches[0].clientY;
    };

    document.addEventListener('touchstart', touchStart, { passive: true });
    document.addEventListener('touchmove', preventDefault, { passive: false });

    return () => {
      document.removeEventListener('touchstart', touchStart);
      document.removeEventListener('touchmove', preventDefault);
    };
  }, []);

  // Hide address bar on mobile after scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        window.scrollTo(0, 0);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return null;
}
