// One valid publish/route/apply trace. Times are elapsed wall milliseconds,
// except for the state sample timestamp in simulation seconds.
export function federationTrace(extraWallDelayMs) {
  return [
    { participant: 0, wallMs: 0, simulationSeconds: null, label: 'Wait for the first position.' },
    { participant: 0, wallMs: 80, simulationSeconds: 5, label: 'Tram publishes position 12 m.' },
    { participant: 1, wallMs: 120, simulationSeconds: 5, label: 'Router forwards the update.' },
    { participant: 2, wallMs: 200 + extraWallDelayMs, simulationSeconds: 5, label: 'Display receives the update.' },
    { participant: 2, wallMs: 220 + extraWallDelayMs, simulationSeconds: 5, label: 'Display applies position 12 m.' },
  ];
}

// All pre-existing sends below the bound are accounted for. A newly received
// event precedes local work at an equal timestamp in this teaching model.
export function synchronizationWindow(lookaheadSeconds, requestedInputSeconds) {
  const senderSeconds = 9;
  const boundSeconds = senderSeconds + lookaheadSeconds;
  const inputSeconds = Math.max(boundSeconds, requestedInputSeconds);
  const localEvents = [10, 12, 13];
  const safe = localEvents.filter(time => time < boundSeconds);
  const waits = localEvents.filter(time => time >= boundSeconds);
  const replay = localEvents.filter(time => time >= inputSeconds);
  const checkpoint = localEvents.filter(time => time < inputSeconds).at(-1) ?? null;
  return { senderSeconds, boundSeconds, inputSeconds, localEvents, safe, waits, replay, checkpoint };
}

export const staleAfterMs = 300;
const samplePeriodMs = 100;
const samples = 11;
const cartSpeed = 3; // m/s at wall second zero
const cartAcceleration = 2; // m/s²

function cartPosition(timeMs) {
  const seconds = timeMs / 1000;
  return cartSpeed * seconds + cartAcceleration * seconds ** 2 / 2;
}

// A deterministic alternating delay around a baseline, floored at zero.
// Burst loss omits three consecutive updates. Send and receive clocks agree.
export function renderCart({ delayMs, variationMs, burstLoss, renderMs }) {
  const packets = Array.from({ length: samples }, (_, index) => {
    const sampleMs = index * samplePeriodMs;
    const delay = Math.max(0, delayMs + (index % 2 === 0 ? variationMs : -variationMs));
    return {
      sampleMs,
      arrivalMs: burstLoss && index >= 2 && index <= 4 ? null : sampleMs + delay,
    };
  });
  const arrived = packets.filter(({ arrivalMs }) => arrivalMs !== null && arrivalMs <= renderMs)
    .sort((first, second) => first.arrivalMs - second.arrivalMs || first.sampleMs - second.sampleMs);
  let latest = null;
  let obsoleteArrivals = 0;
  for (const packet of arrived) {
    if (latest && packet.sampleMs < latest.sampleMs) {
      obsoleteArrivals++;
    } else {
      latest = packet;
    }
  }
  const truth = cartPosition(renderMs);
  if (!latest) return { packets, latest, truth, obsoleteArrivals };
  const ageMs = renderMs - latest.sampleMs;
  const held = cartPosition(latest.sampleMs);
  const velocity = cartSpeed + cartAcceleration * latest.sampleMs / 1000;
  return {
    packets,
    latest,
    truth,
    obsoleteArrivals,
    ageMs,
    held,
    projected: held + velocity * ageMs / 1000,
    stale: ageMs > staleAfterMs,
  };
}

/** Ten 1 s model steps shown no earlier than their pacing target. Rate is simulated seconds per wall second, cost is wall seconds per step. */
export function pacedRun(rate, cost) {
  let shown = 0;
  return Array.from({ length: 10 }, (_, index) => {
    const simulation = index + 1;
    const due = simulation / rate;
    const ready = shown + cost;
    shown = Math.max(due, ready);
    return { simulation, due, ready, shown, late: Math.max(0, ready - due) };
  });
}

export const crossings = [2.3, 4.1, 4.8, 7.5]; // Simulation seconds.
/** The tick at which a controller that polls every `step` seconds first sees each crossing. */
export const polledCrossings = step => crossings.map(time => {
  const seen = Math.ceil(time / step - 1e-9) * step;
  return { time, seen, delay: seen - time };
});

const pathStep = 0.02;
/** Inspection cart: speeds up from 1 to 3 m/s, holds that speed, then brakes to a stop at 7 s. */
export const cartSpeedAt = time => time < 1 ? 1 : time < 2 ? 1 + 2 * (time - 1) : time < 6 ? 3 : Math.max(0, 3 * (7 - time));
/** A sender reports when the receiver's straight-line guess is out by more than `threshold` metres, or after `heartbeat` seconds. No network delay. */
export function reportedCart(threshold, heartbeat) {
  let position = 0;
  let last = { time: 0, position: 0, speed: cartSpeedAt(0), reason: 'heartbeat' };
  const reports = [last];
  const path = [{ time: 0, position: 0, guess: 0 }];
  for (let index = 1; index <= Math.round(8 / pathStep); index++) {
    const time = index * pathStep;
    position += pathStep * (cartSpeedAt(time - pathStep) + cartSpeedAt(time)) / 2;
    let guess = last.position + last.speed * (time - last.time);
    const wrong = Math.abs(position - guess) > threshold;
    if (wrong || time - last.time >= heartbeat - 1e-9) {
      path.push({ time, position, guess });
      last = { time, position, speed: cartSpeedAt(time), reason: wrong ? 'threshold' : 'heartbeat' };
      reports.push(last);
      guess = position;
    }
    path.push({ time, position, guess });
  }
  return { path, reports, largestError: Math.max(...path.map(row => Math.abs(row.position - row.guess))) };
}

/** Four stamped messages. The one stamped 4 s takes `extraMs` longer. Ordered delivery holds a message until every earlier stamp has arrived. */
export function deliverMessages(extraMs, ordered) {
  const messages = [
    { stamp: 3, from: 'tram', arrival: 100 }, { stamp: 4, from: 'signal', arrival: 160 + extraMs },
    { stamp: 5, from: 'tram', arrival: 260 }, { stamp: 6, from: 'signal', arrival: 400 },
  ];
  const delivered = messages.map((message, index) => ({
    ...message, delivery: ordered ? Math.max(...messages.slice(0, index + 1).map(({ arrival }) => arrival)) : message.arrival,
  }));
  return { messages: delivered, log: [...delivered].sort((a, b) => a.delivery - b.delivery || a.stamp - b.stamp).map(({ stamp }) => stamp) };
}

/** The charger switches on at `changeAt`. The feeder asks for 8 s and may be granted an earlier time, unless it refuses interruptions. */
export function grantTrace(changeAt, uninterruptible) {
  const steps = [
    { feeder: 0, charger: 0, text: `Feeder asks for 8 s. Charger asks for ${changeAt} s.` },
    { feeder: 0, charger: changeAt, text: `Charger is granted ${changeAt} s and publishes 9 kW.` },
  ];
  if (!uninterruptible) steps.push({ feeder: changeAt, charger: changeAt, text: `Feeder is granted ${changeAt} s, not 8 s. It reads 9 kW.` });
  steps.push({ feeder: 8, charger: 8, text: uninterruptible ? 'Feeder is granted 8 s and only now reads 9 kW.' : 'Feeder asks again and is granted 8 s.' });
  return { steps, seenAt: uninterruptible ? 8 : changeAt, late: uninterruptible ? 8 - changeAt : 0 };
}

export const feeder = { source: 240, resistance: 0.2, tolerance: 0.1, limit: 30 }; // V, ohm, V, sweeps.
/** Repeats V = 240 − 0.2 I and I = P / V until both agree. Jacobi uses the old pair, Gauss–Seidel uses the new current at once. */
export function solveFeeder(powerKw, method) {
  const { source, resistance, tolerance, limit } = feeder;
  const power = powerKw * 1000;
  let [voltage, current] = [source, 0];
  const mismatch = () => Math.max(Math.abs(voltage - (source - resistance * current)), resistance * Math.abs(current - power / voltage));
  const sweeps = [{ sweep: 0, voltage, current, mismatch: mismatch() }];
  while (sweeps.length <= limit && sweeps.at(-1).mismatch > tolerance) {
    const nextCurrent = power / voltage;
    voltage = source - resistance * (method === 'jacobi' ? current : nextCurrent);
    current = nextCurrent;
    if (!(voltage > 0)) { sweeps.push({ sweep: sweeps.length, voltage: Math.max(0, voltage), current, mismatch: Infinity }); break; }
    sweeps.push({ sweep: sweeps.length, voltage, current, mismatch: mismatch() });
  }
  return { sweeps, converged: sweeps.at(-1).mismatch <= tolerance };
}

const nextDraw = state => state * 48271 % 2147483647;
export const basinAlarm = 1.8; // m
/** Twelve steps of a small basin. Rain and demand take numbers from one seeded stream in the order their requests arrive. */
export function basinRun({ sameOrder, sameStart }) {
  let state = 2026;
  const draw = () => { state = nextDraw(state); return state / 2147483647; };
  let level = sameStart ? 1.2 : 0.8;
  const rows = [{ step: 0, level }];
  for (let step = 1; step <= 12; step++) {
    const [first, second] = [draw(), draw()];
    const swapped = !sameOrder && step % 3 === 0;
    const [rain, demand] = swapped ? [second, first] : [first, second];
    level += 0.4 * rain - 0.2 * demand;
    rows.push({ step, level, rain, demand, swapped });
  }
  return { rows, alarm: rows.find(row => row.level >= basinAlarm)?.step ?? null };
}

/** Wall milliseconds for one tick: 32 ms of model work shared evenly, plus 1.5 ms for each message a participant receives. */
export function tickTime(participants, pattern) {
  const received = pattern === 'all' ? participants - 1 : Math.min(2, participants - 1);
  const work = 32 / participants;
  return { received, deliveries: participants * received, work, messages: 1.5 * received, total: work + 1.5 * received, speedup: 32 / (work + 1.5 * received) };
}
