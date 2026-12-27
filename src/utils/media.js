/**
 * Media & collection utilities for Chakrakshara.
 * - Strictly parses valid YouTube links to auto-derive thumbnail URLs.
 * - Groups audiobook chapters by `book` and sorts numerically by `number`.
 */

const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

export function extractYouTubeId(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;

  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');

  if (host === 'youtu.be') {
    const candidate = parsed.pathname.split('/').filter(Boolean)[0] || '';
    return YOUTUBE_ID_RE.test(candidate) ? candidate : null;
  }

  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
    const vParam = parsed.searchParams.get('v');
    if (vParam && YOUTUBE_ID_RE.test(vParam)) return vParam;

    const parts = parsed.pathname.split('/').filter(Boolean);
    if (['embed', 'shorts', 'live', 'v'].includes(parts[0]) && parts[1]) {
      return YOUTUBE_ID_RE.test(parts[1]) ? parts[1] : null;
    }
  }

  return null;
}

/**
 * Safely resolves public/ asset paths (including filenames with spaces and Vite BASE_URL)
 * while preserving external http(s) URLs and blocking directory traversal.
 */
export function resolvePublicAssetUrl(rawPath) {
  if (typeof rawPath !== 'string') return '';
  const trimmed = rawPath.trim();
  if (!trimmed) return '';

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : '';
    } catch {
      return '';
    }
  }

  if (trimmed.includes('..')) return '';

  const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanRel = trimmed.replace(/^(\.\/|\/)+/, '');
  if (!cleanRel) return '';

  let decoded;
  try {
    decoded = decodeURI(cleanRel);
  } catch {
    decoded = cleanRel;
  }

  const encodedRel = decoded
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');

  return `${normalizedBase}${encodedRel}`;
}

export function getInterviewThumbnail(interview) {
  if (!interview || typeof interview !== 'object') return null;
  if (typeof interview.image === 'string' && interview.image.trim().length > 0) {
    return resolvePublicAssetUrl(interview.image.trim());
  }
  return getYouTubeThumbnail(interview.url);
}

export function getYouTubeThumbnail(rawUrl) {
  const id = extractYouTubeId(rawUrl);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}

export function groupAudiobooksByBook(chapters, lang = 'kn') {
  if (!Array.isArray(chapters) || chapters.length === 0) return [];

  const groups = new Map();

  for (const ch of chapters) {
    if (!ch || typeof ch !== 'object') continue;
    const rawBookKey = String(ch.book || '').trim() || 'Untitled';
    if (!groups.has(rawBookKey)) {
      const displayBook =
        lang === 'en' && ch.en && typeof ch.en.book === 'string' && ch.en.book.trim()
          ? ch.en.book.trim()
          : rawBookKey;
      groups.set(rawBookKey, {
        bookKey: rawBookKey,
        displayBook,
        isFallbackBook:
          lang === 'en' && !(ch.en && typeof ch.en.book === 'string' && ch.en.book.trim()),
        chapters: [],
      });
    }
    groups.get(rawBookKey).chapters.push(ch);
  }

  const result = Array.from(groups.values());
  for (const group of result) {
    group.chapters.sort((a, b) => {
      const numA = Number(a.number);
      const numB = Number(b.number);
      const validA = Number.isFinite(numA);
      const validB = Number.isFinite(numB);
      if (validA && validB) return numA - numB;
      if (validA) return -1;
      if (validB) return 1;
      return String(a.number ?? '').localeCompare(String(b.number ?? ''));
    });
  }

  return result;
}
