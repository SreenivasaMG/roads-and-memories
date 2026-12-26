import React from 'react';
import { useApp } from '../context/AppContext.jsx';

/**
 * Pure editorial typographic journey ribbon (Bengaluru -> London).
 * Zero vector landmarks or clip-art SVGs: uses crisp inset woven linen,
 * optical typography, coordinate tags, and a single Terracotta milestone node.
 */
export function RouteBanner({ className = '' }) {
  const { lang } = useApp();
  const originCaption = lang === 'en' ? 'ORIGIN · 12.97° N' : 'ಆರಂಭ · 12.97° N';
  const destCaption = lang === 'en' ? 'DESTINATION · 51.50° N' : 'ಗಮ್ಯಸ್ಥಾನ · 51.50° N';

  return (
    <div
      className={`route-ribbon ${className}`}
      aria-label="Bengaluru to London overland journey — 75 Days, 19,354 km, 20 Countries"
    >
      <div className="route-ribbon__endpoint route-ribbon__endpoint--origin">
        <span className="en-eyebrow route-ribbon__caption">{originCaption}</span>
        <strong className="route-ribbon__city en-title">BENGALURU</strong>
        <span className="route-ribbon__landmark en-eyebrow">BANGALORE PALACE</span>
      </div>

      <div className="route-ribbon__spine" aria-hidden="true">
        <div className="route-ribbon__hairline">
          <span className="route-ribbon__end-tick" />
          <span className="route-ribbon__rule" />
          <span className="route-ribbon__dot" />
          <span className="route-ribbon__rule" />
          <span className="route-ribbon__end-tick route-ribbon__end-tick--dest" />
        </div>
        <span className="en-eyebrow en-eyebrow--accent route-ribbon__stats">
          75 DAYS · 19,354 KM · 20 COUNTRIES
        </span>
      </div>

      <div className="route-ribbon__endpoint route-ribbon__endpoint--dest">
        <span className="en-eyebrow route-ribbon__caption">{destCaption}</span>
        <strong className="route-ribbon__city en-title">LONDON</strong>
        <span className="route-ribbon__landmark en-eyebrow">BIG BEN &amp; WESTMINSTER</span>
      </div>
    </div>
  );
}
