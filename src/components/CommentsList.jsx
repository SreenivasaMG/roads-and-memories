import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import { localizeField } from '../utils/i18n.js';

/**
 * Display-only reader comments component.
 * - Renders strictly as plain text (no dangerouslySetInnerHTML, no submission form).
 * - Localizes `name` and `text` using nested `en: { name, text }`.
 * - Hidden completely when `comments` is empty or missing.
 */
export function CommentsList({ comments }) {
  const { lang, ui } = useApp();

  if (!Array.isArray(comments) || comments.length === 0) {
    return null;
  }

  return (
    <section className="comments-section" aria-label={ui.comments.title}>
      <h2 className="comments-section__title">{ui.comments.title}</h2>
      <ul className="comments-list">
        {comments.map((comment, idx) => {
          const nameRes = localizeField(comment, 'name', lang);
          const textRes = localizeField(comment, 'text', lang);
          const safeName = String(nameRes.value ?? '');
          const safeText = String(textRes.value ?? '');
          const safeDate = comment?.date ? String(comment.date) : '';

          if (!safeText.trim()) return null;

          return (
            <li className="comment-item" key={`${safeName}-${safeDate}-${idx}`}>
              <div className="comment-item__head">
                <span className="comment-item__author" lang={nameRes.isFallback ? 'kn' : undefined}>
                  {safeName}
                </span>
                {safeDate && <span className="comment-item__date">{safeDate}</span>}
              </div>
              <p className="comment-item__text" lang={textRes.isFallback ? 'kn' : undefined}>
                {safeText}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
