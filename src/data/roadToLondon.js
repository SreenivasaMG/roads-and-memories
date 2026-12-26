/**
 * Road to London dossier & extensible AUTHOR_TODO slots.
 * Sections backed by empty arrays remain hidden cleanly until populated by the author.
 */

import { ROAD_TO_LONDON } from './site.js';

export const roadToLondon = {
  ...ROAD_TO_LONDON,

  // AUTHOR_TODO: 3. Road to London expedition photographs
  // Format: { src: 'images/road-to-london/photo.jpg', captionKn: '...', captionEn: '...', location: '...' }
  gallery: [],

  // AUTHOR_TODO: 4. Verified overland route stops
  // Format: { day: 1, country: 'India', city: 'Bengaluru', noteKn: '...', noteEn: '...' }
  itinerary: [],

  // AUTHOR_TODO: 5. Author-approved book excerpts
  // Format: { titleKn: '...', titleEn: '...', textKn: '...', textEn: '...' }
  excerpts: [],
};

export default roadToLondon;
