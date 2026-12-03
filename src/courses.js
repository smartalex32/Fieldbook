import { createCatalog } from './catalog.js';
import aiMl from './courses/ai-ml/course.js';
import containerization from './courses/containerization/course.js';
import radar from './courses/radar/course.js';
import securityPlus from './courses/security-plus/course.js';

export const definitions = [aiMl, containerization, radar, securityPlus];
export const catalog = createCatalog(definitions, { legacyCourseId: 'radar' });

export const { courses, resolveRoute, readProgress } = catalog;
export { courseHref, normalizeSearch, progressKey } from './catalog.js';
