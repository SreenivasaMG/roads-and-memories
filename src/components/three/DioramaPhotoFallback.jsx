import React from 'react';
import { resolvePublicAssetUrl } from '../../utils/media.js';

/**
 * Pure sunlit linen + real raster photograph fallback (zero decorative vector landscapes).
 * Shown instantaneously on frame 1 before Three.js mounts cleanly, or when WebGL is disabled / reduced motion is active.
 */
export function DioramaPhotoFallback({
  theme = 'light',
  imagePath = 'images/stories/kailas/Kailasa.jpeg',
  caption = 'Driving the Dream... Road to London · 75 Days · 19,354 km · 20 Countries',
  label = 'Chakrakshara expedition visual preview',
  variant = 'hero',
}) {
  const src = resolvePublicAssetUrl(imagePath);

  return (
    <div
      className={`diorama-photo-fallback diorama-photo-fallback--${variant} diorama-photo-fallback--${theme}`}
      role="img"
      aria-label={label}
    >
      <div className="diorama-photo-fallback__card">
        <img
          src={src}
          alt={label}
          className="diorama-photo-fallback__img"
          loading="eager"
          decoding="async"
        />
        <div className="diorama-photo-fallback__caption en-eyebrow">{caption}</div>
      </div>
    </div>
  );
}
