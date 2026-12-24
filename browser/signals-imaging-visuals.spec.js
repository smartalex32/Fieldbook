import { catalog } from '../src/courses.js';
import { checkNarrowVisuals } from './fixtures/narrow-visuals.js';

const rebuilt = ['digital-signal-processing', 'computer-vision-image-processing', 'digital-image-signal-compression'];
const domain = catalog.domains.find(({ courses }) => courses.some(({ id }) => id === rebuilt[0]));

checkNarrowVisuals({ ...domain, courses: domain.courses.filter(({ id }) => rebuilt.includes(id)) });
