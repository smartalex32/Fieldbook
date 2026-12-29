import { catalog } from '../src/courses.js';
import { checkNarrowVisuals } from './fixtures/narrow-visuals.js';

const rebuilt = ['applied-cryptography', 'secure-software-engineering', 'devsecops-ci-cd', 'security-plus'];

checkNarrowVisuals({ title: 'Cybersecurity', courses: rebuilt.map(id => catalog.coursesById.get(id)) });
