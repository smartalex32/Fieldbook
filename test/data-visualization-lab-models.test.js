import assert from 'node:assert/strict';
import test from 'node:test';
import {
  barLengths, boxSummary, chanceDifferences, colourPosition, distributionValues, fitLine, flaggedValue, groupReadings, handleGaps, kernelDensity,
  lagPairs, meanByWind, normalSamples, quantile, readingCounts, readingsInOrder, seededRandom, shadeContrast,
} from '../src/courses/data-visualization-analysis/labs/models.js';
import {
  amplitudeSpectrum, apparentFrequency, burst, hannTaper, matchForecast, sampleCosine, spectrogram, tapered, timeWeightedMean, toneStrength,
} from '../src/courses/data-visualization-analysis/labs/signal-models.js';
import {
  alongDirection, cedarField, cellTemperature, clearSpot, contourLine, correlation, cyclicColour, cyclicHue, deuteranopia, errorField, firstComponent, lakeField, linearRgb, mapStretch, pointsAlong, surfaceView, windTemperature, windVector,
} from '../src/courses/data-visualization-analysis/labs/space-models.js';
import {
  errorsAtCalmShare, repeatedIntervals, resampleMeans, rootMeanSquare, stationImprovements, wholeCurveFactor,
} from '../src/courses/data-visualization-analysis/labs/evidence-models.js';
import {
  dashboardLayout, reduceReadings, rerunStations, spikeC, streamGap, streamLength, streamReadings,
} from '../src/courses/data-visualization-analysis/labs/delivery-models.js';

function near(actual, expected, tolerance = 1e-9) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} should be within ${tolerance} of ${expected}`);
}

test('seeded samples repeat and normal samples have the requested spread', () => {
  const draw = seed => { const random = seededRandom(seed); return [random(), random(), random()]; };
  assert.deepEqual(draw(4), draw(4));
  assert.notDeepEqual(draw(4), draw(5));
  const values = normalSamples(4000, 3, 2);
  near(values.reduce((sum, value) => sum + value, 0) / values.length, 0, 0.1);
  near(rootMeanSquare(values), 2, 0.1);
  const { past, hour } = chanceDifferences();
  assert.equal(past[hour], Math.min(...past));
});

test('the mean changes with the grain because every row gets the same weight', () => {
  assert.deepEqual(['reading', 'station', 'terrain'].map(level => groupReadings(level).rows.length), [21, 4, 2]);
  near(groupReadings('reading').meanC, 444 / 21);
  near(groupReadings('station').meanC, (119 / 6 + 18.6 + 24 + 68 / 3) / 4);
});

test('quartiles interpolate and the fences flag only the reading of 35', () => {
  near(quantile([1, 2, 3, 4], 0.25), 1.75);
  assert.equal(quantile([5], 0.9), 5);
  const box = boxSummary([...distributionValues, flaggedValue]);
  assert.deepEqual([box.q1, box.median, box.q3, box.lower, box.upper], [19.75, 21.5, 24.25, 13, 31]);
  assert.deepEqual(box.whiskers, [18, 26]);
  assert.deepEqual(box.flagged, [35]);
});

test('each rule for an empty hour marks its made-up values and changes the mean as worked by hand', () => {
  const at = (rule, keep, hour) => handleGaps(rule, keep).points.find(point => point.hour === hour);
  assert.equal(at('gap', true, 5).valueC, null);
  assert.deepEqual([at('join', true, 5).valueC, at('join', true, 5).made], [29.5, true]);
  near(at('mean', true, 5).valueC, 26.2);
  assert.equal(at('zero', true, 5).valueC, 0);
  near(handleGaps('gap', false).meanC, 24);
  near(handleGaps('zero', false).meanC, 16);
  assert.ok(handleGaps('mean', false).deviationK < handleGaps('gap', false).deviationK);
});

test('smooth density, fitted line and wind means match hand calculations', () => {
  near(kernelDensity([20], 1, 20), 1 / Math.sqrt(2 * Math.PI));
  const line = fitLine([[0, 1], [1, 3], [2, 5]]);
  near(line.slope, 2);
  near(line.intercept, 1);
  near(line.correlation, 1);
  assert.equal(fitLine([[1, 2], [1, 4]]).slope, null);
  assert.deepEqual(meanByWind().map(row => row.count), [3, 7, 5, 3, 3]);
  assert.deepEqual(lagPairs([1, 2, 3, 4], 2), [[1, 3], [2, 4]]);
});

test('four histories use exactly the same readings in a different order', () => {
  const [first, ...rest] = ['mixed', 'drift', 'step', 'wave'].map(order => readingsInOrder(order));
  for (const other of rest) {
    assert.notDeepEqual(other, first);
    assert.deepEqual(other.toSorted((a, b) => a - b), first.toSorted((a, b) => a - b));
  }
});

test('the folded frequency agrees with samples of the slower tone', () => {
  assert.deepEqual([[7, 10], [7, 20], [10, 10], [13, 10]].map(pair => apparentFrequency(...pair)), [3, 7, 0, 3]);
  const samples = sampleCosine(7, 10);
  for (const bin of [0, 3, 10]) {
    const { hz, magnitudeK } = amplitudeSpectrum(samples, 10)[bin];
    near(magnitudeK, toneStrength(samples, 10, hz) * (bin === 0 || bin === 10 ? 1 : 2));
  }
});

test('a taper starts at zero, keeps the amplitude of a tone and lowers far leakage', () => {
  near(hannTaper(8)[0], 0);
  near(hannTaper(8)[4], 1);
  near(amplitudeSpectrum(tapered(sampleCosine(3, 20)), 20)[6].magnitudeK, 1);
  const uneven = sampleCosine(3.25, 20);
  assert.ok(amplitudeSpectrum(tapered(uneven), 20)[16].magnitudeK < amplitudeSpectrum(uneven, 20)[16].magnitudeK);
});

test('windows stay inside the record and find the change from 3 Hz to 7 Hz', () => {
  const peak = bins => bins.reduce((best, bin) => bin.magnitudeK > best.magnitudeK ? bin : best).hz;
  const columns = spectrogram(1, 0.5);
  assert.deepEqual(columns.map(column => [column.centreS, peak(column.bins)]), [[0.5, 3], [1, 3], [1.5, 7], [2, 7], [2.5, 7]]);
  assert.equal(columns.at(-1).toS, 3);
  assert.equal(spectrogram(4, 0.5).length, 0);
});

test('forecast matching respects direction, tolerance, arrival and ties', () => {
  const runs = [{ valid: 0, arrived: 2 }, { valid: 10, arrived: 14 }];
  const valid = (minute, options) => matchForecast(minute, runs, options).match?.valid ?? null;
  assert.equal(valid(7, { direction: 'backward', tolerance: 5 }), null);
  assert.equal(valid(7, { direction: 'backward', tolerance: 7 }), 0);
  assert.equal(valid(7, { direction: 'nearest', tolerance: 5 }), 10);
  assert.equal(valid(5, { direction: 'nearest', tolerance: 5 }), 0);
  assert.equal(valid(11, { direction: 'backward', tolerance: 5, arrivedOnly: true }), null);
  assert.deepEqual(matchForecast(-1, runs, { direction: 'backward', tolerance: 9 }), { closest: null, match: null });
});

test('weighting by time removes the pull of a dense burst', () => {
  near(timeWeightedMean([[0, 10], [30, 20]], 40), 12.5);
  near(burst.reduce((sum, [, value]) => sum + value, 0) / burst.length, 25.5);
  near(timeWeightedMean(burst, 60), 1288 / 60);
});

test('contours sit on the requested level and break only beside the empty cell', () => {
  const { supported, guess, broken } = contourLine(21, lakeField);
  assert.equal(broken, true);
  for (const [eastM, northM] of [...supported, ...guess]) if (northM !== null) near(cellTemperature(lakeField, eastM, northM), 21);
  supported.forEach(([, northM], index) => assert.equal(northM === null, guess[index][1] !== null));
  assert.equal(contourLine(23, lakeField).broken, false);
  assert.equal(contourLine(19, cedarField).broken, false);
});

test('four map errors lie beyond a scale that ends at 4 K', () => {
  const clipped = errorField.flat().filter(value => value !== null && colourPosition(value, 4, 'diverging').clipped);
  assert.deepEqual(clipped, [-6, -5, 6, 5]);
});

test('wind arrows, map stretch and the hidden pocket follow geometry', () => {
  assert.deepEqual(windVector(3, 4), { speed: 5, towards: 'north-east' });
  assert.deepEqual(windVector(-3, 0), { speed: 3, towards: 'west' });
  assert.deepEqual(windVector(0, -2), { speed: 2, towards: 'south' });
  assert.equal(windVector(0, 0).towards, null);
  mapStretch(60, 'mercator').forEach(value => near(value, 2));
  const [wide, tall] = mapStretch(60, 'equal-area');
  near(wide * tall, 1);
  assert.equal(surfaceView(45, 2).hidden, true);
  assert.equal(surfaceView(180, 2).hidden, false);
  assert.equal(surfaceView(45, 0).hidden, false);
});

test('units turn the direction of largest spread and standard deviations give 45 degrees', () => {
  for (const [units, angle, share] of [['ms', 64.7, 0.956], ['kmh', 26.3, 0.954], ['spreads', 45, 0.932]]) {
    const points = windTemperature(units);
    const best = firstComponent(points);
    near(best, angle, 0.05);
    near(alongDirection(points, best).share, share, 0.001);
    for (let other = 0; other < 180; other += 15) assert.ok(alongDirection(points, other).share <= alongDirection(points, best).share + 1e-9);
  }
  near(correlation(windTemperature('ms')), correlation(windTemperature('kmh')));
});

test('about 95 of 100 repeated intervals cover the true offset', () => {
  const sets = repeatedIntervals(2000, 4, 1.5, 1);
  near(sets.filter(set => set.covers).length / sets.length, 0.95, 0.02);
  sets.slice(0, 20).forEach(set => near(set.halfWidthK, 1.47));
});

test('more calm cases remove the advantage of the candidate', () => {
  assert.deepEqual([0, 0.5, 0.625, 0.75, 1].map(share => errorsAtCalmShare(share).improvementK), [3, 1, 0.5, 0, -1]);
  near(rootMeanSquare([3, -4]), Math.sqrt(12.5));
});

test('a redraw keeps the number of stations and averages the stations it drew', () => {
  const draws = resampleMeans(stationImprovements, 50, 2);
  for (const { drawn, meanK } of draws) {
    assert.equal(drawn.length, stationImprovements.length);
    near(meanK, drawn.reduce((sum, index) => sum + stationImprovements[index], 0) / drawn.length);
  }
  assert.deepEqual(resampleMeans([2, 2], 3, 1).map(draw => draw.meanK), [2, 2, 2]);
});

test('only the rearranged page keeps its text size without running off a phone', () => {
  const [shrink, cut, rearrange] = ['shrink', 'cut', 'rearrange'].map(method => dashboardLayout(360, method));
  near(shrink.textPx, 4.2);
  assert.equal(shrink.overflow, 0);
  assert.equal(cut.overflow, 840);
  assert.deepEqual([rearrange.textPx, rearrange.buttonPx, rearrange.overflow], [14, 44, 0]);
  for (const [x, , width] of rearrange.panels) assert.ok(x + width <= 360);
});

test('reduction keeps a spike only when its rule does, and an empty bucket stays empty', () => {
  const values = streamReadings(29);
  const highest = method => Math.max(...reduceReadings(values, 8, method).map(([, value]) => value ?? -Infinity));
  assert.ok(highest('skip') < 24);
  assert.ok(highest('mean') < 24);
  assert.equal(highest('extremes'), spikeC);
  assert.equal(Math.max(...reduceReadings(streamReadings(40), 8, 'skip').map(([, value]) => value ?? 0)), spikeC);
  assert.equal(values.filter(value => value === null).length, streamGap[1] - streamGap[0] + 1);
  assert.deepEqual(reduceReadings([null, null, 3, 5], 2, 'mean'), [[2.5, 4]]);
  assert.deepEqual(reduceReadings([1, 3, null, 5], 4, 'mean'), [[4 / 3, 3]]);
  assert.deepEqual(reduceReadings([4, 1, 2, 2], 2, 'extremes'), [[0, 4], [1, 1], [2, 2]]);
});

test('a rerun matches only with the saved input and the valid-only rule', () => {
  const rerun = (input, keepSuspect) => rerunStations({ input, keepSuspect });
  assert.deepEqual([rerun('saved', false).count, rerun('saved', true).count, rerun('live', false).count], [21, 22, 26]);
  near(rerun('saved', false).stations[2].meanC, 24);
  near(rerun('saved', true).stations[2].meanC, 26.2);
  assert.deepEqual(rerun('live', true), rerun('live', false));
});

test('a reduced line never crosses missing readings and never puts a point among them', () => {
  const [from, to] = streamGap;
  for (let size = 2; size <= 12; size += 1) for (const method of ['skip', 'mean', 'extremes']) for (const spikeAt of [32, 40, 48]) {
    const points = reduceReadings(streamReadings(spikeAt), size, method);
    const name = `${method}, ${size} readings`;
    const drawn = points.filter(([, value]) => value !== null);
    assert.ok(drawn.every(([at]) => at < from || at > to), name);
    assert.ok(drawn.some(([at]) => at < from) && drawn.some(([at]) => at > to), name);
    points.slice(1).forEach(([at, value], index) => {
      const [before, beforeValue] = points[index];
      assert.ok(at > before, `${name}: time runs forward`);
      if (value !== null && beforeValue !== null) assert.ok(at < from || before > to, name);
    });
    assert.ok(points.every(([at]) => at >= 0 && at < streamLength), name);
  }
});

test('counts of readings may be compared as bar lengths, but only from zero', () => {
  assert.deepEqual(readingCounts, [{ label: 'Ridge', value: 10 }, { label: 'Valley', value: 11 }]);
  assert.equal(barLengths(0, readingCounts).ratio, 1.1);
  assert.equal(barLengths(9, readingCounts).ratio, 2);
});

test('mixes that give both groups one mean report a difference of exactly zero', () => {
  assert.equal(shadeContrast(0.05, 0.25).pooled.delta, 0);
  assert.equal(shadeContrast(0.2, 0.8).pooled.delta, 4);
});

const okLab = rgb => {
  const [l, m, s] = [[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]]
    .map(row => Math.cbrt(row.reduce((sum, share, index) => sum + share * rgb[index], 0)));
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};

test('the cyclic palette is equally light all the way round and closes on itself', () => {
  near(cyclicHue(0), cyclicHue(1));
  for (let turn = 0; turn < 1; turn += 1 / 24) {
    const rgb = linearRgb(cyclicColour.lightness, cyclicColour.chroma, cyclicHue(turn));
    assert.ok(rgb.every(value => value >= 0 && value <= 1), 'on every screen');
    near(okLab(rgb)[0], cyclicColour.lightness, 1e-3);
  }
});

test('without green cones the four compass colours stay apart, with east and west the closest pair', () => {
  const seen = [0, 0.25, 0.5, 0.75].map(turn => {
    const rgb = linearRgb(cyclicColour.lightness, cyclicColour.chroma, cyclicHue(turn));
    return okLab(deuteranopia.map(row => row.reduce((sum, share, index) => sum + share * rgb[index], 0)));
  });
  const apart = (a, b) => Math.hypot(...seen[a].map((value, index) => value - seen[b][index]));
  const pairs = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]].map(([a, b]) => apart(a, b));
  assert.ok(Math.min(...pairs) > 0.05);
  assert.equal(Math.min(...pairs), apart(1, 3));
});

test('a band for the whole curve is wider than a band for each hour', () => {
  near(wholeCurveFactor(1), 1.96, 1e-3);
  near(wholeCurveFactor(20), 3.016, 1e-3);
});

test('a cell label moves to the first spot that lines and arrows leave free', () => {
  const spots = [[0, 20], [0, -20]];
  assert.deepEqual(clearSpot(spots, [[0, 0]], [8, 5]), [0, 20]);
  assert.deepEqual(clearSpot(spots, [[0, 22]], [8, 5]), [0, -20]);
  assert.deepEqual(clearSpot(spots, [[0, 22], [12, -20]], [8, 5], 6), [0, -20], 'the clearest spot when none is free');
  const line = pointsAlong([[[0, 0], [30, 0], [40, null], [60, 0], [60, 9]]]);
  assert.ok(line.every(([x]) => x <= 30 || x === 60), 'a gap has no points');
  assert.ok(line.some(([x]) => x === 0) && line.some(([, y]) => y === 9));
});
