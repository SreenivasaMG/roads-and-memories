import React, { useRef } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { roadToLondon } from '../data/roadToLondon.js';
import { books } from '../data/books.js';
import { localizeItem } from '../utils/i18n.js';
import { resolvePublicAssetUrl } from '../utils/media.js';
import { BookCover } from '../components/BookCover.jsx';
import { CommentsList } from '../components/CommentsList.jsx';
import { EditorialDivider } from '../components/EditorialDivider.jsx';
import { RevealBlock } from '../components/RevealBlock.jsx';
import { RoadToLondonParallax } from '../components/RoadToLondonParallax.jsx';
import { RouteBanner } from '../components/RouteBanner.jsx';
import { ExternalIcon } from '../components/EditorialIcons.jsx';

export function RoadToLondonPage() {
  const { lang, ui } = useApp();
  const heroRef = useRef(null);
  const flagshipBook = books.find((b) => b.id === roadToLondon.id);
  const bookCopy = flagshipBook
    ? localizeItem(flagshipBook, ['title', 'excerpt'], lang).data
    : null;

  const hasGallery = Array.isArray(roadToLondon.gallery) && roadToLondon.gallery.length > 0;
  const hasItinerary = Array.isArray(roadToLondon.itinerary) && roadToLondon.itinerary.length > 0;
  const hasExcerpts = Array.isArray(roadToLondon.excerpts) && roadToLondon.excerpts.length > 0;

  const handleJumpToDetails = (e) => {
    e.preventDefault();
    const target = document.getElementById('book-details');
    if (!target) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <>
      <section className="rtl-hero" ref={heroRef}>
        <div className="container rtl-hero__inner">
          <div className="rtl-hero__content reveal-hero">
            <span className={lang === 'en' ? 'en-eyebrow en-eyebrow--accent' : 'meta-label meta-label--accent'}>
              {ui.roadPage.heroEyebrow}
            </span>
            <h1 className={lang === 'en' ? 'rtl-hero__title en-title' : 'rtl-hero__title'}>
              {ui.roadPage.heroTitle}
            </h1>
            <p className="rtl-hero__book-subtitle">{ui.roadPage.heroBookSubtitle}</p>
            <p className="rtl-hero__lead">{ui.roadPage.subtitle}</p>
            <div className="rtl-hero__actions">
              <a
                href={roadToLondon.amazonUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-editorial"
              >
                <span>{ui.flagship.buyAmazon}</span>
                <ExternalIcon />
              </a>
              <a
                href="#book-details"
                className="btn-editorial btn-editorial--outline"
                onClick={handleJumpToDetails}
              >
                <span>{ui.roadPage.jumpToDetails}</span>
              </a>
            </div>
          </div>
        </div>

        <RoadToLondonParallax
          containerRef={heroRef}
          imagePath="images/rightsection-roadtolondon.webp"
          alt={ui.hero.dioramaLabel}
        />
      </section>

      {/* Pure Editorial Typographic Journey Ribbon (Bengaluru -> London) */}
      <section className="rtl-route-section">
        <div className="container">
          <RouteBanner className="rtl-route-ribbon" />
        </div>
      </section>

      <div className="container">
        <EditorialDivider />
      </div>

      <section className="section--compact" id="book-details">
        <div className="container flagship-spread">
          <RevealBlock>
            <BookCover
              src={roadToLondon.coverPath}
              alt={roadToLondon.fullTitle}
              title={roadToLondon.shortTitle}
              subtitle="A Thrilling Travelogue!"
              author={roadToLondon.authorCoverCredit}
              spineLit
            />
          </RevealBlock>

          <RevealBlock delay={100} className="flagship-info">
            <span className="meta-label">{ui.roadPage.biblioHeading}</span>
            <h2 className="flagship-info__title">{roadToLondon.fullTitle}</h2>
            {bookCopy?.excerpt && <p className="flagship-info__desc">{bookCopy.excerpt}</p>}

            <div className="stats-ledger">
              <div className="stats-ledger__cell">
                <span className="stats-ledger__value">{roadToLondon.expedition.days}</span>
                <span className="stats-ledger__label">{ui.flagship.days}</span>
              </div>
              <div className="stats-ledger__cell">
                <span className="stats-ledger__value">{roadToLondon.expedition.kilometres}</span>
                <span className="stats-ledger__label">{ui.flagship.kilometres}</span>
              </div>
              <div className="stats-ledger__cell">
                <span className="stats-ledger__value">{roadToLondon.expedition.countries}</span>
                <span className="stats-ledger__label">{ui.flagship.countries}</span>
              </div>
              <div className="stats-ledger__cell">
                <span className="stats-ledger__value">{roadToLondon.pages}</span>
                <span className="stats-ledger__label">{ui.flagship.pagesLabel}</span>
              </div>
            </div>

            <dl className="biblio-grid">
              <div className="biblio-item">
                <dt>{ui.flagship.fullNameLabel}</dt>
                <dd>{roadToLondon.authorFullName}</dd>
              </div>
              <div className="biblio-item">
                <dt>{ui.flagship.creditLabel}</dt>
                <dd>{roadToLondon.authorCoverCredit}</dd>
              </div>
              <div className="biblio-item">
                <dt>{ui.flagship.publisherLabel}</dt>
                <dd>{roadToLondon.publisher}</dd>
              </div>
              <div className="biblio-item">
                <dt>{ui.flagship.publishedLabel}</dt>
                <dd>{ui.flagship.publishedValue}</dd>
              </div>
              <div className="biblio-item">
                <dt>{ui.flagship.pagesLabel}</dt>
                <dd>{roadToLondon.pages}</dd>
              </div>
              <div className="biblio-item">
                <dt>{ui.flagship.isbnLabel}</dt>
                <dd>{roadToLondon.isbn}</dd>
              </div>
              <div className="biblio-item">
                <dt>{ui.flagship.costLabel}</dt>
                <dd>{ui.flagship.costValue}</dd>
              </div>
              <div className="biblio-item">
                <dt>{ui.flagship.route}</dt>
                <dd>{ui.flagship.routeValue}</dd>
              </div>
              <div className="biblio-item">
                <dt>{ui.flagship.vehicleLabel}</dt>
                <dd>{ui.flagship.vehicleValue}</dd>
              </div>
            </dl>

            <div className="flagship-actions">
              <a
                href={roadToLondon.amazonUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-editorial"
              >
                <span>{ui.flagship.buyAmazon}</span>
                <ExternalIcon />
              </a>
            </div>

            <div className="archival-note">
              <strong>{ui.roadPage.vehicleHeading}: </strong>
              {ui.roadPage.vehicleBody}
            </div>
            <p className="archival-note">{ui.flagship.transparencyNote}</p>

            <CommentsList comments={flagshipBook?.comments} />
          </RevealBlock>
        </div>
      </section>

      {/* Extensible AUTHOR_TODO Sections (hidden cleanly while empty) */}
      {hasItinerary && (
        <section className="section--compact">
          <div className="container">
            <EditorialDivider />
            <div className="rtl-itinerary-list">
              {roadToLondon.itinerary.map((stop, idx) => (
                <div key={idx} className="rtl-itinerary-item">
                  <span className="en-eyebrow en-eyebrow--accent">
                    DAY {stop.day} · {stop.country}
                  </span>
                  <h3>{stop.city}</h3>
                  <p>{lang === 'en' ? (stop.noteEn || stop.noteKn) : stop.noteKn}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {hasExcerpts && (
        <section className="section--compact">
          <div className="container--narrow">
            <EditorialDivider />
            {roadToLondon.excerpts.map((ex, idx) => (
              <blockquote key={idx} className="reader-quote">
                {(lang === 'en' ? (ex.titleEn || ex.titleKn) : ex.titleKn) && (
                  <p>
                    <strong>{lang === 'en' ? (ex.titleEn || ex.titleKn) : ex.titleKn}</strong>
                  </p>
                )}
                <p>{lang === 'en' ? (ex.textEn || ex.textKn) : ex.textKn}</p>
              </blockquote>
            ))}
          </div>
        </section>
      )}

      {hasGallery && (
        <section className="section--compact">
          <div className="container">
            <EditorialDivider />
            <div className="rtl-gallery-grid">
              {roadToLondon.gallery.map((photo, idx) => {
                const src = resolvePublicAssetUrl(photo.src);
                const cap = lang === 'en' ? (photo.captionEn || photo.captionKn) : photo.captionKn;
                return (
                  <figure key={idx} className="reader-inline-figure">
                    <img src={src} alt={cap || photo.location || ''} loading="lazy" decoding="async" />
                    {(cap || photo.location) && (
                      <figcaption>{[cap, photo.location].filter(Boolean).join(' · ')}</figcaption>
                    )}
                  </figure>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
