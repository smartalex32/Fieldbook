import { catalog } from '../src/courses.js';
import { checkNarrowVisuals } from './fixtures/narrow-visuals.js';

for (const id of ['robotics-autonomy', 'energy']) {
  checkNarrowVisuals(catalog.domains.find(domain => domain.id === id));
}
