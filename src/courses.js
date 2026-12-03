import { createCatalog } from './catalog.js';
import radar from './courses/radar/course.js';

export const definitions = [radar];
export const catalog = createCatalog(definitions, { legacyCourseId: 'radar' });

export const { courses, resolveRoute, readProgress } = catalog;
export { courseHref, normalizeSearch, progressKey } from './catalog.js';
