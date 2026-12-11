import { devices, expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { checkLabAcceptance } from './fixtures/lab-acceptance.js';

const courseId = 'hydrostatics-buoyancy-floating-structures';
const course = catalog.coursesById.get(courseId);
const route = lesson => '/#course/' + courseId + '/' + lesson;

test.describe('Hydrostatics and floating structures', () => {
  test.describe.configure({ mode: 'parallel' });
  // The course-only change can land before release integration adds it to the registry.
  test.skip(!course, 'Browser routes are available after registering the course locally or on the integration branch.');
  checkCourseExperience(courseId, { checkConsole: true });
  checkLabAcceptance(courseId);

  test('unit openings link to practice and each first practice links back', async ({ page }) => {
    for (const group of course.curriculum) {
      for (const unit of group.units) {
        const [first, next] = unit.lessons;
        await page.goto(route(first.id));
        await page.getByRole('main').getByRole('link', { name: 'Next lesson' }).click();
        await expect(page).toHaveURL(route(next.id));
        await page.goto(route(next.id));
        await expect(page.getByRole('main').getByRole('link', { name: first.title, exact: true })
          .filter({ visible: true })).toHaveAttribute('href', route(first.id).slice(1));
      }
    }
  });

  test('known held heel reaches the curve and the section table', async ({ page }) => {
    await page.goto(route('submerged-section-geometry'));
    const lab = page.getByRole('region', { name: 'Heel the sealed pontoon', exact: true });
    const angle = lab.getByRole('slider', { name: 'Held heel · right down' });
    const depth = lab.getByRole('slider', { name: 'Hull depth' });
    await expect(angle).toHaveValue('25');
    await depth.press('End');
    for (let step = 0; step < 5; step++) await angle.press('ArrowLeft');
    await expect(depth).toHaveValue('1.5');
    await expect(angle).toHaveValue('20');
    const chart = lab.getByRole('img', { name: /Signed righting-arm curve/ });
    await expect(chart.locator('circle')).toHaveAttribute('aria-label', '20° at 0.33868 m');
    await expect(lab.getByText('0.33868 m', { exact: true })).toBeVisible();
    await expect(lab.getByText('36.87°', { exact: true })).toBeVisible();
    await lab.locator('summary').filter({ hasText: 'Inspect the selected section' }).press('Enter');
    const table = lab.getByRole('table', { name: 'Inspect the selected section' });
    await expect(table.getByRole('row', { name: /First bottom-corner emergence/ })).toContainText('18.43');
    await expect(table.getByRole('row', { name: /Displaced volume/ })).toContainText('9.00000');
    await lab.locator('summary').filter({ hasText: 'Inspect arms and curve area' }).press('Enter');
    await expect(lab.getByRole('table', { name: 'Inspect arms and curve area' }).getByRole('row', { name: /^20 / }))
      .toContainText('Edge crossed');

    await lab.getByRole('slider', { name: 'Beam', exact: true }).press('Home');
    await depth.press('Home');
    await lab.getByRole('slider', { name: 'Fixed ballast mass' }).press('End');
    await expect(lab.getByText('Insufficient sealed volume')).toBeVisible();
    await expect(chart).toHaveCount(0);
    await expect(lab.locator('summary').filter({ hasText: 'Inspect the displacement limit' })).toBeVisible();
    await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(angle).toHaveValue('25');
    await expect(depth).toHaveValue('1.2');
    await expect(chart).toBeVisible();
  });

  test('empty models report their limits without inventing a readout', async ({ page }) => {
    await page.goto(route('centre-of-pressure'));
    let lab = page.getByRole('region', { name: 'Find loads on a submerged panel', exact: true });
    await lab.getByRole('slider', { name: 'Length along panel' }).press('Home');
    await expect(lab.getByText('0.00 kN', { exact: true })).toBeVisible();
    await expect(lab.locator('dd').getByText('No resultant', { exact: true })).toBeVisible();
    await expect(lab.getByRole('img', { name: /offset decreases/ })).toHaveCount(0);

    await page.goto(route('integrate-hull-stations'));
    lab = page.getByRole('region', { name: 'Integrate a hull from stations', exact: true });
    await lab.getByRole('slider', { name: 'Upright draft' }).press('Home');
    await expect(lab.getByText('No relative error at zero volume')).toBeVisible();
    await expect(lab.getByRole('img', { name: /percentage underestimate/ })).toHaveCount(0);

    await page.goto(route('flooding-and-compartments'));
    lab = page.getByRole('region', { name: 'Load the research pontoon', exact: true });
    await expect(lab.getByText('0.656 m', { exact: true })).toBeVisible();
    await lab.getByRole('slider', { name: 'Flooded length' }).press('End');
    await expect(lab.getByText('Deck limit reached')).toBeVisible();
    await lab.locator('summary').filter({ hasText: 'Inspect flooding and sinkage values' }).press('Enter');
    await expect(lab.getByRole('row', { name: /Flooded draft/ })).toHaveCount(0);
  });

  for (const width of [320, 1280]) {
    for (const colorScheme of ['light', 'dark']) {
      test('static labels stay in frame at ' + width + ' px in ' + colorScheme + ' at 200% text', async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        for (const lesson of course.lessons.filter(lesson => lesson.illustration)) {
          await page.goto(route(lesson.id));
          await page.evaluate(async () => {
            document.documentElement.style.fontSize = '200%';
            await document.fonts.ready;
          });
          const figure = page.locator('.static-illustration > svg');
          await expect(figure).toBeVisible();
          const clippedLabels = await figure.evaluate(svg => {
            const { width, height } = svg.viewBox.baseVal;
            return [...svg.querySelectorAll('text')].filter(label => {
              const { x, y, width: w, height: h } = label.getBBox();
              return x < 0 || y < 0 || x + w > width || y + h > height;
            }).map(label => label.textContent);
          });
          expect(clippedLabels, lesson.title).toEqual([]);
          await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        }
      });
    }
  }

  for (const colorScheme of ['light', 'dark']) {
    test('touch opens and resets the finite-angle model at 320 px in ' + colorScheme, async ({ browser, baseURL }) => {
      const context = await browser.newContext({
        ...devices['iPhone SE'], viewport: { width: 320, height: 760 },
        colorScheme, reducedMotion: 'reduce', baseURL,
      });
      try {
        const page = await context.newPage();
        await page.goto(route('righting-arms-and-moments'));
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        const lab = page.getByRole('region', { name: 'Heel the sealed pontoon', exact: true });
        const slider = lab.getByRole('slider', { name: 'Held heel · right down' });
        await slider.scrollIntoViewIfNeeded();
        const bounds = await slider.boundingBox();
        await slider.tap({ position: { x: 3, y: bounds.height / 2 } });
        await expect(slider).toHaveValue('-90');
        await expect(lab.getByText('0.25000 m', { exact: true })).toBeVisible();
        await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
        await expect(slider).toHaveValue('30');
        await lab.locator('summary').filter({ hasText: 'Inspect arms and curve area' }).tap();
        await expect(lab.getByRole('table', { name: 'Inspect arms and curve area' })).toBeVisible();
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      } finally {
        await context.close();
      }
    });
  }
});
