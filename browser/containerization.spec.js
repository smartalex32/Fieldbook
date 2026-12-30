import { expect, test } from '@playwright/test';
import course from '../src/courses/containerization/course.js';

const lessons = course.curriculum.flatMap((group) => group.units.flatMap((unit) => unit.lessons));
const base = '/#course/containerization';

test('Containerization supports search, glossary, practice, sources and scoped progress', async ({ page }) => {
  await page.goto('/#domain/cloud-devops');
  const card = page.getByRole('main').getByRole('link', { name: 'Containerization', exact: true });
  await expect(card.getByRole('progressbar')).toHaveCount(0);
  await expect(card.getByText(lessons.length + ' lessons', { exact: true })).toBeVisible();
  await card.click();
  await page.getByRole('link', { name: 'Start course' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(lessons[0].title);

  const search = page.getByRole('searchbox', { name: 'Search curriculum' });
  await search.fill('fragmented');
  await expect(page.getByRole('link', { name: /Where a Pod can run/ })).toBeVisible();
  await search.fill('');

  const term = page.locator('#concepts .definition-term').first();
  await term.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('tooltip')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toHaveCount(0);
  await term.click();
  await expect(page.getByRole('tooltip')).toBeVisible();
  await page.keyboard.press('Escape');

  const exercise = page.locator('.practice-question').first();
  await exercise.locator('.reveal').click();
  await expect(exercise.locator('.practice-answer')).toBeVisible();
  await expect(exercise.locator('.practice-answer')).toContainText('One image.');
  await exercise.locator('.reveal').click();
  await expect(exercise.locator('.practice-answer')).toBeHidden();

  await page.getByRole('button', { name: 'Mark complete' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Completed', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Next lesson' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(lessons[1].title);

  await page.getByRole('link', { name: 'Sources', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Course sources');
  await page.getByText('Technical references by lesson', { exact: true }).click();
  await expect(page.getByRole('link', { name: 'Open Container Initiative · Runtime Specification' })).toBeVisible();
  await page.getByRole('link', { name: 'Cloud & DevOps' }).click();
  await expect(card.getByRole('progressbar')).toHaveAttribute('value', '1');
  await page
    .locator('#course-sidebar')
    .getByRole('link', { name: /^Cybersecurity/ })
    .click();
  const securityCard = page.getByRole('main').getByRole('link', { name: 'Security+', exact: true });
  await expect(securityCard.getByRole('progressbar')).toHaveCount(0);
  await expect(securityCard.getByText(/^[0-9]+ lessons$/)).toBeVisible();
});

const viewports = [320, 1280].flatMap((width) => ['light', 'dark'].map((theme) => ({ width, theme })));

for (const { width, theme } of viewports) {
  test(`Containerization renders all lessons at ${width}px in ${theme} mode`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 800 });
    await page.addInitScript((value) => localStorage.setItem('radar-fieldbook-theme', value), theme);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(base);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    for (const lesson of lessons) {
      await page.evaluate((id) => {
        window.location.hash = 'course/containerization/' + id;
      }, lesson.id);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
      await expect(page.locator('#concepts')).toBeVisible();
      await expect(page.locator('#practice')).toBeVisible();
      await expect(page.locator('.katex-error')).toHaveCount(0);
      if (lesson.illustration)
        await expect(page.locator('.static-illustration > svg')).toHaveCount(
          1 + Object.values(lesson.conceptFigures).flat().length,
        );
      if (lesson.lab) {
        const lab = page.getByRole('region', { name: course.labs[lesson.lab].title });
        await expect(lab.locator('input, select').first()).toBeVisible();
      }
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: lesson.id })
        .toBe(width);
    }
    await page.goto(base + '/scaling-and-capacity');
    await expect(page.locator('#concepts .katex').first()).toBeVisible();
    await page.goto(base + '/sources');
    await page.getByText('Course plan and coverage', { exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Coverage map' })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    expect(errors).toEqual([]);
  });
}

test('Containerization labs recalculate and reset with keyboard controls', async ({ page }) => {
  await page.goto(base + '/registry-and-platforms');
  const cached = page.getByRole('slider', { name: 'Cached layers' });
  await cached.press('End');
  await expect(page.getByText('0.0 s', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Reset lab parameters' }).click();
  await expect(page.getByText('3.0 s', { exact: true })).toBeVisible();

  await page.goto(base + '/scheduling');
  await page.getByRole('slider', { name: 'CPU request' }).press('ArrowRight');
  await page.getByLabel('Placement rule').selectOption('East');
  await expect(page.getByText('None', { exact: true })).toBeVisible();

  await page.goto(base + '/deployments-and-rollouts');
  await page.getByRole('slider', { name: 'Spare slots' }).press('Home');
  await expect(page.getByText('No progress', { exact: true })).toBeVisible();
  await page.getByRole('slider', { name: 'Replicas allowed unavailable' }).press('End');
  await expect(page.getByText('Remove an old replica', { exact: true })).toBeVisible();
});

test('recovery and queue feedback change at the exact limits', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 840 });
  await page.goto(base + '/recovery-and-availability');
  const status = page.locator('.experiment p[role=status]');
  await expect(status).toContainText('beyond');
  const period = page.getByRole('slider', { name: 'Backup interval' });
  for (let i = 0; i < 3; i++) await period.press('ArrowLeft');
  await expect(status).toContainText('15 min old. That fits');
  await expect(status).toContainText('beyond');
  await page.goto(base + '/choose-a-stack');
  const arrivals = page.getByRole('slider', { name: 'Arrivals' });
  for (let i = 0; i < 3; i++) await arrivals.press('ArrowRight');
  await expect(status).toContainText('stays at 300');
  await arrivals.press('End');
  await expect(status).toContainText('1200');
  await page.locator('.lab-reset').click();
  await expect(status).toContainText('20 min');
});

test('prompt states distinguish missing inputs, readiness and a release signed by another identity', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 820 });
  const drawing = page.locator('.experiment svg[role=img]').first();
  const reading = page.locator('.experiment p[role=status]');
  await page.goto(base + '/image-layers');
  await page.getByLabel('Include folder in base').selectOption('No');
  await expect(page.getByLabel('Hide in A')).toBeDisabled();
  await expect(drawing.getByText('No marker')).toHaveCount(2);
  await page.goto(base + '/persistent-data');
  await page.getByLabel('Last event').selectOption('Host loss');
  await expect(page.getByLabel('Reattach on replacement')).toBeDisabled();
  await expect(reading).toContainText('Restore the external copy');
  await page.goto(base + '/pods-and-probes');
  await page.getByRole('slider', { name: 'Consecutive checks' }).press('End');
  await expect(drawing).toContainText('check 4 failed');
  await expect(reading).toContainText('Checks continue');
  await page.getByLabel('Failing check').selectOption('Liveness');
  await expect(drawing).toContainText('fourth check skipped');
  await page.getByLabel('Failing check').selectOption('Healthy');
  await expect(reading).toContainText('All four checks passed');
  await page.goto(base + '/artifact-trust');
  await page.getByRole('combobox', { name: 'Build record', exact: true }).selectOption('D');
  await expect(drawing).toContainText('Release D');
  await page.getByLabel('Signed by').selectOption('Unknown');
  await expect(drawing).toContainText('Block D · unexpected signer');
  await expect(reading).toContainText('Digest matches: 3');
});

test('lab comparisons preserve the reference time, count pending copies and announce queue scale changes', async ({
  page,
}) => {
  const drawing = page.locator('.experiment svg[role=img]').first();
  await page.goto(base + '/jobs-and-node-agents');
  const workers = page.getByRole('slider', { name: 'Parallel workers' });
  const finish = () =>
    drawing
      .locator('text')
      .filter({ hasText: /^(90|120) s$/ })
      .getAttribute('x');
  await expect(drawing).toContainText('3 workers · 120 s');
  const initial = Number(await finish());
  await workers.press('ArrowRight');
  await expect(drawing).toContainText('90 s');
  const shorter = Number(await finish());
  expect(shorter).toBeLessThan(initial);
  await workers.press('ArrowRight');
  expect(Number(await finish())).toBe(shorter);
  await expect(drawing).toContainText('3 workers · 120 s');
  await page.goto(base + '/scaling-and-capacity');
  await page.getByRole('slider', { name: 'Processor use' }).press('ArrowRight');
  await expect(drawing).toContainText('2 waiting');
  const slots = page.getByRole('slider', { name: 'Total slots' });
  await slots.press('ArrowRight');
  await slots.press('ArrowRight');
  await expect(drawing).toContainText('0 waiting');
  await page.goto(base + '/choose-a-stack');
  const arrivals = page.getByRole('slider', { name: 'Arrivals' });
  for (let i = 0; i < 5; i++) await arrivals.press('ArrowRight');
  await expect(drawing).toContainText('Scale · 0 to 600');
  await arrivals.press('ArrowRight');
  await expect(drawing).toContainText('Scale · 0 to 1800');
});
