# ಚಕ್ರಾಕ್ಷರ · Chakrakshara
A minimal Kannada-first author website. All content is stored in editable JavaScript arrays; no database, Firebase, CMS, backend, npm, build process or user registration. Comments are display-only and added manually by the maintainer.

All sample names, dates, titles, text, images and comments are placeholders. Replace them before public launch. No real purchase, interview, audio or contact links are supplied.

## Preview
Extract the ZIP, open the `aksharayana` folder in VS Code and double-click `index.html`, or use a local static server:

```powershell
py -m http.server 8000
```
Open http://localhost:8000. Stop with Ctrl+C. No installation is needed beyond Python for the optional local server. Google Fonts are optional external resources; local fallback fonts are used if unavailable. YouTube thumbnails require internet when video URLs are configured.

## Edit content (all in `data/`)
| File | Purpose |
|---|---|
| `site.js` | Site name, biography, author image, homepage text, contact and social links |
| `stories.js` | Story entries and comments |
| `books.js` | Book entries, Amazon URL and comments |
| `interviews.js` | YouTube links and comments |
| `audiobooks.js` | Chapter numbers, listening links and comments |

Duplicate one complete `{ ... },` entry in the relevant array, then edit the values. Keep unique, stable `id` values (letters, digits, hyphens recommended). Save files as UTF-8 for Kannada. Add images in `assets/images/` and reference them by path, e.g. `assets/images/my-book.jpg`. Use the existing sample structure. See `CONTENT_GUIDE.md` for copy-ready templates.

Comments are manually curated: obtain permission from the reader to publish their name and words, then add to the relevant entry's `comments` array. Never add private contact details or unpublished manuscripts to a public repo. No reader data is collected by the site itself.

## Publish to GitHub Pages (PowerShell / VS Code terminal)
Run from the extracted `aksharayana` folder (the folder containing `index.html`). Use a new repo name if this one already exists:

```powershell
git init -b main
git add .
git commit -m "Initial Kannada author website"
gh auth login
gh repo create kannada-author-blog --public --source=. --remote=origin --push
```

In the new repository on GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: main → /(root) → Save**. GitHub displays the published address when deployment completes. Typical URL: `https://YOUR-USERNAME.github.io/kannada-author-blog/`. The `.nojekyll` file tells GitHub Pages to serve static assets without Jekyll processing. All website paths are relative, so repository subpath hosting works.

For later edits:

```powershell
git add .
git commit -m "Update author website content"
git push
```

## Structure
```
index.html             Homepage
about.html             Author biography
stories.html           Story listing/search
library.html           Books
interviews.html        Video cards
audiobooks.html       Numbered audio tiles
detail.html           Individual entry + manually published comments
contact.html           Optional contact page
404.html               Not-found page
assets/css/style.css   Theme and responsive layout
assets/js/app.js       Rendering and simple browser interactions
assets/images/         Replaceable SVG sample artwork
data/                  Editable content blocks
CONTENT_GUIDE.md       Copy/paste entry templates
```

## Limitations
- This is a JavaScript-rendered static website. Readers need JavaScript enabled. Detail pages use query URLs, so per-entry SEO and link previews are limited compared with a static generator.
- Comments cannot be submitted on the website; no online moderation dashboard or accounts exist.
- Links remain disabled until real URLs are provided. Audio and interview media are external links, not hosted or embedded players.
- Theme and reading size are saved locally in the reader's browser. No tracking or analytics are included.
- Custom domain and actual GitHub deployment are not configured in the ZIP.

## v1.1 — Faster navigation and English

- Internal page and content links now use the History API to update the URL and render the destination in the existing document. Direct links and ordinary new-tab clicks still work. Browsers that restrict History API navigation for local files fall back to a normal page load; use `python -m http.server 8000` to test.
- Removed vertical hover movement and shortened remaining card/button transitions to 80 ms. External font stylesheets no longer block initial rendering. The site's original colors are unchanged.
- The English / ಕನ್ನಡ switch translates the interface and displays the optional `en` fields in the data files. All original sample text has English translations. Kannada remains the default; the browser remembers the selection. New content requires an editor-supplied translation, otherwise the original Kannada appears. No Firebase, CMS, translation API or build process is needed.
- Browser back/forward restores story search and filter state when the language matches.

### Updating an existing v1.0 repository

Back up your current repository first. If you already replaced any sample content, **do not overwrite your `data/` or `assets/images/` folders**. Copy the updated HTML files, `assets/css/style.css`, `assets/js/app.js`, `assets/js/ui.js`, and documentation from v1.1. Your previous data fields are compatible; add `en` objects to your actual entries using `CONTENT_GUIDE.md`. If you have not changed any sample content, you can replace all supplied files with v1.1. Preserve `.git` and any other custom files.

Test locally, then run `git add .`, `git commit -m "Improve navigation and add English language option"`, and `git push` in the existing repository. Do not initialize a new repository.

### Verification scope

JavaScript syntax, rendered Kannada/English content, card click handling, simulated browser history, search/filter state, reading controls, dark mode and layouts from 320 to 1440 px were checked in an isolated Chromium document. The test environment blocked direct URL navigation and external fonts, so real History API integration, actual font rendering and live network timings must be verified on the deployed site. No live deployment was performed.
