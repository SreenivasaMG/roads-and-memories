import React, { useState } from 'react';
import { resolvePublicAssetUrl } from '../utils/media.js';

/**
 * Editorial author portrait frame:
 * Renders real raster photograph once `src` is provided; while blank,
 * renders a refined print-book typographic monogram plate on warm linen (zero vector clip-art).
 */
export function EditorialPortraitFrame({
  src,
  alt,
  monogram = 'ಅ',
  caption,
  size = 'md',
}) {
  const [failed, setFailed] = useState(false);
  const resolved = resolvePublicAssetUrl(src);

  if (resolved && !failed) {
    return (
      <figure className={`author-portrait author-portrait--${size}`}>
        <img
          src={resolved}
          alt={alt}
          className="author-portrait__img"
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      </figure>
    );
  }

  return (
    <div className={`author-monogram author-monogram--${size}`} aria-hidden="true">
      <span className="author-monogram__glyph">{monogram}</span>
      <span className="author-monogram__rule" />
      {caption && <span className="en-eyebrow author-monogram__cap">{caption}</span>}
    </div>
  );
}
