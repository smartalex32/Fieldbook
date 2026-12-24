import { expect, test } from '@playwright/test';
import { assessmentHref, courseHref } from '../src/catalog.js';
import { catalog } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';

test.describe.configure({ mode: 'parallel' });

const courseIds = [
  'power-systems-engineering',
  'renewable-energy-engineering',
  'applied-cryptography',
  'observability-reliability-engineering',
  'generative-ai-agentic-systems',
];

for (const id of courseIds) {
  checkCourseExperience(id, { checkConsole: true });

  test(id + ' names lab controls and returns learners to a missed capstone topic', async ({ page }) => {
    test.slow();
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

test('Batch 8 progress survives reload and is scoped to the completed course', async ({ page }) => {
  const [first, ...remaining] = courseIds.map(id => catalog.coursesById.get(id));
  await page.goto('/' + courseHref(first, first.lessons[0]));
  await page.getByRole('button', { name: 'Mark complete' }).press('Enter');
  await expect(page.getByRole('button', { name: 'Completed', exact: true })).toHaveAttribute('aria-pressed', 'true');
  for (const course of remaining) {
    await page.goto('/' + courseHref(course) + '/overview');
    await expect(page.getByRole('main').getByRole('progressbar')).toHaveAttribute('value', '0');
  }
  await page.goto('/' + courseHref(first) + '/overview');
  await page.reload();
  await expect(page.getByRole('main').getByRole('progressbar')).toHaveAttribute('value', '1');
});

test('renewable-energy-engineering balances the evening outage and resets dispatch from the keyboard', async ({ page }) => {
  const course = catalog.coursesById.get('renewable-energy-engineering');
  await page.goto('/' + courseHref(course, course.lessonsById.get('microgrid-dispatch')));
  const lab = page.getByRole('region', { name: course.labs['station-dispatch'].title });
  const result = lab.locator('.lab-metrics > div').filter({
    has: page.getByText('Unserved energy', { exact: true }),
  }).locator('dd');
  await expect(result).toHaveText('0.00 kWh');
  await lab.getByRole('checkbox', { name: 'Evening wind outage' }).press('Space');
  await expect(result).toHaveText('7.20 kWh');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(result).toHaveText('0.00 kWh');
});

test('renewable-energy-engineering distinguishes current taper and the charging stop from the keyboard', async ({ page }) => {
  const course = catalog.coursesById.get('renewable-energy-engineering');
  await page.goto('/' + courseHref(course, course.lessonsById.get('battery-performance')));
  const lab = page.getByRole('region', { name: course.labs['battery-charging'].title });
  const current = lab.locator('.lab-metrics > div').filter({
    has: page.getByText('Charge current', { exact: true }),
  }).locator('dd');
  const elapsedTime = lab.getByRole('slider', { name: 'Elapsed charge time' });
  await expect(current).toHaveText('0.23C');
  await elapsedTime.press('Home');
  await expect(current).toHaveText('0.50C');
  await elapsedTime.press('End');
  await expect(current).toHaveText('0.00C');
});

test('renewable-energy-engineering compares heat delivery and recharge limits from the keyboard', async ({ page }) => {
  const course = catalog.coursesById.get('renewable-energy-engineering');
  const labAt = async (lessonId, labId) => {
    await page.goto('/' + courseHref(course, course.lessonsById.get(lessonId)));
    return page.getByRole('region', { name: course.labs[labId].title, exact: true });
  };
  const value = (lab, label) => lab.getByText(label, { exact: true }).locator('..').locator('dd');
  const thermal = await labAt('thermal-storage-services', 'thermal-storage');
  await expect(value(thermal, 'Direct heat delivered')).toHaveText('27.87 kWh');
  const medium = thermal.getByRole('combobox', { name: 'Storage medium' });
  await medium.selectOption('phase-change');
  await expect(medium).toHaveValue('phase-change');
  await expect(value(thermal, 'Electricity in place of direct heat')).toHaveText('2.67 kWh');

  const duty = await labAt('storage-service-design', 'storage-duration');
  await expect(value(duty, 'Outage shortfall')).toHaveText('0.00 kWh');
  await duty.getByRole('slider', { name: 'Outage duration' }).press('End');
  await expect(value(duty, 'Outage shortfall')).toHaveText('192.00 kWh');
  await expect(value(duty, 'Internal gap to full after recharge')).toHaveText('78.00 kWh');
  await duty.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(value(duty, 'Internal gap to full after recharge')).toHaveText('0.00 kWh');
});

const keyboardWitnesses = [
  {
    courseId: 'power-systems-engineering', lessonId: 'complex-power', labId: 'power-triangle',
    control: 'Compensation', key: 'ArrowRight', readings: [
      ['Apparent demand', '85.44 kVA', '83.82 kVA'],
    ],
  },
  {
    courseId: 'applied-cryptography', lessonId: 'modular-arithmetic', labId: 'modular-arithmetic',
    control: 'Dividend', key: 'ArrowLeft', readings: [
      ['Greatest common divisor', '1', '2'],
      ['Inverse', '15', 'None'],
    ],
  },
  {
    courseId: 'generative-ai-agentic-systems', lessonId: 'kv-cache', labId: 'inference-memory',
    control: 'Simultaneous sequences', key: 'ArrowRight', readings: [
      ['Key/value cache', '0.40 GB (384 MiB)', '0.81 GB (768 MiB)'],
    ],
  },
];

for (const { courseId, lessonId, labId, control, key, readings } of keyboardWitnesses) {
  test(courseId + ' changes model readouts with the keyboard and resets them', async ({ page }) => {
    const course = catalog.coursesById.get(courseId);
    await page.goto('/' + courseHref(course, course.lessonsById.get(lessonId)));
    const lab = page.getByRole('region', { name: course.labs[labId].title });
    const metrics = readings.map(([name, before, after]) => ({
      readout: lab.locator('.lab-metrics > div').filter({
        has: page.getByText(name, { exact: true }),
      }).locator('dd'),
      before,
      after,
    }));
    for (const { readout, before } of metrics) await expect(readout).toHaveText(before);
    await lab.getByRole('slider', { name: control }).press(key);
    for (const { readout, after } of metrics) await expect(readout).toHaveText(after);
    await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    for (const { readout, before } of metrics) await expect(readout).toHaveText(before);
  });
}

test('generative-ai-agentic-systems publishes all three example files', async ({ page }) => {
  await page.goto('/#course/generative-ai-agentic-systems/sources');
  for (const [label, filename] of [
    ['Download the JavaScript assistant', 'assistant.js'],
    ['Download the fixture corpus', 'corpus.js'],
    ['Download the Python MCP simulation', 'mcp.py'],
  ]) {
    const pending = page.waitForEvent('download');
    await page.getByRole('main').getByRole('link', { name: label }).click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe(filename);
    expect(await download.failure()).toBeNull();
  }
});

test('applied-cryptography checks both header inputs against one sealed record', async ({ page }) => {
  await page.goto('/#course/applied-cryptography/authenticated-encryption');
  const lab = page.getByRole('region', { name: 'Authenticate a station message' });
  const released = lab.locator('.lab-metrics > div').filter({
    has: page.getByText('Released plaintext bytes', { exact: true }),
  }).locator('dd');

  await lab.getByRole('button', { name: 'Seal and verify' }).press('Enter');
  await expect(released).toHaveText('5');
  await lab.getByRole('combobox', { name: 'Receiver header' }).selectOption('mismatched');
  await expect(released).toHaveText('0');
  await expect(lab.getByRole('status')).toHaveText('Rejected. No plaintext released.');
  await lab.getByRole('combobox', { name: 'Receiver header' }).selectOption('matched');
  await expect(released).toHaveText('5');
});

test('generative-ai-agentic-systems reproduces the 90 percent sampling cutoff', async ({ page }) => {
  await page.goto('/#course/generative-ai-agentic-systems/sampling-and-reasoning');
  const lab = page.getByRole('region', { name: 'Next-token distribution' });
  const thirdToken = lab.locator('.lab-metrics > div').filter({
    has: page.getByText('Review', { exact: true }),
  }).locator('dd');
  const threshold = lab.getByRole('slider', { name: 'Nucleus threshold' });
  await expect(thirdToken).toHaveText('10.0%');
  await threshold.press('ArrowLeft');
  await expect(thirdToken).toHaveText('10.0%');
  await threshold.press('ArrowLeft');
  await expect(thirdToken).toHaveText('0.0%');
});
