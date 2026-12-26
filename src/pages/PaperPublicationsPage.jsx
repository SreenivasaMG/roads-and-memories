import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { paperPublications } from '../data/paperPublications.js';
import { localizeItem } from '../utils/i18n.js';
import { resolvePublicAssetUrl } from '../utils/media.js';
import { CollectionPage } from '../components/CollectionPage.jsx';
import { RevealBlock } from '../components/RevealBlock.jsx';
import { UntranslatedNotice } from '../components/UntranslatedNotice.jsx';
import { ExternalIcon } from '../components/EditorialIcons.jsx';

export function PaperPublicationsPage() {
  const { lang, ui } = useApp();

  return (
    <CollectionPage
      items={paperPublications}
      eyebrow={ui.paperPublications.eyebrow}
      title={ui.paperPublications.title}
      subtitle={ui.paperPublications.subtitle}
      allCategories={ui.paperPublications.allCategories}
      emptyTitle={ui.paperPublications.noResultsTitle}
      emptyBody={ui.paperPublications.noResultsBody}
      renderItem={(item, idx) => {
        const { data, hasMissingTranslation } = localizeItem(
          item,
          ['title', 'writer', 'category', 'publication', 'excerpt'],
          lang
        );
        const image = resolvePublicAssetUrl(item.image);

        return (
          <RevealBlock
            as="article"
            key={item.id}
            delay={idx * 70}
            className="interview-ledger-item"
          >
            {image && (
              <img
                src={image}
                alt={data.title}
                className="interview-thumb"
                loading="lazy"
                decoding="async"
              />
            )}

            <div className="flagship-info" style={{ gap: '0.7rem' }}>
              <UntranslatedNotice show={hasMissingTranslation} />
              <div className="story-row__meta">
                {[data.category, data.publication, data.writer, item.date]
                  .filter(Boolean)
                  .join(' · ')}
              </div>
              <h2 className="story-row__title" style={{ margin: 0 }}>
                {data.title}
              </h2>
              {data.excerpt && <p className="story-row__excerpt">{data.excerpt}</p>}

              {item.url ? (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-editorial"
                >
                  <span>{ui.paperPublications.readLink}</span>
                  <ExternalIcon />
                </a>
              ) : item.storyId ? (
                <Link
                  to={`/stories/${item.storyId}`}
                  className="link-editorial"
                >
                  <span>{ui.paperPublications.storyLink}</span>
                </Link>
              ) : (
                <span className="story-row__meta">{ui.paperPublications.comingSoon}</span>
              )}
            </div>
          </RevealBlock>
        );
      }}
    />
  );
}
