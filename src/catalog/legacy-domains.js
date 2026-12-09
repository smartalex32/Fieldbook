// Earlier bookmarks still open their original collections. Saved interests in
// those collections expand to the domains that now contain their courses.
export const legacyDomains = [
  {
    id: 'mathematics',
    title: 'Engineering mathematics and science',
    label: 'Mathematics & science',
    summary: 'Quantities, models and statistical evidence that engineering work relies on.',
    successors: ['applied-mathematics', 'physics-materials'],
  },
  {
    id: 'sensors',
    title: 'Sensors, aerospace and physical systems',
    label: 'Sensors & aerospace',
    summary: 'How physical systems sense the world, and how their signals are measured and processed.',
    successors: ['physics-materials', 'electromagnetics-photonics', 'signal-processing-sensing', 'space-systems', 'robotics-autonomy'],
  },
  {
    id: 'modeling',
    title: 'Modeling, simulation and data science',
    label: 'Modeling & data science',
    summary: 'Build models from data and simulation, then judge when their results can be trusted.',
    successors: ['simulation-computing', 'ai-data', 'systems-lifecycle'],
  },
  {
    id: 'software',
    title: 'Software engineering and architecture',
    label: 'Software engineering',
    summary: 'Design, build and maintain software systems.',
    successors: ['software-development', 'computer-systems-networking'],
  },
  {
    id: 'infrastructure',
    title: 'Infrastructure and cybersecurity',
    label: 'Infrastructure & security',
    summary: 'Package, operate and defend the services that run engineering work.',
    successors: ['computer-systems-networking', 'cloud-devops', 'cybersecurity'],
  },
  {
    id: 'professional',
    title: 'Engineering management and professional development',
    label: 'Engineering practice',
    summary: 'Turn stakeholder needs into requirements, decisions and verified evidence.',
    successors: ['systems-lifecycle', 'technical-leadership'],
  },
];

const previousDiscipline = new Map([
  ['applied-mathematics', 'mathematics'],
  ['physics-materials', 'sensors'],
  ['electromagnetics-photonics', 'sensors'],
  ['signal-processing-sensing', 'sensors'],
  ['space-systems', 'sensors'],
  ['robotics-autonomy', 'sensors'],
  ['simulation-computing', 'modeling'],
  ['ai-data', 'modeling'],
  ['software-development', 'software'],
  ['computer-systems-networking', 'infrastructure'],
  ['cloud-devops', 'infrastructure'],
  ['cybersecurity', 'infrastructure'],
  ['systems-lifecycle', 'professional'],
  ['technical-leadership', 'professional'],
]);

const previousCourseDiscipline = new Map([
  ['physics-for-engineers', 'mathematics'],
  ['computer-architecture', 'software'],
  ['emb', 'software'],
  ['digital-engineering-mbse', 'modeling'],
]);

export function legacyDisciplineOf(course) {
  return previousCourseDiscipline.get(course.id) ?? previousDiscipline.get(course.overview?.discipline);
}

const successorsById = new Map(legacyDomains.map(({ id, successors }) => [id, successors]));

export function updateDomainInterests(preferences) {
  if (!preferences) return preferences;
  return {
    ...preferences,
    interests: [...new Set(preferences.interests.flatMap(id => successorsById.get(id) ?? [id]))],
  };
}
