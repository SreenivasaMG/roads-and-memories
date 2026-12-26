import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { stories } from '../data/stories/index.js';
import { localizeItem } from '../utils/i18n.js';
import { resolvePublicAssetUrl } from '../utils/media.js';
import {
  buildSeriesMetaMap,
  getStoryNavigation,
  isRecentStory,
  parseStoryBody,
  resolveStoryById,
  splitInlineBold,
} from '../utils/journal.js';
import { CommentsList } from '../components/CommentsList.jsx';
import { EditorialDivider } from '../components/EditorialDivider.jsx';
import { EmptyFolio } from '../components/EmptyFolio.jsx';
import { UntranslatedNotice } from '../components/UntranslatedNotice.jsx';
import { ImageLightbox } from '../components/ImageLightbox.jsx';

const FONT_SIZE_KEY = 'aksharayana-reader-size';
const FONT_SCALES = {
  sm: { label: 'A-', knSize: '17.5px', enSize: '16px' },
  md: { label: 'A', knSize: '19px', enSize: '17.5px' },
  lg: { label: 'A+', knSize: '21.5px', enSize: '19.5px' },
};

function readInitialFontScale() {
  try {
    const val = localStorage.getItem(FONT_SIZE_KEY);
    return val && FONT_SCALES[val] ? val : 'md';
  } catch {
    return 'md';
  }
}

function InlineRichText({ text }) {
  const tokens = splitInlineBold(text);
  return tokens.map((tok, i) =>
    tok.bold ? <strong key={i}>{tok.text}</strong> : <React.Fragment key={i}>{tok.text}</React.Fragment>
  );
}

/**
 * Distraction-free `/stories/:id` Reading Room (100% pure 2D HTML/CSS, ZERO WebGL).
 * - 720–780px reading measure, 2px Terracotta scroll progress hairline
 * - A- / A / A+ font-size controls persisted in localStorage
 * - Auto-generated collapsible Table of Contents (excludes redundant metadata headers)
 * - Clean rendering of `__IMAGE__:`, `**heading**`, inline `**bold**`, `---`, `- ` bullets, `1. ` lists
 * - Accessible image lightbox (Escape / Left / Right arrows / cleaned captions)
 * - Display-only curated comments & "ಮುಂದಿನ ಪಯಣ / Continue the Journey" chapter nav
 */
export function StoryDetailPage() {
  const { id } = useParams();
  const { lang, ui } = useApp();
  const articleRef = useRef(null);
  const [fontScale, setFontScale] = useState(readInitialFontScale);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [tocOpen, setTocOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const story = useMemo(() => resolveStoryById(stories, id), [id]);

  useEffect(() => {
    try {
      localStorage.setItem(FONT_SIZE_KEY, fontScale);
    } catch {
      // Ignore storage restrictions
    }
  }, [fontScale]);

  useEffect(() => {
    setLightboxIndex(null);
    setTocOpen(false);
  }, [id]);

  // 2px Terracotta reading progress hairline driven smoothly by native scroll
  useEffect(() => {
    if (!story) return undefined;
    let rafId = null;
    const update = () => {
      rafId = null;
      const el = articleRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(rect.height - window.innerHeight * 0.55, 1);
      const passed = Math.max(0, -rect.top);
      setScrollProgress(Math.min(1, passed / total));
    };

    const onScroll = () => {
      if (rafId === null) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [story]);

  const seriesCounts = useMemo(() => buildSeriesMetaMap(stories), []);

  if (!story) {
    return (
      <section className="section--compact">
        <div className="container--narrow">
          <Link to="/stories" className="link-editorial">
            {ui.stories.backToList}
          </Link>
          <div style={{ marginTop: '2rem' }}>
            <EmptyFolio title={ui.stories.notFoundTitle} body={ui.stories.notFoundBody} />
          </div>
        </div>
      </section>
    );
  }

  const { data, hasMissingTranslation } = localizeItem(
    story,
    ['title', 'category', 'excerpt', 'body', 'marginalia', 'seriesTitle', 'location'],
    lang
  );

  const { blocks, toc, images: bodyImages } = parseStoryBody(data.body);
  const heroImageUrl = resolvePublicAssetUrl(story.image);

  const resolvedBodyImages = bodyImages.map((img) => ({
    ...img,
    src: resolvePublicAssetUrl(img.src),
  }));

  // Include hero image first in lightbox deck if present
  const lightboxImages = heroImageUrl
    ? [{ src: heroImageUrl, alt: data.title, caption: data.title }, ...resolvedBodyImages]
    : resolvedBodyImages;
  const bodyImgOffset = heroImageUrl ? 1 : 0;

  const marginaliaItems = Array.isArray(data.marginalia)
    ? data.marginalia.filter(Boolean).map(String)
    : data.marginalia
      ? [String(data.marginalia)]
      : [];

  const totalParts = story.seriesId ? seriesCounts.get(story.seriesId) || 0 : 0;
  const nav = getStoryNavigation(story, stories);
  const currentFontSize = lang === 'en' ? FONT_SCALES[fontScale].enSize : FONT_SCALES[fontScale].knSize;

  return (
    <>
      {/* 2px Terracotta reading progress hairline */}
      <div
        className="reading-progress-bar"
        style={{ transform: `scaleX(${scrollProgress})` }}
        aria-hidden="true"
      />

      <article className="section--compact reader-article" ref={articleRef}>
        <div className="container reader-container">
          <div className="reader-topbar">
            <Link to="/stories" className="link-editorial">
              {ui.stories.backToList}
            </Link>

            <div className="font-scale-controls" role="group" aria-label={ui.stories.fontSizeLabel}>
              {(['sm', 'md', 'lg']).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`font-scale-btn ${fontScale === key ? 'is-active' : ''}`}
                  aria-pressed={fontScale === key}
                  onClick={() => setFontScale(key)}
                >
                  {FONT_SCALES[key].label}
                </button>
              ))}
            </div>
          </div>

          <header className="reader-header">
            <div className="story-badges" style={{ marginBottom: '0.75rem' }}>
              {isRecentStory(story.date) && (
                <span className="badge-terracotta" lang="kn">
                  {ui.stories.newBadge}
                </span>
              )}
              {(story.seriesId || story.part) && (
                <span className="badge-series">
                  {data.seriesTitle ? `${data.seriesTitle} · ` : ''}
                  {ui.stories.partLabel} {story.part || 1}
                  {totalParts > 1 ? ` / ${totalParts}` : ''}
                </span>
              )}
              {data.category && <span className="meta-label">{data.category}</span>}
            </div>

            <h1 className="reader-title">{data.title}</h1>

            <div className="reader-meta">
              {story.date && <span>{story.date}</span>}
              {data.location && <span>{data.location}</span>}
              {story.minutes && (
                <span>
                  {story.minutes} {ui.stories.minutesRead}
                </span>
              )}
            </div>
          </header>

          <UntranslatedNotice show={hasMissingTranslation} />

          {/* Auto-generated collapsible TOC */}
          {toc.length >= 2 && (
            <div className="reader-toc">
              <button
                type="button"
                className="reader-toc__toggle"
                aria-expanded={tocOpen}
                onClick={() => setTocOpen((prev) => !prev)}
              >
                <span className="meta-label">{ui.stories.tocTitle}</span>
                <span>{tocOpen ? '−' : '+'}</span>
              </button>
              {tocOpen && (
                <ol className="reader-toc__list">
                  {toc.map((heading) => (
                    <li
                      key={heading.id}
                      className={heading.level === 3 ? 'reader-toc__subitem' : undefined}
                    >
                      <a
                        href={`#${heading.id}`}
                        onClick={() => setTocOpen(false)}
                      >
                        {heading.text}
                      </a>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}

          {heroImageUrl ? (
            <figure className="reader-hero-figure">
              <button
                type="button"
                className="lightbox-trigger"
                onClick={() => setLightboxIndex(0)}
                aria-label={`${data.title} — expand image`}
              >
                <img
                  src={heroImageUrl}
                  alt={data.title}
                  className="reader-hero-img"
                  loading="eager"
                  decoding="async"
                />
              </button>
            </figure>
          ) : (
            <div className="reader-typo-banner" aria-hidden="true">
              <span className="reader-typo-banner__rule" />
              <span className="reader-typo-banner__glyph">
                {String(data.title || '').trim().charAt(0) || 'ಅ'}
              </span>
              <span className="reader-typo-banner__rule" />
            </div>
          )}

          <div className={`reader-layout ${marginaliaItems.length > 0 ? '' : 'reader-layout--single'}`}>
            <div
              className="reading-prose reader-prose-measure"
              style={{ fontSize: currentFontSize }}
            >
              {/* Inline marginalia panel displayed on mobile/tablet (< 1080px) */}
              {marginaliaItems.length > 0 && (
                <aside className="reader-marginalia-inline" aria-label={ui.stories.marginalia}>
                  <span className="meta-label reader-marginalia__label">{ui.stories.marginalia}</span>
                  {marginaliaItems.map((note, idx) => (
                    <p key={idx}>{note}</p>
                  ))}
                </aside>
              )}

              {blocks.map((block, idx) => {
                if (block.type === 'divider') {
                  return <hr className="reader-divider" key={idx} />;
                }
                if (block.type === 'heading') {
                  const Tag = block.level === 3 ? 'h3' : 'h2';
                  const cls = block.isMetaHeading
                    ? 'reader-meta-heading'
                    : 'reader-section-heading';
                  return (
                    <Tag id={block.id || undefined} className={cls} key={idx}>
                      {block.text}
                    </Tag>
                  );
                }
                if (block.type === 'list') {
                  const ListTag = block.ordered ? 'ol' : 'ul';
                  return (
                    <ListTag className="reader-list" key={idx}>
                      {block.items.map((itemText, liIdx) => (
                        <li key={liIdx}>
                          <InlineRichText text={itemText} />
                        </li>
                      ))}
                    </ListTag>
                  );
                }
                if (block.type === 'quote') {
                  return (
                    <blockquote className="reader-quote" key={idx}>
                      <p>
                        <InlineRichText text={block.text} />
                      </p>
                      {block.attribution && <cite>— {block.attribution}</cite>}
                    </blockquote>
                  );
                }
                if (block.type === 'image') {
                  const resolvedSrc = resolvePublicAssetUrl(block.src);
                  return (
                    <figure className="reader-inline-figure" key={idx}>
                      <button
                        type="button"
                        className="lightbox-trigger"
                        onClick={() => setLightboxIndex(bodyImgOffset + block.imageIndex)}
                      >
                        <img
                          src={resolvedSrc}
                          alt={block.alt}
                          loading="lazy"
                          decoding="async"
                        />
                      </button>
                      {block.caption && <figcaption>{block.caption}</figcaption>}
                    </figure>
                  );
                }
                return (
                  <p key={idx}>
                    <InlineRichText text={block.text} />
                  </p>
                );
              })}
            </div>

            {/* Sticky desktop marginalia column */}
            {marginaliaItems.length > 0 && (
              <aside className="reader-marginalia" aria-label={ui.stories.marginalia}>
                <span className="meta-label reader-marginalia__label">{ui.stories.marginalia}</span>
                {marginaliaItems.map((note, idx) => (
                  <p key={idx} style={{ margin: idx === 0 ? 0 : '0.85rem 0 0' }}>
                    {note}
                  </p>
                ))}
              </aside>
            )}
          </div>

          <CommentsList comments={story.comments} />

          {/* "ಮುಂದಿನ ಪಯಣ / Continue the Journey" chapter navigation */}
          {(nav.prev || nav.next) && (
            <nav className="continue-journey" aria-label={ui.stories.continueTitle}>
              <div className="continue-journey__head">
                <span className="meta-label meta-label--accent">{ui.stories.continueTitle}</span>
              </div>
              <div className="continue-journey__grid">
                {nav.prev ? (() => {
                  const prevLoc = localizeItem(nav.prev, ['title'], lang).data;
                  return (
                    <Link to={`/stories/${nav.prev.id}`} className="continue-card">
                      <span className="meta-label">
                        ← {nav.prevIsSeriesPart ? ui.stories.prevPartLabel : ui.stories.prevEntryLabel}
                      </span>
                      <span className="continue-card__title">{prevLoc.title}</span>
                    </Link>
                  );
                })() : <div />}

                {nav.next && (() => {
                  const nextLoc = localizeItem(nav.next, ['title'], lang).data;
                  return (
                    <Link to={`/stories/${nav.next.id}`} className="continue-card continue-card--next">
                      <span className="meta-label meta-label--accent">
                        {nav.nextIsSeriesPart ? ui.stories.nextPartLabel : ui.stories.nextEntryLabel} →
                      </span>
                      <span className="continue-card__title">{nextLoc.title}</span>
                    </Link>
                  );
                })()}
              </div>
            </nav>
          )}

          <EditorialDivider />
        </div>
      </article>

      <ImageLightbox
        images={lightboxImages}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(nextIdx) => setLightboxIndex(nextIdx)}
        closeLabel={ui.stories.lightboxClose}
        prevLabel={ui.stories.lightboxPrev}
        nextLabel={ui.stories.lightboxNext}
      />
    </>
  );
}
