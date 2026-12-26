import { sortStoriesNewestFirst } from '../../utils/journal.js';

/**
 * Auto-discovered modular story registry.
 * Drop any new `story_XX.js` exporting `default { id, title, ... }` into
 * `src/data/stories/` and it is automatically included across Homepage,
 * Archive, Year Groups, Search, Category Filters, and Series Navigation.
 *
 * Files starting with `_` (such as `_story_template.js`) and `index.js` are excluded.
 */
const storyModules = import.meta.glob('./*.js', { eager: true });

const rawStories = Object.entries(storyModules)
  .filter(([filePath]) => {
    const base = filePath.split('/').pop() || '';
    return base !== 'index.js' && !base.startsWith('_');
  })
  .map(([, mod]) => mod?.default || mod)
  .filter((entry) => entry && typeof entry === 'object' && entry.id);

export const stories = sortStoriesNewestFirst(rawStories);
export default stories;
