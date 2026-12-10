import assert from 'node:assert/strict';
import test from 'node:test';
import {
  phaseAmbiguity,
  phaseOf,
  rangeFromDelay,
  rangeFromPhase,
} from '../src/courses/lidar-engineering-point-cloud-processing/labs/ranging-models.js';
import { applyTransform, yawTransform } from '../src/courses/lidar-engineering-point-cloud-processing/labs/cloud-models.js';
import {
  curvedGeometry, groundRangeResolution, horizonLookDeg,
} from '../src/courses/synthetic-aperture-radar-imaging/labs/models/geometry.js';
import { EARTH_RADIUS } from '../src/courses/synthetic-aperture-radar-imaging/labs/models/common.js';
import {
  monostaticDoppler, rangeFromEchoTime, soundPressureLevel, traceRay,
} from '../src/courses/sonar-underwater-acoustics/labs/models.js';
import { laplacian, makeGraph, symmetricEigen } from '../src/courses/graph-theory-network-science/labs/graph-core.js';
import { cutCapacity, flowNetwork, maxFlow } from '../src/courses/graph-theory-network-science/labs/flow-model.js';
import { backpressureHistory } from '../src/courses/messaging-protocols-event-driven-architecture/labs/models.js';

function close(actual, expected, tolerance = 1e-8) {
  assert.ok(Math.abs(actual - expected) < tolerance, `Expected ${expected}, got ${actual}`);
}

test('LiDAR vacuum time and phase agree within one cycle and an exact frame change preserves distance', () => {
  close(rangeFromDelay(2e-6), 299.792458);
  const frequency = 10e6;
  close(phaseAmbiguity(frequency), 14.9896229);
  close(rangeFromPhase(phaseOf(17.4896229, frequency), frequency), 2.5);

  const sensorToMap = yawTransform(90, 10, -4, 2);
  const mapped = applyTransform(sensorToMap, [2, 1, 3]);
  mapped.forEach((value, axis) => close(value, [9, -2, 5][axis]));
  const origin = applyTransform(sensorToMap, [0, 0, 0]);
  close(Math.hypot(...mapped.map((coordinate, axis) => coordinate - origin[axis])), Math.sqrt(14));
});

test('spherical SAR geometry agrees with Cartesian ground position over several look angles', () => {
  const altitude = 693_000;
  for (const lookDeg of [0, 5, 15, 25, 35, 45, 55, 63]) {
    const geometry = curvedGeometry({ altitude, lookDeg });
    assert.ok(geometry, 'the look meets the surface');
    const angle = geometry.groundRange / EARTH_RADIUS;
    const across = EARTH_RADIUS * Math.sin(angle);
    const down = EARTH_RADIUS + altitude - EARTH_RADIUS * Math.cos(angle);
    close(geometry.slantRange, Math.hypot(across, down), 1e-6);
    close(lookDeg, Math.atan2(across, down) * 180 / Math.PI);
  }
  assert.equal(curvedGeometry({ altitude, lookDeg: horizonLookDeg(altitude) + 0.1 }), null);
  assert.equal(groundRangeResolution(20e6, 0), null);
  close(groundRangeResolution(20e6, 35), 13.066805006286817);
});

test('hydrographic ray, echo and acoustic level retain their reference conventions', () => {
  const ray = traceRay({
    layers: [{ top: 0, bottom: 20, c: 1480 }, { top: 20, bottom: 50, c: 1520 }],
    sourceDepth: 0,
    launchAngleDeg: 60,
    stopAtBottom: true,
  });
  assert.equal(ray.events.hitBottom, true);
  close(ray.x, 29.500317851730806);
  close(2 * ray.time * 1000, 77.21037759752174);
  close(rangeFromEchoTime(0.06, 1500), 45);
  close(soundPressureLevel(0.2), 106.02059991327963);
  close(monostaticDoppler(0.5, 300_000, 1500), 200);
});

test('combinatorial graph spectrum and max-flow claims agree with independent witnesses', () => {
  const labels = ['a', 'b', 'c', 'd', 'e'];
  const pairs = labels.flatMap((u, i) => labels.slice(i + 1).map(v => [u, v]));
  for (let mask = 0; mask < 2 ** pairs.length; mask++) {
    const matrix = laplacian(makeGraph(labels, pairs.filter((_, edge) => mask & (1 << edge))));
    const { values, vectors } = symmetricEigen(matrix);
    const componentStart = labels.map((_, i) => i);
    pairs.forEach(([u, v], edge) => {
      if (!(mask & (1 << edge))) return;
      const first = componentStart[labels.indexOf(u)];
      const second = componentStart[labels.indexOf(v)];
      componentStart.forEach((component, j) => { if (component === second) componentStart[j] = first; });
    });
    assert.equal(values.filter(value => Math.abs(value) < 1e-8).length, new Set(componentStart).size);
    for (const [i, vector] of vectors.entries()) {
      for (const [j, other] of vectors.slice(0, i + 1).entries()) {
        close(vector.reduce((sum, value, index) => sum + value * other[index], 0), i === j ? 1 : 0);
      }
      for (const [row, coefficients] of matrix.entries()) {
        close(coefficients.reduce((sum, value, col) => sum + value * vector[col], 0), values[i] * vector[row]);
      }
    }
  }
  const { nodes, arcs } = flowNetwork;
  const middle = nodes.filter(node => node !== 'S' && node !== 'T');
  const cuts = Array.from({ length: 2 ** middle.length }, (_, mask) => ['S', ...middle.filter((_, i) => mask & (1 << i))]);
  for (let capacity = 0; capacity <= 9; capacity++) {
    const varied = arcs.map(([u, v, limit]) => [u, v, u === 'C' && v === 'T' ? capacity : limit]);
    const expected = Math.min(...cuts.map(side => cutCapacity(varied, side)));
    const { value, flow } = maxFlow(nodes, varied);
    assert.equal(value, expected);
    for (const [, , limit, load] of flow) assert.ok(load >= 0 && load <= limit);
    for (const node of middle) {
      const net = flow.reduce((sum, [from, to, , load]) => sum + (to === node ? load : 0) - (from === node ? load : 0), 0);
      assert.equal(net, 0, node + ' conserves flow');
    }
  }
});

test('messaging flow fixtures account for all offered work and obey the finite queue limit', () => {
  for (const scenario of ['mismatch', 'disconnect']) {
    for (const policy of ['drop', 'throttle', 'log']) {
      for (const producerRate of [0, 20, 80, 120]) {
        for (const consumerRate of [0, 20, 80, 120]) {
          for (const cap of [0, 50, 200]) {
            const { rows } = backpressureHistory({ scenario, policy, producerRate, consumerRate, cap, offSeconds: 6 });
            let previous = 0;
            for (const row of rows) {
              assert.equal(row.depth, previous + row.produced - row.delivered - row.throttled - row.dropped);
              assert.ok(row.depth >= 0);
              if (policy !== 'log') assert.ok(row.depth <= cap);
              if (row.offline) assert.equal(row.delivered, 0);
              previous = row.depth;
            }
          }
        }
      }
    }
  }
});
