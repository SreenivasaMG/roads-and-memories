import React, { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { stories } from '../data/stories/index.js';
import { EmptyFolio } from '../components/EmptyFolio.jsx';
import { ImageLightbox } from '../components/ImageLightbox.jsx';
import { RevealBlock } from '../components/RevealBlock.jsx';
import { localizeItem } from '../utils/i18n.js';
import { parseStoryBody } from '../utils/journal.js';
import { resolvePublicAssetUrl } from '../utils/media.js';

export function GalleryPage() {
  const { lang, ui } = useApp();
  const [activeIndex, setActiveIndex] = useState(null);

  const photos = useMemo(() => {
    const uniquePhotos = new Map();

    const addPhoto = (story, storyTitle, path, alt, caption) => {
      if (!/\.(jpe?g|png|webp|avif)$/i.test(path)) return;
      const src = resolvePublicAssetUrl(path);
      if (!src || uniquePhotos.has(src)) return;
      uniquePhotos.set(src, {
        src,
        alt,
        caption,
        storyId: story.id,
        storyTitle,
      });
    };

    for (const story of stories) {
      const storyData = localizeItem(story, ['title', 'body'], lang).data;
      if (story.image) {
        addPhoto(story, storyData.title, story.image, storyData.title, storyData.title);
      }

      const { images } = parseStoryBody(storyData.body);
      for (const image of images) {
        addPhoto(story, storyData.title, image.src, image.alt, image.caption);
      }
    }

    return Array.from(uniquePhotos.values());
  }, [lang]);

  const closeLightbox = useCallback(() => setActiveIndex(null), []);
  const navigateLightbox = useCallback((index) => setActiveIndex(index), []);

  return (
    <section className="section--compact">
      <div className="container">
        <div className="section-header reveal-hero">
          <span className="en-eyebrow en-eyebrow--accent">{ui.gallery.eyebrow}</span>
          <h1 className="section-title">{ui.gallery.title}</h1>
          <p className="section-subtitle">{ui.gallery.subtitle}</p>
        </div>

        {photos.length > 0 ? (
          <div className="gallery-grid">
            {photos.map((photo, idx) => (
              <RevealBlock
                as="figure"
                key={photo.src}
                delay={idx * 45}
                className="gallery-item"
              >
                <button
                  type="button"
                  className="gallery-item__image-button"
                  aria-label={`${ui.gallery.openImage}: ${photo.alt}`}
                  onClick={() => setActiveIndex(idx)}
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    className="gallery-item__image"
                    loading="lazy"
                    decoding="async"
                  />
                </button>
                <figcaption className="gallery-item__caption">
                  <span className="gallery-item__title">{photo.caption}</span>
                  <Link
                    to={`/stories/${photo.storyId}`}
                    className="gallery-item__source"
                  >
                    {photo.storyTitle} · {ui.gallery.sourceStory}
                  </Link>
                </figcaption>
              </RevealBlock>
            ))}
          </div>
        ) : (
          <EmptyFolio title={ui.gallery.emptyTitle} body={ui.gallery.emptyBody} />
        )}
      </div>

      <ImageLightbox
        images={photos}
        activeIndex={activeIndex}
        onClose={closeLightbox}
        onNavigate={navigateLightbox}
        closeLabel={ui.stories.lightboxClose}
        prevLabel={ui.stories.lightboxPrev}
        nextLabel={ui.stories.lightboxNext}
      />
    </section>
  );
}
