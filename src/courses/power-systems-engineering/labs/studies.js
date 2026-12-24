// Pure models behind the drawings and labs. Units are in each name or note. Angles are in degrees unless a name says radians.
const degrees = 180 / Math.PI;

/** Field and rotor speed of a machine with `poles` poles. A negative slip means the rotor runs ahead of the field. */
export function machineSpeed({ frequencyHz, poles, slip = 0 }) {
  const fieldRpm = 120 * frequencyHz / poles;
  return { fieldRpm, rotorRpm: fieldRpm * (1 - slip) };
}

/** Lossless DC flow over two parallel routes. Local supply at the load reduces the transfer. */
export function parallelRoutes({ demandMw, localMw = 0, reactances = [0.2, 0.2], outOfService = null }) {
  const transferMw = Math.max(0, demandMw - localMw);
  const strength = reactances.map((x, index) => index === outOfService ? 0 : 1 / x);
  const total = strength[0] + strength[1];
  return { transferMw, flowsMw: strength.map(value => transferMw * value / total) };
}

/**
 * Cheapest-first schedule of two units serving one demand. Unit A reaches the load through a line with `lineLimitMw`.
 * `reachableMw` is the extra output both units can add in `minutes` at `rampMwPerMinute` each.
 */
export function dispatch({ demandMw, unitA, unitB, lineLimitMw = Infinity, rampMwPerMinute = Infinity, minutes = 10 }) {
  const reachA = Math.min(unitA.maxMw, lineLimitMw);
  const cheaperA = unitA.cost <= unitB.cost;
  const first = Math.min(demandMw, cheaperA ? reachA : unitB.maxMw);
  const second = Math.min(demandMw - first, cheaperA ? unitB.maxMw : reachA);
  const [aMw, bMw] = cheaperA ? [first, second] : [second, first];
  const headroom = [reachA - aMw, unitB.maxMw - bMw];
  return {
    aMw, bMw, headroomMw: headroom[0] + headroom[1],
    shortMw: demandMw - aMw - bMw,
    costPerHour: aMw * unitA.cost + bMw * unitB.cost,
    reachableMw: headroom.reduce((sum, room) => sum + Math.min(room, rampMwPerMinute * minutes), 0),
  };
}

const swingRate = (inertiaSeconds, frequencyHz) => Math.PI * frequencyHz / inertiaSeconds;

/**
 * Classical one-machine swing against a stiff bus, without damping. Transfer capability drops from `normal` to
 * `during` at time 0 and returns after `clearSeconds`. Angles stop being followed once the machine has slipped a half turn past the limit.
 */
export function swing({ mechanical = 0.6, normal = 1, during = 0.2, clearSeconds, inertiaSeconds = 5, frequencyHz = 60, duration = 2, step = 0.002 }) {
  const start = Math.asin(mechanical / normal);
  const unstable = Math.PI - start;
  const rate = swingRate(inertiaSeconds, frequencyHz);
  const pull = (angle, time) => rate * (mechanical - (time < clearSeconds ? during : normal) * Math.sin(angle));
  let [angle, speed] = [start, 0];
  const points = [[0, start * degrees]];
  let clearedAt = start;
  for (let k = 0; k < Math.round(duration / step); k += 1) {
    // Midpoint time keeps the switch on a step boundary for clearing times that are multiples of `step`.
    const time = (k + 0.5) * step;
    const half = speed + pull(angle, time) * step / 2;
    angle += half * step;
    speed = half + pull(angle, time) * step / 2;
    if ((k + 1) * step <= clearSeconds + 1e-9) clearedAt = angle;
    points.push([(k + 1) * step, angle * degrees]);
    if (angle > Math.PI * 2) break;
  }
  const largest = Math.max(...points.map(point => point[1]));
  return { points, startDegrees: start * degrees, clearedDegrees: clearedAt * degrees, largestDegrees: largest, limitDegrees: unstable * degrees, stable: largest < unstable * degrees };
}

/** Equal-area result for the same event: the largest angle and time at which transfer can return. */
export function criticalClearing({ mechanical = 0.6, normal = 1, during = 0.2, inertiaSeconds = 5, frequencyHz = 60 }) {
  const start = Math.asin(mechanical / normal);
  const last = Math.PI - start;
  const cosine = (mechanical * (last - start) + normal * Math.cos(last) - during * Math.cos(start)) / (normal - during);
  const angle = Math.acos(cosine);
  let [time, now, speed] = [0, start, 0];
  const step = 0.0005;
  while (now < angle && time < 10) {
    const half = speed + swingRate(inertiaSeconds, frequencyHz) * (mechanical - during * Math.sin(now)) * step / 2;
    now += half * step;
    speed = half + swingRate(inertiaSeconds, frequencyHz) * (mechanical - during * Math.sin(now)) * step / 2;
    time += step;
  }
  return { angleDegrees: angle * degrees, seconds: time };
}

/** Clearing time in hundredths of a second, rounded down so that an event of this length is safe. The search above can end one step late. */
export const safeClearing = seconds => Math.floor((seconds - 0.0005) * 100) / 100;

/** An angle in words, with whole turns named: "1 turn and 72°". */
export function turnsText(angle) {
  const rounded = Math.round(Math.abs(angle));
  const [whole, rest] = [Math.floor(rounded / 360), rounded % 360];
  return whole ? `${whole} turn${whole > 1 ? 's' : ''}${rest ? ` and ${rest}°` : ''}` : `${rest}°`;
}

const polar = (size, angle) => [size * Math.cos(angle / degrees), size * Math.sin(angle / degrees)];
const sum = (...terms) => terms.reduce((total, term) => [total[0] + term[0], total[1] + term[1]], [0, 0]);
const turn = ([x, y], angle) => { const [cos, sin] = polar(1, angle); return [x * cos - y * sin, x * sin + y * cos]; };

/** Zero, positive and negative sequence phasors of phase a, from three phase phasors given as [size, degrees]. */
export function sequenceComponents(phasors) {
  const [a, b, c] = phasors.map(([size, angle]) => polar(size, angle));
  const third = vector => vector.map(value => value / 3);
  return {
    zero: third(sum(a, b, c)),
    positive: third(sum(a, turn(b, 120), turn(c, 240))),
    negative: third(sum(a, turn(b, 240), turn(c, 120))),
  };
}

/** Phase a, b and c phasors [x, y] rebuilt from sequence components. */
export const phasesFromSequence = ({ zero, positive, negative }) => [
  sum(zero, positive, negative), sum(zero, turn(positive, 240), turn(negative, 120)), sum(zero, turn(positive, 120), turn(negative, 240)),
];

/**
 * Per-unit fault current from a 1 p.u. source. Sequence impedances are pure reactances and the fault itself is a resistance.
 * `voltage` is the size of the phase voltage left at the faulted phase.
 */
export function faultCurrent({ kind, x1 = 0.2, x2 = 0.2, x0 = 0.4, resistance = 0 }) {
  const current = kind === 'three-phase' ? 1 / Math.hypot(x1, resistance) : 3 / Math.hypot(x1 + x2 + x0, 3 * resistance);
  return { current, voltage: current * resistance, earthCurrent: kind === 'three-phase' ? 0 : current };
}

/** Largest reactive power an inverter can add at active power `p` on a circular limit. */
export const reactiveRoom = (rating, p) => Math.sqrt(Math.max(0, rating ** 2 - p ** 2));

/** Output of an inverter asked for `p` and `q` when its circular limit may not allow both. `first` is kept whole and the other is cut. */
export function limitPower({ rating, p, q, first = 'active' }) {
  if (first === 'active') { const kept = Math.min(p, rating); return { p: kept, q: Math.min(q, reactiveRoom(rating, kept)) }; }
  const kept = Math.min(q, rating);
  return { p: Math.min(p, reactiveRoom(rating, kept)), q: kept };
}
