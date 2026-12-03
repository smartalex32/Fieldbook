import { test } from '@playwright/test';
import { checkCourseExperience } from './fixtures/course-experience.js';

test.describe.configure({ mode: 'parallel' });

for (const courseId of [
  'coordinate-systems-transformations',
  'numerical-methods',
  'computer-networking',
  'devsecops-ci-cd',
  'digital-engineering-mbse',
]) {
  checkCourseExperience(courseId);
}
