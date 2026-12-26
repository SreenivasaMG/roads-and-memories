import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext.jsx';

/**
 * Accessible pure-2D editorial image lightbox.
 * - Supports Escape to close, ArrowLeft / ArrowRight to step between images
 * - Displays image caption & index counter (`1 / N`)
 * - Pauses Lenis smooth scroll cleanly while open & restores focus on close
 */
export function ImageLightbox({ images, activeIndex, onClose, onNavigate, closeLabel = 'Close', prevLabel = 'Previous', nextLabel = 'Next' }) {
  const { pauseScroll } = useApp();
  const closeBtnRef = useRef(null);
  const returnFocusRef = useRef(null);
  const isOpen = Array.isArray(images) && activeIndex !== null && images[activeIndex];

  useEffect(() => {
    if (!isOpen) return undefined;

    returnFocusRef.current = document.activeElement;
    closeBtnRef.current?.focus();
    pauseScroll(true);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' && images.length > 1) {
        e.preventDefault();
        onNavigate((activeIndex + 1) % images.length);
      } else if (e.key === 'ArrowLeft' && images.length > 1) {
        e.preventDefault();
        onNavigate((activeIndex - 1 + images.length) % images.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      pauseScroll(false);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      if (returnFocusRef.current && typeof returnFocusRef.current.focus === 'function') {
        returnFocusRef.current.focus();
      }
    };
  }, [isOpen, activeIndex, images, onClose, onNavigate, pauseScroll]);

  if (!isOpen) return null;

  const current = images[activeIndex];

  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={current.alt || current.caption || 'Image preview'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="lightbox-frame">
        <div className="lightbox-topbar">
          <span className="en-eyebrow">
            {activeIndex + 1} / {images.length}
          </span>
          <button
            ref={closeBtnRef}
            type="button"
            className="ctrl-pill"
            onClick={onClose}
            aria-label={closeLabel}
          >
            {closeLabel} ✕
          </button>
        </div>

        <figure className="lightbox-figure">
          <img src={current.src} alt={current.alt || current.caption || ''} className="lightbox-img" decoding="async" />
          {current.caption && <figcaption className="lightbox-caption">{current.caption}</figcaption>}
        </figure>

        {images.length > 1 && (
          <div className="lightbox-nav">
            <button
              type="button"
              className="ctrl-pill"
              onClick={() => onNavigate((activeIndex - 1 + images.length) % images.length)}
              aria-label={prevLabel}
            >
              ← {prevLabel}
            </button>
            <button
              type="button"
              className="ctrl-pill"
              onClick={() => onNavigate((activeIndex + 1) % images.length)}
              aria-label={nextLabel}
            >
              {nextLabel} →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
