import React from 'react';

/**
 * Quiet typographic book ornament section divider (zero vector illustrations).
 */
export function EditorialDivider({ className = '' }) {
  return (
    <div className={`editorial-divider ${className}`} role="separator" aria-hidden="true">
      <span className="editorial-divider__rule" />
      <span className="editorial-divider__ornament">✦</span>
      <span className="editorial-divider__rule" />
    </div>
  );
}
