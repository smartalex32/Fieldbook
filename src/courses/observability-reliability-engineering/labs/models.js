import { nearestRank } from '../capstone/station-model.mjs';

// Bounds in ms. Each bin holds observations strictly above the prior bound and at or below this one.
export function histogram(slow, coarse) {
  const observations = Array(100 - slow).fill(90).concat(Array(slow).fill(350));
  const bounds = coarse ? [100, 500] : [100, 250, 500];
  let prior = 0;
  const bins = bounds.map(upper => {
    const lower = prior;
    const count = observations.filter(value => value > lower && value <= upper).length;
    prior = upper;
    return { lower, upper, count };
  });
  const p95 = nearestRank(observations, 0.95);
  return {
    bins, p95,
    p95Bin: bins.find(bin => p95 > bin.lower && p95 <= bin.upper),
    mean: (90 * (100 - slow) + 350 * slow) / 100,
    // A boundary at 250 ms supports the exact fraction directly from counts.
    deadlineShare: coarse ? null : (bins[0].count + bins[1].count) / 100,
  };
}

export function cycleAvailability(upHours, downHours) {
  const total = upHours + downHours;
  return total > 0 ? upHours / total : null;
}

// Objective represented by an integer count of successful parts per million.
// Compute the complementary rate exactly in integer parts before division.
export function serviceLevel(eligible, bad, targetPpm) {
  const allowed = eligible * (1_000_000 - targetPpm) / 1_000_000;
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
