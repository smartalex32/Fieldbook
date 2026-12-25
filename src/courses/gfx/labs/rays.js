// The teaching scene is a top-down planar slice. Positions, radii and ray parameters are metres.
const rows = [
  [-3, -5], [0, -5], [3, -5], [6, -5], [9, -5], [12, -5], [15, -5],
  [1, 0], [-3, 5], [0, 5], [3, 5], [6, 5], [9, 5], [12, 5], [15, 5], [10, 0],
];
export const circles = rows.map((center, i) => ({ id: i + 1, center, radius: i === 7 ? 1.4 : 0.9 }));
export const rayDefaults = { camera: [-7, -4], light: [-4, 4], aim: [1, -0.75], bounces: 2 };
const offset = 1e-6;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const sub = (a, b) => a.map((value, i) => value - b[i]);
const pointAt = (o, d, t) => o.map((value, i) => value + t * d[i]);

export function circleHit(origin, direction, { center, radius }, min = offset, max = Infinity) {
  const local = sub(origin, center);
  const b = dot(local, direction);
  const discriminant = b ** 2 - (dot(local, local) - radius ** 2);
  if (discriminant < 0) return null;
  const root = Math.sqrt(discriminant);
  return [-b - root, -b + root].find(t => t >= min && t <= max) ?? null;
}

// Slab intersection returns the entry distance or null, including for rays parallel to a box axis.
export function boxEntry(origin, direction, box, lower = offset, upper = Infinity) {
  for (let axis = 0; axis < 2; axis++) {
    if (direction[axis] === 0) {
      if (origin[axis] < box.min[axis] || origin[axis] > box.max[axis]) return null;
      continue;
    }
    const a = (box.min[axis] - origin[axis]) / direction[axis];
    const b = (box.max[axis] - origin[axis]) / direction[axis];
    lower = Math.max(lower, Math.min(a, b));
    upper = Math.min(upper, Math.max(a, b));
    if (upper < lower) return null;
  }
  return lower;
}

function bounds(shapes) {
  return {
    min: [0, 1].map(axis => Math.min(...shapes.map(({ center, radius }) => center[axis] - radius))),
    max: [0, 1].map(axis => Math.max(...shapes.map(({ center, radius }) => center[axis] + radius))),
  };
}

const perimeter = ({ min, max }) => 2 * (max[0] - min[0] + max[1] - min[1]);

// Sweep sorted circle centroids along both axes. The 2D SAH uses perimeters.
export function buildBvh(shapes) {
  const box = bounds(shapes);
  let split = null;
  let bestCost = shapes.length;
  for (const axis of [0, 1]) {
    const sorted = [...shapes].sort((a, b) => a.center[axis] - b.center[axis] || a.id - b.id);
    for (let i = 1; i < sorted.length; i++) {
      const left = sorted.slice(0, i);
      const right = sorted.slice(i);
      const cost = 1 + (perimeter(bounds(left)) * left.length + perimeter(bounds(right)) * right.length) / perimeter(box);
      if (cost < bestCost) {
        bestCost = cost;
        split = [left, right];
      }
    }
  }
  return split ? { box, children: split.map(buildBvh) } : { box, shapes };
}

export const rayTree = buildBvh(circles);

// `log` receives the id of every circle that is tested.
export function closestHit(origin, direction, { tree, shapes = circles, max = Infinity, log } = {}) {
  let hit = null;
  let primitives = 0;
  let boxes = 0;
  const limit = () => hit?.distance ?? max;
  function testCircle(circle) {
    primitives++;
    log?.push(circle.id);
    const distance = circleHit(origin, direction, circle, offset, limit());
    if (distance !== null && (!hit || distance < hit.distance || circle.id < hit.id)) {
      hit = { id: circle.id, distance, circle };
    }
  }
  function testBox(node) {
    boxes++;
    return boxEntry(origin, direction, node.box, offset, limit());
  }
  function visit(node, entry) {
    if (entry === null || entry > limit()) return;
    if (node.shapes) {
      node.shapes.forEach(testCircle);
      return;
    }
    node.children.map(child => [child, testBox(child)])
      .filter(([, t]) => t !== null)
      .sort((a, b) => a[1] - b[1])
      .forEach(([child, t]) => visit(child, t));
  }
  if (tree) visit(tree, testBox(tree));
  else shapes.forEach(testCircle);
  return { hit, primitives, boxes };
}

export function traceScene({ camera, light, aim, bounces }, tree, log) {
  const points = [];
  const initial = sub(aim, camera);
  const length = Math.hypot(...initial);
  if (length === 0) return { points, primitives: 0, boxes: 0 };
  let direction = initial.map(value => value / length);
  let origin = camera;
  let primitives = 0;
  let boxes = 0;
  function query(from, along, max) {
    const result = closestHit(from, along, { tree, max, log });
    primitives += result.primitives;
    boxes += result.boxes;
    return result.hit;
  }
  for (let bounce = 0; bounce < bounces; bounce++) {
    const hit = query(origin, direction);
    if (!hit) {
      points.push({ kind: 'miss', from: origin, to: pointAt(origin, direction, 30) });
      break;
    }
    const surface = pointAt(origin, direction, hit.distance);
    const normal = sub(surface, hit.circle.center).map(value => value / hit.circle.radius);
    points.push({ kind: 'hit', id: hit.id, from: origin, to: surface });
    const toLight = sub(light, surface);
    const lightDistance = Math.hypot(...toLight);
    if (lightDistance > offset) {
      const shadowDirection = toLight.map(value => value / lightDistance);
      // Advance along this segment so it still ends at the light, even for back-facing points.
      const shadowStart = pointAt(surface, shadowDirection, offset);
      const blocker = query(shadowStart, shadowDirection, lightDistance - offset);
      points.push({
        kind: 'shadow', id: blocker?.id,
        from: surface, to: blocker ? pointAt(shadowStart, shadowDirection, blocker.distance) : light,
      });
    }
    const reflection = dot(direction, normal);
    direction = direction.map((value, i) => value - 2 * reflection * normal[i]);
    origin = pointAt(surface, direction, offset);
  }
  return { points, primitives, boxes };
}
