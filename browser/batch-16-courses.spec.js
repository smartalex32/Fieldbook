import { test } from '@playwright/test';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { checkLabAcceptance } from './fixtures/lab-acceptance.js';

test.describe.configure({ mode: 'parallel' });

const courseIds = ['agentic-design-patterns-workflow-engineering'];

for (const courseId of courseIds) {
  checkCourseExperience(courseId, { checkConsole: true });
  checkLabAcceptance(courseId);
}
