import { nearestRank } from '../capstone/station-model.mjs';

// Bounds in ms. Each bin holds observations strictly above the prior bound and at or below this one.
export function histogram(slow, coarse) {
  const observations = Array(100 - slow)
    .fill(90)
    .concat(Array(slow).fill(350));
  const bounds = coarse ? [100, 500] : [100, 250, 500];
  let prior = 0;
  const bins = bounds.map((upper) => {
    const lower = prior;
    const count = observations.filter((value) => value > lower && value <= upper).length;
    prior = upper;
    return { lower, upper, count };
  });
  const p95 = nearestRank(observations, 0.95);
  // With 100 observations these counts are also percentages. A bin crossing
  // the deadline could contribute anywhere from none to all of its readings.
  const guaranteed = bins.filter((bin) => bin.upper <= 250).reduce((sum, bin) => sum + bin.count, 0);
  const possible = bins.filter((bin) => bin.lower < 250).reduce((sum, bin) => sum + bin.count, 0);
  return {
    bins,
    p95,
    p95Bin: bins.find((bin) => p95 > bin.lower && p95 <= bin.upper),
    mean: (90 * (100 - slow) + 350 * slow) / 100,
    deadlineBounds: [guaranteed, possible],
    deadlineShare: guaranteed === possible ? guaranteed / 100 : null,
  };
}

// One outcome in the objective lab changes the share by 0.002 percentage points.
export function observedShare(fraction) {
  return fraction === null ? 'No measurement' : `${(fraction * 100).toFixed(3)}%`;
}

export function cycleAvailability(upHours, downHours) {
  const total = upHours + downHours;
  return total > 0 ? upHours / total : null;
}

// Objective represented by an integer count of successful parts per million.
// Compute the complementary rate exactly in integer parts before division.
export function serviceLevel(eligible, bad, targetPpm) {
  const allowed = (eligible * (1_000_000 - targetPpm)) / 1_000_000;
  return {
    goodShare: eligible > 0 ? (eligible - bad) / eligible : null,
    allowed,
    remaining: allowed - bad,
  };
}

// 1,000 eligible observations in the current 5 min, 11,000 in the preceding 55 min.
// The windows share observations and use a fixed 99.9% objective.
export function fastBurn(shortBad, earlierBad) {
  const short = shortBad / 1000 / 0.001;
  const long = (shortBad + earlierBad) / 12_000 / 0.001;
  const threshold = 14.4;
  return { short, long, threshold, page: short > threshold && long > threshold };
}

// Discrete intervals, oldest queued admitted work first and fresh attempts before retries.
// Fresh admission drops can retry once next interval. Capacity and counts are per interval.
export function cascade({ demand, capacity, waitingSlots, retry, intervals = 8 }) {
  let queued = 0;
  let retries = 0;
  return Array.from({ length: intervals }, () => {
    const attempts = demand + retries;
    const slots = capacity + waitingSlots - queued;
    const admitted = Math.min(attempts, slots);
    const freshDrops = Math.max(0, demand - slots);
    const served = Math.min(capacity, queued + admitted);
    const dropped = attempts - admitted;
    queued += admitted - served;
    const record = { attempts, served, queued, dropped, freshDrops, retries };
    retries = retry ? freshDrops : 0;
    return record;
  });
}

export function seriesCount(routes, outcomes, instances, stations) {
  return { routes, outcomes, instances, stations, total: routes * outcomes * instances * stations };
}

// Constant arrivals. All flow rates are per chart time unit. A zero queue
// can refill if the resumed sender cannot keep up with new records.
function buffer(outage, capacity, incoming, outgoing) {
  const queued = Math.min(capacity, outage * incoming);
  const lost = Math.max(0, outage * incoming - capacity);
  const drain = outgoing - incoming;
  const clear = drain > 0 ? queued / drain : queued === 0 && drain === 0 ? 0 : null;
  const depth = (t) => Math.min(capacity, Math.max(0, t <= outage ? incoming * t : queued - drain * (t - outage)));
  const losses = (t) =>
    t <= outage
      ? Math.max(0, incoming * t - capacity)
      : lost + Math.max(0, queued - drain * (t - outage) - capacity);
  return { outage, capacity, incoming, outgoing, queued, lost, clear, drain, depth, losses };
}

export const exportQueue = (seconds, rate) => buffer(seconds, 20000, 2000, rate);
// Convert decimal kB/s to MB/min.
export const offlineQueue = (minutes, megabytes, rate) => buffer(minutes, megabytes, 3.6, (60 * rate) / 1000);

export function pooled(timely, coverage) {
  const measured = coverage === 'Complete';
  const good = 57 + (measured ? timely : 0);
  const count = measured ? 100 : 60;
  const observed = (100 * good) / count;
  return { timely, coverage, good, count, observed, full: coverage === 'Missing' ? null : observed };
}
export function capacity(live, database, demand) {
  const available = Math.min(80 * live, database);
  return { live, database, demand, available, spare: available - demand };
}
export function clocks(point, verified) {
  const age = 8 - point,
    duration = verified - 8;
  return { point, verified, age, duration, ageFits: age <= 5, timeFits: duration <= 15 };
}
export function callGap(client, handler) {
  return { client, handler, gap: client - handler };
}

// Steady demand. A 2.4% error rate for the first 45 minutes, zero either side.
export function incidentBurn(minute, windowMinutes) {
  const affected = Math.max(0, Math.min(45, minute) - Math.max(0, minute - windowMinutes));
  return 24 * affected / windowMinutes;
}
