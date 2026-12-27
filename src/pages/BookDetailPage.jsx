import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { books } from '../data/books.js';
import { localizeItem } from '../utils/i18n.js';
import { BookCover } from '../components/BookCover.jsx';
import { CommentsList } from '../components/CommentsList.jsx';
import { EmptyFolio } from '../components/EmptyFolio.jsx';
import { UntranslatedNotice } from '../components/UntranslatedNotice.jsx';
import { ExternalIcon } from '../components/EditorialIcons.jsx';
import { resolvePublicAssetUrl } from '../utils/media.js';
import { BookMetadata } from '../components/BookMetadata.jsx';

export function BookDetailPage() {
  const { id } = useParams();
  const { lang, ui } = useApp();
  const book = books.find((b) => b.id === id);

  if (!book) {
    return (
      <section className="section--compact">
        <div className="container--narrow">
          <Link to="/stories?tab=books" className="link-editorial">
            {ui.books.backToList}
          </Link>
          <div style={{ marginTop: '2rem' }}>
            <EmptyFolio title={ui.books.notFoundTitle} body={ui.books.notFoundBody} />
          </div>
        </div>
      </section>
    );
  }

  const { data, hasMissingTranslation } = localizeItem(
    book,
    ['title', 'genre', 'publishedDate', 'excerpt', 'body'],
    lang
  );
  const paragraphs = Array.isArray(data.body) ? data.body : [];

  return (
    <section className="section--compact">
      <div className="container">
        <div style={{ marginBottom: '2rem' }}>
          <Link to="/stories?tab=books" className="link-editorial">
            {ui.books.backToList}
          </Link>
        </div>

        <UntranslatedNotice show={hasMissingTranslation} />

        <div className="flagship-spread">
          <BookCover
            src={book.image}
            alt={data.title}
            title={data.title}
            subtitle={data.genre}
            author="Sreenivasa M.G."
          />

          <div className="flagship-info">
            <span className="meta-label">
              {data.genre} · {book.year}
            </span>
            <h1 className="flagship-info__title">{data.title}</h1>
            {data.excerpt && <p className="flagship-info__desc">{data.excerpt}</p>}

            <BookMetadata book={book} publishedDate={data.publishedDate} />

            {(book.samplePdf || book.purchaseUrl) && (
              <div className="flagship-actions">
                {book.samplePdf && (
                  <a
                    href={resolvePublicAssetUrl(book.samplePdf)}
                    download
                    className="btn-editorial btn-editorial--outline"
                  >
                    <span>{ui.books.downloadSample}</span>
                  </a>
                )}
                {book.purchaseUrl && (
                  <a
                    href={book.purchaseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-editorial"
                  >
                    <span>{ui.flagship.buyAmazon}</span>
                    <ExternalIcon />
                  </a>
                )}
              </div>
            )}

            {paragraphs.length > 0 && (
              <div className="reading-prose" style={{ marginTop: '1rem' }}>
                {paragraphs.map((p, idx) => (
                  <p key={idx}>{String(p)}</p>
                ))}
              </div>
            )}

            <CommentsList comments={book.comments} />
          </div>
        </div>
      </div>
    </section>
  );
}
