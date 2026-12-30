const subtract = (a, b) => a.map((value, axis) => value - b[axis]);
const cross = ([ax, ay, az], [bx, by, bz]) => [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];

// Generate a 2 m × 2 m tile of z = xy / (2 m). Shared vertices are identified by grid indices.
export function terrainMesh(subdivisions, diagonal) {
  if (!Number.isInteger(subdivisions) || subdivisions < 1 || subdivisions > 4
      || !['rising', 'falling'].includes(diagonal)) return null;
  const stride = subdivisions + 1;
  const vertices = Array.from({ length: stride ** 2 }, (_, index) => {
    const x = 2 * (index % stride) / subdivisions;
    const y = 2 * Math.floor(index / stride) / subdivisions;
    return [x, y, x * y / 2];
  });
  const faces = [];
  for (let row = 0; row < subdivisions; row += 1) {
    for (let col = 0; col < subdivisions; col += 1) {
      const a = row * stride + col;
      const b = a + 1;
      const d = a + stride;
      const c = d + 1;
      if (diagonal === 'rising') faces.push([a, b, c], [a, c, d]);
      else faces.push([a, b, d], [b, c, d]);
    }
  }
  // The tile centre (1,1) is a vertex on even grids and a diagonal midpoint on odd grids.
  const low = Math.floor(subdivisions / 2);
  const high = subdivisions - low;
  const z = (x,y) => vertices[y * stride + x][2];
  const midpointHeight = diagonal === 'rising' ? (z(low,low)+z(high,high))/2 : (z(low,high)+z(high,low))/2;
  return { vertices, faces, midpointHeight };
}

export function meshInspection(vertices, faces) {
  if (!Array.isArray(vertices) || !Array.isArray(faces)
      || ![...vertices].every(point => Array.isArray(point) && point.length === 3
        && [...point].every(value => Number.isFinite(value) && Math.abs(value) <= 1000))
      || ![...faces].every(face => Array.isArray(face) && face.length === 3 && new Set(face).size === 3
        && [...face].every(index => Number.isInteger(index) && index >= 0 && index < vertices.length))) return null;
  const edges = new Map();
  let projectedArea = 0;
  let surfaceArea = 0;
  const normals = faces.map(face => {
    const [a, b, c] = face.map(index => vertices[index]);
    const normal = cross(subtract(b, a), subtract(c, a));
    const length = Math.hypot(...normal);
    projectedArea += normal[2] / 2;
    surfaceArea += length / 2;
    face.forEach((start, index) => {
      const end = face[(index + 1) % face.length];
      const key = [Math.min(start, end), Math.max(start, end)].join(',');
      if (!edges.has(key)) edges.set(key, []);
      edges.get(key).push(start < end ? 1 : -1);
    });
    return length ? normal.map(value => value / length) : null;
  });
  const incidence = { boundary: 0, shared: 0, reversed: 0, nonManifold: 0 };
  for (const directions of edges.values()) {
    if (directions.length === 1) incidence.boundary += 1;
    else if (directions.length > 2) incidence.nonManifold += 1;
    else if (directions[0] !== directions[1]) incidence.shared += 1;
    else incidence.reversed += 1;
  }
  return { normals, incidence, projectedArea, surfaceArea };
}

export function circleDistance(x, y, radius) {
  return Math.hypot(x, y) - radius;
}

const float = new DataView(new ArrayBuffer(8));
const implicitBit = 1n << 52n;

// Express the represented value in units of the smallest binary64 subnormal.
function binary64Units(value) {
  float.setFloat64(0, Math.abs(value));
  const bits = float.getBigUint64(0);
  const exponent = (bits >> 52n);
  const fraction = bits & (implicitBit - 1n);
  const magnitude = exponent === 0n ? fraction : (implicitBit + fraction) << (exponent - 1n);
  return value < 0 ? -magnitude : magnitude;
}

function contourSegments(topology, pairs) {
  const segments = pairs.filter(([a, b]) => a[0] !== b[0] || a[1] !== b[1]);
  return { segments, topology: segments.length ? topology : 'vertex-only' };
}

export function cellContour(corners, values, level) {
  // Corners are bottom-left, bottom-right, top-right, top-left of an axis-aligned cell.
  if (!Array.isArray(corners) || corners.length !== 4 || ![...corners].every(point =>
    Array.isArray(point) && point.length === 2 && [...point].every(value => Number.isFinite(value) && Math.abs(value) <= 1000))
      || corners[0][0] !== corners[3][0] || corners[1][0] !== corners[2][0]
      || corners[0][1] !== corners[1][1] || corners[2][1] !== corners[3][1]
      || corners[0][0] >= corners[1][0] || corners[0][1] >= corners[3][1]
      || !Array.isArray(values) || values.length !== 4
      || ![...values, level].every(value => Number.isFinite(value) && Math.abs(value) <= 1000)) return null;
  const offsets = values.map(value => value - level);
  const crossings = [];
  for (let i = 0; i < 4; i += 1) {
    const next = (i + 1) % 4;
    const start = offsets[i];
    const end = offsets[next];
    // Exactly on level is on the nonnegative side. Shared edges use the same rule.
    if ((start < 0) === (end < 0)) continue;
    const t = start / (start - end);
    if (start === 0) crossings.push(corners[i]);
    else if (end === 0) crossings.push(corners[next]);
    else crossings.push(corners[i].map((value, axis) => value + t * (corners[next][axis] - value)));
  }
  if (crossings.length === 0) return { segments: [], topology: 'no-crossing' };
  if (crossings.length === 2) return contourSegments('paired', [crossings]);

  // Certify the pairing for represented samples. The crossing coordinates remain approximate.
  const exactLevel = binary64Units(level);
  const [exactA, exactB, exactC, exactD] = values.map(value => binary64Units(value) - exactLevel);
  const comparison = exactA * exactC - exactB * exactD;
  const [bottom, right, top, left] = crossings;
  if (comparison > 0n) return contourSegments('pair-01', [[bottom, right], [top, left]]);
  if (comparison < 0n) return contourSegments('pair-03', [[bottom, left], [right, top]]);

  // At an exact saddle tie, approximate the stationary point of the bilinear patch.
  const [a, b, c, d] = offsets;
  const mixed = a - b + c - d;
  const x = (a - d) / mixed;
  const y = (a - b) / mixed;
  const saddle = [corners[0][0] + x * (corners[1][0] - corners[0][0]),
    corners[0][1] + y * (corners[3][1] - corners[0][1])];
  return { ...contourSegments('saddle', crossings.map(point => [point, saddle])), saddle };
}

export function sampleCircle(resolution, level) {
  if (!Number.isInteger(resolution) || resolution < 3 || resolution > 25
      || !Number.isFinite(level) || Math.abs(level) > 0.5) return null;
  const radius = 1.5;
  const spacing = 6 / (resolution - 1);
  const points = Array.from({ length: resolution ** 2 }, (_, index) => [
    -3 + (index % resolution) * spacing, -3 + Math.floor(index / resolution) * spacing,
  ]);
  const values = points.map(([x, y]) => circleDistance(x, y, radius));
  const segments = [];
  const seenSegments = new Set();
  for (let row = 0; row < resolution - 1; row += 1) {
    for (let col = 0; col < resolution - 1; col += 1) {
      const a = row * resolution + col;
      const indices = [a, a + 1, a + resolution + 1, a + resolution];
      const cell = cellContour(indices.map(i => points[i]), indices.map(i => values[i]), level);
      for (const segment of cell.segments) {
        const key = segment.map(point => point.join(',')).sort().join(':');
        if (seenSegments.has(key)) continue;
        seenSegments.add(key);
        segments.push(segment);
      }
    }
  }
  return { points, segments, spacing, expectedRadius: radius + level };
}
