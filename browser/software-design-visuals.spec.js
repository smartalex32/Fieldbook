import { catalog } from '../src/courses.js';
import { checkNarrowVisuals } from './fixtures/narrow-visuals.js';

const rebuilt = ['distributed-systems', 'messaging-protocols-event-driven-architecture', 'software-architecture-system-design', 'software-design-patterns'];

// Other courses in this domain have their own sweeps.
checkNarrowVisuals({ title: 'Software design and messaging', courses: rebuilt.map(id => catalog.coursesById.get(id)) });
