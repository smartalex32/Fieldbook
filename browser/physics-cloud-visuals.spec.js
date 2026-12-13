import { expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';

const domains = catalog.domains.filter(domain => ['physics-materials', 'cloud-devops'].includes(domain.id));

// A page can fit its viewport even when an individual plot cuts off its labels.
// Account for the SVG transform, including the smaller drawing area inside a concept.
function labelProblems(drawings) {
  const problems = [];
  for (const drawing of drawings) {
    const frame = drawing.getBoundingClientRect();
    const labels = [];
    for (const label of drawing.querySelectorAll('text')) {
      const bounds = label.getBoundingClientRect();
      if (!bounds.width || getComputedStyle(label).visibility === 'hidden') continue;
      const matrix = label.getScreenCTM();
      const size = parseFloat(getComputedStyle(label).fontSize) * Math.hypot(matrix.a, matrix.b);
      if (size < 8.5) problems.push([label.textContent, size.toFixed(2) + 'px']);
      if (bounds.left < frame.left - 1 || bounds.right > frame.right + 1 ||
        bounds.top < frame.top - 1 || bounds.bottom > frame.bottom + 1) {
        problems.push([label.textContent, 'clipped']);
      }
      // Allow for a couple of pixels of font padding between adjacent labels.
      for (const previous of labels) {
        const horizontal = Math.min(previous.bounds.right, bounds.right) - Math.max(previous.bounds.left, bounds.left);
        const vertical = Math.min(previous.bounds.bottom, bounds.bottom) - Math.max(previous.bounds.top, bounds.top);
        if (horizontal > 2 && vertical > 3) problems.push([label.textContent, 'overlaps', previous.text]);
      }
      labels.push({ text: label.textContent, bounds });
    }
  }
  return problems;
}

test.describe('Physics and cloud lesson visuals', () => {
  test.describe.configure({ mode: 'parallel' });
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, colorScheme: 'dark', reducedMotion: 'reduce' });

  for (const course of domains.flatMap(domain => domain.courses)) {
    test(course.title + ' keeps phone diagrams and lab labels readable', { tag: '@course:' + course.id }, async ({ page }) => {
      test.setTimeout(90_000);
      for (const lesson of course.lessons) {
        const figure = course.Illustration && lesson.illustration !== false;
        if (!lesson.lab && !figure) continue;
        await test.step(lesson.title, async () => {
          await page.goto('/' + courseHref(course, lesson));
          await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
          if (figure) await expect(page.locator('.static-illustration')).toBeVisible();
          if (lesson.lab) {
            const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
            await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
          }
          await page.evaluate(() => document.fonts.ready);
          const drawings = page.locator('.static-illustration > svg:visible, .cfd-figure-compact svg:visible, .experiment svg:visible');
          await expect.poll(() => drawings.evaluateAll(labelProblems)).toEqual([]);
        });
      }
    });
  }
});

test('the request diagram stops at the first failed hop and recovers after reset',
  { tag: '@course:infrastructure-cloud-architecture' }, async ({ page }) => {
    await page.goto('/#course/infrastructure-cloud-architecture/cloud-network-topology');
    const lab = page.locator('.experiment');
    const path = lab.getByRole('img', { name: /Archive request path/ });
    const archive = lab.getByRole('checkbox', { name: 'Workload can read the archive' });
    const route = lab.getByRole('checkbox', { name: 'Route to the private app network' });
    await archive.press('Space');
    await expect(path).toHaveAccessibleName(/Archive read: Blocked/);
    await route.press('Space');
    await expect(path).toHaveAccessibleName(/Route table: Blocked.*Archive read: Not reached/);
    await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(path).toHaveAccessibleName(/Route table: Passed.*Archive read: Passed/);
  });

test('flow playback and the observation slider share a clock',
  { tag: '@course:fluid-dynamics-computational-fluid-dynamics' }, async ({ page }) => {
    await page.goto('/#course/fluid-dynamics-computational-fluid-dynamics/describing-flow');
    const lab = page.locator('.experiment');
    const slider = lab.getByRole('slider', { name: 'Observation time (s)' });
    await lab.getByRole('button', { name: 'Reset playback' }).click();
    await expect(slider).toHaveValue('0.5');
    await lab.getByRole('button', { name: 'Play playback' }).click();
    await expect.poll(async () => Number(await slider.inputValue())).toBeGreaterThan(0.5);
    await slider.press('End');
    await expect(slider).toHaveValue('3');
    await expect(lab.getByRole('button', { name: 'Play playback' })).toBeVisible();
    await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
    await expect(slider).toHaveValue('2');
  });

test('the pipe cross-section and friction chart align on desktop and stack on a narrow phone',
  { tag: '@course:fluid-dynamics-computational-fluid-dynamics' }, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/#course/fluid-dynamics-computational-fluid-dynamics/laminar-pipe-reference');
    const pair = page.locator('.experiment .lab-dual-stage').first();
    const headers = pair.locator('.lab-stage-bar');
    await expect(headers).toHaveCount(2);
    await page.evaluate(() => document.fonts.ready);
    const positions = () => headers.evaluateAll(elements => elements.map(el => el.getBoundingClientRect().toJSON()));
    const [left, right] = await positions();
    expect(left.right).toBeLessThan(right.left);
    expect(left.top).toBeCloseTo(right.top, 0);
    await page.setViewportSize({ width: 320, height: 700 });
    const [upper, lower] = await positions();
    expect(upper.bottom).toBeLessThan(lower.top);
    expect(lower.right).toBeLessThanOrEqual(320);
  });

test('a stationary drive stops playback and does not silently resume when the frequency changes',
  { tag: '@course:physics-for-engineers' }, async ({ page }) => {
    await page.goto('/#course/physics-for-engineers/oscillator-response');
    const lab = page.locator('.experiment');
    const drive = lab.getByRole('slider', { name: 'Drive frequency', exact: true });
    const play = lab.getByRole('button', { name: 'Play playback' });
    await play.click();
    await expect(lab.getByRole('button', { name: 'Pause playback' })).toBeVisible();
    await drive.press('Home');
    await expect(play).toBeDisabled();
    await expect(lab.getByText('Constant force · static deflection')).toBeVisible();
    await drive.press('ArrowRight');
    await expect(play).toBeEnabled();
  });

test('removing all observations clears the error budget chart and preserves the chosen failure count',
  { tag: '@course:observability-reliability-engineering' }, async ({ page }) => {
    await page.goto('/#course/observability-reliability-engineering/service-levels-and-budgets');
    const lab = page.locator('.experiment');
    const traffic = lab.getByRole('checkbox', { name: 'Window has eligible traffic' });
    const budget = lab.getByRole('img', { name: /Error budget:/ });
    await lab.getByRole('slider', { name: 'Bad requests' }).press('End');
    await expect(budget).toHaveAccessibleName(/200 bad requests, 50 allowed, -150 remaining/);
    await traffic.press('Space');
    await expect(budget).toHaveCount(0);
    await expect(lab.getByText('No measurement', { exact: true })).toBeVisible();
    await traffic.press('Space');
    await expect(budget).toHaveAccessibleName(/200 bad requests, 50 allowed, -150 remaining/);
  });
