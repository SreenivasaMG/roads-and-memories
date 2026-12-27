import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { books, ROAD_TO_LONDON_ENGLISH_BOOK_ID } from '../data/books.js';
import { localizeItem } from '../utils/i18n.js';
import { BookCover } from '../components/BookCover.jsx';
import { UntranslatedNotice } from '../components/UntranslatedNotice.jsx';
import { RevealBlock } from '../components/RevealBlock.jsx';
import { ArrowRightIcon, ExternalIcon } from '../components/EditorialIcons.jsx';
import { resolvePublicAssetUrl } from '../utils/media.js';

export function BooksContent({ bookList = books } = {}) {
  const { lang, ui } = useApp();

  return (
    <div>
      {bookList.map((book, idx) => {
        const { data, hasMissingTranslation } = localizeItem(
          book,
          ['title', 'genre', 'publishedDate', 'excerpt'],
          lang
        );
        return (
          <RevealBlock as="article" key={book.id} delay={idx * 90} className="book-ledger-item">
            <BookCover
              src={book.image}
              alt={data.title}
              title={book.id === ROAD_TO_LONDON_ENGLISH_BOOK_ID ? 'Driving the Dream... Road to London' : data.title}
              subtitle={book.id === ROAD_TO_LONDON_ENGLISH_BOOK_ID ? 'A Thrilling Travelogue!' : data.genre}
              author="Sreenivasa M.G."
              spineLit
            />

            <div className="flagship-info">
              <UntranslatedNotice show={hasMissingTranslation} />
              <span className="meta-label">
                {data.genre} · {book.year}
              </span>
              <h2 className="flagship-info__title">{data.title}</h2>
              {data.excerpt && <p className="flagship-info__desc">{data.excerpt}</p>}

              <dl className="biblio-grid">
                <div className="biblio-item">
                  <dt>{ui.flagship.publishedLabel}</dt>
                  <dd>{data.publishedDate || book.year}</dd>
                </div>
                <div className="biblio-item">
                  <dt>{ui.flagship.pagesLabel}</dt>
                  <dd>{book.pages}</dd>
                </div>
              </dl>

              <div className="flagship-actions">
                <Link
                  to={book.id === ROAD_TO_LONDON_ENGLISH_BOOK_ID ? '/road-to-london' : `/books/${book.id}`}
                  className="btn-editorial"
                >
                  <span>{ui.books.viewDetails}</span>
                  <ArrowRightIcon />
                </Link>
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
                    className="btn-editorial btn-editorial--outline"
                  >
                    <span>{ui.flagship.buyAmazon}</span>
                    <ExternalIcon />
                  </a>
                )}
              </div>
            </div>
          </RevealBlock>
        );
      })}
    </div>
  );
}

export function BooksPage() {
  const { ui } = useApp();

  return (
    <section className="section--compact">
      <div className="container">
        <div className="section-header reveal-hero">
          <span className="en-eyebrow en-eyebrow--accent">{ui.books.eyebrow}</span>
          <h1 className="section-title">{ui.books.title}</h1>
          <p className="section-subtitle">{ui.books.subtitle}</p>
        </div>

        <BooksContent />
      </div>
    </section>
  );
}
