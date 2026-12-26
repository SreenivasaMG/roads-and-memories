import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { books } from '../data/books.js';
import { localizeItem } from '../utils/i18n.js';
import { BookCover } from '../components/BookCover.jsx';
import { UntranslatedNotice } from '../components/UntranslatedNotice.jsx';
import { RevealBlock } from '../components/RevealBlock.jsx';
import { ArrowRightIcon, ExternalIcon } from '../components/EditorialIcons.jsx';

export function BooksContent() {
  const { lang, ui } = useApp();

  return (
    <div>
      {books.map((book, idx) => {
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
              title={book.id === 'road-to-london' ? 'Driving the Dream... Road to London' : data.title}
              subtitle={book.id === 'road-to-london' ? 'A Thrilling Travelogue!' : data.genre}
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
                  to={book.id === 'road-to-london' ? '/road-to-london' : `/books/${book.id}`}
                  className="btn-editorial"
                >
                  <span>{ui.books.viewDetails}</span>
                  <ArrowRightIcon />
                </Link>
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
