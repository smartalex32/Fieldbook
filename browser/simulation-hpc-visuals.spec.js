import { catalog } from '../src/courses.js';
import { checkNarrowVisuals } from './fixtures/narrow-visuals.js';

const rebuilt = ['modeling-simulation', 'verification-validation-accreditation', 'distributed-simulation', 'hpc',
  'scientific-machine-learning-physics-informed-modeling'];

checkNarrowVisuals({ title: 'Simulation and high-performance computing', courses: rebuilt.map(id => catalog.coursesById.get(id)) });
