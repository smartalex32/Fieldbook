import { expect, test } from '@playwright/test';
import { assessmentHref, courseHref } from '../src/catalog.js';
import { catalog } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';

test.describe.configure({ mode: 'parallel' });

for (const id of [
  'concurrency-parallel-programming',
  'software-design-patterns',
  'database-engineering',
  'requirements-engineering',
  'human-computer-interaction',
]) {
  checkCourseExperience(id, { checkConsole: true });
}

test('database-engineering replays write skew and a Serializable retry', async ({ page }) => {
  await page.goto('/#course/database-engineering/db-acid-isolation-anomalies');
  const lab = page.getByRole('region', { name: 'Replay concurrent station pauses' });
  const next = lab.getByRole('button', { name: 'Next step' });
  const count = lab.locator('dl > div').filter({ hasText: 'Committed reporting count' }).locator('dd');
  await expect(count).toHaveText('2');
  for (let step = 0; step < 5; step++) await next.press('Enter');
  await expect(count).toHaveText('0');
  await expect(lab.getByRole('status')).toContainText('violating the coverage rule');

  await lab.getByRole('combobox', { name: 'Isolation' }).selectOption('serializable');
  await expect(count).toHaveText('2');
  for (let step = 0; step < 5; step++) await next.press('Enter');
  await expect(count).toHaveText('1');
  await expect(lab.getByRole('status')).toContainText('40001');
  await next.press('Enter');
  await expect(lab.getByRole('status')).toContainText('declines the pause');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(count).toHaveText('2');
});

test('concurrency-parallel-programming identifies a wait cycle and undoes a step', async ({ page }) => {
  await page.goto('/#course/concurrency-parallel-programming/conc-races-deadlocks-liveness');
  const lab = page.getByRole('region', { name: 'Choose an interleaving' });
  const stepA = lab.getByRole('button', { name: 'Step A' });
  const stepB = lab.getByRole('button', { name: 'Step B' });
  // The lab opens with one lock taken by each thread.
  await stepA.press('Enter');
  await expect(lab.getByRole('status')).toContainText('Can step: B');
  await stepB.press('Enter');
  await expect(lab.getByRole('status')).toContainText('Deadlock');
  await expect(stepA).toBeDisabled();
  await expect(stepB).toBeDisabled();
  await lab.getByRole('button', { name: 'Undo step' }).press('Enter');
  await expect(stepB).toBeEnabled();
  await lab.getByRole('combobox', { name: 'Protocol' }).selectOption('ordered');
  // The steps A, B, A are kept: A now holds both locks and B waits until A frees them.
  await expect(stepB).toBeDisabled();
  await stepA.press('Enter');
  await expect(stepB).toBeEnabled();
  await expect(lab.getByRole('status')).toContainText('Can step: B');
});

test('software-design-patterns preserves boundary behavior until the injected clock changes', async ({ page }) => {
  await page.goto('/#course/software-design-patterns/pat-refactoring-toward-patterns');
  const lab = page.getByRole('region', { name: 'Run fixtures through a refactoring' });
  const stage = lab.getByRole('combobox', { name: 'Refactoring stage' });
  const summary = lab.locator('[aria-live="polite"]');
  const currentCode = lab.locator('details').filter({ hasText: 'Current TypeScript stage' });
  const previousCode = lab.locator('details').filter({ hasText: 'Previous TypeScript stage' });
  await expect(summary).toContainText('8/8');
  await currentCode.locator('summary').click();
  await expect(currentCode.locator('code')).toBeVisible();
  await expect(currentCode.locator('code')).toContainText('function inline(');
  await stage.selectOption('3');
  await expect(summary).toContainText('8/8');
  await expect(currentCode.locator('code')).toBeVisible();
  await expect(currentCode.locator('code')).toContainText('function createClassifier(');
  await previousCode.locator('summary').click();
  await expect(previousCode.locator('code')).toBeVisible();
  await expect(previousCode.locator('code')).toContainText('function registered(');
  await lab.getByRole('checkbox', { name: 'Advance injected clock by 1 s' }).check();
  await expect(summary).toContainText('4/8');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(stage).toHaveValue('0');
  await expect(summary).toContainText('8/8');
});

test('requirements-engineering distinguishes gaps in rationale from gaps in verification', async ({ page }) => {
  await page.goto('/#course/requirements-engineering/req-bidirectional-traceability-rtm');
  const lab = page.getByRole('region', { name: 'Inspect and repair trace links' });
  const rationale = lab.getByText('Requirements without approved rationale').locator('..');
  const plannedCheck = lab.getByText('Requirements without a planned check').locator('..');
  await expect(rationale).toContainText('None');
  await expect(plannedCheck).toContainText('None');
  await lab.getByRole('checkbox', { name: 'Keep operator need linked to SYS-01' }).uncheck();
  await expect(rationale).toContainText('SYS-01');
  await expect(plannedCheck).toContainText('None');
  await lab.getByRole('checkbox', { name: 'Keep T-01 linked to SW-01' }).uncheck();
  await expect(plannedCheck).toContainText('SW-01');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(rationale).toContainText('None');
  await expect(plannedCheck).toContainText('None');
});

test('human-computer-interaction preserves valid form input and focuses the actionable error', async ({ page }) => {
  await page.goto('/#course/human-computer-interaction/ux-form-errors-and-feedback');
  const lab = page.getByRole('region', { name: 'Recover from a validation error' });
  const station = lab.getByRole('textbox', { name: /Station identifier/ });
  const note = lab.getByRole('textbox', { name: /Handoff note/ });
  const submit = lab.getByRole('button', { name: 'Submit handoff' });
  await submit.press('Enter');
  await expect(station).toHaveValue('');
  await lab.getByRole('combobox', { name: 'Error treatment' }).selectOption('specific');
  await submit.press('Enter');
  await expect(station).toHaveValue('North 07');
  await expect(note).toBeFocused();
  await expect(note).toHaveAccessibleDescription('Enter a handoff note.');
  await note.fill('Check the latest observation before handoff.');
  await station.fill('Not a station');
  await submit.press('Enter');
  await expect(station).toBeFocused();
  await expect(station).toHaveAccessibleDescription('Enter a station from the exercise.');
  await station.fill('East 04');
  await submit.press('Enter');
  await expect(lab.getByRole('status')).toContainText('The exercise asks for North 07');
  await station.fill('North 07');
  await submit.press('Enter');
  await expect(lab.getByRole('status')).toContainText('Handoff saved for North 07');
});

test('human-computer-interaction keeps keyboard focus and an active alarm after acknowledgement', async ({ page }) => {
  await page.goto('/#course/human-computer-interaction/ux-alert-prioritization-isa182');
  const lab = page.getByRole('region', { name: 'Inspect raw events and actionable alarms' });
  await lab.getByRole('combobox', { name: 'One-minute replay view' }).selectOption('queue');
  const ack = lab.getByRole('button', { name: 'Acknowledge North 07 outage' });
  await ack.press('Enter');
  await expect(ack).toBeFocused();
  await expect(ack).toHaveAttribute('aria-disabled', 'true');
  await expect(lab.getByRole('status')).toContainText('The feed remains stale.');
  const north = lab.getByRole('row').filter({ hasText: 'North 07 feed outage' });
  await expect(north).toContainText('Acknowledged, still active');
  await expect(north).toContainText('High');
});

test('UX preparation and feedback open the evidence lessons with separate learner records', async ({ page }) => {
  const ux = catalog.coursesById.get('human-computer-interaction');
  const requirements = catalog.coursesById.get('requirements-engineering');
  const main = page.getByRole('main');
  await page.goto('/' + courseHref(ux) + '/overview');
  await main.getByRole('link', { name: 'Prepare for stakeholder research and elicitation' }).click();
  await expect(page).toHaveURL('/#course/requirements-engineering/req-stakeholder-analysis-elicitation');
  await main.getByRole('button', { name: 'Mark complete' }).press('Enter');
  await page.goto('/' + courseHref(requirements) + '/overview');
  await expect(main.getByRole('progressbar')).toHaveAttribute('value', '1');
  await page.goto('/' + courseHref(ux) + '/overview');
  await expect(main.getByRole('progressbar')).toHaveAttribute('value', '0');

  const capstone = ux.capstone;
  await page.goto('/' + assessmentHref(ux, capstone));
  const form = main.locator('.assessment-form');
  const missed = capstone.questions.findIndex(question => question.lessonId);
  expect(missed).toBeGreaterThanOrEqual(0);
  for (const [index, question] of capstone.questions.entries()) {
    const selected = index === missed ? (question.correct + 1) % question.choices.length : question.correct;
    await form.locator('fieldset').nth(index).getByRole('radio').nth(selected).check();
  }
  await form.getByRole('button', { name: 'Check answers' }).press('Enter');
  const status = form.getByRole('status');
  await expect(status).toHaveText(`${capstone.questions.length - 1} of ${capstone.questions.length} correct.`);
  const feedback = form.locator('fieldset').nth(missed).locator('.assessment-feedback');
  await expect(feedback.getByText('Best answer')).toBeVisible();
  const review = ux.lessonsById.get(capstone.questions[missed].lessonId);
  await feedback.getByRole('link', { name: 'Review ' + review.title }).click();
  await expect(page).toHaveURL('/' + courseHref(ux, review));
  await expect(main.getByRole('heading', { level: 1 })).toHaveText(review.title);
});
