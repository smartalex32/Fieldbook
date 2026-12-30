const coordinateLimit = 1_000_000_000;

export function isGridPoint(point) {
  return Array.isArray(point) && point.length === 2
    && [...point].every(value => Number.isInteger(value) && Math.abs(value) <= coordinateLimit);
}

const sign = value => Number(value > 0n) - Number(value < 0n);
const samePoint = (a, b) => a[0] === b[0] && a[1] === b[1];
const comparePoints = (a, b) => a[0] - b[0] || a[1] - b[1];
const cross = (ax, ay, bx, by) => ax * by - ay * bx;

function determinant(a, b, c) {
  const [ax, ay] = a.map(BigInt);
  const [bx, by] = b.map(BigInt);
  const [cx, cy] = c.map(BigInt);
  return cross(bx - ax, by - ay, cx - ax, cy - ay);
}

export function orientation(a, b, c, nearBand = 0) {
  if (![a, b, c].every(isGridPoint) || !Number.isFinite(nearBand) || nearBand < 0) return null;
  const exact = determinant(a, b, c);
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const magnitude = Math.hypot(dx, dy);
  const distance = magnitude === 0 ? null : Number(exact) / magnitude;
  return {
    sign: sign(exact), exact, ordinary: cross(dx, dy, c[0] - a[0], c[1] - a[1]), distance,
    near: distance === null ? null : Math.abs(distance) <= nearBand,
  };
}

function inClosedRange(value, a, b) {
  return Math.min(a, b) <= value && value <= Math.max(a, b);
}

function pointOnSegment(point, a, b) {
  return determinant(a, b, point) === 0n
    && inClosedRange(point[0], a[0], b[0]) && inClosedRange(point[1], a[1], b[1]);
}

// Exact decision on integer inputs. A proper hit is displayed as a rounded rational point.
export function segmentIntersection(a, b, c, d) {
  if (![a, b, c, d].every(isGridPoint)) return { kind: 'invalid', points: [] };
  const first = determinant(a, b, c);
  const second = determinant(a, b, d);
  const third = determinant(c, d, a);
  const fourth = determinant(c, d, b);
  if (sign(first) * sign(second) < 0 && sign(third) * sign(fourth) < 0) {
    const t = Number(third) / Number(third - fourth);
    const point = a.map((value, axis) => value + t * (b[axis] - value));
    return { kind: 'crossing', points: [point] };
  }

  const endpoints = [a, b, c, d].filter(point => pointOnSegment(point, a, b) && pointOnSegment(point, c, d));
  endpoints.sort(comparePoints);
  if (endpoints.length === 0) return { kind: 'disjoint', points: [] };
  const start = endpoints[0];
  const end = endpoints.at(-1);
  return samePoint(start, end)
    ? { kind: 'touch', points: [start] }
    : { kind: 'overlap', points: [start, end] };
}

export function twiceArea(ring) {
  return ring.reduce((area, [x, y], i) => {
    const [nx, ny] = ring[(i + 1) % ring.length];
    return area + cross(BigInt(x), BigInt(y), BigInt(nx), BigInt(ny));
  }, 0n);
}

function isSimpleRing(ring) {
  if (!Array.isArray(ring) || ring.length < 3 || ![...ring].every(isGridPoint) || twiceArea(ring) === 0n) return false;
  for (let i = 0; i < ring.length; i += 1) {
    const first = ring[i];
    const next = ring[(i + 1) % ring.length];
    if (samePoint(first, next)) return false;
    for (let j = i + 1; j < ring.length; j += 1) {
      const contact = segmentIntersection(first, next, ring[j], ring[(j + 1) % ring.length]).kind;
      const adjacent = j === i + 1 || (i === 0 && j === ring.length - 1);
      if (contact !== (adjacent ? 'touch' : 'disjoint')) return false;
    }
  }
  return true;
}

// The drawing uses the same half-open edge test as the exact decision.
// Keep intersections as endpoint pairs until we need floating-point screen coordinates.
function ringContainment(point, ring, crossings) {
  let inside = false;
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    if (pointOnSegment(point, a, b)) return 'boundary';
    if ((a[1] > point[1]) !== (b[1] > point[1])) {
      const side = sign(determinant(a, b, point));
      if (side === Math.sign(b[1] - a[1])) {
        inside = !inside;
        if (crossings) crossings.push([a, b]);
      }
    }
  }
  return inside ? 'inside' : 'outside';
}

function ringsMeet(a, b) {
  return a.some((point, i) => b.some((other, j) =>
    segmentIntersection(point, a[(i + 1) % a.length], other, b[(j + 1) % b.length]).kind !== 'disjoint'));
}

function classify(point, outer, holes, crossings) {
  if (!isGridPoint(point) || !isSimpleRing(outer) || !Array.isArray(holes) || ![...holes].every(isSimpleRing)) return 'invalid';
  for (let i = 0; i < holes.length; i += 1) {
    const hole = holes[i];
    if (ringContainment(hole[0], outer) !== 'inside' || ringsMeet(hole, outer)) return 'invalid';
    for (const other of holes.slice(0, i)) {
      if (ringsMeet(hole, other) || ringContainment(hole[0], other) !== 'outside'
          || ringContainment(other[0], hole) !== 'outside') return 'invalid';
    }
  }
  const exterior = ringContainment(point, outer, crossings);
  if (exterior === 'boundary') return 'boundary';
  let inside = exterior === 'inside';
  for (const hole of holes) {
    const location = ringContainment(point, hole, crossings);
    if (location === 'boundary') return 'boundary';
    if (location === 'inside') inside = false;
  }
  return inside ? 'inside' : 'outside';
}

export function polygonContainment(point, outer, holes = []) {
  return classify(point, outer, holes);
}

export function containmentTrace(point, outer, holes = []) {
  const edges = [];
  const kind = classify(point, outer, holes, edges);
  if (kind === 'boundary' || kind === 'invalid') return { kind, crossings: [] };
  const y = point[1];
  const crossings = edges.map(([[x0, y0], [x1, y1]]) => [x0 + (x1 - x0) * (y - y0) / (y1 - y0), y]);
  return { kind, crossings };
}

export function convexHull(points) {
  if (!Array.isArray(points) || ![...points].every(isGridPoint)) return null;
  const sorted = [...points].sort(comparePoints)
    .filter((point, index, list) => index === 0 || !samePoint(point, list[index - 1]));
  if (sorted.length < 2) return sorted;
  function chain(sequence) {
    const result = [];
    for (const point of sequence) {
      while (result.length >= 2 && determinant(result.at(-2), result.at(-1), point) <= 0n) result.pop();
      result.push(point);
    }
    return result.slice(0, -1);
  }
  return [...chain(sorted), ...chain(sorted.reverse())];
}

export function hullFixture(mode, px) {
  const movable = [px, mode === 'collinear' ? 0 : 1];
  const points = mode === 'collinear'
    ? [[-3, 0], [-1, 0], [2, 0], movable, [2, 0]]
    : [[-3, -2], [3, -2], [3, 2], [-3, 2], [-1, 0], movable];
  if (mode === 'duplicates') points.push([3, 2]);
  const hull = convexHull(points);
  const extreme = hull.some(point => samePoint(point, movable));
  return { points, hull, movable, extreme };
}

export function triangulateEars(ring) {
  if (!isSimpleRing(ring) || ring.some((point, i) => (
    determinant(ring.at(i - 1), point, ring[(i + 1) % ring.length]) === 0n
  ))) return null;
  const vertices = twiceArea(ring) > 0n ? [...ring] : [...ring].reverse();
  const triangles = [];
  while (vertices.length > 3) {
    const ear = vertices.findIndex((b, i) => {
      const a = vertices.at(i - 1);
      const c = vertices[(i + 1) % vertices.length];
      if (determinant(a, b, c) <= 0n) return false;
      return vertices.every(point => point === a || point === b || point === c
        || determinant(a, b, point) < 0n || determinant(b, c, point) < 0n || determinant(c, a, point) < 0n);
    });
    if (ear === -1) return null;
    triangles.push([vertices.at(ear - 1), vertices[ear], vertices[(ear + 1) % vertices.length]]);
    vertices.splice(ear, 1);
  }
  return determinant(...vertices) > 0n ? [...triangles, vertices] : null;
}

// Translate to the query before evaluating the lifted determinant.
export function inCircle(a, b, c, query) {
  if (![a, b, c, query].every(isGridPoint) || determinant(a, b, c) === 0n) return null;
  const [qx, qy] = query.map(BigInt);
  const [[ax, ay], [bx, by], [cx, cy]] = [a, b, c].map(([x, y]) => [BigInt(x) - qx, BigInt(y) - qy]);
  const lifted = (ax * ax + ay * ay) * cross(bx, by, cx, cy)
    + (bx * bx + by * by) * cross(cx, cy, ax, ay)
    + (cx * cx + cy * cy) * cross(ax, ay, bx, by);
  return sign(lifted);
}

export function quadrilateralDelaunay(sites) {
  const hull = convexHull(sites);
  if (sites?.length !== 4 || hull?.length !== 4) return null;
  const ids = hull.map(point => sites.indexOf(point));
  const [a, b, c, d] = ids;
  const side = inCircle(hull[0], hull[1], hull[2], hull[3]);
  const first = { diagonal: [a, c], faces: [[a, b, c], [a, c, d]] };
  const second = { diagonal: [b, d], faces: [[a, b, d], [b, c, d]] };
  // The first diagonal starts at the lexicographically smallest hull point.
  return { hull: ids, ...(side > 0 ? second : first), choices: side === 0 ? [first.diagonal, second.diagonal]
    : [side > 0 ? second.diagonal : first.diagonal] };
}

// For four convex sites the diagonal partitions the boundary into two triangles.
// atan2 of the cross and dot products also handles obtuse angles.
export function minimumMeshAngle(sites,diagonal){
 const faces=sites.flatMap((_,i)=>diagonal.includes(i)?[]:[[...diagonal,i]])
 return Math.min(...faces.flatMap(face=>face.map((id,i)=>{
 const vector=j=>sites[face[(i+j)%3]].map((v,k)=>v-sites[id][k])
 const [x,y]=vector(1), [u,v]=vector(2)
 return Math.atan2(Math.abs(x*v-y*u),x*u+y*v)*180/Math.PI
 })))
}

// An interior vertex of the clipped diagram is shared by at least three sites.
export function cellJunctions(cells,limit){
 const points=[]
 for(const [x,y] of cells.flat()){
 if(Math.max(Math.abs(x),Math.abs(y))>=limit-1e-9)continue
 if(!points.some(([u,v])=>Math.hypot(x-u,y-v)<1e-9))points.push([x,y])
 }
 return points
}

// Clipped display geometry. Intersections interpolate in binary64.
export function voronoiCells(sites, min, max) {
  if (!Array.isArray(sites) || ![...sites].every(isGridPoint) || !Number.isFinite(min)
      || !Number.isFinite(max) || min >= max) return null;
  if (hasDuplicateSites(sites)) return null;
  return sites.map((site, id) => {
    let polygon = [[min, min], [max, min], [max, max], [min, max]];
    for (const [otherId, other] of sites.entries()) {
      if (otherId === id) continue;
      const [dx, dy] = other.map((value, axis) => value - site[axis]);
      const [mx, my] = other.map((value, axis) => (value + site[axis]) / 2);
      const offset = ([x, y]) => dx * (x - mx) + dy * (y - my);
      polygon = polygon.flatMap((a, i, vertices) => {
        const b = vertices[(i + 1) % vertices.length];
        const fa = offset(a);
        const fb = offset(b);
        const next = fa <= 0 ? [a] : [];
        if ((fa < 0 && fb > 0) || (fa > 0 && fb < 0)) {
          const t = fa / (fa - fb);
          next.push(a.map((value, axis) => value + t * (b[axis] - value)));
        }
        return next;
      });
    }
    return polygon;
  });
}

function hasDuplicateSites(sites) {
  return new Set(sites.map(point => point.join(','))).size !== sites.length;
}
