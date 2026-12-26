import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { ArrowRightIcon } from '../components/EditorialIcons.jsx';

/**
 * Editorial 404 page preserving the warm linen journal aesthetic (zero decorative vector SVGs).
 */
export function NotFoundPage() {
  const { ui } = useApp();

  return (
    <section className="section">
      <div className="container--narrow not-found-frame">
        <span className="not-found-numeral en-title" aria-hidden="true">
          404
        </span>
        <span className="en-eyebrow en-eyebrow--accent">{ui.notFound.eyebrow}</span>
        <h1 className="section-title">{ui.notFound.title}</h1>
        <p className="section-subtitle" style={{ textAlign: 'center' }}>
          {ui.notFound.body}
        </p>
        <div className="flagship-actions" style={{ justifyContent: 'center', marginTop: '0.75rem' }}>
          <Link to="/" className="btn-editorial">
            <span>{ui.notFound.goHome}</span>
            <ArrowRightIcon />
          </Link>
          <Link to="/stories" className="btn-editorial btn-editorial--outline">
            <span>{ui.notFound.goStories}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
