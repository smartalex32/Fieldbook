import { catalog } from '../src/courses.js';
import { checkNarrowVisuals } from './fixtures/narrow-visuals.js';

const rebuilt = ['database-engineering', 'software-performance-engineering', 'gfx', 'game-simulation-engine-architecture'];

// Other courses in these domains have their own sweeps.
checkNarrowVisuals({ title: 'Software, data and graphics', courses: rebuilt.map(id => catalog.coursesById.get(id)) });
