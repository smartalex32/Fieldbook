export const radians = degrees => degrees * Math.PI / 180;
export const degrees = angle => angle * 180 / Math.PI;
export const armLengths = [0.6, 0.4];

const rotate = ([x, y], heading) => [
  x * Math.cos(heading) - y * Math.sin(heading),
  x * Math.sin(heading) + y * Math.cos(heading),
];

// A pose has a translation in metres and a heading in radians. Points are in metres.
export function transformPoint(pose, point) {
  const [x, y] = rotate(point, pose.heading);
  return [pose.translation[0] + x, pose.translation[1] + y];
}

export function composeTransforms(parent, child) {
  return {
    translation: transformPoint(parent, child.translation),
    heading: parent.heading + child.heading,
  };
}

export function inverseTransform(pose) {
  return {
    translation: rotate(pose.translation.map(value => -value), -pose.heading),
    heading: -pose.heading,
  };
}

// Ideal planar position-only two-link arm with positive lengths and no joint stops.
export function armPose([shoulder, elbow], [first, second] = armLengths) {
  const heading = shoulder + elbow;
  const joint = rotate([first, 0], shoulder);
  const tip = transformPoint({ translation: joint, heading }, [second, 0]);
  return { joint, tip, heading };
}

export function armJacobian([shoulder, elbow], lengths = armLengths) {
  const { joint, tip } = armPose([shoulder, elbow], lengths);
  const relativeTip = [tip[0] - joint[0], tip[1] - joint[1]];
  const determinant = lengths[0] * lengths[1] * Math.sin(elbow);
  return {
    matrix: [[-tip[1], -relativeTip[1]], [tip[0], relativeTip[0]]],
    determinant,
    singular: Math.abs(Math.sin(elbow)) < 1e-10,
  };
}

export function inverseArm([x, y], [first, second] = armLengths) {
  const radius = Math.hypot(x, y);
  const tolerance = 16 * Number.EPSILON * (first + second);
  const inner = Math.abs(first - second);
  const outer = first + second;
  if (radius < inner - tolerance || radius > outer + tolerance) {
    return { status: 'unreachable', solutions: [] };
  }
  if (first === second && radius === 0) {
    return { status: 'underdetermined', solutions: [[0, Math.PI]] };
  }

  const cosine = (radius ** 2 - first ** 2 - second ** 2) / (2 * first * second);
  if (radius <= inner + tolerance || radius >= outer - tolerance) {
    const folded = radius <= inner + tolerance;
    const shoulder = Math.atan2(y, x) - (folded && second > first ? Math.PI : 0);
    return { status: 'boundary', solutions: [[shoulder, folded ? Math.PI : 0]] };
  }
  const magnitude = Math.acos(Math.max(-1, Math.min(1, cosine)));
  const solutions = [magnitude, -magnitude].map(elbow => [
    Math.atan2(y, x) - Math.atan2(second * Math.sin(elbow), first + second * Math.cos(elbow)),
    elbow,
  ]);
  return { status: 'reachable', solutions };
}

/** Joint rates for a wanted tip velocity in m/s. `damping` is in m/rad, and 0 gives the plain inverse. */
export function dampedJointRates(joints, [vx, vy], damping = 0) {
  const { matrix: [[a, b], [d, e]] } = armJacobian(joints);
  // Solve (J Jᵀ + λ² I) w = v, then q̇ = Jᵀ w.
  const p = a * a + b * b + damping ** 2;
  const q = a * d + b * e;
  const r = d * d + e * e + damping ** 2;
  const determinant = p * r - q * q;
  const w = [(r * vx - q * vy) / determinant, (p * vy - q * vx) / determinant];
  return [a * w[0] + d * w[1], b * w[0] + e * w[1]];
}

/** True when either link of the arm, treated as a line, comes within a disc obstacle. Angles in radians. */
export function armHitsDisc(joints, { centre: [cx, cy], radius }) {
  const { joint, tip } = armPose(joints);
  return [[[0, 0], joint], [joint, tip]].some(([[ax, ay], [bx, by]]) => {
    const [dx, dy] = [bx - ax, by - ay];
    const share = Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(ax + share * dx - cx, ay + share * dy - cy) <= radius;
  });
}

/** One standard Denavit–Hartenberg row. Angles in radians. Returns the new frame's origin and axes in the old frame. */
export function linkFrame(theta, d, a, alpha) {
  const [ct, st, ca, sa] = [Math.cos(theta), Math.sin(theta), Math.cos(alpha), Math.sin(alpha)];
  return { origin: [a * ct, a * st, d], x: [ct, st, 0], y: [-st * ca, ct * ca, sa], z: [st * sa, -ct * sa, ca] };
}

/** Poses in degrees for two configuration-space drawings, kept here so that tests can check what the captions claim. */
export const postExample = { disc: { centre: [0.5, 0.45], radius: 0.13 }, clear: [100, -70], hit: [20, 70] };
const [sweepStart, sweepEnd] = [[78, -30], [8, 16]];
export const trayExample = {
  start: sweepStart, end: sweepEnd,
  contact: sweepStart.map((angle, joint) => angle + 0.65 * (sweepEnd[joint] - angle)),
  tray: { left: 0.72, right: 1.02, bottom: 0.42, top: 0.51 },
};
