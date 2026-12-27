import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import {
  books,
  ROAD_TO_LONDON_ENGLISH_BOOK_ID,
  ROAD_TO_LONDON_KANNADA_BOOK_ID,
} from '../data/books.js';
import { audiobooks } from '../data/audiobooks.js';
import { SITE, SITE_IDENTITY } from '../data/site.js';
import { localizeField } from '../utils/i18n.js';
import { EditorialDivider } from '../components/EditorialDivider.jsx';
import { ExternalIcon } from '../components/EditorialIcons.jsx';

/**
 * `/contact` — Editorial correspondence colophon (no fabricated emails or phone numbers).
 */
export function ContactPage() {
  const { lang, ui } = useApp();
  const authorName = localizeField(SITE.author, 'name', lang).value;
  const email = String(SITE.author.email || SITE_IDENTITY.contactEmail || '').trim();
  const hasEmail = Boolean(email);
  const kannadaBook = books.find((book) => book.id === ROAD_TO_LONDON_KANNADA_BOOK_ID);
  const englishBook = books.find((book) => book.id === ROAD_TO_LONDON_ENGLISH_BOOK_ID);
  const audiobookPurchaseUrl = audiobooks.find((chapter) => chapter.purchaseUrl)?.purchaseUrl;
  const links = Array.isArray(SITE.author.links) && SITE.author.links.length > 0
    ? SITE.author.links
    : SITE_IDENTITY.socialLinks;
  const hasSocial = Array.isArray(links) && links.length > 0;

  return (
    <section className="section--compact">
      <div className="container--narrow">
        <div className="section-header reveal-hero">
          <span className="en-eyebrow en-eyebrow--accent">{ui.contact.eyebrow}</span>
          <h1 className="section-title">{ui.contact.title}</h1>
          <p className="section-subtitle">{ui.contact.subtitle}</p>
        </div>

        <div className="author-note-card">
          <dl className="biblio-grid">
            <div className="biblio-item">
              <dt>{ui.contact.authorLabel}</dt>
              <dd>{authorName}</dd>
            </div>
            <div className="biblio-item">
              <dt>{ui.contact.publisherLabel}</dt>
              <dd>{SITE_IDENTITY.publisher}</dd>
            </div>
            <div className="biblio-item">
              <dt>{ui.contact.kannadaBookLabel}</dt>
              <dd>
                <a
                  href={kannadaBook.purchaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-editorial"
                >
                  <span>Amazon India</span>
                  <ExternalIcon />
                </a>
              </dd>
            </div>
            <div className="biblio-item">
              <dt>{ui.contact.englishBookLabel}</dt>
              <dd>
                <a
                  href={englishBook.purchaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-editorial"
                >
                  <span>Amazon India</span>
                  <ExternalIcon />
                </a>
              </dd>
            </div>
            <div className="biblio-item">
              <dt>{ui.contact.audiobookLabel}</dt>
              <dd>
                <a
                  href={audiobookPurchaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-editorial"
                >
                  <span>MyLang.in</span>
                  <ExternalIcon />
                </a>
              </dd>
            </div>
            {hasEmail && (
              <div className="biblio-item">
                <dt>{ui.contact.emailLabel}</dt>
                <dd>
                  <a href={`mailto:${email}`} className="link-editorial">
                    {email}
                  </a>
                </dd>
              </div>
            )}
          </dl>

          {hasSocial && (
            <div className="flagship-actions" style={{ marginTop: '1.5rem' }}>
              {links.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-editorial btn-editorial--outline"
                >
                  <span>{link.label}</span>
                  <ExternalIcon />
                </a>
              ))}
            </div>
          )}
          {!hasEmail && !hasSocial && (
            <p className="contact-pending-note">{ui.contact.pendingBody}</p>
          )}
        </div>

        <EditorialDivider />
      </div>
    </section>
  );
}
