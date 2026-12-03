import { createCatalog } from './catalog.js';
import aiMl from './courses/ai-ml/course.js';
import containerization from './courses/containerization/course.js';
import digitalSignalProcessing from './courses/digital-signal-processing/course.js';
import modelingSimulation from './courses/modeling-simulation/course.js';
import radar from './courses/radar/course.js';
import securityPlus from './courses/security-plus/course.js';
import systemsEngineering from './courses/systems-engineering/course.js';

export const definitions = [
  aiMl, containerization, digitalSignalProcessing, modelingSimulation,
  radar, securityPlus, systemsEngineering,
];
export const catalog = createCatalog(definitions, {
  legacyCourseId: 'radar',
  learningPaths: [
    {
      id: 'sensor-software', title: 'Sensor software engineer',
      description: 'Interpret sensor measurements, assess model performance and prepare a service for deployment.',
      courseIds: ['radar', 'ai-ml', 'containerization'],
    },
    {
      id: 'platform-engineering', title: 'Platform engineer',
      description: 'Package and operate services, then review defensive controls and governance.',
      courseIds: ['containerization', 'security-plus'],
    },
    {
      id: 'security-practice', title: 'Early-career security practitioner',
      description: 'Study the exam objectives and apply infrastructure concepts to a running service.',
      courseIds: ['security-plus', 'containerization'],
    },
  ],
});

export const { courses, resolveRoute, readProgress } = catalog;
export { courseHref, normalizeSearch, progressKey } from './catalog.js';
