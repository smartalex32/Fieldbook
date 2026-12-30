import { expect, test } from '@playwright/test';
import { assessmentHref, courseHref } from '../src/catalog.js';
import { catalog } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';

test.describe.configure({ mode: 'parallel' });

const courseIds = [
  'electrical-engineering-fundamentals',
  'robotics-autonomous-systems',
  'software-performance-engineering',
  'optimization-operations-research',
  'data-engineering',
];

const labCases = [
  {
    courseId: 'electrical-engineering-fundamentals', labId: 'ohm',
    role: 'slider', control: 'Source voltage', key: 'Home',
    metric: 'Current', initial: '5.000 mA', changed: '0.000 mA',
  },
  {
    courseId: 'electrical-engineering-fundamentals', labId: 'divider', lessonId: 'series-parallel',
    role: 'checkbox', control: 'Connect load', key: 'Space',
    metric: 'Output voltage', initial: '2.500 V', changed: '1.667 V',
  },
  {
    courseId: 'electrical-engineering-fundamentals', labId: 'transients', lessonId: 'rlc-transients',
    role: 'slider', control: 'Series resistance', key: 'End',
    metric: 'Overshoot above final value', initial: '16.3%', changed: '0.0%',
  },
  {
    courseId: 'robotics-autonomous-systems', labId: 'arm-workspace',
    role: 'slider', control: /Elbow/, key: 'Home',
    metric: 'Tip to shoulder', initial: '0.72 m', changed: '0.20 m',
  },
  {
    courseId: 'software-performance-engineering', labId: 'cache',
    role: 'checkbox', control: 'Invalidate on write', key: 'Space',
    metric: 'Stale reads', initial: '2', changed: '0',
  },
  {
    courseId: 'optimization-operations-research', labId: 'feasible-region',
    role: 'slider', control: /Minimum total/, key: 'End',
    metric: 'Status', initial: 'Optimal by vertices', changed: 'Infeasible',
  },
  {
    courseId: 'data-engineering', labId: 'event-timeline',
    role: 'slider', control: 'Arrival step', key: 'Home',
    metric: 'Disposition', initial: 'Correction', changed: 'Accepted',
  },
];

for (const { courseId, labId, lessonId, role, control, key, metric, initial, changed } of labCases) {
  test(courseId + ' recomputes ' + metric + ' after keyboard input and reset', async ({ page }) => {
    const course = catalog.coursesById.get(courseId);
    const lesson = lessonId ? course.lessonsById.get(lessonId) : course.lessons.find(item => item.lab === labId);
    await page.goto('/' + courseHref(course, lesson));
    const lab = page.getByRole('region', { name: course.labs[labId].title, exact: true });
    const result = lab.locator('.lab-metrics > div').filter({ has: page.getByText(metric, { exact: true }) }).locator('dd');
    await expect(result).toHaveText(initial);
    await lab.getByRole(role, { name: control }).press(key);
    await expect(result).toHaveText(changed);
    await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(result).toHaveText(initial);
  });
}

test('responsive lab charts keep both axis labels readable across widths', async ({ page }) => {
  for (const [id, labId, lessonId] of [
    ['electrical-engineering-fundamentals', 'frequency-response', 'impedance'],
    ['electrical-engineering-fundamentals', 'frequency-response', 'op-amps-filters'],
    ['software-performance-engineering', 'queue'],
  ]) {
    const course = catalog.coursesById.get(id);
    const lesson = lessonId ? course.lessonsById.get(lessonId) : course.lessons.find(item => item.lab === labId);
    await page.goto('/' + courseHref(course, lesson));
    const lab = page.getByRole('region', { name: course.labs[labId].title, exact: true });
    const titles = lab.locator('svg .axis-title');
    await expect(titles).toHaveCount(2);
    for (const width of [320, 550, 551, 1024, 1280]) {
      await page.setViewportSize({ width, height: 760 });
      await expect.poll(() => titles.evaluateAll(nodes => nodes.every(node => {
        const { a, b } = node.getScreenCTM();
        const font = parseFloat(getComputedStyle(node).fontSize) * Math.hypot(a, b);
        const box = node.getBoundingClientRect();
        const frame = node.ownerSVGElement.getBoundingClientRect();
        return font >= 11 && box.left >= frame.left && box.right <= frame.right &&
          box.top >= frame.top && box.bottom <= frame.bottom;
      }))).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
    if (labId === 'frequency-response') {
      await page.setViewportSize({ width: 320, height: 760 });
      // Gain and frequency can both be 1. The frequency tick is centred under the horizontal axis.
      const referenceTick = lab.locator('svg:has(.axis-title) text[text-anchor="middle"]').filter({ hasText: /^1$/ });
      await expect(referenceTick).toBeVisible();
      const output = lab.getByRole('combobox', { name: 'Filter output' });
      if (lessonId === 'impedance') {
        await expect(output).toHaveCount(0);
      } else {
        await expect(output).toHaveValue('rc');
        await output.selectOption('rlc');
        await expect(output).toHaveValue('rlc');
        await expect(referenceTick).toBeVisible();
      }
    }
  }
});

test.describe('touch targets', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });

  test('lab checkboxes can be toggled from their full labels', async ({ page }) => {
    for (const [id, labId, name] of [
      ['electrical-engineering-fundamentals', 'divider', 'Connect load'],
      ['software-performance-engineering', 'queue', 'Every fifth job needs 15 ms'],
      ['software-performance-engineering', 'cache', 'Invalidate on write'],
    ]) {
      const course = catalog.coursesById.get(id);
      await page.goto('/' + courseHref(course, course.lessons.find(lesson => lesson.lab === labId)));
      const label = page.locator('label').filter({ hasText: name });
      const toggle = label.getByRole('checkbox', { name });
      await expect(toggle).toBeVisible();
      expect((await label.boundingBox()).height).toBeGreaterThanOrEqual(44);
      const initial = await toggle.isChecked();
      await label.tap();
      await expect(toggle).toBeChecked({ checked: !initial });
    }
  });
});

test('software performance publishes both runnable capstone files', async ({ page }) => {
  await page.goto('/#course/software-performance-engineering/sources');
  for (const [label, filename] of [
    ['Download the Python harness', 'station.py'],
    ['Download the versioned fixture and oracle', 'station-v1.json'],
  ]) {
    const downloadEvent = page.waitForEvent('download');
    await page.getByRole('main').getByRole('link', { name: label }).click();
    const download = await downloadEvent;
    expect(download.suggestedFilename()).toBe(filename);
    expect(await download.failure()).toBeNull();
  }
});

for (const id of courseIds) {
  checkCourseExperience(id, { checkConsole: true });

  test(id + ' labels lab controls and links capstone feedback to the lesson', async ({ page }) => {
    const course = catalog.coursesById.get(id);
    const main = page.getByRole('main');
    for (const [labId, { title }] of Object.entries(course.labs)) {
      const lesson = course.lessons.find(item => item.lab === labId);
      await page.goto('/' + courseHref(course, lesson));
      const lab = main.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('button', { name: 'Reset lab parameters' })).toBeVisible();
      await expect(lab.getByText('Loading lab…')).toHaveCount(0);
      for (const role of ['button', 'slider', 'combobox', 'checkbox', 'spinbutton', 'radio', 'textbox', 'img']) {
        for (const control of await lab.getByRole(role).all()) {
          await expect(control).toHaveAccessibleName(/\S/);
        }
      }
    }

    const assessment = course.capstone;
    const missedIndex = assessment.questions.findIndex(question => question.lessonId);
    expect(missedIndex).toBeGreaterThanOrEqual(0);
    await page.goto('/' + assessmentHref(course, assessment));
    const form = main.locator('.assessment-form');
    for (const [index, question] of assessment.questions.entries()) {
      const choice = index === missedIndex ? (question.correct + 1) % question.choices.length : question.correct;
      await form.locator('fieldset').nth(index).getByRole('radio').nth(choice).check();
    }
    await form.getByRole('button', { name: 'Check answers' }).press('Enter');
    await expect(form.getByRole('status')).toHaveText(
      `${assessment.questions.length - 1} of ${assessment.questions.length} correct.`,
    );
    const lesson = course.lessonsById.get(assessment.questions[missedIndex].lessonId);
    await form.locator('fieldset').nth(missedIndex).getByRole('link', { name: 'Review ' + lesson.title }).click();
    await expect(page).toHaveURL('/' + courseHref(course, lesson));
  });
}

test('Batch 7 course completion remains scoped after reload', async ({ page }) => {
  for (const [index, id] of courseIds.entries()) {
    const course = catalog.coursesById.get(id);
    const base = '/' + courseHref(course);
    if (index % 2 === 0) {
      await page.goto(base);
      const completion = page.getByRole('button', { name: 'Mark complete' });
      await expect(completion).toBeEnabled();
      await completion.press('Enter');
      await expect(page.getByRole('button', { name: 'Completed', exact: true })).toHaveAttribute('aria-pressed', 'true');
    }
    await page.goto(base + '/overview');
    await expect(page.getByRole('main').getByRole('progressbar')).toHaveAttribute('value', index % 2 ? '0' : '1');
  }
  await page.goto('/' + courseHref(catalog.coursesById.get(courseIds[0])) + '/overview');
  await page.reload();
  await expect(page.getByRole('main').getByRole('progressbar')).toHaveAttribute('value', '1');
});
