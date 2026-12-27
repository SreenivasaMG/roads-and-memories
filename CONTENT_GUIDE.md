# Chakrakshara (ಚಕ್ರಾಕ್ಷರ) — Author Publishing & Deployment Guide

All site data lives in plain ES modules under `src/data/`. No CMS, database, or HTML editing is needed.

---

## Five `AUTHOR_TODO` Fill-In Points

| # | Where | What to fill in | Current state while empty |
| --- | --- | --- | --- |
| 1 | `src/data/site.js` → `SITE.author.photo` | Real author portrait photo path under `public/images/` (e.g. `'images/author.jpg'`) | Displays pure typographic monogram plate on Homepage & `/about` |
| 2 | `src/data/site.js` → `SITE.author.biography` & `en.biography` | Approved biography paragraphs (`string[]`) | Shows `SITE.author.intro` cleanly on `/about` |
| 3 | `src/data/site.js` → `SITE.author.email` & `links` | Official correspondence email & public social links | `/contact` displays a discreet correspondence note |
| 4 | `src/data/roadToLondon.js` → `gallery`, `itinerary`, `excerpts` | Real expedition photos, verified day/city stops, approved excerpts | Sections stay hidden cleanly on `/road-to-london` |
| 5 | `src/data/interviews.js` & `src/data/audiobooks.js` | Real YouTube links & audiobook MP3/chapter items | Teaser stays hidden on Homepage; Watch & Listen tab shows “ಶೀಘ್ರದಲ್ಲೇ / Coming Soon” |

---

## 1. Zero-Boilerplate Story Uploads (`src/data/stories/`)

`src/data/stories/index.js` automatically discovers every `*.js` file inside `src/data/stories/` (excluding `index.js` and files starting with `_`) and sorts entries newest-to-oldest. The post-build script (`scripts/generate-static-routes.mjs`) also reads the same folder to generate individual SEO/Open Graph HTML entry pages and `sitemap.xml` entries automatically.

1. Copy [`src/data/stories/_story_template.js`](src/data/stories/_story_template.js) to e.g. `src/data/stories/story_04.js`.
2. Set a unique `id` (e.g. `'Story-04'`), ISO `date` (`'2026-12-30'`), `category`, `title`, and `excerpt`.
3. Do not include personal phone numbers or private contact details in story bylines.
4. Place story photographs under `public/images/stories/<story-folder>/` and reference them relative to `public/` **without leading slashes**:
   ```js
   image: 'images/stories/my-trip/Cover.jpg',
   ```
5. Inside `body` (and `en.body`), use plain strings with these supported constructs:
   - Inline bold: `'ಈ ಪದವನ್ನು **ದಪ್ಪಕ್ಷರದಲ್ಲಿ** ತೋರಿಸಿ.'`
   - Subheadings in Table of Contents: `'**ಮೊದಲ ಅಧ್ಯಾಯ**'` on its own line (`ಕಥಾಸಾರ:`, `ಲೇಖಕ:`, `Story Summary:`, `Author:` are automatically kept out of the TOC)
   - Horizontal divider: `'---'` on its own line
   - Lists: consecutive `'- ಅಂಶ'` lines (`<ul>`) or `'1. ಅಂಶ'` lines (`<ol>`)
   - Inline images with automatic lightbox & filename caption:
     ```js
     '__IMAGE__:images/stories/kailas/Kailash Parvat - West Side.jpeg'
     ```
     Leave `image: ''` to render in the print-book typographic layout.
6. Leave `en.body: []` if English translation is not ready yet — `/stories/:id` falls back automatically to the Kannada body with the subtle untranslated notice.

---

## 2. Interviews (`src/data/interviews.js`) & Audiobooks (`src/data/audiobooks.js`)

- Copy the commented object template inside [`src/data/interviews.js`](src/data/interviews.js) into the exported `interviews` array. Leaving `image: ''` pulls the YouTube thumbnail automatically when `url` is a valid YouTube link.
- Copy the commented template inside [`src/data/audiobooks.js`](src/data/audiobooks.js) into `audiobooks`. Chapters group by `book` and sort numerically by `number` (`1, 2, 10`).

---

## 3. Book Metadata & Verified Road to London Facts

- `src/data/books.js`, `src/data/site.js`, and `src/data/roadToLondon.js` hold *Driving the Dream... Road to London: A Thrilling Travelogue!* (`75 Days · 19,354 km · 20 Countries`, 456 pages, 14 August 2025, `PANIBHATE Publications`, `ISBN-13: 9789334367980`). Publisher, publication date, page count, and ISBN-13 are displayed inside `/road-to-london`'s Edition Details ledger while keeping the Homepage book card uncluttered.
- **Future bundle optimization:** `src/data/stories/index.js` eagerly imports `story_*.js` via `import.meta.glob` so publishing stays one-file-per-story with synchronous metadata search and zero async reader flicker (`~151 kB` gz total main chunk for 3 stories). If the archive grows beyond ~15–20 long stories, split story metadata and full bodies at build time while preserving the single-file authoring format.

---

## 4. Build & GitHub Pages Deployment

The production build targets `https://srirakshams.github.ioauthor-blog//` via `base` in [`vite.config.js`](vite.config.js) (`/` in local `npm run dev`). Override with `VITE_BASE_PATH` if deploying to a custom domain or different subpath.

```powershell
npm ci
npm run build
npm run preview
```

`npm run build` runs Vite followed by [`scripts/generate-static-routes.mjs`](scripts/generate-static-routes.mjs), generating:
- Per-route static HTML pages with Open Graph, canonical links, and JSON-LD structured data for `/road-to-london`, `/stories`, `/stories/<id>`, `/books`, `/watch-listen`, `/about`, `/contact`, and `/gallery`
- Legacy redirect HTML pages (`stories.html`, `detail.html`, `library.html`, `interviews.html`, `audiobooks.html`, `about.html`, `contact.html`)
- `404.html` SPA fallback, `.nojekyll`, `robots.txt`, and `sitemap.xml`

Automated deployment is preconfigured in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) (push to `main` or manual `workflow_dispatch`). In GitHub repository **Settings → Pages**, set **Source** to **GitHub Actions** before your first approved push.
