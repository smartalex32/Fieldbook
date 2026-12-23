import { catalog } from '../src/courses.js';
import { checkNarrowVisuals } from './fixtures/narrow-visuals.js';

checkNarrowVisuals(catalog.domains.find(domain => domain.courses.some(course => course.id === 'orbital-mechanics-space-systems')));
