# Chakrakshara (ಚಕ್ರಾಕ್ಷರ) — Project Rules (Art-Direction Overhaul)

## Identity & Creative Direction
- Website: ಚಕ್ರಾಕ್ಷರ — Chakrakshara | Author: Sreenivasa MG Panibhate.
- Concept: "A journey of wheels, expressed through letters" — tactile, sunlit, fluid, handcrafted linen-bound illustrated literary journal (50% literary journal, 30% illustrated & 3D travelogue, 20% author portfolio).
- Default language: Kannada (`kn`). Secondary language: English (`en`) via nested `en: {}` objects in data files.
- Never produce generic blog grids, travel-agency layouts, glossy SaaS cards, glassmorphism, neon gradients, sharp square box borders, or bouncy animations.

## Verified Flagship Work (Permanent Homepage Anchor)
- Full Title: Driving the Dream... Road to London: A Thrilling Travelogue!
- Author cover credit: Sreenivasa M.G. (Full name: Sreenivasa MG Panibhate)
- Published: 14 August 2025 | 456 pages | Publisher: PANIBHATE Publications | ISBN-13: 9789334367980 (display Publisher, publication date, page count, and ISBN-13 inside `/road-to-london` Edition Details; keep the Homepage book card and `/books` summary uncluttered).
- Expedition: Bengaluru to London | 75 Days | 19,354 Kilometres | 20 Countries (optional cost metadata: 63 Lakhs INR)
- Route Banner: Pure editorial typographic journey ribbon (`BENGALURU` / `12.97° N` — hairline + Terracotta dot + `75 DAYS · 19,354 KM · 20 COUNTRIES` — `LONDON` / `51.50° N`), horizontal 3-column on `>= 640px` and compact 2-row on `< 640px`. Zero decorative SVG landmarks.
- Strict Vector Policy: NO decorative or illustrative SVGs — real photography (`road-to-london-cover.jpg`, 14 Kailash `.jpeg` photos in `Story-01`, `Varanasi_Ghat.jpg` in `Story-02`), Three.js 3D scenes, and pure editorial typography only. Keep ONLY minimal functional UI icons (<= 24px, including the 20px Clocktower theme icon button), the official minimal `OpenBookMark` SVG brand mark (`28px` desktop / `24px` mobile) and matching `public/favicon.svg`, and the tiny CSS tiled woven-linen background texture on `body`.
- Amazon: https://www.amazon.in/Road-London-Sreenivasa-MG-Panibhate/dp/9334367989
- Cover path: `public/images/road-to-london-cover.jpg`
- Expedition vehicle: Volkswagen Tiguan SUV - My Little Cheetah...! (never a vintage van or jeep).
- Origin & Destination landmarks: Bangalore Palace (Bengaluru) and Elizabeth Tower / Big Ben & Westminster Bridge (London).
- Never fabricate travel stops, author biographies, quotes, or photographs.

## Sunlit Visual Design System (CSS Custom Properties)
- Daylight ("Sunlit Linen"):
  - `--bg: #FAF5EA`, `--surface: #F1E7D3`, `--primary: #1B3B2F`, `--secondary: #6B8E71`, `--accent: #C9633A`, `--gold: #D89B3C`, `--text: #26241F`, `--divider: #DFD2B8`.
- Evening ("Clocktower Dusk", persisted in `localStorage` key `aksharayana-theme`):
  - `--bg: #121A17`, `--surface: #1B2621`, `--primary: #F4EDE0`, `--secondary: #85A98B`, `--accent: #DE7B54`, `--gold: #F0B454`, `--text: #EFE8DA`, `--divider: #2A3832`.
- True Woven Linen Texture: Inline SVG `<pattern>` combining orthogonal warp-and-weft linen threads (2px–4px micro-weave with organic opacity variation) at ~4.5% opacity (`mix-blend-mode: multiply`) in Daylight and ~3.5% in Evening (`pointer-events: none`).

## Squircle Geometry & Smooth Scroll
- Smooth vertical scrolling via `lenis` globally (disabled when `prefers-reduced-motion: reduce` or while lightboxes/modals are open).
- Generous continuous squircle geometry (`border-radius: 26px` to `38px`, progressive `corner-shape: squircle`, smooth superellipse SVG clip masks on major editorial frames) across photos, book covers, media tiles, buttons, and the 3D scene viewport.
- Avoid jarring horizontal section background cuts; flow seamlessly over open linen space.

## Elevated Literary Typography
- Fonts: `Tiro Kannada` (Kannada display headings, hero title, story titles, pull-quotes), `Noto Sans Kannada` (Kannada reading body & UI), `Fraunces` (soft optical-size English display headings), `Newsreader` (English reading body).
- Bold display contrast (`clamp(2.6rem, 5.5vw, 4.75rem)`), Kannada reading text `18–20px`, `line-height: 1.9`, paragraph spacing `1.4em`, strict `letter-spacing: 0`.
- Reserve wide tracking (`0.14em–0.18em`) strictly for uppercase English labels (`.en-eyebrow`), never Kannada text.

## Unified Three.js 3D Arrival Journey Rules
- Style: Handcrafted sunlit **matte architectural paper-craft miniature dioramas** — `MeshStandardMaterial` with high roughness (`0.85–0.95`), low metalness (`0–0.1`), soft PCF shadows, and matching `THREE.Fog` melting into `#FAF5EA` (Daylight) or `#121A17` (Clocktower Dusk).
- Strict containment: WebGL ONLY on the Homepage Hero (`OverlandHeroScene`). Keep `/road-to-london` (single seamless pure-2D full-bleed watercolor hero using `public/images/rightsection-roadtolondon.webp`), `/stories`, `/stories/:id`, `/books`, `/watch-listen`, `/about`, `/contact`, `/gallery`, and `404` 100% pure 2D HTML/CSS (`canvasCount === 0`).
- Dedicated 3-beat Homepage Hero stage (SEPARATE from standalone `Road to London`): Wrap ONLY the Hero + `OverlandHeroScene` inside `.hero-stage` (`height: 245vh` desktop / `210vh` mobile, never `overflow: hidden`, inner `position: sticky; top: 0; height: 100vh`). Keep `Road to London` completely separate & standalone directly below it.
  - Beat 1 (`p = 0.00 → 0.22`): Hero copy sits cleanly above the opening road & SUV; lifts upward (`translateY(0 → -56px)`) and fades out (`opacity: 1 → 0`, `pointer-events: none`) while camera tracks in and SUV starts rolling (`carT: 0.00 → 0.14`).
  - Beat 2 (`p = 0.22 → 0.88`): Unobstructed drive across winding road & Westminster Bridge right up to touch Big Ben's plaza base (`carT: 0.14 → 1.00`) with minimal bottom-center `BENGALURU —●— LONDON` hairline cue.
  - Beat 3 (`p = 0.88 → 1.00`): Brief arrival breath parked against Big Ben as golden clock face & top spire beacon bloom softly, then unpins naturally into standalone `Road to London`.
  - Use frame-rate-independent exponential smoothing (`1 - Math.exp(-10 * dt)`) and crisp `lenis` (`duration: 0.9`, `wheelMultiplier: 1.0`).
- `/road-to-london`: Fast pure-2D page featuring an integrated full-bleed `.rtl-hero` (`public/images/rightsection-roadtolondon.webp`, borderless directly on the woven linen background, editorial copy upper-left, damped scroll + fine-pointer parallax artwork right-bottom, and Clocktower Dusk twilight grading + amber Big Ben glow; `canvasCount === 0`).
- Performance & safety: Cap `pixelRatio` cleanly (`1.5` mobile / `1.75` desktop), pause `requestAnimationFrame` when offscreen via `IntersectionObserver`, dispose all geometries/materials/renderers on unmount, and render sunlit linen photography fallback (`DioramaPhotoFallback`) if WebGL fails or `prefers-reduced-motion: reduce` is enabled (no vector landscape SVGs).

## Header Navigation & Minimal Theme Toggle
- Brand lockup (`.brand`): Horizontal flex row (`display: inline-flex; align-items: center; gap: 11px; flex-shrink: 0; white-space: nowrap;`) pairing the official minimal `OpenBookMark` SVG mark (`28px` desktop / `24px` mobile, `#1B3B2F` Daylight / `#D8C39A` Evening) with `.brand__text` (`display: inline-flex; flex-direction: column; align-items: flex-start; gap: 4px;`): Kannada `ಚಕ್ರಾಕ್ಷರ` (`line-height: 1.35`) and tagline `ಚಕ್ರಗಳ ಪಯಣ, ಅಕ್ಷರಗಳ ಅಭಿವ್ಯಕ್ತಿ.` Matching `public/favicon.svg` uses warm sand-gold `#E5D3AD` on `#1B3B2F` squircle.
- Main navbar: Home (`/`), About the Author (`/about`), Literature (Stories, Books, Audiobooks), Media Presence (Interviews, Paper Publications, YouTube Links), Gallery (`/gallery`), and Contact (`/contact`). Keep Stories, Books, and Audiobooks grouped under Literature; keep Interviews, Paper Publications, and YouTube Links grouped under Media Presence.
- Inside `/stories`, render an understated hairline 3-tab bar synced via `?tab=`: **Stories / ಕಥೆಗಳು** (default), **Books / ಪುಸ್ತಕಗಳು**, and **Watch & Listen / ನೋಡಿ ಮತ್ತು ಕೇಳಿ**. Redirect legacy `/books`, `/watch-listen`, `/interviews`, and `/audiobooks` smoothly to the matching `/stories` tab (highlighting `Stories` in the navbar, all pure 2D with `canvasCount === 0`).
- Minimal icon-only theme toggle (`36px × 36px` circular ghost button): crisp `20px × 20px` Clocktower (Big Ben) SVG icon — unlit forest-ink (`#1B3B2F`) outline in Daylight and warm parchment (`#EFE8DA`) outline with amber-gold (`#F0B454`) lit clock face & spire lantern (`drop-shadow` halo, no rays) in Evening (`aksharayana-theme` in `localStorage`, bilingual `aria-label` and `title`, zero text labels in the header).

## Backward-Compatible Modular Data Schema (`src/data/`)
- Stories live one-file-per-story inside `src/data/stories/` (`story_01.js`, `story_02.js`, `story_03.js`, plus `_story_template.js`) auto-discovered via `import.meta.glob` in `src/data/stories/index.js`. Keep Kannada at the root and optional English fields inside `en: {}`. If an English field is missing or empty, fall back to Kannada cleanly.
- `roadToLondon.js`, `books.js`, `interviews.js`, `audiobooks.js`, and `site.js` provide clean `AUTHOR_TODO` slots with safe empty states and display-only safe plain-text comments (hidden when empty).

## Verification Standard
- Run `npm run build`, inspect live dev server in Daylight and Clocktower Dusk at `1440px` and `360px` (verifying scroll start → arrival touching Big Ben, linen weave, squircles, `Tiro Kannada` typography), and capture before/after screenshot Artifacts.
