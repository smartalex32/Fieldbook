import { expect, test } from '@playwright/test';
import course from '../src/courses/systems-engineering/course.js';
import { checkPictures } from './fixtures/lifecycle-picture-checks.js';

checkPictures(course);

async function openLab(page, lessonId, labId) {
  await page.goto('/#course/systems-engineering/' + lessonId);
  const lab = page.getByRole('region', { name: course.labs[labId].title, exact: true });
  await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
  return lab;
}
const metric = (lab, name) => lab.locator('.lab-metrics > div').filter({ has: lab.page().getByText(name, { exact: true }) }).locator('dd');

test('a new identifier turns one lost reply into two posted returns', async ({ page }) => {
  const lab = await openLab(page, 'interface-contracts', 'lost-reply');
  const next = lab.getByRole('button', { name: 'Next step' });
  await expect(metric(lab, 'Kiosk record')).toHaveText('Waiting');
  await next.click();
  await next.click();
  await expect(metric(lab, 'Posted returns for this book')).toHaveText('1');
  await expect(next).toBeDisabled();
  await lab.getByRole('radio', { name: 'New identifier' }).click();
  await next.click();
  await next.click();
  await expect(metric(lab, 'Posted returns for this book')).toHaveText('2');
  await lab.getByRole('radio', { name: 'Request lost' }).click();
  await expect(metric(lab, 'Posted returns for this book')).toHaveText('1');
});

test('an earlier alert gives staff time to reach a faster-filling bin', async ({ page }) => {
  const lab = await openLab(page, 'technical-risk', 'bin-headroom');
  await expect(metric(lab, 'Time from alert to full')).toHaveText('2.0 h');
  await lab.getByRole('slider', { name: 'Returns per hour' }).fill('30');
  await expect(metric(lab, 'Slot closed for')).toHaveText('0.5 h');
  await lab.getByRole('slider', { name: 'Alert at' }).fill('100');
  await expect(metric(lab, 'Slot closed for')).toHaveText('0.0 h');
});

test('the trade lab drops a design that is one return too small', async ({ page }) => {
  const lab = await openLab(page, 'trade-studies', 'return-service-trade');
  await expect(lab.getByText('Branch storage leads by 0.50 points at this weight.')).toBeVisible();
  await lab.getByRole('checkbox').check();
  await expect(metric(lab, 'Branch storage')).toHaveText('Not ranked');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
  await lab.getByRole('slider', { name: 'Recovery weight' }).fill('60');
  await expect(lab.getByText('tie at 3.20 points')).toBeVisible();
});
