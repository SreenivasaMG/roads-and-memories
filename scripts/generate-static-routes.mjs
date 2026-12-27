/**
 * Post-build static route, legacy redirect, SEO, robots.txt & sitemap.xml generator
 * for GitHub Pages project-subdirectory hosting (`https://srirakshams.github.ioauthor-blog//`).
 * Zero external dependencies; auto-discovers every published story under src/data/stories/.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const STORIES_DIR = path.join(ROOT, 'src', 'data', 'stories');
const BASE_PATH = (process.env.VITE_BASE_PATH || 'author-blog//').replace(/\/?$/, '/');
const SITE_ORIGIN = (process.env.SITE_ORIGIN || `https://srirakshams.github.io${BASE_PATH}`).replace(/\/+$/, '');
const PATH_SEGMENTS_TO_KEEP = BASE_PATH.split('/').filter(Boolean).length;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function encodeAssetUrl(relPath) {
  if (!relPath) return `${SITE_ORIGIN}/images/road-to-london-cover.jpg`;
  if (/^https?:\/\//i.test(relPath)) return relPath;
  const clean = String(relPath).replace(/^(\.\/|\/)+/, '');
  return `${SITE_ORIGIN}/${clean.split('/').map(encodeURIComponent).join('/')}`;
}

function renderRouteHtml(template, { title, description, canonical, ogType = 'website', image, ldJson }) {
  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:type" content="${escapeHtml(ogType)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:image" content="${escapeHtml(image)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:image" content="${escapeHtml(image)}" />`
  );
  if (ldJson) {
    const safeJson = JSON.stringify(ldJson, null, 2).replace(/</g, '\\u003c');
    html = html.replace(
      /<script\s+type="application\/ld\+json"\s+id="site-ld-json">[\s\S]*?<\/script>/,
      `<script type="application/ld+json" id="site-ld-json">\n${safeJson}\n    </script>`
    );
  }
  return html;
}

async function writeRoutePage(relDir, html) {
  const targetDir = path.join(DIST, relDir);
  await fs.mkdir(targetDir, { recursive: true });
  await fs.writeFile(path.join(targetDir, 'index.html'), html, 'utf8');
}

function redirectHtml(targetPath, title = 'Redirecting — Chakrakshara') {
  const abs = `${BASE_PATH}${String(targetPath).replace(/^\/+/, '')}`;
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="robots" content="noindex, follow" />
    <title>${escapeHtml(title)}</title>
    <meta http-equiv="refresh" content="0; url=${escapeHtml(abs)}" />
    <script>window.location.replace(${JSON.stringify(abs)} + window.location.hash);</script>
  </head>
  <body>
    <p>Redirecting to <a href="${escapeHtml(abs)}">${escapeHtml(abs)}</a>…</p>
  </body>
</html>
`;
}

function detailRedirectHtml() {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="robots" content="noindex, follow" />
    <title>Redirecting — Chakrakshara</title>
    <script>
      (function () {
        var base = ${JSON.stringify(BASE_PATH)};
        var params = new URLSearchParams(window.location.search);
        var type = (params.get('type') || '').toLowerCase();
        var rawId = (params.get('id') || '').trim();
        var dest = base + 'stories/';
        if (type === 'story') {
          var map = { 'story-01': 'Story-007', 'story-02': 'Story-001', 'story-03': 'Story-002', 'rain-memories': 'Story-007' };
          var resolved = map[rawId.toLowerCase()] || rawId;
          dest = resolved ? base + 'stories/' + encodeURIComponent(resolved) + '/' : base + 'stories/';
        } else if (type === 'book') {
          dest = !rawId || rawId === 'first-travelogue' || rawId === 'road-to-london'
            ? base + 'road-to-london/'
            : base + 'books/' + encodeURIComponent(rawId) + '/';
        } else if (type === 'interview') {
          dest = base + 'stories/?tab=watch-listen#interviews';
        } else if (type === 'audio' || type === 'audiobook') {
          dest = base + 'stories/?tab=watch-listen#audiobooks';
        }
        window.location.replace(dest);
      })();
    </script>
  </head>
  <body>
    <p>Redirecting to <a href="${escapeHtml(BASE_PATH)}stories">Chakrakshara Stories</a>…</p>
  </body>
</html>
`;
}

function spa404Html() {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>ಚಕ್ರಾಕ್ಷರ — Chakrakshara</title>
    <script>
      // GitHub Pages SPA fallback preserving clean paths under ${BASE_PATH}
      (function (l) {
        var pathSegmentsToKeep = ${PATH_SEGMENTS_TO_KEEP};
        l.replace(
          l.protocol + '//' + l.hostname + (l.port ? ':' + l.port : '') +
            l.pathname.split('/').slice(0, 1 + pathSegmentsToKeep).join('/') + '/?/' +
            l.pathname.slice(1).split('/').slice(pathSegmentsToKeep).join('/').replace(/&/g, '~and~') +
            (l.search ? '&' + l.search.slice(1).replace(/&/g, '~and~') : '') +
            l.hash
        );
      })(window.location);
    </script>
  </head>
  <body></body>
</html>
`;
}

async function loadStories() {
  const entries = await fs.readdir(STORIES_DIR);
  const files = entries.filter((f) => f.endsWith('.js') && f !== 'index.js' && !f.startsWith('_')).sort();
  const list = [];
  for (const file of files) {
    const mod = await import(pathToFileURL(path.join(STORIES_DIR, file)).href);
    const story = mod.default || mod;
    if (story && story.id) list.push(story);
  }
  return list.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
}

async function main() {
  const template = await fs.readFile(path.join(DIST, 'index.html'), 'utf8');
  const stories = await loadStories();
  const coverUrl = `${SITE_ORIGIN}/images/road-to-london-cover.jpg`;
  const watercolorUrl = `${SITE_ORIGIN}/images/rightsection-roadtolondon.webp`;

  const bookLd = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: 'Driving the Dream... Road to London: A Thrilling Travelogue!',
    author: { '@type': 'Person', name: 'Sreenivasa MG Panibhate' },
    publisher: { '@type': 'Organization', name: 'PANIBHATE Publications' },
    datePublished: '2025-08-14',
    numberOfPages: 456,
    isbn: '9789334367980',
    url: `${SITE_ORIGIN}/road-to-london`,
    image: coverUrl,
    sameAs: 'https://www.amazon.in/Road-London-Sreenivasa-MG-Panibhate/dp/9334367989',
  };

  const routes = [
    {
      dir: 'road-to-london',
      title: 'Road to London — Chakrakshara | Sreenivasa MG Panibhate',
      description: 'Driving the Dream... Road to London: A Thrilling Travelogue! — 75 days, 19,354 km, 20 countries from Bengaluru to London.',
      canonical: `${SITE_ORIGIN}/road-to-london`,
      ogType: 'book',
      image: watercolorUrl,
      ldJson: bookLd,
      lastmod: '2025-08-14',
    },
    {
      dir: 'stories',
      title: 'ಕಥೆಗಳು — Stories | ಚಕ್ರಾಕ್ಷರ',
      description: 'Stories, travel writing, and reflections from journeys near and far by Sreenivasa MG Panibhate.',
      canonical: `${SITE_ORIGIN}/stories`,
      ogType: 'website',
      image: coverUrl,
      lastmod: stories[0]?.date || '2025-08-14',
    },
    {
      dir: 'books',
      title: 'ಪುಸ್ತಕಗಳು — Books | ಚಕ್ರಾಕ್ಷರ',
      description: 'Published works by Sreenivasa MG Panibhate — PANIBHATE Publications.',
      canonical: `${SITE_ORIGIN}/stories?tab=books`,
      ogType: 'website',
      image: coverUrl,
      lastmod: '2025-08-14',
      sitemap: false,
    },
    {
      dir: 'books/road-to-london',
      title: 'Driving the Dream... Road to London | ಚಕ್ರಾಕ್ಷರ',
      description: 'Driving the Dream... Road to London: A Thrilling Travelogue! — 75 days, 19,354 km, 20 countries.',
      canonical: `${SITE_ORIGIN}/road-to-london`,
      ogType: 'book',
      image: coverUrl,
      ldJson: bookLd,
      sitemap: false,
    },
    {
      dir: 'watch-listen',
      title: 'ನೋಡಿ ಮತ್ತು ಕೇಳಿ — Watch & Listen | ಚಕ್ರಾಕ್ಷರ',
      description: 'Recorded conversations and audiobook chapters from Chakrakshara.',
      canonical: `${SITE_ORIGIN}/stories?tab=watch-listen`,
      ogType: 'website',
      image: coverUrl,
      sitemap: false,
    },
    {
      dir: 'interviews',
      title: 'ಸಂದರ್ಶನಗಳು — Interviews | ಚಕ್ರಾಕ್ಷರ',
      description: 'Recorded conversations and interviews from Chakrakshara.',
      canonical: `${SITE_ORIGIN}/interviews`,
      ogType: 'website',
      image: coverUrl,
      lastmod: '2026-09-19',
    },
    {
      dir: 'audiobooks',
      title: 'ಧ್ವನಿ ಪುಸ್ತಕಗಳು — Audiobooks | ಚಕ್ರಾಕ್ಷರ',
      description: 'Audiobook chapters organized by book.',
      canonical: `${SITE_ORIGIN}/audiobooks`,
      ogType: 'website',
      image: coverUrl,
      lastmod: '2026-08-18',
    },
    {
      dir: 'paper-publications',
      title: 'ಪತ್ರಿಕೆ ಪ್ರಕಟಣೆಗಳು — Paper Publications | ಚಕ್ರಾಕ್ಷರ',
      description: 'Writing published in newspapers and magazines.',
      canonical: `${SITE_ORIGIN}/paper-publications`,
      ogType: 'website',
      image: coverUrl,
      lastmod: '2026-09-12',
    },
    {
      dir: 'youtube-links',
      title: 'ಯೂಟ್ಯೂಬ್ ಲಿಂಕ್‌ಗಳು — YouTube Links | ಚಕ್ರಾಕ್ಷರ',
      description: 'Selected YouTube videos by Sreenivasa Gangadhara.',
      canonical: `${SITE_ORIGIN}/youtube-links`,
      ogType: 'website',
      image: coverUrl,
      lastmod: '2026-06-27',
    },
    {
      dir: 'about',
      title: 'ಪರಿಚಯ — About | ಚಕ್ರಾಕ್ಷರ',
      description: 'About Sreenivasa MG Panibhate and PANIBHATE Publications.',
      canonical: `${SITE_ORIGIN}/about`,
      ogType: 'profile',
      image: coverUrl,
      ldJson: {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: 'Sreenivasa MG Panibhate',
        alternateName: ['Sreenivasa M.G.', 'ಶ್ರೀನಿವಾಸ ಎಂ.ಜಿ. ಪಾಣಿಭಾತೆ'],
        url: `${SITE_ORIGIN}/about`,
      },
      lastmod: '2025-08-14',
    },
    {
      dir: 'contact',
      title: 'ಸಂಪರ್ಕ — Contact | ಚಕ್ರಾಕ್ಷರ',
      description: 'Publishing and reader correspondence for Chakrakshara.',
      canonical: `${SITE_ORIGIN}/contact`,
      ogType: 'website',
      image: coverUrl,
      lastmod: '2025-08-14',
    },
    {
      dir: 'gallery',
      title: 'ಗ್ಯಾಲರಿ — Gallery | ಚಕ್ರಾಕ್ಷರ',
      description: 'Photographs from journeys and stories by Sreenivasa MG Panibhate.',
      canonical: `${SITE_ORIGIN}/gallery`,
      ogType: 'website',
      image: coverUrl,
      lastmod: stories[0]?.date || '2025-08-14',
    },
  ];

  for (const story of stories) {
    const imgUrl = encodeAssetUrl(story.image);
    routes.push({
      dir: `stories/${story.id}`,
      title: `${story.title} | ಚಕ್ರಾಕ್ಷರ — Chakrakshara`,
      description: story.excerpt || story.en?.excerpt || story.title,
      canonical: `${SITE_ORIGIN}/stories/${encodeURIComponent(story.id)}`,
      ogType: 'article',
      image: imgUrl,
      ldJson: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: story.title,
        alternativeHeadline: story.en?.title || undefined,
        description: story.excerpt || undefined,
        datePublished: story.date || undefined,
        inLanguage: 'kn',
        image: imgUrl,
        author: { '@type': 'Person', name: 'Sreenivasa MG Panibhate' },
        publisher: { '@type': 'Organization', name: 'PANIBHATE Publications' },
        mainEntityOfPage: `${SITE_ORIGIN}/stories/${encodeURIComponent(story.id)}`,
      },
      lastmod: story.date || '2025-08-14',
    });
  }

  for (const r of routes) {
    const html = renderRouteHtml(template, r);
    await writeRoutePage(r.dir, html);
  }

  // Legacy alias redirect for old story slug (trailing slash avoids static-server .html loops)
  await writeRoutePage('stories/rain-memories', redirectHtml('stories/Story-007/', 'Redirecting — Chakrakshara'));
  await writeRoutePage('stories/Story-01', redirectHtml('stories/Story-007/', 'Redirecting — Chakrakshara'));
  await writeRoutePage('stories/Story-02', redirectHtml('stories/Story-001/', 'Redirecting — Chakrakshara'));
  await writeRoutePage('stories/Story-03', redirectHtml('stories/Story-002/', 'Redirecting — Chakrakshara'));

  // Legacy static HTML redirect files (trailing slashes ensure directory index.html resolves cleanly without loops)
  await fs.writeFile(path.join(DIST, 'stories.html'), redirectHtml('stories/'), 'utf8');
  await fs.writeFile(path.join(DIST, 'library.html'), redirectHtml('stories/?tab=books'), 'utf8');
  await fs.writeFile(path.join(DIST, 'interviews.html'), redirectHtml('interviews/'), 'utf8');
  await fs.writeFile(path.join(DIST, 'audiobooks.html'), redirectHtml('audiobooks/'), 'utf8');
  await fs.writeFile(path.join(DIST, 'paper-publications.html'), redirectHtml('paper-publications/'), 'utf8');
  await fs.writeFile(path.join(DIST, 'youtube-links.html'), redirectHtml('youtube-links/'), 'utf8');
  await fs.writeFile(path.join(DIST, 'about.html'), redirectHtml('about/'), 'utf8');
  await fs.writeFile(path.join(DIST, 'contact.html'), redirectHtml('contact/'), 'utf8');
  await fs.writeFile(path.join(DIST, 'detail.html'), detailRedirectHtml(), 'utf8');

  // SPA fallback 404.html for GitHub Pages
  await fs.writeFile(path.join(DIST, '404.html'), spa404Html(), 'utf8');

  // robots.txt & sitemap.xml
  const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`;
  await fs.writeFile(path.join(DIST, 'robots.txt'), robotsTxt, 'utf8');

  const sitemapUrls = [
    { loc: `${SITE_ORIGIN}/`, lastmod: stories[0]?.date || '2025-08-14' },
    ...routes.filter((r) => r.sitemap !== false).map((r) => ({ loc: r.canonical, lastmod: r.lastmod })),
  ];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map(
    (u) => `  <url>\n    <loc>${escapeHtml(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${escapeHtml(u.lastmod)}</lastmod>` : ''}\n  </url>`
  )
  .join('\n')}
</urlset>
`;
  await fs.writeFile(path.join(DIST, 'sitemap.xml'), sitemapXml, 'utf8');

  // Ensure Jekyll doesn't ignore anything on GitHub Pages
  await fs.writeFile(path.join(DIST, '.nojekyll'), '', 'utf8');

  console.log(`Generated ${routes.length} static route pages, legacy redirects, 404.html, robots.txt, and sitemap.xml (${sitemapUrls.length} URLs).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
