/* Models for air, ship, road and indoor radar. Metres and seconds unless a name says otherwise. */

const rad = degrees => degrees * Math.PI / 180;

/* An aircraft flies east at 120 m/s and turns left at 3 degrees a second from second 10 on. */
const [speed, turnStart, turnRate] = [120, 10, rad(3)];
export function aircraftAt(t) {
  if (t <= turnStart) return { x: speed * t, y: 0, heading: 0 };
  const turned = turnRate * (t - turnStart);
  const radius = speed / turnRate;
  return { x: speed * turnStart + radius * Math.sin(turned), y: radius * (1 - Math.cos(turned)), heading: turned };
}
const wobble = [0.6, -0.8, 0.3, 0.9, -0.5, 0.2, -0.9];
/** Reports up to `now`: a message every second until `stop`, and a radar echo every 5 s if `primary` is on. */
export function trafficReports({ now, stop, primary }) {
  const make = (t, kind, size) => { const { x, y } = aircraftAt(t); return { t, kind, x: x + size * wobble[t % 7], y: y + size * wobble[(t + 3) % 7] }; };
  const messages = Array.from({ length: Math.min(now, stop) + 1 }, (_, t) => make(t, 'message', 15));
  const echoes = primary ? Array.from({ length: Math.floor(now / 5) + 1 }, (_, k) => make(k * 5, 'echo', 80)) : [];
  return { messages, echoes };
}
/** The newest report carried on in a straight line until `now`. */
export function trafficTrack(options) {
  const { messages, echoes } = trafficReports(options);
  const newest = [...echoes, ...messages].sort((a, b) => b.t - a.t || (a.kind === 'message' ? -1 : 1))[0];
  const age = options.now - newest.t;
  const { heading } = aircraftAt(newest.t);
  const at = { x: newest.x + speed * age * Math.cos(heading), y: newest.y + speed * age * Math.sin(heading) };
  const real = aircraftAt(options.now);
  return { messages, echoes, newest, age, at, real, error: Math.hypot(at.x - real.x, at.y - real.y) };
}

/** Radar horizon in km for heights in metres, with the usual bending of the air. */
export const horizonKm = (antenna, target = 0) => 4.12 * (Math.sqrt(antenna) + Math.sqrt(target));
/** Height in metres that the curve of the sea hides at a distance in km. */
export const hiddenHeight = (antenna, distance) => Math.max(0, distance / 4.12 - Math.sqrt(antenna)) ** 2;

/** Tank sensor: beat frequency in kHz for a sweep of `gigahertz` in one millisecond. */
export const beatKhz = (range, gigahertz) => 2 * range * gigahertz * 1e12 / 3e8 / 1000;
export const rangeCell = gigahertz => 3e8 / (2 * gigahertz * 1e9);
export const tank = { height: 10, step: 4 };
/** Whether the step of the ladder lies under the liquid, where its weak echo is left out. */
export const stepCovered = level => tank.height - level < tank.step;
/** Strength of the echo at a distance: the surface and a fixed step of the ladder. */
export const tankEcho = (range, level, gigahertz) => { const peak = (at, size) => size * Math.exp(-1.4 * ((range - at) / rangeCell(gigahertz)) ** 2); return peak(tank.height - level, 1) + (stepCovered(level) ? 0 : peak(tank.step, 0.5)); };

/** Power of a pulsed radar in watts, and power density in W/m2 far from the antenna. */
export const averagePower = (peak, microseconds, prf) => peak * microseconds * 1e-6 * prf;
export const powerDensity = (power, gain, distance) => power * gain / (4 * Math.PI * distance ** 2);

/** Wind along the approach in m/s at a position in km for a downburst centred at `centre`, positive to the right. */
export const burstWind = (at, centre, strength) => strength * Math.sqrt(Math.E) * (at - centre) * Math.exp(-(((at - centre)) ** 2) / 2);
export const burstCentre = ageMinutes => 1.5 + 0.48 * ageMinutes;

/** Closest approach under constant relative velocity. Position in nautical miles, velocity in knots, time in hours. */
export function closestApproach([x, y], [vx, vy]) {
  const speed2 = vx ** 2 + vy ** 2;
  const time = speed2 ? Math.max(0, -(x * vx + y * vy) / speed2) : 0;
  return { time, distance: Math.hypot(x + vx * time, y + vy * time) };
}

/* Two transmitters take turns, four receivers, 78 GHz. */
export const carWavelength = 3e8 / 78e9;
export const slotPhase = (velocity, slot) => 720 * velocity * slot * 1e-6 / carWavelength;
export const slotLimit = slot => carWavelength / (4 * 2 * slot * 1e-6);
export const wrapInto = (value, limit) => ((value + limit) % (2 * limit) + 2 * limit) % (2 * limit) - limit;
/** Phase in degrees on eight virtual channels for a car straight ahead. */
export function channelPhases({ velocity, slot, corrected }) {
  const extra = slotPhase(velocity, slot) - (corrected ? slotPhase(wrapInto(velocity, slotLimit(slot)), slot) : 0);
  return Array.from({ length: 8 }, (_, k) => k < 4 ? 0 : extra);
}
export function anglePower(phases, angle) {
  const [re, im] = phases.reduce(([a, b], phase, k) => { const p = rad(phase) - Math.PI * k * Math.sin(rad(angle)); return [a + Math.cos(p), b + Math.sin(p)]; }, [0, 0]);
  return (re ** 2 + im ** 2) / 64;
}
export function seenAngle(phases) {
  let best = 0;
  for (let angle = -60; angle <= 60; angle += 0.1) if (anglePower(phases, angle) > anglePower(phases, best) + 1e-9) best = angle;
  return Math.round(best * 10) / 10;
}

/** Every direction that is equally strong. A step of exactly half a turn gives two. */
export function seenAngles(phases) {
  const best = seenAngle(phases);
  return Math.abs(best) > 5 && Math.abs(anglePower(phases, best) - anglePower(phases, -best)) < 1e-3 ? [-Math.abs(best), Math.abs(best)] : [best];
}

/** Chest movement in mm, and the phase in degrees that a sensor sees for it, folded into one turn. */
export const chestAt = (t, movement) => movement * (1 - Math.cos(2 * Math.PI * t / 4)) / 2;
export const roundTripPhase = (movement, wavelength) => 720 * movement / wavelength;
/** Phase as the sensor reports it, above −180° and up to +180°, so that a swing of exactly half a turn does not jump. */
export const reportedPhase = degrees => { const value = wrapInto(degrees, 180); return value < -180 + 1e-6 ? 180 : value; };
export const phaseJumps = phases => phases.filter((v, k) => k && Math.abs(v - phases[k - 1]) > 180).length;
export const chestTimes = Array.from({ length: 241 }, (_, k) => k / 20);
export const chestPhases = (movement, wavelength) => chestTimes.map(t => reportedPhase(roundTripPhase(chestAt(t, movement), wavelength)));

/* Places in the drawing of an aircraft heard by three ground stations, in the order in which the signal arrives. */
export const reportScene = { aircraft: [200, 76], stations: [[196, 184], [90, 180], [350, 170]] };
/* The other ship starts at the same place beside the own ship in both halves. Relative motion is its motion minus the own motion. */
export const twoShips = { offset: [110, -60], own: [0, -120], other: [-60, -60] };
