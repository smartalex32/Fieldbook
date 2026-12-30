const axes = [0, 1];
const distanceSquared = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
const unitAxes = [[1, 0], [0, 1]];
const rotatedAxes = [[3, 4], [-4, 3]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];

// The query demonstration uses integer positions in metres with this small bound.
const queryPoint = point => Array.isArray(point) && point.length === 2
  && [...point].every(value => Number.isInteger(value) && Math.abs(value) <= 1000);

export function buildPointTree(points) {
  if (!Array.isArray(points) || ![...points].every(queryPoint)) return null;

  function build(records, depth) {
    if (records.length === 0) return null;
    const axis = depth % 2;
    records.sort((a, b) => a.point[axis] - b.point[axis] || a.id - b.id);
    const middle = Math.floor(records.length / 2);
    const record = records[middle];
    const left = build(records.slice(0, middle), depth + 1);
    const right = build(records.slice(middle + 1), depth + 1);
    const children = [left, right].filter(Boolean);
    return {
      ...record, children,
      min: axes.map(i => Math.min(record.point[i], ...children.map(node => node.min[i]))),
      max: axes.map(i => Math.max(record.point[i], ...children.map(node => node.max[i]))),
    };
  }

  return build(points.map((point, id) => ({ point, id })), 0);
}

function boxDistanceSquared(node, point) {
  return distanceSquared(point, axes.map(axis => Math.max(node.min[axis], Math.min(point[axis], node.max[axis]))));
}

export function queryPointTree(root, point, halfWidth = 0) {
  if (!queryPoint(point) || !Number.isInteger(halfWidth) || halfWidth < 0 || halfWidth > 1000) return null;
  let best = Infinity;
  let nearest = [];
  const hits = [];
  const nearestVisited = [];
  const rangeVisited = [];
  const nearestSkipped = [];
  const rangeSkipped = [];

  function searchNearest(node) {
    if (!node) return;
    const lower = boxDistanceSquared(node,point);
    if (lower > best) {
      nearestSkipped.push({node, lower, best});
      return;
    }
    nearestVisited.push(node.id);
    const squared = distanceSquared(node.point, point);
    if (squared < best) {
      best = squared;
      nearest = [node.id];
    } else if (squared === best) {
      nearest.push(node.id);
    }
    const byDistance = [...node.children].sort((a, b) => boxDistanceSquared(a, point) - boxDistanceSquared(b, point));
    byDistance.forEach(searchNearest);
  }

  function searchRange(node) {
    if (!node) return;
    if (axes.some(axis => node.max[axis] < point[axis] - halfWidth
        || node.min[axis] > point[axis] + halfWidth)) {
      rangeSkipped.push({node});
      return;
    }
    rangeVisited.push(node.id);
    if (axes.every(axis => Math.abs(node.point[axis] - point[axis]) <= halfWidth)) hits.push(node.id);
    node.children.forEach(searchRange);
  }

  searchNearest(root);
  searchRange(root);
  return {
    nearest: nearest.sort((a, b) => a - b),
    hits: hits.sort((a, b) => a - b),
    squaredDistance: nearest.length ? best : null,
    nearestVisited,
    rangeVisited, nearestSkipped, rangeSkipped,
  };
}

function rectangle(centre, u, v) {
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]]
    .map(([s, t]) => axes.map(i => centre[i] + s * u[i] + t * v[i]));
}

function projectBoxes(a, b, axis) {
  const intervals = [a, b].map(box => {
    const projected = box.map(point => dot(point, axis));
    return [Math.min(...projected), Math.max(...projected)];
  });
  const [[aMin, aMax], [bMin, bMax]] = intervals;
  return { intervals, gap: Math.max(aMin - bMax, bMin - aMax) };
}

// Positions are integer centimetres. Offset steps correspond to 0.1 m.
// Rotated axes are perpendicular integer directions with length 5.
export function collisionFixture(mode, offsetSteps) {
  if (!['aligned', 'rotated'].includes(mode) || !Number.isInteger(offsetSteps)
      || offsetSteps < 0 || offsetSteps > 35) return null;
  const rotated = mode === 'rotated';
  const u = rotated ? [60, 80] : [100, 0];
  const v = rotated ? [-20, 15] : [0, 100];
  const centre = rotated ? [-8 * offsetSteps, 6 * offsetSteps] : [10 * offsetSteps, 0];
  const first = rectangle([0, 0], u, v);
  const second = rectangle(centre, u, v);
  const candidate = unitAxes.every(axis => projectBoxes(first, second, axis).gap <= 0);
  const projections = (rotated ? rotatedAxes : unitAxes).map(axis => projectBoxes(first, second, axis));
  const index = projections[0].gap >= projections[1].gap ? 0 : 1;
  const { intervals, gap } = projections[index];
  const unitsPerMetre = rotated ? 500 : 100;
  const toMetres = points => points.map(point => point.map(value => value / 100));
  return {
    first: toMetres(first), second: toMetres(second), candidate, kind: gap > 0 ? 'separated' : gap === 0 ? 'touch' : 'overlap',
    gapMetres: gap / unitsPerMetre,
    intervalsMetres: intervals.map(interval => interval.map(value => value / unitsPerMetre)),
    axis: (rotated ? ['Long axis', 'Short axis'] : ['x axis', 'y axis'])[index],
  };
}

// Exhaustive comparison with the tree. A null half-width requests all nearest ties.
export function scanSensors(sensors, [x,y], halfWidth) {
  const distances = sensors.map(([u,v]) => halfWidth === null
    ? Math.hypot(u-x,v-y) : Math.max(Math.abs(u-x),Math.abs(v-y)));
  const limit = halfWidth ?? Math.min(...distances);
  return distances.flatMap((distance,i) => distance <= limit ? [i] : []);
}
