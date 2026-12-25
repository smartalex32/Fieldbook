import { expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';
import { checkCoursePictures, expectSound } from './fixtures/sensing-pictures.js';

test.describe.configure({ mode: 'parallel' });

const course = catalog.coursesById.get('database-engineering');

checkCoursePictures(course);

/** Opens the lab of one lesson, with short ways to read a result and set a control. */
async function openLab(page, lessonId) {
  const lesson = course.lessonsById.get(lessonId);
  await page.goto('/' + courseHref(course, lesson));
  const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
  await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
  return {
    lab,
    reads: (label, value) => expect(lab.getByRole('term').getByText(label, { exact: true }).locator('..').locator('dd')).toHaveText(value),
    set: (name, value) => lab.getByRole('slider', { name, exact: true }).fill(String(value)),
    choose: (name, value) => lab.getByRole('combobox', { name, exact: true }).selectOption(value),
    pick: name => lab.getByRole('radio', { name, exact: true }).click(),
    tick: (name, on = true) => lab.getByRole('checkbox', { name, exact: true }).setChecked(on),
  };
}

test('query and storage labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let { lab, reads, set, choose, pick, tick } = await openLab(page, 'db-sql-joins-aggregates');
  await reads('Joined rows', '3');
  await choose('Join type', 'left');
  await reads('Joined rows', '4');
  await choose('Earliest event time', '181');
  await reads('Matched observations', '1');
  await reads('Joined rows', '3');
  await pick('WHERE');
  await reads('Rows after WHERE', '1');
  await expect(lab).toContainText('A crossed-out row was removed by WHERE.');
  await expect(lab).toContainText('Every reading of B is too early for WHERE. C had only a placeholder');

  ({ reads, set, pick } = await openLab(page, 'db-modern-sql-ctes-windows'));
  await reads('Mean beside the last row', '17.0 °C');
  await set('Third reading at', 481);
  await reads('Mean beside the last row', '20.0 °C');
  await pick('Two rows (ROWS)');
  await set('Third reading at', 600);
  await reads('Mean beside the last row', '17.0 °C');

  ({ reads, choose } = await openLab(page, 'db-storage-pages-btrees-lsm'));
  await reads('Tree pages read', '2');
  await choose('Indexed rows', '1000000');
  await reads('Tree pages read', '3');

  ({ reads, choose } = await openLab(page, 'db-indexing-strategies-selectivity'));
  await reads('Hash index can help', 'No');
  await choose('Looking for', 'equality');
  await reads('Hash index can help', 'Yes');

  ({ reads, choose, tick } = await openLab(page, 'db-query-planning-explain'));
  await reads('Rows inspected', '1,000,000');
  await choose('Predicate shape', { index: 1 });
  await reads('Rows inspected', '200');
  await tick('Broad match');
  await reads('Rows inspected', '1,000,000');
  await tick('Broad match', false);
  await tick('Outdated statistics');
  await reads('Rows expected', '10,000');
  await reads('Rows found', '200');
});

test('transaction and placement labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let { lab, reads, set, pick, tick } = await openLab(page, 'db-wal-crash-recovery');
  await tick('Cut the power now');
  await reads('B after a restart now', '11.5');
  await set('Moment', 3);
  await reads('A after a restart now', '10.0');
  await set('Moment', 1);
  await tick('T1 is told before its flush');
  await reads('T1 told “saved”', 'Yes');
  await reads('B after a restart now', 'NULL');

  ({ reads, set } = await openLab(page, 'db-pooling-security-rls'));
  await reads('Longest wait', '80 ms');
  await set('Connections', 4);
  await reads('Requests that wait', '0 of 10');

  ({ reads, pick } = await openLab(page, 'db-replication-ha-failover'));
  await reads('Answered changes lost if the primary fails now', '1');
  await pick('Standby applied it');
  await reads('Answered changes lost if the primary fails now', '0');

  ({ reads, set, pick } = await openLab(page, 'db-partitioning-sharding'));
  await reads('Busiest machine', '80 a minute, 100%');
  await pick('Hash of station');
  await reads('Busiest machine', '20 a minute, 25%');
  await set('Station A sends', 120);
  await reads('Busiest machine', '130 a minute, 68%');

  ({ lab, reads, set, tick } = await openLab(page, 'db-vacuum-bloat-tuning'));
  await reads('Old versions stored', '12');
  await expect(lab).toContainText('already fills 3 pages');
  await set('Minutes of updates', 3);
  await expect(lab).toContainText('The table still fits on one page');
  await tick('Long report from minute 2', false);
  await reads('Pages in use', '1');

  ({ reads, set } = await openLab(page, 'db-geospatial-postgis-rtrees'));
  await reads('Within the radius', '3');
  await set('Radius', 1);
  await reads('Within the radius', '0');

  ({ reads, set } = await openLab(page, 'db-timeseries-storage-brin'));
  await reads('Groups read', '1 of 6');
  await set('Late rows', 5);
  await reads('Groups read', '3 of 6');

  ({ lab, reads, set } = await openLab(page, 'db-vector-search-hnsw'));
  await reads('Recall at 3', '0%');
  await set('Expansion budget (nodes)', 9);
  await reads('Recall at 3', '100%');
});

test('every step of the isolation replay stays readable on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  const { lab, choose } = await openLab(page, 'db-acid-isolation-anomalies');
  const next = lab.getByRole('button', { name: 'Next step' });
  for (const mode of ['repeatable-read', 'serializable']) {
    await choose('Isolation', mode);
    for (let step = 1; await next.isEnabled(); step += 1) {
      await next.click();
      await expectSound(page, `${mode}, step ${step}`);
    }
  }
});
