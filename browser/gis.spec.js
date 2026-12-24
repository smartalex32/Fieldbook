import { expect, test } from '@playwright/test';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';
import { catalog } from '../src/courses.js';

test.describe.configure({ mode: 'parallel' });

const course = catalog.coursesById.get('gis');

checkCourseExperience('gis', { checkConsole: true });
checkCoursePictures(course);

test('GIS labs update area distortion, visibility, spectra and LiDAR return filters', async ({ page }) => {
  test.slow();
  function metric(lab, label) {
    return lab.getByRole('term').getByText(label, { exact: true }).locator('..').locator('dd');
  }

  await page.goto('/#course/gis/gis-map-projections-geodesics');
  const projection = page.getByRole('region', { name: 'Compare projections and Tissot indicatrices' });
  await expect(metric(projection, 'Area scale at 60° N')).toHaveText('3.987×');
  await projection.getByRole('combobox', { name: 'Projection' }).selectOption('albers');
  await expect(metric(projection, 'Area scale at 60° N')).toHaveText('1.000×');
  await projection.getByRole('button', { name: 'Choose Denver as origin' }).press('Enter');
  await expect(projection.getByRole('combobox', { name: 'From city' })).toHaveValue('2');
  // Vancouver and Seattle almost touch on this map. Each must still take its own click.
  await projection.getByRole('combobox', { name: 'Projection' }).selectOption('mercator');
  await projection.getByRole('button', { name: 'Choose Seattle as destination' }).click();
  await projection.getByRole('button', { name: 'Choose Vancouver as origin' }).click();
  await expect(projection.getByRole('combobox', { name: 'From city' })).toHaveValue('0');
  await expect(projection.getByRole('combobox', { name: 'To city' })).toHaveValue('1');
  await expect(metric(projection, 'WGS84 geodesic')).toHaveText('194.7 km');
  await expect(metric(projection, 'WGS84 rhumb line')).toHaveText('194.7 km');

  await page.goto('/#course/gis/gis-los-viewshed-analysis');
  const terrain = page.getByRole('region', { name: 'Explore terrain and viewshed' });
  await expect(terrain.getByRole('combobox', { name: 'Map layer' })).toHaveValue('Viewshed');
  const visibility = metric(terrain, 'Visible cells');
  const original = Number.parseInt(await visibility.innerText(), 10);
  await terrain.getByRole('slider', { name: 'Observer height' }).press('End');
  expect(Number.parseInt(await visibility.innerText(), 10)).toBeGreaterThan(original);
  await terrain.getByRole('slider', { name: 'Column' }).fill('30');
  await expect(visibility).toHaveText(/^10087 /);
  await terrain.getByRole('slider', { name: 'Observer height' }).fill('12');
  expect(Number.parseInt(await visibility.innerText(), 10)).toBeLessThan(original);
  await terrain.getByRole('combobox', { name: 'Map layer' }).selectOption('Elevation');
  await terrain.getByRole('slider', { name: 'Column' }).press('End');
  await terrain.getByRole('slider', { name: 'Row' }).press('End');
  await expect(metric(terrain, 'Steepest drop')).toHaveText('No full window');
  await expect(metric(terrain, 'Aspect')).toHaveText('No full window');

  await page.goto('/#course/gis/gis-correction-environmental-indices');
  const spectral = page.getByRole('region', { name: 'Explore multispectral bands and indices' });
  await expect(spectral.getByRole('combobox', { name: 'Map view' })).toHaveValue('Index');
  await expect(metric(spectral, 'NDVI')).toHaveText('0.750');
  const column = spectral.getByRole('slider', { name: 'Column' });
  for (let i = 0; i < 6; i++) await column.press('ArrowLeft');
  await expect(metric(spectral, 'Synthetic cover')).toHaveText('Open water');
  await spectral.getByRole('combobox', { name: 'Spectral index' }).selectOption('NDWI');
  await expect(metric(spectral, 'NDWI')).toHaveText('0.714');

  await page.goto('/#course/gis/gis-lidar-point-clouds');
  const lidar = page.getByRole('region', { name: 'Slice LiDAR returns and canopy profiles' });
  await expect(metric(lidar, 'Displayed points')).toHaveText('100');
  await expect(metric(lidar, 'CHM at 64 m')).toHaveText('Unavailable');
  await expect(metric(lidar, 'Structure height at 64 m')).toHaveText('9.0 m');
  await lidar.getByRole('combobox', { name: 'Return filter' }).selectOption('Ground-classified');
  await expect(metric(lidar, 'Ground returns displayed')).toHaveText('50');
  await expect(metric(lidar, 'Displayed points')).toHaveText('50');
  await lidar.getByRole('combobox', { name: 'Derived profile' }).selectOption('CHM');
  await expect(lidar.getByRole('img', { name: 'CHM profile for the selected transect' })).toBeVisible();
  const transect = lidar.getByRole('slider', { name: 'North–south transect' });
  await transect.press('Home');
  await transect.press('ArrowRight');
  await transect.press('ArrowRight');
  await expect(metric(lidar, 'DTM at 64 m')).toHaveText('Unavailable');
  await expect(metric(lidar, 'CHM at 64 m')).toHaveText('Unavailable');
  await lidar.getByRole('combobox', { name: 'Return filter' }).selectOption('Last');
  await expect(metric(lidar, 'Displayed points')).toHaveText('50');
  await lidar.getByRole('combobox', { name: 'Return filter' }).selectOption('Ground-classified');
  await expect(metric(lidar, 'Displayed points')).toHaveText('49');
});
