import { catalog } from '../src/courses.js';
import { checkNarrowVisuals } from './fixtures/narrow-visuals.js';

const rebuilt = ['algorithms-data-structures'];
checkNarrowVisuals({ title: 'Code and concurrency', courses: rebuilt.map(id => catalog.coursesById.get(id)) });
