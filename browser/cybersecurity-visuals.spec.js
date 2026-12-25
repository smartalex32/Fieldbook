import { catalog } from '../src/courses.js';
import { checkNarrowVisuals } from './fixtures/narrow-visuals.js';

const rebuilt = ['applied-cryptography'];

checkNarrowVisuals({ title: 'Cybersecurity', courses: rebuilt.map(id => catalog.coursesById.get(id)) });
