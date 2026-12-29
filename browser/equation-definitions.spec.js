import { expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';

const courseIds = [
  'ai-ml',
  'applied-engineering-mathematics',
  'computer-architecture',
  'coordinate-systems-transformations',
  'data-visualization-analysis',
  'environmental-modeling',
  'generative-ai-agentic-systems',
  'gfx',
  'graph-theory-network-science',
  'hydrostatics-buoyancy-floating-structures',
  'kubernetes-orchestration',
  'mechanical-engineering-materials-science',
  'scientific-machine-learning-physics-informed-modeling',
  'sensor-fusion-state-estimation',
  'software-performance-engineering',
  'space-mission-operations-ground-systems',
  'spacecraft-systems-engineering',
];

for (const id of courseIds) {
  const course = catalog.coursesById.get(id);
  test(course.title + ' defines every visible equation symbol', { tag: '@course:' + id }, async ({ page }) => {
    test.setTimeout(180_000);
    let checked = 0;
    for (const lesson of course.lessons) {
      await page.goto('/' + courseHref(course, lesson));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
      await expect(page.locator('main [data-loading]')).toHaveCount(0);

      // The same formula can have different definitions in different passages.
      const result = await page.locator('main .equation-trigger:visible').evaluateAll(async buttons => {
        const tick = () => new Promise(resolve => setTimeout(resolve, 0));
        const missing = [];
        for (const button of buttons) {
          button.click();
          await tick();
          const tooltip = document.getElementById(button.getAttribute('aria-describedby'));
          const formula = button.querySelector('annotation')?.textContent;
          if (!tooltip) missing.push({ formula, error: 'No tooltip' });
          for (const definition of tooltip?.querySelectorAll('.equation-legend dd') ?? []) {
            if (definition.textContent === 'Definition unavailable.') {
              missing.push({ formula, symbol: definition.previousElementSibling.textContent });
            }
          }
          button.click();
          await tick();
        }
        return { count: buttons.length, missing };
      });
      expect(result.missing, lesson.id).toEqual([]);
      checked += result.count;
    }
    expect(checked).toBeGreaterThan(0);
  });
}
