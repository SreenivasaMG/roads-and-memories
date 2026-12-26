import React from 'react';

export function EmptyFolio({ title, body, children }) {
  return (
    <div className="empty-folio">
      <span className="empty-folio__ornament" aria-hidden="true">
        ✦
      </span>
      <div>
        <h3 className="empty-folio__title">{title}</h3>
        <p className="empty-folio__body">{body}</p>
        {children}
      </div>
    </div>
  );
}
