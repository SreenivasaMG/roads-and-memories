import React from 'react';
import { useApp } from '../context/AppContext.jsx';

export function UntranslatedNotice({ show }) {
  const { lang, ui } = useApp();
  if (!show || lang !== 'en') return null;

  return (
    <div className="untranslated-notice" role="status">
      <span lang="kn">{ui.untranslated}</span>
    </div>
  );
}
