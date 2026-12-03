import { createCatalog } from './catalog.js';
import radar from './courses/radar/course.js';
import securityPlus from './courses/security-plus/course.js';

export const definitions = [radar, securityPlus];
export const catalog = createCatalog(definitions, { legacyCourseId: 'radar' });

export const { courses, resolveRoute, readProgress } = catalog;
export { courseHref, normalizeSearch, progressKey } from './catalog.js';
