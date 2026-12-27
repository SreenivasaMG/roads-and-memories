# Chakrakshara | ಚಕ್ರಾಕ್ಷರ

A bilingual Kannada and English literary website for Sreenivasa MG Panibhate, featuring travelogues, stories, books, photographs and author information.

**Official project:** [Chakrakshara](https://xxyyzz.github.ioauthor-blog//)

## 1. Run locally

Requirements: Node.js 22.12 or newer (Node.js 22 LTS recommended), npm and Git (optional if downloading a ZIP).

Download this repository using **Code → Download ZIP**, extract it and open a terminal in the folder containing `package.json`.

```bash
npm ci
npm run dev
```

Open `http://localhost:5173/`.

To build and preview the production website:

```bash
npm run build
npm run preview
```

Open the URL printed by Vite, including its configured base path (normally `http://localhost:4173author-blog//`). The build output is generated in `dist/`.

## 2. Host on your own GitHub account

You can use any GitHub username and any repository name. Changing the repository name changes the website URL, not the Chakrakshara brand displayed on the website.

For example, a user named `john123` with a repository named `my-blog` will get:

```text
https://john123.github.io/my-blog/
```

### Step A — Get the code

- **Fork:** Click **Fork** on the original repository and choose your repository name. Clone the fork or download it as a ZIP to edit it.
- **New repository:** Download and extract the ZIP, create a public GitHub repository with any available name, and upload the project contents, not the enclosing folder. Make sure the hidden `.github/workflows/` directory is included. Do not upload `node_modules/` or `dist/`.

### Step B — Set your deployment address

The current project has deployment addresses configured for `srirakshamsauthor-blog/`. Update them before deploying under another name.

Using the example `john123/my-blog`:

| File | What to change |
| --- | --- |
| `vite.config.js` | Change the production base from `author-blog//` to `/my-blog/`. Keep the development base `/`. |
| `scripts/generate-static-routes.mjs` | Change the default `BASE_PATH` to `/my-blog/` and the default site URL host to `https://john123.github.io`. |
| `src/components/RouteMetaManager.jsx` | Set `SITE_ORIGIN` to `https://john123.github.io/my-blog` (no trailing slash). |
| `index.html` | Replace the original GitHub Pages URL with `https://john123.github.io/my-blog/`, preserving the remaining path for images, pages and SEO metadata. |
| `CONTENT_GUIDE.md` | Update the documented deployment URL. |

Replace the example username and repository name with your actual values. For a GitHub user-site repository named `USERNAME.github.io`, use `/` as the base path instead. The React Router and image helpers already use Vite's base URL; avoid adding separate hardcoded paths to them.

Search for references to the previous GitHub Pages URL in the source, and update deployment-related references only. Keep the author's name, website branding, story attributions and other external links unchanged.

Run `npm ci` and `npm run build` to confirm the configuration. Commit and push the changes to the `main` branch (or upload the changed files to your fork/repository).

### Step C — Deploy with GitHub Actions

1. Open your GitHub repository.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**, not **Deploy from a branch**. A branch-based deployment of the uncompiled React source can show a blank page.
4. Go to **Actions**. Enable workflows if GitHub asks you to do so, especially on a fork.
5. Select **Deploy Chakrakshara to GitHub Pages**, then **Run workflow** on `main`. The existing workflow builds the site and publishes `dist/`.
6. Wait for the build and deploy jobs to succeed. Use the published URL shown by GitHub Pages.

Future pushes to `main` initiate a new deployment automatically. You do not need to upload `dist/` manually.

### Step D — Verify the live website

Check the homepage, stories, book and about pages on desktop and mobile. Open a story directly by URL and refresh it. Verify photographs and navigation load without missing assets or critical console errors.

## 3. Update website content

| Content | Location |
| --- | --- |
| Author profile and contact details | `src/data/site.js` |
| Stories | `src/data/stories/` |
| Books | `src/data/books.js` |
| Road to London | `src/data/roadToLondon.js` |
| Interviews | `src/data/interviews.js` |
| Audiobooks | `src/data/audiobooks.js` |
| Photographs and public assets | `public/images/` |

To add a story, copy `src/data/stories/_story_template.js`, give it a unique filename and ID, and fill in the content. Reference photographs relative to `public/`, without a leading slash. Read [CONTENT_GUIDE.md](CONTENT_GUIDE.md) for the complete publishing instructions.

## 4. Troubleshooting

| Problem | Solution |
| --- | --- |
| Blank website | Verify the deployment source is GitHub Actions and the production base matches the repository name. |
| CSS, JavaScript or pictures return 404 | Recheck `vite.config.js`, asset paths and the deployed build. |
| Direct story URLs return errors | Confirm the static route generator ran after Vite and `dist/404.html` was generated. |
| Workflow fails | Open Actions, inspect the failing build or deploy step, and confirm Pages is enabled. |
| Old website still appears | Wait for deployment to complete, then hard-refresh or load it in a private browser window. |

## 5. Credits and permissions

Chakrakshara (ಚಕ್ರಾಕ್ಷರ) — Sreenivasa MG Panibhate / PANIBHATE Publications.

Built with React, Vite, React Router, Three.js and Lenis. No database or backend server is required for the current static website.

Public access to the repository does not itself grant permission to republish its literary works, photographs, branding or source code. Obtain permission from the relevant rights holders before redistribution or independent hosting. Preserve the original author and publisher credits.
