/**
 * Pure 2D scalable journal utilities for Chakrakshara.
 * Zero external dependencies; tested via Node assertions.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Parses a story date string (ISO `YYYY-MM-DD`, human readable date, etc.)
 * into a UTC timestamp or null if invalid.
 */
export function parseStoryTimestamp(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const trimmed = dateStr.trim();
  if (!trimmed) return null;

  // Prefer deterministic UTC parsing for ISO YYYY-MM-DD
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return Date.UTC(Number(y), Number(m) - 1, Number(d));
  }

  const parsed = Date.parse(trimmed);
  return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Extracts a 4-digit publication year string for chronological grouping.
 */
export function getStoryYear(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return 'Undated';
  const yearMatch = /\b(19|20)\d{2}\b/.exec(dateStr);
  if (yearMatch) return yearMatch[0];
  const ts = parseStoryTimestamp(dateStr);
  return ts !== null ? String(new Date(ts).getUTCFullYear()) : 'Undated';
}

/**
 * Returns true if the story date falls within the last `windowDays` days (default 30)
 * relative to `nowMs` (never flags future dates beyond 1 day skew).
 */
export function isRecentStory(dateStr, nowMs = Date.now(), windowDays = 30) {
  const ts = parseStoryTimestamp(dateStr);
  if (ts === null) return false;
  const diff = nowMs - ts;
  return diff >= -DAY_MS && diff <= windowDays * DAY_MS;
}

/**
 * Sorts stories newest-to-oldest deterministically.
 */
export function sortStoriesNewestFirst(list) {
  return [...(Array.isArray(list) ? list : [])].sort((a, b) => {
    const ta = parseStoryTimestamp(a?.date);
    const tb = parseStoryTimestamp(b?.date);
    if (ta !== null && tb !== null && ta !== tb) return tb - ta;
    if (ta !== null && tb === null) return -1;
    if (ta === null && tb !== null) return 1;
    return String(b?.date ?? '').localeCompare(String(a?.date ?? ''));
  });
}

/**
 * Groups an already-sorted list of stories by descending year.
 */
export function groupStoriesByYear(list) {
  const map = new Map();
  for (const item of list) {
    const year = getStoryYear(item?.date);
    if (!map.has(year)) map.set(year, []);
    map.get(year).push(item);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => {
      if (a === 'Undated') return 1;
      if (b === 'Undated') return -1;
      return Number(b) - Number(a);
    })
    .map(([year, items]) => ({ year, items }));
}

/**
 * Instant bilingual search across root Kannada fields and nested `en` overrides.
 */
export function matchesBilingualSearch(story, rawQuery) {
  if (!rawQuery || typeof rawQuery !== 'string') return true;
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;

  const haystack = [
    story?.title,
    story?.category,
    story?.excerpt,
    story?.location,
    story?.seriesTitle,
    story?.marginalia,
    story?.date,
    story?.en?.title,
    story?.en?.category,
    story?.en?.excerpt,
    story?.en?.location,
    story?.en?.seriesTitle,
    story?.en?.marginalia,
  ]
    .filter((v) => typeof v === 'string' && v.trim().length > 0)
    .join(' ')
    .toLowerCase();

  return haystack.includes(q);
}

/**
 * Computes series part metadata automatically (e.g. `part`, `totalParts`, `seriesId`).
 */
export function buildSeriesMetaMap(allStories) {
  const counts = new Map();
  for (const s of Array.isArray(allStories) ? allStories : []) {
    if (s?.seriesId) {
      counts.set(s.seriesId, (counts.get(s.seriesId) || 0) + 1);
    }
  }
  return counts;
}

/**
 * Creates a URL-safe stable anchor slug for TOC headings.
 */
export function makeHeadingId(index) {
  return `section-${index + 1}`;
}

/**
 * Derives a clean editorial caption from a story image path:
 * - strips path & extension
 * - turns " - " into an em-dash " — "
 * - replaces underscores and hyphens with spaces & collapses whitespace
 */
export function formatImageCaptionFromPath(rawPath) {
  if (typeof rawPath !== 'string' || !rawPath.trim()) return '';
  const fileName = rawPath.trim().split('/').pop() || '';
  const withoutExt = fileName.replace(/\.[^.]+$/, '');
  return withoutExt
    .replace(/\s+-\s+/g, ' — ')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Splits inline `**bold**` segments cleanly without HTML string injection.
 */
export function splitInlineBold(text) {
  const input = String(text ?? '');
  const parts = input.split(/(\*\*[^*]+\*\*)/g);
  const tokens = [];
  for (const part of parts) {
    if (!part) continue;
    const match = /^\*\*([^*]+)\*\*$/.exec(part);
    if (match) {
      tokens.push({ bold: true, text: match[1] });
    } else {
      tokens.push({ bold: false, text: part });
    }
  }
  return tokens;
}

const TOC_EXCLUDED_HEADINGS = new Set([
  'ಕಥಾಸಾರ',
  'ಲೇಖಕ',
  'story summary',
  'author',
]);

export function isExcludedTocHeading(headingText) {
  const normalized = String(headingText || '')
    .replace(/[:：\s]+$/g, '')
    .trim()
    .toLowerCase();
  return TOC_EXCLUDED_HEADINGS.has(normalized);
}

/**
 * Resolves legacy story IDs / aliases (case-insensitive IDs and legacy `rain-memories` alias).
 */
export function resolveStoryById(allStories, rawId) {
  if (!Array.isArray(allStories) || !rawId) return null;
  const trimmed = String(rawId).trim();
  const alias = trimmed.toLowerCase() === 'rain-memories' ? 'Story-01' : trimmed;

  const exact = allStories.find((s) => s?.id === alias);
  if (exact) return exact;

  const lower = alias.toLowerCase();
  return allStories.find((s) => String(s?.id || '').toLowerCase() === lower) || null;
}

/**
 * Parses `body` entries into normalized safe render blocks + auto-generated TOC.
 * Supports:
 * - `__IMAGE__:<path>` lines -> squircle figure with lightbox + filename-derived caption
 * - `---` lines -> editorial ink divider
 * - `**Heading**` standalone bold lines -> subheading (included in TOC unless metadata header)
 * - `## ` / `### ` headings -> subheading in TOC
 * - `- ` bullet lines -> semantic `<ul>` list
 * - `1. ` numbered lines -> semantic `<ol>` list
 * - inline `**bold**` inside paragraphs & list items
 * - structured `{ type: 'heading' | 'quote' | 'image' }` objects
 */
export function parseStoryBody(body) {
  const raw = Array.isArray(body) ? body : [];
  const blocks = [];
  const toc = [];
  const images = [];

  for (let i = 0; i < raw.length;) {
    const entry = raw[i];

    if (typeof entry === 'string') {
      const trimmed = entry.trim();
      if (!trimmed) {
        i += 1;
        continue;
      }

      if (trimmed === '---') {
        blocks.push({ type: 'divider' });
        i += 1;
        continue;
      }

      const imageMatch = /^__IMAGE__:(.+)$/.exec(trimmed);
      if (imageMatch) {
        const src = imageMatch[1].trim();
        const caption = formatImageCaptionFromPath(src);
        const imageIndex = images.length;
        const imgObj = { src, alt: caption, caption };
        images.push(imgObj);
        blocks.push({ type: 'image', imageIndex, ...imgObj });
        i += 1;
        continue;
      }

      if (trimmed.startsWith('### ')) {
        const text = trimmed.slice(4).trim();
        const excluded = isExcludedTocHeading(text);
        const id = excluded ? null : makeHeadingId(toc.length);
        if (!excluded) toc.push({ id, text, level: 3 });
        blocks.push({ type: 'heading', id, text, level: 3, isMetaHeading: excluded });
        i += 1;
        continue;
      }

      if (trimmed.startsWith('## ')) {
        const text = trimmed.slice(3).trim();
        const excluded = isExcludedTocHeading(text);
        const id = excluded ? null : makeHeadingId(toc.length);
        if (!excluded) toc.push({ id, text, level: 2 });
        blocks.push({ type: 'heading', id, text, level: 2, isMetaHeading: excluded });
        i += 1;
        continue;
      }

      const boldHeadingMatch = /^\*\*([^*]+)\*\*\s*$/.exec(trimmed);
      if (boldHeadingMatch) {
        const text = boldHeadingMatch[1].trim();
        const excluded = isExcludedTocHeading(text);
        const id = excluded ? null : makeHeadingId(toc.length);
        if (!excluded) toc.push({ id, text, level: 2 });
        blocks.push({
          type: 'heading',
          id,
          text,
          level: excluded ? 3 : 2,
          isMetaHeading: excluded,
        });
        i += 1;
        continue;
      }

      if (/^-\s+/.test(trimmed)) {
        const items = [];
        while (i < raw.length && typeof raw[i] === 'string') {
          const m = /^-\s+(.+)$/.exec(raw[i].trim());
          if (!m) break;
          items.push(m[1]);
          i += 1;
        }
        blocks.push({ type: 'list', ordered: false, items });
        continue;
      }

      if (/^\d+\.\s+/.test(trimmed)) {
        const items = [];
        while (i < raw.length && typeof raw[i] === 'string') {
          const m = /^\d+\.\s+(.+)$/.exec(raw[i].trim());
          if (!m) break;
          items.push(m[1]);
          i += 1;
        }
        blocks.push({ type: 'list', ordered: true, items });
        continue;
      }

      blocks.push({ type: 'paragraph', text: entry });
      i += 1;
      continue;
    }

    if (entry && typeof entry === 'object') {
      if (entry.type === 'heading' && entry.text) {
        const text = String(entry.text);
        const level = entry.level === 3 ? 3 : 2;
        const excluded = isExcludedTocHeading(text);
        const id = excluded ? null : makeHeadingId(toc.length);
        if (!excluded) toc.push({ id, text, level });
        blocks.push({ type: 'heading', id, text, level, isMetaHeading: excluded });
      } else if (entry.type === 'divider') {
        blocks.push({ type: 'divider' });
      } else if (entry.type === 'quote' && entry.text) {
        blocks.push({
          type: 'quote',
          text: String(entry.text),
          attribution: entry.attribution ? String(entry.attribution) : '',
        });
      } else if (entry.type === 'image' && entry.src) {
        const imageIndex = images.length;
        const caption = String(entry.caption || formatImageCaptionFromPath(entry.src));
        const imgObj = {
          src: String(entry.src),
          alt: String(entry.alt || caption),
          caption,
        };
        images.push(imgObj);
        blocks.push({ type: 'image', imageIndex, ...imgObj });
      } else if (entry.text) {
        blocks.push({ type: 'paragraph', text: String(entry.text) });
      }
    }

    i += 1;
  }

  return { blocks, toc, images };
}

/**
 * Resolves "Continue the Journey" navigation for a story:
 * Strictly prioritizes Next Part within the same `seriesId` (ascending `part`).
 * Falls back to adjacent chronological stories outside a series.
 */
export function getStoryNavigation(currentStory, allStories) {
  if (!currentStory || !Array.isArray(allStories) || allStories.length < 2) {
    return { prev: null, next: null, nextIsSeriesPart: false, prevIsSeriesPart: false };
  }

  let prev = null;
  let next = null;
  let nextIsSeriesPart = false;
  let prevIsSeriesPart = false;

  if (currentStory.seriesId) {
    const seriesList = allStories
      .filter((s) => s?.seriesId === currentStory.seriesId)
      .sort((a, b) => Number(a?.part || 0) - Number(b?.part || 0));
    const idx = seriesList.findIndex((s) => s.id === currentStory.id);
    if (idx !== -1) {
      if (idx + 1 < seriesList.length) {
        next = seriesList[idx + 1];
        nextIsSeriesPart = true;
      }
      if (idx > 0) {
        prev = seriesList[idx - 1];
        prevIsSeriesPart = true;
      }
    }
  }

  const ordered = sortStoriesNewestFirst(allStories);
  const gIdx = ordered.findIndex((s) => s.id === currentStory.id);

  if (!next && gIdx !== -1) {
    // Prefer older entry (next chapter moving down the archive) or newer wrap
    next = ordered[gIdx + 1] || ordered[0] || null;
    if (next?.id === currentStory.id) next = null;
  }

  if (!prev && gIdx !== -1 && gIdx > 0) {
    prev = ordered[gIdx - 1];
    if (prev?.id === currentStory.id) prev = null;
  }

  return { prev, next, nextIsSeriesPart, prevIsSeriesPart };
}
