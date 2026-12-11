import { test } from '@playwright/test';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { checkLabAcceptance } from './fixtures/lab-acceptance.js';

const courseIds = [
  'agentic-design-patterns-workflow-engineering',
  'edge-computing-iot-architecture',
  'space-mission-operations-ground-systems',
  'spacecraft-systems-engineering',
  'space-environment-space-weather',
];

test.describe.configure({ mode: 'parallel' });

for (const courseId of courseIds) {
  checkCourseExperience(courseId, { checkConsole: true });
  checkLabAcceptance(courseId);
}
