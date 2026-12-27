import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { interviews } from '../data/interviews.js';
import { audiobooks } from '../data/audiobooks.js';
import { localizeField, localizeItem } from '../utils/i18n.js';
import { getInterviewThumbnail, groupAudiobooksByBook, resolvePublicAssetUrl } from '../utils/media.js';
import { EditorialDivider } from '../components/EditorialDivider.jsx';
import { EmptyFolio } from '../components/EmptyFolio.jsx';
import { UntranslatedNotice } from '../components/UntranslatedNotice.jsx';
import { RevealBlock } from '../components/RevealBlock.jsx';
import { ExternalIcon } from '../components/EditorialIcons.jsx';

/**
 * Pure 2D Interviews & Audiobooks content shared by `/stories?tab=watch-listen`.
 * Displays a calm literary "ಶೀಘ್ರದಲ್ಲೇ / Coming Soon" notice when both catalogues are empty.
 */
export function WatchListenContent({ initialTab = 'all' }) {
  const { lang, ui } = useApp();
  const { hash } = useLocation();
  const [tab, setTab] = useState(() => {
    if (hash === '#interviews') return 'interviews';
    if (hash === '#audiobooks') return 'audiobooks';
    return initialTab;
  });

  useEffect(() => {
    if (hash === '#interviews') setTab('interviews');
    else if (hash === '#audiobooks') setTab('audiobooks');
    else setTab(initialTab);
  }, [hash, initialTab]);

  const audioGroups = useMemo(() => groupAudiobooksByBook(audiobooks, lang), [lang]);
  const bothEmpty = interviews.length === 0 && audiobooks.length === 0;
  const showInterviews = tab === 'all' || tab === 'interviews';
  const showAudiobooks = tab === 'all' || tab === 'audiobooks';

  if (bothEmpty) {
    return (
      <EmptyFolio
        title={ui.watchListen.comingSoonTitle}
        body={ui.watchListen.comingSoonBody}
      />
    );
  }

  return (
    <>
      <div className="filter-row" role="tablist" aria-label={ui.watchListen.title}>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'all'}
          className={`filter-btn ${tab === 'all' ? 'is-active' : ''}`}
          onClick={() => setTab('all')}
        >
          {ui.watchListen.tabAll}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'interviews'}
          className={`filter-btn ${tab === 'interviews' ? 'is-active' : ''}`}
          onClick={() => setTab('interviews')}
        >
          {ui.watchListen.tabInterviews} ({interviews.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'audiobooks'}
          className={`filter-btn ${tab === 'audiobooks' ? 'is-active' : ''}`}
          onClick={() => setTab('audiobooks')}
        >
          {ui.watchListen.tabAudiobooks} ({audiobooks.length})
        </button>
      </div>

      {showInterviews && (
        <section id="interviews" className="watch-listen-section">
          <div className="section-header" style={{ marginBottom: '1.5rem' }}>
            <span className="en-eyebrow">{ui.interviews.eyebrow}</span>
            <h2 className="section-title">{ui.interviews.title}</h2>
          </div>

          {interviews.length === 0 ? (
            <EmptyFolio title={ui.interviews.emptyTitle} body={ui.interviews.emptyBody} />
          ) : (
            <div>
              {interviews.map((item, idx) => {
                const { data, hasMissingTranslation } = localizeItem(
                  item,
                  ['title', 'outlet', 'excerpt'],
                  lang
                );
                const thumb = getInterviewThumbnail(item);
                return (
                  <RevealBlock as="article" key={item.id} delay={idx * 80} className="interview-ledger-item">
                    {thumb ? (
                      <a href={item.url} target="_blank" rel="noopener noreferrer">
                        <img
                          src={thumb}
                          alt={data.title}
                          className="interview-thumb"
                          loading="lazy"
                          decoding="async"
                        />
                      </a>
                    ) : (
                      <div className="interview-thumb" aria-hidden="true" />
                    )}

                    <div className="flagship-info" style={{ gap: '0.7rem' }}>
                      <UntranslatedNotice show={hasMissingTranslation} />
                      <div className="story-row__meta">
                        {[data.outlet, item.date, item.duration].filter(Boolean).join(' · ')}
                      </div>
                      <h3 className="story-row__title" style={{ margin: 0 }}>
                        <a href={item.url} target="_blank" rel="noopener noreferrer">
                          {data.title}
                        </a>
                      </h3>
                      {data.excerpt && <p className="story-row__excerpt">{data.excerpt}</p>}
                      {item.url && (
                        <div style={{ paddingTop: '0.25rem' }}>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="link-editorial"
                          >
                            <span>{ui.interviews.watchLink}</span>
                            <ExternalIcon />
                          </a>
                        </div>
                      )}
                    </div>
                  </RevealBlock>
                );
              })}
            </div>
          )}
        </section>
      )}

      {showInterviews && showAudiobooks && <EditorialDivider />}

      {showAudiobooks && (
        <section id="audiobooks" className="watch-listen-section">
          <div className="section-header" style={{ marginBottom: '1.5rem' }}>
            <span className="en-eyebrow">{ui.audiobooks.eyebrow}</span>
            <h2 className="section-title">{ui.audiobooks.title}</h2>
          </div>

          {audioGroups.length === 0 ? (
            <EmptyFolio title={ui.audiobooks.emptyTitle} body={ui.audiobooks.emptyBody} />
          ) : (
            audioGroups.map((group) => {
              const purchaseUrl = group.chapters.find((chapter) => chapter.purchaseUrl)?.purchaseUrl;
              return (
                <div className="audio-book-group" key={group.bookKey}>
                  <h3 className="audio-book-group__title" lang={group.isFallbackBook ? 'kn' : undefined}>
                    {group.displayBook}
                  </h3>
                  <UntranslatedNotice show={group.isFallbackBook} />

                  {purchaseUrl && (
                    <p className="audio-book-group__purchase">
                      <span>{ui.audiobooks.purchasePrompt}</span>
                      <a href={purchaseUrl} target="_blank" rel="noopener noreferrer" className="link-editorial">
                        <span>{ui.audiobooks.purchaseLink}</span>
                        <ExternalIcon />
                      </a>
                    </p>
                  )}

                  <div>
                    {group.chapters.map((chapter) => {
                      const titleRes = localizeField(chapter, 'title', lang);
                      const audioSrc = resolvePublicAssetUrl(chapter.audioUrl);
                      return (
                        <div className="audio-chapter-row" key={chapter.id}>
                          <span className="audio-chapter-row__num">
                            {String(chapter.number).padStart(2, '0')}
                          </span>
                          <div>
                            <div className="meta-label">
                              {ui.audiobooks.chapterPrefix} {chapter.number}
                            </div>
                            <div lang={titleRes.isFallback ? 'kn' : undefined}>{titleRes.value}</div>
                          </div>
                          {chapter.duration && (
                            <span className="story-row__meta audio-chapter-row__duration">
                              {chapter.duration}
                            </span>
                          )}
                          {audioSrc ? (
                            <audio controls preload="metadata" src={audioSrc}>
                              Your browser does not support audio playback.
                            </audio>
                          ) : (
                            <span className="story-row__meta">{ui.audiobooks.audioUnavailable}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </section>
      )}
    </>
  );
}

export function WatchListenPage({ initialTab = 'all' }) {
  const { ui } = useApp();
  const headerMeta =
    initialTab === 'interviews'
      ? ui.interviews
      : initialTab === 'audiobooks'
        ? ui.audiobooks
        : ui.watchListen;

  return (
    <section className="section--compact">
      <div className="container">
        <div className="section-header reveal-hero">
          <span className="en-eyebrow en-eyebrow--accent">{headerMeta.eyebrow}</span>
          <h1 className="section-title">{headerMeta.title}</h1>
          <p className="section-subtitle">{headerMeta.subtitle}</p>
        </div>

        <WatchListenContent initialTab={initialTab} />
        <EditorialDivider />
      </div>
    </section>
  );
}
