import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { stories } from '../data/stories/index.js';
import { localizeItem } from '../utils/i18n.js';
import { resolvePublicAssetUrl } from '../utils/media.js';
import {
  buildSeriesMetaMap,
  groupStoriesByYear,
  isRecentStory,
  matchesBilingualSearch,
  sortStoriesNewestFirst,
} from '../utils/journal.js';
import { EditorialDivider } from '../components/EditorialDivider.jsx';
import { EmptyFolio } from '../components/EmptyFolio.jsx';
import { BooksContent } from './BooksPage.jsx';
import { WatchListenContent } from './WatchListenPage.jsx';

const PAGE_SIZE = 12;
const VALID_TABS = new Set(['stories', 'books', 'watch-listen']);

/**
 * Unified `/stories` Literary Journal Hub (100% pure 2D HTML/CSS, zero WebGL).
 * Understated editorial 3-tab bar synced cleanly with `?tab=`:
 * - Tab 1: Stories / ಕಥೆಗಳು (default — year grouping, bilingual search, filters, pagination)
 * - Tab 2: Books / ಪುಸ್ತಕಗಳು (curated Books view, zero Publisher/ISBN-13)
 * - Tab 3: Watch & Listen / ನೋಡಿ ಮತ್ತು ಕೇಳಿ (Interviews & Audiobooks view)
 */
export function StoriesPage() {
  const { lang, ui } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = String(searchParams.get('tab') || '').toLowerCase();
  const activeTab = VALID_TABS.has(rawTab) ? rawTab : 'stories';

  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [activeYear, setActiveYear] = useState(null);

  const selectTab = (tabKey) => {
    if (tabKey === activeTab) return;
    if (tabKey === 'stories') {
      setSearchParams({});
    } else {
      setSearchParams({ tab: tabKey });
    }
  };

  const sortedRaw = useMemo(() => sortStoriesNewestFirst(stories), []);
  const seriesCounts = useMemo(() => buildSeriesMetaMap(sortedRaw), [sortedRaw]);

  const localizedAll = useMemo(
    () =>
      sortedRaw.map((raw) => ({
        raw,
        ...localizeItem(raw, ['title', 'category', 'excerpt', 'location', 'seriesTitle'], lang),
      })),
    [sortedRaw, lang]
  );

  // Extract unique localized categories cleanly
  const categories = useMemo(() => {
    const map = new Map();
    for (const entry of localizedAll) {
      const key = String(entry.raw.category || '').trim();
      if (key && !map.has(key)) {
        map.set(key, entry.data.category || key);
      }
    }
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
  }, [localizedAll]);

  // Reset pagination whenever filters/search change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeCategory, searchQuery]);

  const filtered = useMemo(
    () =>
      localizedAll.filter((entry) => {
        if (activeCategory !== 'ALL' && String(entry.raw.category || '').trim() !== activeCategory) {
          return false;
        }
        return matchesBilingualSearch(entry.raw, searchQuery);
      }),
    [localizedAll, activeCategory, searchQuery]
  );

  const paginated = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);
  const hasMore = filtered.length > paginated.length;

  const yearGroups = useMemo(
    () => groupStoriesByYear(paginated.map((entry) => ({ ...entry, date: entry.raw.date }))),
    [paginated]
  );

  const allYears = useMemo(() => yearGroups.map((g) => g.year), [yearGroups]);

  // Highlight active year in sticky rail as user scrolls (Stories tab only)
  useEffect(() => {
    if (activeTab !== 'stories') return undefined;
    if (allYears.length === 0) {
      setActiveYear(null);
      return undefined;
    }
    setActiveYear((prev) => (prev && allYears.includes(prev) ? prev : allYears[0]));

    if (typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          const yr = visible[0].target.getAttribute('data-year');
          if (yr) setActiveYear(yr);
        }
      },
      { rootMargin: '-120px 0px -65% 0px', threshold: 0 }
    );

    allYears.forEach((yr) => {
      const el = document.getElementById(`archive-year-${yr}`);
      if (el) io.observe(el);
    });

    return () => io.disconnect();
  }, [allYears, activeTab]);

  const scrollToYear = (year) => {
    setActiveYear(year);
    const el = document.getElementById(`archive-year-${year}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const headerMeta =
    activeTab === 'books'
      ? ui.books
      : activeTab === 'watch-listen'
        ? ui.watchListen
        : ui.stories;

  const tabs = [
    { key: 'stories', label: ui.stories.tabs.stories },
    { key: 'books', label: ui.stories.tabs.books },
    { key: 'watch-listen', label: ui.stories.tabs.watchListen },
  ];

  return (
    <section className="section--compact">
      <div className="container">
        <div className="section-header reveal-hero stories-header">
          <span className="en-eyebrow en-eyebrow--accent">{headerMeta.eyebrow}</span>
          <h1 className="section-title">{headerMeta.title}</h1>
          <p className="section-subtitle">{headerMeta.subtitle}</p>
        </div>

        {/* Understated editorial 3-tab bar with hairline active indicator */}
        <div className="stories-tabs" role="tablist" aria-label={ui.stories.tabsLabel}>
          {tabs.map((tab) => {
            const isSelected = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                id={`stories-tab-${tab.key}`}
                aria-selected={isSelected}
                aria-controls={`stories-panel-${tab.key}`}
                className={`stories-tabs__btn ${isSelected ? 'is-active' : ''}`}
                onClick={() => selectTab(tab.key)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === 'stories' && (
          <div id="stories-panel-stories" role="tabpanel" aria-labelledby="stories-tab-stories">
            {sortedRaw.length === 0 ? (
              <EmptyFolio title={ui.stories.emptyTitle} body={ui.stories.emptyBody} />
            ) : (
              <>
                {/* Search & Category Filter Controls */}
                <div className="archive-toolbar">
                  <label className="archive-search">
                    <span className="sr-only">{ui.stories.searchLabel}</span>
                    <input
                      type="search"
                      className="archive-search__input"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={ui.stories.searchPlaceholder}
                      aria-label={ui.stories.searchLabel}
                    />
                  </label>

                  {categories.length > 0 && (
                    <div className="filter-row filter-row--flush" role="tablist" aria-label="Story categories">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeCategory === 'ALL'}
                        className={`filter-btn ${activeCategory === 'ALL' ? 'is-active' : ''}`}
                        onClick={() => setActiveCategory('ALL')}
                      >
                        {ui.stories.allCategories}
                      </button>
                      {categories.map((cat) => (
                        <button
                          key={cat.key}
                          type="button"
                          role="tab"
                          aria-selected={activeCategory === cat.key}
                          className={`filter-btn ${activeCategory === cat.key ? 'is-active' : ''}`}
                          onClick={() => setActiveCategory(cat.key)}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="archive-status">
                  <span className="meta-label">
                    {ui.stories.showingPrefix} {paginated.length} {ui.stories.ofLabel} {filtered.length}
                  </span>
                  {(activeCategory !== 'ALL' || searchQuery.trim()) && (
                    <button
                      type="button"
                      className="link-editorial"
                      onClick={() => {
                        setActiveCategory('ALL');
                        setSearchQuery('');
                      }}
                    >
                      {ui.stories.clearFilters}
                    </button>
                  )}
                </div>

                {filtered.length === 0 ? (
                  <EmptyFolio title={ui.stories.noResultsTitle} body={ui.stories.noResultsBody} />
                ) : (
                  <div className="archive-layout">
                    {/* Desktop Sticky Year-Jump Rail */}
                    <aside className="year-rail" aria-label={ui.stories.yearJumpLabel}>
                      <span className="meta-label year-rail__label">{ui.stories.yearJumpLabel}</span>
                      <div className="year-rail__list">
                        {allYears.map((year) => (
                          <button
                            key={year}
                            type="button"
                            className={`year-rail__btn ${activeYear === year ? 'is-active' : ''}`}
                            onClick={() => scrollToYear(year)}
                          >
                            {year}
                          </button>
                        ))}
                      </div>
                    </aside>

                    {/* Chronological Year-Grouped Ledger */}
                    <div className="archive-groups">
                      {yearGroups.map((group) => (
                        <section
                          key={group.year}
                          id={`archive-year-${group.year}`}
                          data-year={group.year}
                          className="archive-year-section"
                        >
                          <h2 className="archive-year-heading">{group.year}</h2>
                          <div className="story-ledger">
                            {group.items.map(({ raw, data }) => {
                              const isNew = isRecentStory(raw.date);
                              const totalParts = raw.seriesId ? seriesCounts.get(raw.seriesId) || 0 : 0;
                              const showSeriesBadge = Boolean(raw.seriesId || raw.part);
                              const initialGlyph = String(data.title || '').trim().charAt(0) || 'ಅ';

                              return (
                                <article className="story-row story-row--archive" key={raw.id}>
                                  <div className="story-row__meta">
                                    <div>{raw.date}</div>
                                    {data.category && <div>{data.category}</div>}
                                    {data.location && <div>{data.location}</div>}
                                    {raw.minutes && (
                                      <div>
                                        {raw.minutes} {ui.stories.minutesRead}
                                      </div>
                                    )}
                                  </div>

                                  <div>
                                    <div className="story-badges">
                                      {isNew && (
                                        <span className="badge-terracotta" lang="kn">
                                          {ui.stories.newBadge}
                                        </span>
                                      )}
                                      {showSeriesBadge && (
                                        <span className="badge-series">
                                          {data.seriesTitle ? `${data.seriesTitle} · ` : ''}
                                          {ui.stories.partLabel} {raw.part || 1}
                                          {totalParts > 1 ? ` / ${totalParts}` : ''}
                                        </span>
                                      )}
                                    </div>

                                    <h3 className="story-row__title">
                                      <Link to={`/stories/${raw.id}`}>{data.title}</Link>
                                    </h3>
                                    {data.excerpt && <p className="story-row__excerpt">{data.excerpt}</p>}
                                  </div>

                                  <Link to={`/stories/${raw.id}`} className="story-media-link" aria-label={data.title}>
                                    {raw.image ? (
                                      <img
                                        src={resolvePublicAssetUrl(raw.image)}
                                        alt={data.title}
                                        className="story-row__thumb"
                                        loading="lazy"
                                        decoding="async"
                                      />
                                    ) : (
                                      <div className="story-typo-fallback" aria-hidden="true">
                                        <span className="story-typo-fallback__glyph">{initialGlyph}</span>
                                        <span className="story-typo-fallback__rule" />
                                        <span className="story-typo-fallback__cat">
                                          {data.category || ui.siteName}
                                        </span>
                                      </div>
                                    )}
                                  </Link>
                                </article>
                              );
                            })}
                          </div>
                        </section>
                      ))}

                      {hasMore && (
                        <div className="archive-pagination">
                          <button
                            type="button"
                            className="btn-editorial btn-editorial--outline"
                            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                          >
                            {ui.stories.loadEarlier} ({filtered.length - paginated.length})
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {activeTab === 'books' && (
          <div id="stories-panel-books" role="tabpanel" aria-labelledby="stories-tab-books">
            <BooksContent />
          </div>
        )}

        {activeTab === 'watch-listen' && (
          <div id="stories-panel-watch-listen" role="tabpanel" aria-labelledby="stories-tab-watch-listen">
            <WatchListenContent />
          </div>
        )}

        <EditorialDivider />
      </div>
    </section>
  );
}
