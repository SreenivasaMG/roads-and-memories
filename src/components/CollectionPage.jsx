import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { EmptyFolio } from './EmptyFolio.jsx';

export function CollectionPage({
  items,
  eyebrow,
  title,
  subtitle,
  allCategories,
  renderItem,
  emptyTitle,
  emptyBody,
}) {
  const { lang } = useApp();
  const [activeCategory, setActiveCategory] = useState('ALL');

  const categories = useMemo(() => {
    const map = new Map();
    for (const item of items) {
      const key = String(item.category || '').trim();
      if (!key || map.has(key)) continue;
      const label =
        lang === 'en' && item.en && typeof item.en.category === 'string'
          ? item.en.category.trim() || key
          : key;
      map.set(key, label);
    }
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
  }, [items, lang]);

  const filtered = useMemo(
    () =>
      activeCategory === 'ALL'
        ? items
        : items.filter((item) => String(item.category || '').trim() === activeCategory),
    [activeCategory, items]
  );

  return (
    <section className="section--compact">
      <div className="container">
        <div className="section-header reveal-hero">
          <span className="en-eyebrow en-eyebrow--accent">{eyebrow}</span>
          <h1 className="section-title">{title}</h1>
          <p className="section-subtitle">{subtitle}</p>
        </div>

        {categories.length > 0 && (
          <div className="filter-row" aria-label={allCategories}>
            <button
              type="button"
              className={`filter-btn ${activeCategory === 'ALL' ? 'is-active' : ''}`}
              onClick={() => setActiveCategory('ALL')}
            >
              {allCategories}
            </button>
            {categories.map((category) => (
              <button
                key={category.key}
                type="button"
                className={`filter-btn ${
                  activeCategory === category.key ? 'is-active' : ''
                }`}
                onClick={() => setActiveCategory(category.key)}
              >
                {category.label}
              </button>
            ))}
          </div>
        )}

        {filtered.length > 0 ? (
          <div>{filtered.map(renderItem)}</div>
        ) : (
          <EmptyFolio title={emptyTitle} body={emptyBody} />
        )}
      </div>
    </section>
  );
}
