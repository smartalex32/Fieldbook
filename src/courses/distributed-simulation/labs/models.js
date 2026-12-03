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
