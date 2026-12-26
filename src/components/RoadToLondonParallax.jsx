import React, { useEffect, useRef } from 'react';
import { resolvePublicAssetUrl } from '../utils/media.js';
import { usePrefersReducedMotion } from '../hooks/useEditorialReveal.js';

/**
 * Seamless pure-2D watercolor artwork plane for the integrated /road-to-london hero.
 * - Sits directly on the continuous woven-linen page (no card, no border, no squircle box)
 * - Scroll parallax tied to the enclosing .rtl-hero: translateY(0 -> +28px) & scale(1.03 -> 1.00)
 * - Fine-pointer desktop drift: +/-10px X, +/-6px Y with 0.08 exponential damping
 * - Night Mode ([data-theme="dark"]): twilight grading + amber glow locked inside the exact
 *   1672x941 artwork box onto Big Ben's clock dial (81.9%, 38.3%) & lantern spire (82.9%, 16.5%)
 * - Zero WebGL, zero external animation libraries, honors prefers-reduced-motion.
 */
export function RoadToLondonParallax({
  containerRef,
  imagePath = 'images/rightsection-roadtolondon.webp',
  alt = 'Watercolor illustration of the white Volkswagen Tiguan SUV driving toward Elizabeth Tower (Big Ben) across Westminster Bridge',
}) {
  const moverRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const src = resolvePublicAssetUrl(imagePath);

  useEffect(() => {
    const mover = moverRef.current;
    const host = containerRef?.current ?? mover?.parentElement;
    if (!mover || !host) return undefined;

    if (reducedMotion) {
      mover.style.transform = '';
      return undefined;
    }

    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches ?? false;
    let targetProgress = 0; // 0 (hero top aligned) -> 1 (hero scrolled past top)
    let smoothProgress = 0;
    let targetPX = 0;
    let targetPY = 0;
    let smoothPX = 0;
    let smoothPY = 0;
    let isVisible = true;
    let rafId = null;
    let lastNow = performance.now();

    const computeScrollTarget = () => {
      const rect = host.getBoundingClientRect();
      const travel = Math.max(rect.height, 1);
      targetProgress = Math.max(0, Math.min(1, -rect.top / travel));
    };

    const applyTransform = (progress, px, py) => {
      const scrollY = progress * 28; // 0px -> +28px
      const scale = 1.03 - progress * 0.03; // 1.03 -> 1.00
      mover.style.transform = `translate3d(${px.toFixed(2)}px, ${(scrollY + py).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    };

    const tick = (now) => {
      if (!isVisible || document.hidden) {
        rafId = null;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001));
      lastNow = now;
      // Frame-rate-independent damping equivalent to 0.08 per 60Hz frame
      const damp = 1 - Math.pow(1 - 0.08, dt * 60);

      smoothProgress += (targetProgress - smoothProgress) * damp;
      smoothPX += (targetPX - smoothPX) * damp;
      smoothPY += (targetPY - smoothPY) * damp;

      applyTransform(smoothProgress, smoothPX, smoothPY);

      const settled =
        Math.abs(targetProgress - smoothProgress) < 0.0006 &&
        Math.abs(targetPX - smoothPX) < 0.03 &&
        Math.abs(targetPY - smoothPY) < 0.03;

      if (settled) {
        smoothProgress = targetProgress;
        smoothPX = targetPX;
        smoothPY = targetPY;
        applyTransform(smoothProgress, smoothPX, smoothPY);
        rafId = null;
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    const wakeLoop = () => {
      if (rafId === null && isVisible && !document.hidden) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      computeScrollTarget();
      wakeLoop();
    };

    const onPointerMove = (e) => {
      if (!isFinePointer) return;
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetPX = Math.max(-1, Math.min(1, nx)) * 10;
      targetPY = Math.max(-1, Math.min(1, ny)) * 6;
      wakeLoop();
    };

    const onPointerLeave = () => {
      targetPX = 0;
      targetPY = 0;
      wakeLoop();
    };

    const onVisibility = () => {
      if (!document.hidden && isVisible) wakeLoop();
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) {
          computeScrollTarget();
          wakeLoop();
        }
      },
      { threshold: 0.01 }
    );
    io.observe(host);

    computeScrollTarget();
    smoothProgress = targetProgress;
    applyTransform(smoothProgress, 0, 0);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    if (isFinePointer) {
      host.addEventListener('pointermove', onPointerMove, { passive: true });
      host.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (isFinePointer) {
        host.removeEventListener('pointermove', onPointerMove);
        host.removeEventListener('pointerleave', onPointerLeave);
      }
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [containerRef, reducedMotion]);

  return (
    <div className="rtl-hero__art-layer">
      <div className="rtl-hero__art-mover" ref={moverRef}>
        <div className="rtl-hero__art-box">
          <img
            src={src}
            alt={alt}
            className="rtl-hero__img"
            width="1672"
            height="941"
            decoding="async"
            fetchPriority="high"
          />
          <div className="rtl-hero__glow" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
