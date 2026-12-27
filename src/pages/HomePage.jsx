import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { ROAD_TO_LONDON, SITE, SITE_IDENTITY } from '../data/site.js';
import { books, ROAD_TO_LONDON_KANNADA_BOOK_ID } from '../data/books.js';
import { stories } from '../data/stories/index.js';
import { interviews } from '../data/interviews.js';
import { audiobooks } from '../data/audiobooks.js';
import { localizeItem } from '../utils/i18n.js';
import { getInterviewThumbnail, groupAudiobooksByBook, resolvePublicAssetUrl } from '../utils/media.js';
import { computeBeatValues } from '../utils/heroBeats.js';
import { usePrefersReducedMotion } from '../hooks/useEditorialReveal.js';
import { BookCover } from '../components/BookCover.jsx';
import { EditorialDivider } from '../components/EditorialDivider.jsx';
import { EditorialPortraitFrame } from '../components/EditorialPortraitFrame.jsx';
import { EmptyFolio } from '../components/EmptyFolio.jsx';
import { RevealBlock } from '../components/RevealBlock.jsx';
import { RouteBanner } from '../components/RouteBanner.jsx';
import { ArrowRightIcon, ExternalIcon } from '../components/EditorialIcons.jsx';
import { RoadToLondonParallax } from '../components/RoadToLondonParallax.jsx';
import { BooksContent } from './BooksPage.jsx';

const LazyOverlandHeroScene = lazy(() =>
  import('../components/three/OverlandHeroScene.jsx').then((mod) => ({
    default: mod.OverlandHeroScene,
  }))
);

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

export function HomePage() {
  const { lang, ui } = useApp();
  const reducedMotion = usePrefersReducedMotion();
  const stageRef = useRef(null);
  const heroScrollRef = useRef(0);
  const lastProgressRef = useRef(0);
  const [stageProgress, setStageProgress] = useState(0);
  const [mountWebgl, setMountWebgl] = useState(false);
  const [webglReady, setWebglReady] = useState(false);

  const handleWebglReady = useCallback(() => {
    setWebglReady(true);
  }, []);

  // Defer Three.js download & WebGL initialization until after first paint
  // so Hero typography and open linen render immediately on frame 1.
  useEffect(() => {
    if (reducedMotion) return undefined;
    let cancelled = false;
    let idleId = null;
    let raf1 = null;
    let raf2 = null;
    let timerId = null;

    const triggerMount = () => {
      if (!cancelled) setMountWebgl(true);
    };

    if (window.scrollY > 40) {
      raf1 = requestAnimationFrame(triggerMount);
    } else if (typeof window.requestIdleCallback === 'function') {
      raf1 = requestAnimationFrame(() => {
        idleId = window.requestIdleCallback(triggerMount, { timeout: 500 });
      });
    } else {
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          timerId = window.setTimeout(triggerMount, 16);
        });
      });
    }

    return () => {
      cancelled = true;
      if (raf1 !== null) cancelAnimationFrame(raf1);
      if (raf2 !== null) cancelAnimationFrame(raf2);
      if (timerId !== null) window.clearTimeout(timerId);
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
    };
  }, [reducedMotion]);

  // Normalized 3-beat stage progress:
  // p = 0.00 at scrollY = 0 -> p = 1.00 right as the sticky hero stage unpins to reveal standalone Road to London!
  useEffect(() => {
    let rafId = null;
    const update = () => {
      rafId = null;
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const stageTop = rect.top + window.scrollY;
      const endScroll = Math.max(stageTop + el.offsetHeight - window.innerHeight, 1);
      const p = clamp01(window.scrollY / endScroll);
      heroScrollRef.current = p;
      if (Math.abs(p - lastProgressRef.current) >= 0.0005 || p === 0 || p === 1) {
        lastProgressRef.current = p;
        setStageProgress(p);
      }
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
  }, []);

  // Beat 1 (0.00 -> 0.22): lift Hero text upward and fade cleanly away
  const beat1 = clamp01(stageProgress / 0.22);
  const heroOpacity = Math.max(0, 1 - beat1 * 1.15);
  const heroTranslateY = -56 * beat1;
  const heroInteractive = heroOpacity > 0.04;

  // Beat 2 (0.22 -> 0.88): bottom-center Bengaluru —●— London hairline cue (clears cleanly by 0.88)
  const { carT } = computeBeatValues(stageProgress);
  const cueFadeIn = clamp01((stageProgress - 0.06) / 0.10);
  const cueFadeOut = clamp01((stageProgress - 0.82) / 0.06);
  const cueOpacity = Math.max(0, Math.min(cueFadeIn, 1 - cueFadeOut));

  // Beat 3 (0.89 -> 1.00): soft arrival caption
  const arrivalCaptionOpacity = clamp01((stageProgress - 0.89) / 0.06);

  const heroCopy = localizeItem(SITE.hero, ['title', 'description'], lang).data;
  const manifestoCopy = localizeItem(SITE.manifesto, [
    'title',
    'firstParagraph',
    'secondParagraph',
    'thirdParagraph',
    'closing',
    'signature',
  ], lang).data;
  const siteTagline = localizeItem(SITE, ['tagline'], lang).data.tagline;
  const heroLines = String(heroCopy.title || '').split('\n').filter(Boolean);
  const authorLoc = localizeItem(SITE.author, ['name', 'subtitle', 'intro'], lang).data;

  const latestStories = stories.slice(0, 4);
  const leadStory = latestStories[0] || null;
  const sideStories = latestStories.slice(1, 4);

  const hasMedia = interviews.length > 0 || audiobooks.length > 0;
  const latestInterview = interviews[0] || null;
  const interviewThumb = latestInterview ? getInterviewThumbnail(latestInterview) : null;
  const audioGroups = groupAudiobooksByBook(audiobooks, lang);
  const homeFeaturedBook = books.find((book) => book.id === ROAD_TO_LONDON_KANNADA_BOOK_ID);

  return (
    <>
      {/* 1. Dedicated 3-Beat Hero Scroll Stage (compact static watercolour hero in reduced motion) */}
      {reducedMotion ? (
        <section className="hero-stage hero-stage--reduced" aria-label={ui.hero.dioramaLabel}>
          <div className="container rtl-hero__inner">
            <div className="rtl-hero__content">
              <div className="hero__eyebrow-row">
                <span className="hero__rule-mark" aria-hidden="true" />
                <span className="en-eyebrow en-eyebrow--accent">
                  CHAKRAKSHARA · BENGALURU — LONDON
                </span>
              </div>
              <h1 className="hero__title hero-stage__title">
                {heroLines.map((line, idx) => (
                  <React.Fragment key={idx}>
                    {idx > 0 && (
                      <>
                        <span className="hero-title-space"> </span>
                        <br className="hero-title-mobile-br" />
                      </>
                    )}
                    {line}
                  </React.Fragment>
                ))}
              </h1>
              <p className="hero__lead hero-stage__lead">{heroCopy.description}</p>
              <div className="hero__actions">
                <Link to="/stories?tab=books" className="btn-editorial">
                  <span>{ui.hero.ctaPrimary}</span>
                  <ArrowRightIcon />
                </Link>
                <Link to="/stories" className="link-editorial">
                  {ui.hero.ctaSecondary}
                </Link>
              </div>
            </div>
          </div>
          <RoadToLondonParallax
            imagePath="images/rightsection-roadtolondon.webp"
            alt={ui.hero.dioramaLabel}
          />
        </section>
      ) : (
        <section className="hero-stage" ref={stageRef} aria-label={ui.hero.dioramaLabel}>
          <div className="hero-stage__viewport">
            {mountWebgl && (
              <div className={`hero-stage__webgl ${webglReady ? 'is-ready' : ''}`}>
                <Suspense fallback={null}>
                  <LazyOverlandHeroScene
                    scrollProgressRef={heroScrollRef}
                    onReady={handleWebglReady}
                  />
                </Suspense>
              </div>
            )}

            {/* Beat 1 Overlay: Hero headline sits cleanly above opening road & SUV, lifts & fades 0.00 -> 0.22 */}
            <div
              className="hero-stage__overlay"
              aria-hidden={!heroInteractive}
              style={{
                opacity: heroOpacity,
                transform: `translate3d(0, ${heroTranslateY}px, 0)`,
                pointerEvents: heroInteractive ? 'auto' : 'none',
              }}
            >
              <div className="container hero-stage__copy">
                <div className="hero__eyebrow-row" style={{ justifyContent: 'center' }}>
                  <span className="hero__rule-mark" aria-hidden="true" />
                  <span className="en-eyebrow en-eyebrow--accent">
                    CHAKRAKSHARA · BENGALURU — LONDON
                  </span>
                  <span className="hero__rule-mark" aria-hidden="true" />
                </div>

                <h1 className="hero__title hero-stage__title">
                  {heroLines.map((line, idx) => (
                    <React.Fragment key={idx}>
                      {idx > 0 && (
                        <>
                          <span className="hero-title-space"> </span>
                          <br className="hero-title-mobile-br" />
                        </>
                      )}
                      {line}
                    </React.Fragment>
                  ))}
                </h1>

                <p className="hero__lead hero-stage__lead">{heroCopy.description}</p>

                <div className="hero__actions hero-stage__actions">
                  <Link
                    to="/stories?tab=books"
                    className="btn-editorial"
                    tabIndex={heroInteractive ? undefined : -1}
                  >
                    <span>{ui.hero.ctaPrimary}</span>
                    <ArrowRightIcon />
                  </Link>
                  <Link
                    to="/stories"
                    className="link-editorial"
                    tabIndex={heroInteractive ? undefined : -1}
                  >
                    {ui.hero.ctaSecondary}
                  </Link>
                </div>
              </div>
            </div>

            {/* Beat 2 Cue: minimal quiet bottom-center Bengaluru —●— London hairline indicator */}
            <div
              className="hero-cue"
              style={{ opacity: cueOpacity }}
              aria-hidden="true"
            >
              <span className="en-eyebrow">BENGALURU</span>
              <div className="hero-cue__track">
                <div
                  className="hero-cue__fill"
                  style={{ transform: `scaleX(${carT})` }}
                />
                <span
                  className="hero-cue__dot"
                  style={{ left: `${carT * 100}%` }}
                />
              </div>
              <span className={`en-eyebrow ${carT >= 0.99 ? 'en-eyebrow--accent' : ''}`}>
                LONDON
              </span>
            </div>

            {/* Beat 3 Arrival Whisper */}
            <div
              className="hero-arrival-whisper"
              style={{ opacity: arrivalCaptionOpacity }}
              aria-hidden={arrivalCaptionOpacity < 0.1}
            >
              <span>{ui.hero.arrivalCaption}</span>
            </div>
          </div>
        </section>
      )}

      <section className="section--compact" aria-labelledby="brand-intro-title">
        <div className="container--narrow">
          <RevealBlock className="brand-intro">
            <h2 id="brand-intro-title" className="section-title">
              {manifestoCopy.title}
            </h2>
            <p className="section-subtitle">{siteTagline}</p>
            <div className="reading-prose">
              <p>
                {manifestoCopy.firstParagraph}
                {' '}
                <strong>{manifestoCopy.title}</strong>.
              </p>
              <p>{manifestoCopy.secondParagraph}</p>
              <p>{manifestoCopy.thirdParagraph}</p>
              <p>
                <strong>{manifestoCopy.closing}</strong>
              </p>
              <p>
                <em>{manifestoCopy.signature}</em>
              </p>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* 3. Clean Standalone Road to London Section (directly BELOW the Hero stage — zero overlap!) */}
      <section className="section flagship-standalone" id="flagship">
        <div className="container">
          <RevealBlock className="section-header section-header--split">
            <div>
              <span className="en-eyebrow en-eyebrow--accent">{ui.flagship.eyebrow}</span>
              <h2 className="section-title">{ui.flagship.sectionTitle}</h2>
            </div>
            <span className="en-eyebrow">75 Days · 19,354 km · 20 Countries</span>
          </RevealBlock>

          <div className="flagship-spread">
            <RevealBlock delay={70}>
              <BookCover
                src={ROAD_TO_LONDON.coverPath}
                alt={ROAD_TO_LONDON.fullTitle}
                title={ROAD_TO_LONDON.shortTitle}
                subtitle="A Thrilling Travelogue!"
                author={ROAD_TO_LONDON.authorCoverCredit}
                spineLit
              />
            </RevealBlock>

            <RevealBlock delay={140} className="flagship-info">
              <span className="en-eyebrow">BENGALURU — LONDON · {ROAD_TO_LONDON.year}</span>
              <h3 className="flagship-info__title">{ROAD_TO_LONDON.fullTitle}</h3>
              <p className="flagship-info__credit">
                {ui.flagship.creditLabel}: <strong>{ROAD_TO_LONDON.authorCoverCredit}</strong>
                {' · '}
                {ui.flagship.fullNameLabel}: <strong>{ROAD_TO_LONDON.authorFullName}</strong>
              </p>

              <div className="stats-ledger" aria-label="Verified expedition statistics">
                <div className="stats-ledger__cell">
                  <span className="stats-ledger__value">{ROAD_TO_LONDON.expedition.days}</span>
                  <span className="stats-ledger__label">{ui.flagship.days}</span>
                </div>
                <div className="stats-ledger__cell">
                  <span className="stats-ledger__value">{ROAD_TO_LONDON.expedition.kilometres}</span>
                  <span className="stats-ledger__label">{ui.flagship.kilometres}</span>
                </div>
                <div className="stats-ledger__cell">
                  <span className="stats-ledger__value">{ROAD_TO_LONDON.expedition.countries}</span>
                  <span className="stats-ledger__label">{ui.flagship.countries}</span>
                </div>
                <div className="stats-ledger__cell">
                  <span className="stats-ledger__value">{ROAD_TO_LONDON.pages}</span>
                  <span className="stats-ledger__label">{ui.flagship.pagesLabel}</span>
                </div>
              </div>

              <dl className="biblio-grid">
                <div className="biblio-item">
                  <dt>{ui.flagship.publishedLabel}</dt>
                  <dd>{ui.flagship.publishedValue}</dd>
                </div>
                <div className="biblio-item">
                  <dt>{ui.flagship.costLabel}</dt>
                  <dd>{ui.flagship.costValue}</dd>
                </div>
              </dl>

              <div className="flagship-actions">
                <a
                  href={ROAD_TO_LONDON.amazonUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-editorial"
                >
                  <span>{ui.flagship.buyAmazon}</span>
                  <ExternalIcon />
                </a>
                <Link to="/stories?tab=books" className="btn-editorial btn-editorial--outline">
                  <span>{ui.flagship.exploreMonograph}</span>
                  <ArrowRightIcon />
                </Link>
              </div>

              <p className="archival-note">{ui.flagship.transparencyNote}</p>
            </RevealBlock>
          </div>

          <RevealBlock delay={110}>
            <RouteBanner />
          </RevealBlock>
        </div>
      </section>

      {homeFeaturedBook && (
        <section className="section--compact" aria-labelledby="home-featured-book-title">
          <div className="container">
            <RevealBlock className="section-header section-header--split">
              <div>
                <span className="en-eyebrow en-eyebrow--accent">{ui.books.eyebrow}</span>
                <h2 id="home-featured-book-title" className="section-title">
                  {ui.books.title}
                </h2>
                <p className="section-subtitle">{ui.books.subtitle}</p>
              </div>
              <Link to="/stories?tab=books" className="link-editorial">
                {ui.homeIndex.viewAll}
              </Link>
            </RevealBlock>
            <BooksContent bookList={[homeFeaturedBook]} />
          </div>
        </section>
      )}

      <div className="container">
        <EditorialDivider />
      </div>

      {/* 4. Capped Max-4 Asymmetric Latest Stories Feed (100% Pure 2D HTML/CSS) */}
      <section className="section--compact">
        <div className="container">
          <RevealBlock className="section-header section-header--split">
            <div>
              <span className="en-eyebrow en-eyebrow--accent">{ui.stories.eyebrow}</span>
              <h2 className="section-title">{ui.stories.title}</h2>
            </div>
            <Link to="/stories" className="link-editorial">
              {ui.homeIndex.viewAll}
            </Link>
          </RevealBlock>

          {latestStories.length === 0 ? (
            <RevealBlock delay={80}>
              <EmptyFolio title={ui.stories.emptyTitle} body={ui.stories.emptyBody} />
            </RevealBlock>
          ) : (
            <div className={`stories-asymmetric ${sideStories.length === 0 ? 'stories-asymmetric--single' : ''}`}>
              {leadStory && (() => {
                const { data } = localizeItem(leadStory, ['title', 'category', 'excerpt'], lang);
                const leadSrc = resolvePublicAssetUrl(leadStory.image);
                return (
                  <RevealBlock as="article" className="story-lead-card">
                    {leadSrc && (
                      <Link to={`/stories/${leadStory.id}`} className="story-lead-card__media">
                        <img src={leadSrc} alt={data.title} loading="lazy" decoding="async" />
                      </Link>
                    )}
                    <div className="story-row__meta">
                      {[leadStory.date, data.category, leadStory.minutes ? `${leadStory.minutes} ${ui.stories.minutesRead}` : null]
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                    <h3 className="story-lead-card__title">
                      <Link to={`/stories/${leadStory.id}`}>{data.title}</Link>
                    </h3>
                    {data.excerpt && <p className="story-row__excerpt">{data.excerpt}</p>}
                    <Link to={`/stories/${leadStory.id}`} className="link-editorial">
                      {ui.stories.readMore}
                    </Link>
                  </RevealBlock>
                );
              })()}

              {sideStories.length > 0 && (
                <div className="story-side-list">
                  {sideStories.map((story, idx) => {
                    const { data } = localizeItem(story, ['title', 'category', 'excerpt'], lang);
                    const thumbSrc = resolvePublicAssetUrl(story.image);
                    return (
                      <RevealBlock as="article" key={story.id} delay={(idx + 1) * 80} className="story-side-item">
                        <div className="story-side-item__inner">
                          <div>
                            <div className="story-row__meta">
                              {[story.date, data.category, story.minutes ? `${story.minutes} ${ui.stories.minutesRead}` : null]
                                .filter(Boolean)
                                .join(' · ')}
                            </div>
                            <h3 className="story-side-item__title">
                              <Link to={`/stories/${story.id}`}>{data.title}</Link>
                            </h3>
                            {data.excerpt && <p className="story-side-item__excerpt">{data.excerpt}</p>}
                          </div>
                          {thumbSrc && (
                            <Link to={`/stories/${story.id}`} className="story-side-item__media" aria-label={data.title}>
                              <img src={thumbSrc} alt={data.title} loading="lazy" decoding="async" />
                            </Link>
                          )}
                        </div>
                      </RevealBlock>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <div className="container">
        <EditorialDivider />
      </div>

      {/* 5. Author Intro & Optional Watch/Listen Teaser (Teaser hidden cleanly while interviews & audiobooks are empty) */}
      <section className="section--compact">
        <div className={`container ${hasMedia ? 'home-editorial-split' : ''}`}>
          <RevealBlock className="author-intro-panel">
            <div className="author-intro-panel__head">
              <div>
                <span className="en-eyebrow en-eyebrow--accent">{ui.homeIndex.authorIntroEyebrow}</span>
                <h2 className="section-title" style={{ marginTop: '0.35rem' }}>
                  {authorLoc.name}
                </h2>
                {authorLoc.subtitle && (
                  <p className="meta-label" style={{ margin: '0.25rem 0 0' }}>
                    {authorLoc.subtitle}
                  </p>
                )}
              </div>
              <EditorialPortraitFrame
                src={SITE.author.photo}
                alt={authorLoc.name}
                monogram="ಅ"
                size="sm"
              />
            </div>

            <p className="author-intro-panel__body">{authorLoc.intro}</p>

            <div className="author-intro-panel__meta">
              <span className="en-eyebrow">{SITE_IDENTITY.authorFullName}</span>
            </div>

            <div style={{ marginTop: '1.35rem' }}>
              <Link to="/about" className="link-editorial">
                {ui.homeIndex.authorIntroLink}
              </Link>
            </div>
          </RevealBlock>

          {hasMedia && (
            <RevealBlock delay={100} className="media-teaser-panel">
              <span className="en-eyebrow">{ui.homeIndex.mediaEyebrow}</span>
              <h2 className="section-title" style={{ marginTop: '0.35rem', marginBottom: '1.25rem' }}>
                {ui.homeIndex.mediaTitle}
              </h2>

              {interviews.length > 0 && (
                <div className="media-teaser-row">
                  <div>
                    <div className="media-teaser-row__head">
                      <Link to="/watch-listen#interviews" className="media-teaser-row__title">
                        {ui.nav.interviews}
                      </Link>
                      <span className="meta-label">
                        {interviews.length} {ui.homeIndex.interviewsCount}
                      </span>
                    </div>
                    {latestInterview && (
                      <div className="media-teaser-preview">
                        {interviewThumb && (
                          <img
                            src={interviewThumb}
                            alt={localizeItem(latestInterview, ['title'], lang).data.title}
                            className="media-teaser-thumb"
                            width="96"
                            height="54"
                            loading="lazy"
                            decoding="async"
                          />
                        )}
                        <p className="story-row__excerpt" style={{ margin: 0 }}>
                          {localizeItem(latestInterview, ['title'], lang).data.title}
                        </p>
                      </div>
                    )}
                  </div>
                  <Link to="/watch-listen#interviews" className="link-editorial">
                    {ui.homeIndex.viewAll}
                  </Link>
                </div>
              )}

              {audiobooks.length > 0 && (
                <div className="media-teaser-row">
                  <div>
                    <div className="media-teaser-row__head">
                      <Link to="/watch-listen#audiobooks" className="media-teaser-row__title">
                        {ui.nav.audiobooks}
                      </Link>
                      <span className="meta-label">
                        {audiobooks.length} {ui.homeIndex.chaptersCount}
                      </span>
                    </div>
                    <p className="media-teaser-row__note">
                      {audioGroups.map((g) => `${g.displayBook} (${g.chapters.length})`).join(' · ')}
                    </p>
                  </div>
                  <Link to="/watch-listen#audiobooks" className="link-editorial">
                    {ui.homeIndex.viewAll}
                  </Link>
                </div>
              )}
            </RevealBlock>
          )}
        </div>
      </section>
    </>
  );
}
