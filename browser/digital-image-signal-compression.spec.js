import { expect, test } from '@playwright/test';
import course from '../src/courses/digital-image-signal-compression/course.js';
import { checkPictures, expectSound, labMetric, openLab } from './fixtures/picture-checks.js';

checkPictures(course);

for (const width of [320, 1280]) {
  test(`every sample signal and picture draws soundly at the ends of each slider at ${width} px`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 740 });
    for (const lessonId of ['runs-and-dictionaries', 'cosines-and-wavelets', 'rate-distortion-and-metrics', 'image-format-design']) {
      const lab = await openLab(page, course, lessonId);
      const views = await lab.getByRole('radio').all();
      for (const select of await lab.getByRole('combobox').all()) {
        for (const value of await select.locator('option').evaluateAll(options => options.map(option => option.value))) {
          await select.selectOption(value);
          for (const view of views) { await view.click(); await expectSound(page, `${lessonId}, ${value}`); }
          for (const slider of await lab.getByRole('slider').all()) {
            for (const key of ['Home', 'End']) { await slider.press(key); await expectSound(page, `${lessonId}, ${value}, ${key}`); }
          }
        }
      }
    }
  });
}

test('prefix code lab gives the commonest letter the shortest code', async ({ page }) => {
  const lab = await openLab(page, course, 'entropy-and-prefix-codes');
  await expect(labMetric(lab, 'Mean length')).toHaveText('1.75 bits/symbol');
  await lab.getByRole('slider', { name: 'Count of D' }).press('End');
  await expect(labMetric(lab, 'Codes')).toHaveText('A 00, B 010, C 011, D 1');
  await lab.getByRole('slider', { name: 'Bits read' }).press('End');
  await expect(labMetric(lab, 'Decoded so far')).toHaveText('ADBAC');
});

test('prediction lab drifts only when the encoder guesses from the original', async ({ page }) => {
  const lab = await openLab(page, course, 'predictive-residuals');
  await expect(labMetric(lab, 'Largest error')).toHaveText('0.2 °C');
  await lab.getByRole('radio', { name: 'Original' }).click();
  await expect(labMetric(lab, 'Largest error')).toHaveText('1.3 °C');
  await lab.getByRole('radio', { name: 'Every 3' }).click();
  await expect(labMetric(lab, 'Whole readings sent')).toHaveText('4');
});

test('block lab reproduces the worked example of a flat block', async ({ page }) => {
  const lab = await openLab(page, course, 'jpeg-transform-pipeline');
  await lab.getByRole('radio', { name: 'Flat 140' }).click();
  await expect(labMetric(lab, 'Constant coefficient')).toHaveText('96');
  await expect(labMetric(lab, 'Its index')).toHaveText('5');
  await expect(labMetric(lab, 'Its decoded value')).toHaveText('100');
});

test('interval lab needs more digits for a narrower part that starts at zero', async ({ page }) => {
  const lab = await openLab(page, course, 'arithmetic-coding');
  await expect(labMetric(lab, 'Shortest binary code')).toHaveText('101');
  await lab.getByRole('radio', { name: 'AAAA' }).click();
  await expect(lab.getByText('2 digits', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Share given to A' }).press('Home');
  await expect(lab.getByText('18 digits', { exact: true })).toBeVisible();
  await expect(labMetric(lab, 'Read back, 4 symbols')).toHaveText('AAAA');
});

test('rounding lab draws a decoded value that lies past the input', async ({ page }) => {
  const lab = await openLab(page, course, 'coefficient-quantisation');
  await lab.getByRole('slider', { name: 'Input value' }).press('End');
  await lab.getByRole('slider', { name: 'Step' }).fill('17');
  await expect(labMetric(lab, 'Decoded value')).toHaveText('68');
  const line = lab.getByRole('img', { name: /decoded as 68/ });
  const [input, decoded, plot] = await Promise.all([line.locator('circle').boundingBox(), line.locator('rect').boundingBox(), line.boundingBox()]);
  expect(decoded.x).toBeGreaterThan(input.x + input.width / 2);
  expect(decoded.x + decoded.width).toBeLessThan(plot.x + plot.width);
  await expectSound(page, 'decoded value past the input');
});

test('row filter lab puts large differences on their true side', async ({ page }) => {
  const lab = await openLab(page, course, 'image-format-design');
  await lab.getByRole('combobox', { name: 'Picture' }).selectOption('Edge across blocks');
  const bars = lab.getByRole('img', { name: /Coded one byte at a time/ });
  const box = await bars.boundingBox();
  // The vertical axis has a 0 as well, further left.
  const middle = Math.max(...await bars.getByText('0', { exact: true }).evaluateAll(marks => marks.map(mark => { const { x, width } = mark.getBoundingClientRect(); return x + width / 2; })));
  const sides = async () => bars.locator('rect[fill-opacity=".55"]').evaluateAll(rects => rects.map(rect => { const { x, width } = rect.getBoundingClientRect(); return x + width / 2; }));
  expect(box.width).toBeGreaterThan(200);
  expect(Math.max(...await sides())).toBeGreaterThan(middle + 0.2 * box.width);
  expect(Math.min(...await sides())).toBeGreaterThan(middle - 0.05 * box.width);
  await lab.getByRole('radio', { name: 'Above' }).click();
  expect(Math.min(...await sides())).toBeLessThan(middle - 0.2 * box.width);
  await expect(labMetric(lab, 'Pixels rebuilt exactly')).toHaveText('1024 of 1024');
});

test('scan lab keeps the kinds of object apart from five splits on', async ({ page }) => {
  const lab = await openLab(page, course, 'point-cloud-compression');
  const mixed = labMetric(lab, 'Cells with two kinds');
  await expect(mixed).toHaveText('1');
  await lab.getByRole('slider', { name: 'Splits' }).fill('4');
  await expect(mixed).toHaveText('1');
  await lab.getByRole('slider', { name: 'Splits' }).fill('5');
  await expect(mixed).toHaveText('0');
});

test('transfer lab agrees with the worked example at both link speeds', async ({ page }) => {
  const lab = await openLab(page, course, 'compression-resource-budget');
  await expect(labMetric(lab, 'Compressed path')).toHaveText('1.70 s');
  await lab.getByRole('slider', { name: 'Link speed' }).fill('120');
  await expect(labMetric(lab, 'Raw transfer')).toHaveText('1.00 s');
  await expect(labMetric(lab, 'Compressed path')).toHaveText('1.45 s');
  await expect(lab.getByText('raw is faster', { exact: true })).toBeVisible();
});
