import { createCatalog } from './catalog.js';
import aiMl from './courses/ai-ml/course.js';
import appliedEngineeringMathematics from './courses/applied-engineering-mathematics/course.js';
import containerization from './courses/containerization/course.js';
import digitalSignalProcessing from './courses/digital-signal-processing/course.js';
import modelingSimulation from './courses/modeling-simulation/course.js';
import probabilityStatistics from './courses/probability-statistics-data-analysis/course.js';
import radar from './courses/radar/course.js';
import securityPlus from './courses/security-plus/course.js';
import systemsEngineering from './courses/systems-engineering/course.js';

// The full catalog resolves these links. Course manifests can also run in isolation.
const preparation = {
  'ai-ml': [
    { label: 'Refresh vectors and projections', courseId: 'applied-engineering-mathematics', lessonId: 'vectors-and-projections' },
    { label: 'Refresh conditional probability', courseId: 'probability-statistics-data-analysis', lessonId: 'conditional-probability' },
  ],
  'digital-signal-processing': [
    { label: 'Refresh complex numbers', courseId: 'applied-engineering-mathematics', lessonId: 'complex-numbers' },
  ],
  'modeling-simulation': [
    { label: 'Refresh first-order balance models', courseId: 'applied-engineering-mathematics', lessonId: 'first-order-balances' },
    { label: 'Review sampling variability before comparing replications', courseId: 'probability-statistics-data-analysis', lessonId: 'sampling-distributions' },
  ],
  'probability-statistics-data-analysis': [
    { label: 'Refresh exponentials and natural logarithms', courseId: 'applied-engineering-mathematics', lessonId: 'exponentials-and-logarithms' },
  ],
  'systems-engineering': [
    { label: 'Optional application: evidence for a simulation model', courseId: 'modeling-simulation', lessonId: 'verification-and-validation' },
  ],
  radar: [
    { label: 'Explore sampling and aliasing in more depth', courseId: 'digital-signal-processing', lessonId: 'sampling-and-aliasing' },
  ],
};

export const definitions = [
  aiMl, appliedEngineeringMathematics, containerization, digitalSignalProcessing,
  modelingSimulation, probabilityStatistics, radar, securityPlus, systemsEngineering,
].map(course => {
  const links = preparation[course.id];
  if (!links) return course;
  return {
    ...course,
    overview: {
      ...course.overview,
      prerequisites: [...(course.overview.prerequisites ?? []), ...links],
    },
  };
});
export const catalog = createCatalog(definitions, {
  legacyCourseId: 'radar',
  learningPaths: [
    {
      id: 'sensor-software', title: 'Sensor software engineer',
      description: 'Interpret and process sensor measurements, assess model performance and prepare a service for deployment.',
      courseIds: ['radar', 'digital-signal-processing', 'ai-ml', 'containerization'],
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
    {
      id: 'model-development', title: 'Engineering model developer',
      description: 'Use mathematics and statistical evidence to develop and review simulation models.',
      courseIds: ['applied-engineering-mathematics', 'probability-statistics-data-analysis', 'modeling-simulation'],
    },
    {
      id: 'systems-integration', title: 'Systems integration engineer',
      description: 'Translate stakeholder needs into evidence and use simulation when a decision needs it.',
      courseIds: ['systems-engineering', 'modeling-simulation'],
    },
  ],
});

export const { courses, resolveRoute, readProgress } = catalog;
export { courseHref, normalizeSearch, progressKey } from './catalog.js';
