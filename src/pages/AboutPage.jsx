import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { ROAD_TO_LONDON, SITE, SITE_IDENTITY } from '../data/site.js';
import { localizeItem } from '../utils/i18n.js';
import { EditorialDivider } from '../components/EditorialDivider.jsx';
import { EditorialPortraitFrame } from '../components/EditorialPortraitFrame.jsx';
import { RevealBlock } from '../components/RevealBlock.jsx';
import { ArrowRightIcon } from '../components/EditorialIcons.jsx';

/**
 * `/about` — Author & Publication Colophon.
 * Renders real portrait photo & biography paragraphs when supplied in `src/data/site.js`;
 * displays dignified pure-typography monogram plate + verified facts while AUTHOR_TODO slots are blank.
 */
export function AboutPage() {
  const { lang, ui } = useApp();
  const authorLoc = localizeItem(SITE.author, ['name', 'subtitle', 'intro', 'biography'], lang).data;
  const bioParagraphs = Array.isArray(authorLoc.biography)
    ? authorLoc.biography.filter((p) => typeof p === 'string' && p.trim().length > 0)
    : [];

  return (
    <section className="section--compact">
      <div className="container--narrow">
        <div className="section-header reveal-hero">
          <span className="en-eyebrow en-eyebrow--accent">{ui.author.eyebrow}</span>
          <h1 className="section-title">{authorLoc.name}</h1>
          <p className="section-subtitle">{authorLoc.subtitle}</p>
        </div>

        <RevealBlock className="author-note-card">
          <div className="author-profile-spread">
            <EditorialPortraitFrame
              src={SITE.author.photo}
              alt={authorLoc.name}
              monogram="ಅ"
              caption={SITE_IDENTITY.titleEn}
              size="lg"
            />

            <div className="author-profile-spread__copy">
              {authorLoc.intro && (
                <p className="author-intro-panel__body" style={{ fontSize: '1.08rem' }}>
                  {authorLoc.intro}
                </p>
              )}

              {bioParagraphs.length > 0 && (
                <div className="reading-prose" style={{ marginTop: '1.35rem' }}>
                  {bioParagraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              )}

              <dl className="biblio-grid" style={{ marginTop: '1.5rem' }}>
                <div className="biblio-item">
                  <dt>{ui.author.nameLabel}</dt>
                  <dd>{SITE_IDENTITY.authorFullName}</dd>
                </div>
                <div className="biblio-item">
                  <dt>{ui.author.coverCreditLabel}</dt>
                  <dd>{SITE_IDENTITY.authorCoverCredit}</dd>
                </div>
                <div className="biblio-item">
                  <dt>{ui.author.publisherLabel}</dt>
                  <dd>{SITE_IDENTITY.publisher}</dd>
                </div>
                <div className="biblio-item">
                  <dt>{ui.author.flagshipLabel}</dt>
                  <dd>{ROAD_TO_LONDON.shortTitle}</dd>
                </div>
              </dl>

              <div className="flagship-actions" style={{ marginTop: '1.75rem' }}>
                <Link to="/road-to-london" className="btn-editorial">
                  <span>{ui.nav.roadToLondon}</span>
                  <ArrowRightIcon />
                </Link>
                <Link to="/stories?tab=books" className="link-editorial">
                  {ui.nav.books}
                </Link>
                <Link to="/contact" className="link-editorial">
                  {ui.nav.contact}
                </Link>
              </div>
            </div>
          </div>
        </RevealBlock>

        <EditorialDivider />
      </div>
    </section>
  );
}
