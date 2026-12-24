import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { assessmentHref, courseHref, createCatalog } from '../src/catalog.js';
import gis from '../src/courses/gis/course.js';
import { cityPaths, cities, geodesicDistance, indicatrix, project, rhumbDistance } from '../src/courses/gis/labs/projection-model.js';
import { areaEstimate } from '../src/courses/gis/labs/accuracy-model.js';
import { estimateRain, inverseDistance, rainGauges } from '../src/courses/gis/labs/interpolation-model.js';
import { alerts, zoneGrid, zoneMeans } from '../src/courses/gis/labs/zoning-model.js';
import { cellMetres, dem, flowPath, minimumClearance, profileToEast, size, steepestNeighbour, terrainAt, visible, viewshed } from '../src/courses/gis/labs/terrain-model.js';
import { normalisedDifference, samplePixel, sceneSize, signatures, spectralIndex } from '../src/courses/gis/labs/spectral-model.js';
import { elevationProfile, returns, samplesPerTransect, sliceReturns, transects } from '../src/courses/gis/labs/lidar-model.js';

function near(actual, expected, tolerance) {
  assert.ok(Math.abs(actual - expected) <= tolerance, 'Expected ' + actual + ' within ' + tolerance + ' of ' + expected);
}

test('GIS indexes independently and all lesson and assessment routes resolve', () => {
  const catalog = createCatalog([gis]);
  const course = catalog.coursesById.get('gis');
  assert.equal(catalog.resolveRoute(courseHref(course)).lesson.id, 'gis-fundamentals-spatial-thinking');
  assert.equal(course.curriculum.length, 3);
  const plan = readFileSync(new URL('../docs/geospatial-engineering-course-plan.md', import.meta.url), 'utf8');
  const plannedIds = [...plan.matchAll(/^\| (?:Foundations|Applied|Advanced) · [^|]+ \| `(gis-[a-z0-9-]+)` \|/gm)]
    .map(([, id]) => id);
  assert.deepEqual(plannedIds, course.lessons.map(({ id }) => id));
  for (const group of course.curriculum) {
    for (const unit of group.units) assert.ok(unit.assessment?.criteria.length >= 3);
  }
  for (const lesson of course.lessons) {
    assert.equal(catalog.resolveRoute(courseHref(course, lesson)).lesson.id, lesson.id);
    assert.ok(lesson.sources.length);
    if (!lesson.intro) {
      assert.ok(lesson.questions.length >= 2);
      assert.ok(lesson.knowledgeCheck.questions.length >= 2);
      assert.ok(lesson.examples.length);
    }
    assert.ok(lesson.concepts.length >= 3);
  }
  assert.deepEqual(new Set(course.lessons.map(lesson => lesson.lab).filter(Boolean)), new Set(Object.keys(course.labs)));
  assert.equal(Object.keys(course.labs).length, 7);
  for (const assessment of course.assessments.values()) {
    if (assessment.scope === 'Knowledge check') continue;
    assert.equal(catalog.resolveRoute(assessmentHref(course, assessment)).assessment.id, assessment.id);
  }
  assert.equal(course.assessments.size, 25);
  assert.equal(course.capstone.questions.length, 5);
});

test('projection reproduces the asymmetric VER-B6-03 axis fixture and compares local area', () => {
  const [easting, northing] = project('mercator', 12, 55);
  near(easting, 1335833.890, .001);
  near(northing, 7361866.113, .001);
  near(indicatrix('mercator', -96, 0).areaScale, 1.00674, .00001);
  near(indicatrix('mercator', -96, 60).areaScale, 3.98662, .00002);
  near(indicatrix('mercator', -96, 75).areaScale, 14.84166, .00002);
  for (const lat of [-45, 0, 29.5, 45.5, 60, 75]) {
    near(indicatrix('albers', -100, lat).areaScale, 1, 1e-7);
  }
  near(project('robinson', 100, 0)[1], 0, 1e-9);
  near(project('robinson', 0, 45)[1], -project('robinson', 0, -45)[1], 1e-7);
  near(project('equirectangular', 0, 60)[1], 6378137 * Math.PI / 3, 1e-7);
});

test('Vincenty agrees with WGS84 reference distances and reports an antipodal failure', () => {
  const origin = { lon: 0, lat: 0 };
  const east = { lon: 1, lat: 0 };
  near(geodesicDistance(origin, east), 111319.490793, .001);
  near(geodesicDistance(origin, { lon: 0, lat: 1 }), 110574.388558, .001);
  near(geodesicDistance(cities[0], cities[3]), 3696904.207, .01);
  near(geodesicDistance(cities[3], cities[0]), 3696904.207, .01);
  assert.equal(geodesicDistance(origin, origin), 0);
  assert.equal(geodesicDistance(origin, { lon: 179.99, lat: 0 }), null);
  // Both distances use WGS84, so the line of constant bearing is never the shorter one.
  for (const [i, from] of cities.entries()) for (const to of cities.slice(i + 1)) {
    assert.ok(rhumbDistance(from, to) > geodesicDistance(from, to), `${from.name} to ${to.name}`);
  }
  near(rhumbDistance(origin, east), 111319.490793, .001);
  near(rhumbDistance(origin, { lon: 0, lat: 1 }), 110574.388558, .001);
  const paths = cityPaths(cities[0], cities[3]);
  for (const path of Object.values(paths)) {
    near(path[0][0], cities[0].lon, 1e-10);
    near(path.at(-1)[1], cities[3].lat, 1e-10);
  }
});

test('Horn slope and aspect recover an east-rising plane and handle edges and flats', () => {
  const plane = [0, 15, 30, 0, 15, 30, 0, 15, 30];
  const slope = terrainAt(plane, 3, 3, 1, 1, 30);
  near(slope.slope, 26.565051, .000001);
  assert.equal(slope.aspect, 270);
  assert.ok(slope.shade > Math.SQRT1_2);
  assert.equal(terrainAt(plane, 3, 3, 0, 1, 30), null);
  const flat = terrainAt(Array(9).fill(100), 3, 3, 1, 1, 30);
  assert.equal(flat.slope, 0);
  assert.equal(flat.aspect, null);
});

test('sightlines respond to a ridge and curvature, and the profile matches the eastward ray', () => {
  const ridge = [0, 15, 0];
  assert.equal(visible(ridge, 3, 0, 0, 2, 0, 20, 30), false);
  assert.equal(visible(ridge, 3, 0, 0, 2, 0, 40, 30), true);
  const flat = [0, 0, 0];
  assert.equal(visible(flat, 3, 0, 0, 2, 0, 1, 10000, Infinity), true);
  assert.equal(visible(flat, 3, 0, 0, 2, 0, 1, 10000), false);
  const profile = profileToEast(flat, 3, 0, 0, 1, 10000);
  near(profile.at(-1).terrain, -31.392246, .00001);
  assert.ok(profile[1].terrain > profile[1].sight);
  const clearance = minimumClearance(profile);
  assert.equal(clearance.distance, 10000);
  near(clearance.value, -7.348062, .00001);
  assert.ok(minimumClearance(profileToEast(ridge, 3, 0, 0, 40, 30)).value > 0);
  assert.equal(minimumClearance(profileToEast(ridge, 3, 1, 0, 40, 30)), null);
});

test('raising the simulated observer retains every visible cell and reveals additional cells', () => {
  assert.equal(dem.length, 128 * 128);
  const low = viewshed(dem, size, size, 44, 54, 12, cellMetres);
  const high = viewshed(dem, size, size, 44, 54, 50, cellMetres);
  for (const [index, value] of low.entries()) assert.ok(high[index] >= value);
  assert.ok(high.reduce((sum, value) => sum + value, 0) > low.reduce((sum, value) => sum + value, 0));
});

test('synthetic vegetation, water and burn signatures produce the taught spectral contrasts', () => {
  const veg = samplePixel(45, 20);
  const water = samplePixel(39, 20);
  const burn = samplePixel(68, 30);
  assert.equal(veg.cover, 'Healthy vegetation');
  assert.equal(water.cover, 'Open water');
  assert.equal(burn.cover, 'Burn scar');
  near(spectralIndex(veg.reflectance, 'NDVI'), .75, 1e-12);
  near(spectralIndex(water.reflectance, 'NDVI'), -.6, 1e-12);
  near(spectralIndex(water.reflectance, 'NDWI'), 5 / 7, 1e-12);
  assert.ok(spectralIndex(veg.reflectance, 'NBR') > spectralIndex(burn.reflectance, 'NBR'));
  assert.equal(normalisedDifference(0, 0), null);
  const covered = new Set();
  for (let row = 0; row < sceneSize; row++) {
    for (let col = 0; col < sceneSize; col++) {
      const { cover, reflectance } = samplePixel(col, row);
      covered.add(cover);
      assert.ok(reflectance.every(value => value >= 0 && value <= 1));
    }
  }
  assert.deepEqual(covered, new Set(Object.keys(signatures)));
});

test('LiDAR slices retain return semantics and support nonnegative height differences', () => {
  assert.equal(returns.length, 2500);
  for (let row = 0; row < transects; row++) {
    const first = sliceReturns(row, 'First');
    const last = sliceReturns(row, 'Last');
    const ground = sliceReturns(row, 'Ground-classified');
    assert.equal(first.length, samplesPerTransect);
    assert.deepEqual(last.filter(point => point.classification === 2), ground);
    assert.ok(first.every(point => point.number === 1 && point.classification !== 2));
    assert.ok(ground.every(point => point.number === point.total && point.classification === 2));
    for (const [col, profile] of elevationProfile(row).entries()) {
      assert.equal(profile.dtm, ground.find(point => point.col === col)?.z ?? null);
      assert.equal(profile.dsm, first[col].z);
      const height = profile.dtm === null ? null : profile.dsm - profile.dtm;
      assert.equal(profile.chm, profile.surfaceClass === 'Vegetation' ? height : null);
      assert.equal(profile.structure, profile.surfaceClass === 'Building' ? height : null);
    }
  }
  assert.equal(sliceReturns(10, 'First').filter(point => point.classification === 6).length, 8);
  assert.equal(sliceReturns(0, 'First').filter(point => point.classification === 6).length, 0);
  assert.equal(elevationProfile(10)[32].structure, 9);
  assert.equal(elevationProfile(10)[32].chm, null);
  assert.equal(sliceReturns(2, 'Last')[32].classification, 5);
  assert.equal(elevationProfile(2)[32].dtm, null);
  assert.equal(elevationProfile(2)[32].chm, null);
});

test('D8 picks the steepest drop by distance and a water path always descends', () => {
  // 6 m over 30 m east beats 8 m over 42.4 m south-east.
  const grid = [120, 120, 120, 120, 100, 94, 120, 99, 92];
  const step = steepestNeighbour(grid, 3, 3, 1, 1, 30);
  assert.deepEqual([step.dx, step.dy, step.drop], [1, 0, 6]);
  near(step.rate, 0.2, 1e-12);
  assert.equal(steepestNeighbour(grid, 3, 3, 0, 1, 30), null);
  assert.equal(steepestNeighbour(Array(9).fill(5), 3, 3, 1, 1, 30), null);
  for (const [col, row] of [[44, 54], [20, 90], [100, 30]]) {
    const heights = flowPath(dem, size, size, col, row, cellMetres).map(([x, y]) => dem[y * size + x]);
    assert.ok(heights.every((height, index) => !index || height < heights[index - 1]));
  }
});

test('inverse distance weights sum to one, honour a gauge and stay inside the readings', () => {
  near(inverseDistance([{ distance: 1, value: 12 }, { distance: 2, value: 14 }], 2), 12.4, 1e-12);
  const readings = rainGauges.map(gauge => gauge.rain);
  for (const power of [0.5, 2, 6]) {
    for (const [x, y] of [[0, 0], [5, 3], [10, 8]]) {
      const { rain, shares } = estimateRain(x, y, power);
      near(shares.reduce((sum, { share }) => sum + share, 0), 1, 1e-12);
      assert.ok(rain >= Math.min(...readings) && rain <= Math.max(...readings));
    }
    for (const gauge of rainGauges) near(estimateRain(gauge.x, gauge.y, power).rain, gauge.rain, 1e-12);
  }
  const wettest = rainGauges.find(gauge => gauge.id === 'F');
  near(estimateRain(wettest.x, wettest.y, 2, 'F').rain, 17.4, 0.05);
});

test('a stratified check gives the taught area and splits it into found and missed parts', () => {
  const result = areaEstimate({ mapped: 100, total: 1000, confirmed: 0.8, missed: 0.05 });
  near(result.area, 125, 1e-9);
  near(result.found + result.overlooked, result.area, 1e-9);
  near(result.found + result.falseAlarm, 100, 1e-9);
  near(result.users, 0.8, 1e-12);
  near(result.producers, 0.64, 1e-12);
  assert.equal(areaEstimate({ mapped: 100, total: 1000, confirmed: 0, missed: 0 }).producers, null);
});

test('moving zones changes their means but never the alerts they share out', () => {
  const total = alerts.reduce((sum, value) => sum + value, 0);
  const highest = (zoneSize, shift) => Math.max(...zoneMeans(zoneSize, shift).map(zone => zone.mean));
  for (const zoneSize of [1, 2, 3, 4, 6]) {
    for (let shift = 0; shift < zoneSize; shift++) {
      const zones = zoneMeans(zoneSize, shift);
      assert.equal(zones.reduce((sum, zone) => sum + zone.count, 0), zoneGrid ** 2);
      near(zones.reduce((sum, zone) => sum + zone.mean * zone.count, 0), total, 1e-9);
      assert.ok(zones.every(zone => zone.width * zone.height === zone.count));
    }
  }
  near(highest(3, 0), 5.56, 0.005);
  near(highest(3, 2), 2.75, 1e-12);
  near(highest(4, 0), 2.25, 1e-12);
});
