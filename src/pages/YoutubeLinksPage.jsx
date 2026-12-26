import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import { youtubeLinks } from '../data/youtubeLinks.js';
import { localizeItem } from '../utils/i18n.js';
import { getYouTubeThumbnail } from '../utils/media.js';
import { CollectionPage } from '../components/CollectionPage.jsx';
import { RevealBlock } from '../components/RevealBlock.jsx';
import { ExternalIcon } from '../components/EditorialIcons.jsx';

export function YoutubeLinksPage() {
  const { lang, ui } = useApp();

  return (
    <CollectionPage
      items={youtubeLinks}
      eyebrow={ui.youtubeLinks.eyebrow}
      title={ui.youtubeLinks.title}
      subtitle={ui.youtubeLinks.subtitle}
      allCategories={ui.youtubeLinks.allCategories}
      emptyTitle={ui.youtubeLinks.noResultsTitle}
      emptyBody={ui.youtubeLinks.noResultsBody}
      renderItem={(item, idx) => {
        const { data } = localizeItem(item, ['category'], lang);
        const thumb = getYouTubeThumbnail(item.url);

        return (
          <RevealBlock
            as="article"
            key={item.id}
            delay={idx * 70}
            className="interview-ledger-item"
          >
            {thumb && (
              <a href={item.url} target="_blank" rel="noopener noreferrer">
                <img
                  src={thumb}
                  alt={item.title}
                  className="interview-thumb"
                  loading="lazy"
                  decoding="async"
                />
              </a>
            )}

            <div className="flagship-info" style={{ gap: '0.7rem' }}>
              <div className="story-row__meta">
                {[data.category, item.channel, item.date].filter(Boolean).join(' · ')}
              </div>
              <h2 className="story-row__title" style={{ margin: 0 }}>
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  {item.title}
                </a>
              </h2>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="link-editorial"
              >
                <span>{ui.youtubeLinks.watchLink}</span>
                <ExternalIcon />
              </a>
            </div>
          </RevealBlock>
        );
      }}
    />
  );
}
