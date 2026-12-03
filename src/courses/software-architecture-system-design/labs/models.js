// A single fatal reminder-process fault, with healthy booking storage throughout.
// A blocking failure is reported before this model attempts a booking write.
export function runtimeDependency({ mode, failed, handoff }) {
  const bookingUp = mode === 'separate' || !failed;
  const blocking = handoff === 'blocking';
  const confirms = bookingUp && (!blocking || !failed);
  return {
    bookingUp,
    reminderUp: !failed,
    blocking,
    confirms,
    intentPending: confirms && !blocking && failed,
  };
}

const booked = { id: 'E1', version: 1, status: 'Booked' };
const cancelled = { id: 'E2', version: 2, status: 'Cancelled' };

export const eventSequences = {
  ordered: [booked, cancelled],
  replay: [booked, booked, cancelled],
  reversed: [cancelled, booked],
};

// One booking, complete snapshots with monotonic versions, and a durable record
// of observed event IDs. Apply the indicated prefix of the chosen sequence.
export function eventProjection(sequence, deliveries) {
  const seen = new Set();
  let version = 0;
  let status = 'Unknown';
  const steps = eventSequences[sequence].slice(0, deliveries).map(event => {
    let result = 'Applied';
    if (seen.has(event.id)) {
      result = 'Duplicate';
    } else if (event.version <= version) {
      result = 'Stale version';
    } else {
      version = event.version;
      status = event.status;
    }
    seen.add(event.id);
    return { event, result, version, status };
  });
  return { version, status, steps };
}

export const appRate = 40;
export const storageRate = 90;
export const capacityWindow = 60;

// Inputs are non-negative rates (requests/s), elapsed seconds and a whole
// number of replicas. Assume constant rates, no initial queue and no shedding.
export function bookingCapacity(arrivalRate, replicas, seconds = capacityWindow) {
  const applicationRate = replicas * appRate;
  const capacity = Math.min(applicationRate, storageRate);
  const bottleneck = applicationRate < storageRate ? 'Application'
    : applicationRate > storageRate ? 'Booking store' : 'Both stages';
  return {
    applicationRate,
    capacity,
    bottleneck,
    backlog: Math.max(0, arrivalRate - capacity) * seconds,
  };
}

export const designs = [
  { id: 'joint', name: 'Joint release', connections: 32, isolation: 3, simplicity: 5 },
  { id: 'independent', name: 'Independent service', connections: 40, isolation: 5, simplicity: 2 },
];

// Compare an integer connection ceiling and isolation weight in whole percent.
// Use integer hundredths to compare ties before converting to the display scale.
export function compareDesigns(connectionCeiling, isolationPercent) {
  const results = designs.map(design => ({
    ...design,
    points: design.connections <= connectionCeiling
      ? isolationPercent * design.isolation + (100 - isolationPercent) * design.simplicity
      : null,
  }));
  const best = Math.max(-1, ...results.filter(({ points }) => points !== null).map(({ points }) => points));
  return {
    results: results.map(({ points, ...design }) => ({ ...design, score: points === null ? null : points / 100 })),
    leaders: results.filter(({ points }) => points === best).map(({ name }) => name),
  };
}
