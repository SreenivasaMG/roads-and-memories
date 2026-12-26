/**
 * Story Upload Template — copy this file as e.g. `story_04.js` inside `src/data/stories/`.
 * Files starting with `_` are excluded from publication; any non-`_` `.js` file here is
 * automatically discovered and sorted newest-to-oldest across the site.
 *
 * Supported body syntax:
 * - Plain paragraph text (inline **bold** supported)
 * - "**Subheading**" on its own line -> added to collapsible Table of Contents
 * - "---" on its own line -> horizontal editorial ink divider
 * - "- Bullet item" lines -> unordered <ul> list
 * - "1. Numbered item" lines -> ordered <ol> list
 * - "__IMAGE__:images/stories/folder/Photo Name.jpeg" -> lazy squircle figure + lightbox
 */
export default {
  id: 'Story-04', // Unique URL slug -> /stories/Story-04
  title: 'ಕನ್ನಡದ ಶೀರ್ಷಿಕೆ',
  category: 'ಪ್ರವಾಸ',
  date: '2026-12-25', // YYYY-MM-DD (also controls 30-day "ನೂತನ" badge & year groups)
  minutes: 8,
  image: '', // e.g. 'images/stories/folder/cover.jpg' or '' for typographic layout
  excerpt: 'ಕಥೆಯ ಸಂಕ್ಷಿಪ್ತ ಪರಿಚಯ ಇಲ್ಲಿ...',
  location: '', // optional, e.g. 'ಬೆಂಗಳೂರು'
  seriesId: '', // optional: group multi-part stories under the same seriesId
  seriesTitle: '', // optional
  part: undefined, // optional: numeric part number (1, 2, ...)
  marginalia: '', // optional: desktop margin note (string or string[])
  body: [
    '**ಕಥಾಸಾರ:**',
    'ಸಾರಾಂಶದ ಪ್ಯಾರಾಗ್ರಾಫ್...',
    '**ಲೇಖಕ:**',
    '- ಶ್ರೀನಿವಾಸ ಎಂ.ಜಿ. ಪಾಣಿಭಾತೆ',
    '---',
    '**ಮೊದಲ ಅಧ್ಯಾಯ**',
    'ಕಥೆಯ ಪೂರ್ಣ ಪ್ಯಾರಾಗ್ರಾಫ್ ಇಲ್ಲಿ ಬರೆಯಿರಿ — **ಪ್ರಮುಖ ಪದಗಳನ್ನು** ಹೀಗೆ ದಪ್ಪಕ್ಷರದಲ್ಲಿ ಬರೆಯಬಹುದು.',
    '__IMAGE__:images/stories/kailas/Kailasa.jpeg',
    '1. ಮೊದಲ ಅಂಶ',
    '2. ಎರಡನೇ ಅಂಶ',
  ],
  comments: [
    // Display-only curated reader notes (hidden when []):
    // { name: 'ಓದುಗರು', date: '2026-12-26', text: '...', en: { name: 'Reader', text: '...' } }
  ],
  en: {
    title: '', // Leave '' until English translation is ready (falls back to Kannada cleanly)
    category: '',
    excerpt: '',
    body: [], // Leave [] to show Kannada body with subtle untranslated notice in EN mode
  },
};
