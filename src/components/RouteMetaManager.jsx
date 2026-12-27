import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { stories } from '../data/stories/index.js';
import { books } from '../data/books.js';
import { resolveStoryById } from '../utils/journal.js';
import { localizeItem } from '../utils/i18n.js';

const SITE_ORIGIN = 'https://srirakshams.github.ioauthor-blog/';

function upsertMeta(selector, attrName, attrVal, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Updates document title, description, canonical link, and Open Graph tags on SPA navigation.
 */
export function RouteMetaManager() {
  const { pathname, search } = useLocation();
  const { lang } = useApp();

  useEffect(() => {
    const cleanPath = pathname.replace(/\/+$/, '') || '/';
    let title = 'ಚಕ್ರಾಕ್ಷರ — Chakrakshara | Sreenivasa MG Panibhate';
    let desc =
      'Chakrakshara by Sreenivasa MG Panibhate — a journey of wheels, expressed through letters.';
    let canonicalPath = cleanPath === '/' ? '/' : cleanPath;

    if (cleanPath === '/road-to-london') {
      title = 'Road to London — Chakrakshara | Sreenivasa MG Panibhate';
      desc =
        'Driving the Dream... Road to London: A Thrilling Travelogue! — 75 days, 19,354 km, 20 countries from Bengaluru to London.';
    } else if (cleanPath === '/stories') {
      const tab = new URLSearchParams(search).get('tab');
      if (tab === 'books') {
        title = 'ಪುಸ್ತಕಗಳು — Books | ಚಕ್ರಾಕ್ಷರ';
        desc = 'Published works by Sreenivasa MG Panibhate — PANIBHATE Publications.';
      } else if (tab === 'watch-listen') {
        title = 'ನೋಡಿ ಮತ್ತು ಕೇಳಿ — Watch & Listen | ಚಕ್ರಾಕ್ಷರ';
        desc = 'Recorded interviews and audiobook chapters from Chakrakshara.';
      } else {
        title = 'ಕಥೆಗಳು — Stories | ಚಕ್ರಾಕ್ಷರ';
        desc = 'Travel writing, spiritual journeys, and life reflections in Kannada and English.';
      }
    } else if (cleanPath.startsWith('/stories/')) {
      const rawId = cleanPath.slice('/stories/'.length);
      const story = resolveStoryById(stories, rawId);
      if (story) {
        const loc = localizeItem(story, ['title', 'excerpt'], lang).data;
        title = `${loc.title} | ಚಕ್ರಾಕ್ಷರ — Chakrakshara`;
        desc = loc.excerpt || desc;
        canonicalPath = `/stories/${story.id}`;
      }
    } else if (cleanPath.startsWith('/books/')) {
      const rawId = cleanPath.slice('/books/'.length);
      const book = books.find((b) => b.id === rawId);
      if (book) {
        const loc = localizeItem(book, ['title', 'excerpt'], lang).data;
        title = `${loc.title} | ಚಕ್ರಾಕ್ಷರ`;
        desc = loc.excerpt || desc;
      }
    } else if (cleanPath === '/about') {
      title = 'ಪರಿಚಯ — About | ಚಕ್ರಾಕ್ಷರ';
      desc = 'About Sreenivasa MG Panibhate and PANIBHATE Publications.';
    } else if (cleanPath === '/interviews') {
      title = 'ಸಂದರ್ಶನಗಳು — Interviews | ಚಕ್ರಾಕ್ಷರ';
      desc = 'Recorded conversations and interviews from Chakrakshara.';
    } else if (cleanPath === '/audiobooks') {
      title = 'ಧ್ವನಿ ಪುಸ್ತಕಗಳು — Audiobooks | ಚಕ್ರಾಕ್ಷರ';
      desc = 'Audiobook chapters organized by book.';
    } else if (cleanPath === '/paper-publications') {
      title = 'ಪತ್ರಿಕೆ ಪ್ರಕಟಣೆಗಳು — Paper Publications | ಚಕ್ರಾಕ್ಷರ';
      desc = 'Writing published in newspapers and magazines.';
    } else if (cleanPath === '/youtube-links') {
      title = 'ಯೂಟ್ಯೂಬ್ ಲಿಂಕ್‌ಗಳು — YouTube Links | ಚಕ್ರಾಕ್ಷರ';
      desc = 'Selected YouTube videos by Sreenivasa Gangadhara.';
    } else if (cleanPath === '/contact') {
      title = 'ಸಂಪರ್ಕ — Contact | ಚಕ್ರಾಕ್ಷರ';
      desc = 'Publishing and reader correspondence for Chakrakshara.';
    } else if (cleanPath === '/gallery') {
      title = 'ಗ್ಯಾಲರಿ — Gallery | ಚಕ್ರಾಕ್ಷರ';
      desc = 'Photographs from journeys and stories by Sreenivasa MG Panibhate.';
    }

    document.title = title;
    const canonicalUrl = `${SITE_ORIGIN}${canonicalPath === '/' ? '/' : canonicalPath}`;
    upsertMeta('meta[name="description"]', 'name', 'description', desc);
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', desc);
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertCanonical(canonicalUrl);
  }, [pathname, search, lang]);

  return null;
}
