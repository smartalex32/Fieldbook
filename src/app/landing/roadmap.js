import { disciplines } from '../../learning.js';

const domainIds = new Map(Object.entries(disciplines).map(([id, title]) => [title, id]));
const upcomingStatuses = new Map([
  ['backlog', 'Planned'],
  ['planned', 'Planned'],
  ['in progress', 'In progress'],
]);

// The roadmap tables own proposed courses until their manifests enter the registry.
export function readUpcomingCourses(roadmap) {
  const courses = [];
  let discipline;
  for (const line of roadmap.split(/\r?\n/)) {
    if (line.startsWith('## ')) discipline = domainIds.get(line.slice(3).trim());
    if (!discipline || !line.startsWith('| ')) continue;
    const [, id, title, , stage, , summary] = line.split('|').map(cell => cell.trim());
    const status = upcomingStatuses.get(stage?.toLowerCase());
    if (status && id && title && summary) {
      courses.push({ id, title: title.replace(/^\[([^\]]+)\]\([^)]+\)$/, '$1'), summary, discipline, status });
    }
  }
  return courses;
}
