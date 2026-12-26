import React, { useState } from 'react';
import { ROAD_TO_LONDON } from '../data/site.js';
import { resolvePublicAssetUrl } from '../utils/media.js';

/**
 * Physical spine-lit book cover showcase.
 * Loads the real cover photograph at `src`; if missing, renders a linen-bound
 * hardcover fallback with subtle directional spine lighting and cloth crease shadow.
 */
export function BookCover({
  src,
  alt,
  title = ROAD_TO_LONDON.shortTitle,
  subtitle = 'A Thrilling Travelogue!',
  author = ROAD_TO_LONDON.authorCoverCredit,
  showExpeditionMeta = true,
  spineLit = true,
  loading = 'lazy',
  className = '',
}) {
  const [failed, setFailed] = useState(!src);
  const resolvedSrc = resolvePublicAssetUrl(src);

  return (
    <div className={`book-cover-wrap ${spineLit ? 'book-cover-wrap--spine-lit' : ''} ${className}`}>
      <div className="book-cover-frame">
        {!failed && resolvedSrc ? (
          <img
            src={resolvedSrc}
            alt={alt || title}
            className="book-cover-frame__img"
            width="374"
            height="534"
            loading={loading}
            decoding="async"
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="linen-cover-fallback" role="img" aria-label={alt || title}>
            <div>
              <div className="linen-cover-fallback__kicker">BENGALURU — LONDON</div>
              <div className="linen-cover-fallback__rule" />
              <div className="linen-cover-fallback__title">{title}</div>
              {subtitle && <div className="linen-cover-fallback__sub">{subtitle}</div>}
            </div>

            <div>
              <div className="linen-cover-fallback__rule" />
              <div className="linen-cover-fallback__author">{author}</div>
              {showExpeditionMeta && (
                <div className="linen-cover-fallback__badge">
                  75 Days · 19,354 km · 20 Countries
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tactile spine crease highlight & warm directional cover lighting */}
        {spineLit && <div className="book-spine-light" aria-hidden="true" />}
      </div>
    </div>
  );
}
