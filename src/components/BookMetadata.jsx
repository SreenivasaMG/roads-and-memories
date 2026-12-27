import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import { SITE } from '../data/site.js';
import { localizeField } from '../utils/i18n.js';

export function BookMetadata({ book, publishedDate, pages = book.pages, children }) {
  const { lang, ui } = useApp();
  const authorName = localizeField(SITE.author, 'name', lang).value;

  return (
    <dl className="biblio-grid">
      <div className="biblio-item">
        <dt>{ui.books.authorLabel}</dt>
        <dd>{authorName}</dd>
      </div>
      <div className="biblio-item">
        <dt>{ui.flagship.publishedLabel}</dt>
        <dd>{publishedDate || book.publishedDate || book.year}</dd>
      </div>
      {pages && (
        <div className="biblio-item">
          <dt>{ui.flagship.pagesLabel}</dt>
          <dd>{pages}</dd>
        </div>
      )}
      {book.publisher && (
        <div className="biblio-item">
          <dt>{ui.flagship.publisherLabel}</dt>
          <dd>{book.publisher}</dd>
        </div>
      )}
      {book.isbn && (
        <div className="biblio-item">
          <dt>{ui.flagship.isbnLabel}</dt>
          <dd>{book.isbn}</dd>
        </div>
      )}
      {book.authorContact && (
        <div className="biblio-item">
          <dt>{ui.flagship.contactLabel}</dt>
          <dd>
            <a href={`tel:${book.authorContact}`}>{book.authorContact}</a>
          </dd>
        </div>
      )}
      {children}
    </dl>
  );
}
