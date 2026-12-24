import { catalog } from '../src/courses.js';
import { checkNarrowVisuals } from './fixtures/narrow-visuals.js';

const rebuilt = ['instrumentation-measurement-science', 'gis', 'sonar-underwater-acoustics', 'lidar-engineering-point-cloud-processing'];

// Other courses in these domains have their own sweeps.
checkNarrowVisuals({ title: 'Sensing and mapping', courses: rebuilt.map(id => catalog.coursesById.get(id)) });
