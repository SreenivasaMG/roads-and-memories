(() => {
  const collections = ['stories', 'books', 'interviews', 'audiobooks', 'paperPublications', 'youtubeLinks'];
  const loaded = new Set();
  const pending = new Map();

  window.STORIES = [];
  window.BOOKS = [];
  window.INTERVIEWS = [];
  window.AUDIOBOOKS = [];
  window.PAPER_PUBLICATIONS = [];
  window.YOUTUBE_LINKS = [];

  function collectionForUrl(value) {
    const url = new URL(value, location.href);
    const page = url.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
    if (page === 'index') return collections;

    const pageCollections = {
      stories: ['stories'],
      library: ['books'],
      interviews: ['interviews'],
      audiobooks: ['audiobooks'],
      'paper-publications': ['paperPublications'],
      'youtube-links': ['youtubeLinks'],
      'photo-gallery': ['stories', 'books', 'interviews', 'paperPublications']
    };
    if (pageCollections[page]) return pageCollections[page];

    if (page === 'detail') {
      const typeCollections = {
        story: 'stories',
        book: 'books',
        interview: 'interviews',
        audio: 'audiobooks'
      };
      const collection = typeCollections[url.searchParams.get('type')];
      return collection ? [collection] : [];
    }

    return [];
  }

  function loadScript(src) {
    if (loaded.has(src)) return Promise.resolve();
    if (pending.has(src)) return pending.get(src);

    const request = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => {
        loaded.add(src);
        pending.delete(src);
        resolve();
      };
      script.onerror = () => {
        pending.delete(src);
        reject(new Error(`Failed to load data file: ${src}`));
      };
      document.head.append(script);
    });
    pending.set(src, request);
    return request;
  }

  window.loadCollections = async names => {
    for (const name of names) {
      if (!Object.hasOwn(window.DATA_FILES, name)) {
        throw new Error(`Unknown data collection: ${name}`);
      }
      for (const src of window.DATA_FILES[name]) await loadScript(src);
    }
  };
  window.collectionsForUrl = collectionForUrl;
  window.DATA_READY = window.loadCollections(collectionForUrl(location.href));
})();
