import { catalog } from '../src/courses.js';
import { checkNarrowVisuals } from './fixtures/narrow-visuals.js';

const rebuilt = ['modeling-simulation', 'verification-validation-accreditation'];

checkNarrowVisuals({ title: 'Simulation and high-performance computing', courses: rebuilt.map(id => catalog.coursesById.get(id)) });
