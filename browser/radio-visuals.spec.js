import { catalog } from '../src/courses.js';
import { checkNarrowVisuals } from './fixtures/narrow-visuals.js';

const rebuilt = ['rf-electromagnetic-engineering', 'antenna-microwave-engineering', 'communications-engineering'];

// Other courses in these domains have their own sweeps.
checkNarrowVisuals({ title: 'Radio', courses: rebuilt.map(id => catalog.coursesById.get(id)) });
