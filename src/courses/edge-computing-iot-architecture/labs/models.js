// Pure models for the Edge Computing & IoT Architecture labs.
// Every number is a synthetic teaching input for the Alder Basin case.
// Units are stated in each name or comment. No React or DOM imports.

const finite = value => Number.isFinite(value) ? value : null;
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const isNonnegative = value => Number.isFinite(value) && value >= 0;
const round = (value, digits = 3) => {
  const scale = 10 ** digits;
  return Math.round(value * scale) / scale;
};

export const basin = {
  nodes: 48,
  clusterNodes: 12,
  readingBytes: 24,
  sampleSeconds: 60,
  cameras: 2,
  imageBytes: 120_000,
  imagesPerDay: 1440,
  resultBytes: 200,
  radioHopSeconds: 3,
  backhaulKbps: 1000,
  rttMs: 120,
  pricePerGb: 8,
};

// Convert a link rate in kbit/s to bytes per second.
export const kbpsToBytesPerSecond = kbps => kbps * 1000 / 8;

// Transmission time in seconds for a payload of `bytes` on a link of `kbps` kbit/s.
export function transmissionSeconds(bytes, kbps) {
  if (!(kbps > 0)) return Infinity;
  return bytes * 8 / (kbps * 1000);
}

// ---------------------------------------------------------------------------
// Latency: local inference versus upload and remote inference.
// Remote waiting uses the M/M/1 mean wait in queue, Wq = rho / (1 - rho) * t_tx.
// At or above full utilisation, there is no finite steady-state wait.
export function latencyComparison({
  payloadKb = 120, linkKbps = 1000, rttMs = 120, background = 0, localMs = 800, cloudMs = 50,
} = {}) {
  if (![payloadKb, linkKbps, rttMs, background, localMs, cloudMs].every(isNonnegative)) {
    throw new RangeError('Use finite, nonnegative inputs for the latency budget.');
  }
  const rho = background;
  const transmit = transmissionSeconds(payloadKb * 1000, linkKbps);
  const local = localMs / 1000;
  if (rho >= 1) {
    return { transmit: finite(transmit), wait: null, remote: null, local, faster: 'local', crossoverKbps: null, saturated: true };
  }
  const wait = Number.isFinite(transmit) ? rho / (1 - rho) * transmit : null;
  const remote = wait === null ? null : finite(rttMs / 1000 + transmit + wait + cloudMs / 1000);
  const slack = local - cloudMs / 1000 - rttMs / 1000;
  const crossoverKbps = slack > 0 && payloadKb > 0 ? payloadKb * 8 / (slack * (1 - rho)) : null;
  return {
    transmit: finite(transmit), wait: finite(wait), remote, local,
    faster: remote === null || local <= remote ? 'local' : 'remote',
    crossoverKbps: crossoverKbps === null ? null : finite(round(crossoverKbps, 1)),
    saturated: false,
  };
}

// The cloud path in the order it happens: [name, start, end] in seconds. Empty without a finite wait.
export function latencyPhases(options) {
  const { wait, transmit, remote } = latencyComparison(options);
  if (remote === null) return [];
  let start = 0;
  return [['wait', wait], ['send', transmit], ['travel', options.rttMs / 2000], ['compute', options.cloudMs / 1000], ['return', options.rttMs / 2000]]
    .map(([name, seconds]) => [name, start, start += seconds]);
}

export function latencyCurve(options, maxKbps = 5000, steps = 50) {
  return Array.from({ length: steps }, (_, index) => {
    const linkKbps = maxKbps * (index + 1) / steps;
    const result = latencyComparison({ ...options, linkKbps });
    return { linkKbps, local: result.local, remote: result.remote };
  });
}

// Daily volume in bytes and the share of a link it occupies.
export function linkUtilisation(bytesPerDay, kbps) {
  const capacity = kbpsToBytesPerSecond(kbps) * 86_400;
  return { capacity, utilisation: capacity > 0 ? bytesPerDay / capacity : Infinity };
}

// ---------------------------------------------------------------------------
// Placement: five workloads on device, gateway or cloud.
// What a workload does while the backhaul is down.
export const offlineModes = {
  continues: 'Continues on site',
  deferred: 'Computes on site, delivers later',
  waits: 'Waits for the link',
  stale: 'Runs without fresh field data',
  unavailable: 'Not placed',
};

export const tiers = { device: 'Field node', gateway: 'Ridge gateway', cloud: 'Regional cloud' };

export const workloads = {
  trigger: {
    title: 'Flood-rise trigger', deadline: 5, source: 'device', acts: 'device',
    compute: { device: 0.01, gateway: 0.005, cloud: 0.001 },
    inputBytes: 24, results: () => 0, raw: () => 0,
  },
  smoke: {
    title: 'Smoke classifier', deadline: 60, source: 'gateway', acts: 'gateway',
    compute: { device: null, gateway: 0.8, cloud: 0.05 },
    inputBytes: 120_000,
    infeasible: { device: 'Field nodes have no camera and cannot hold the model.' },
    // Gateway placement uploads one result per image and one image per hour per camera.
    results: tier => tier === 'cloud'
      ? basin.cameras * basin.imagesPerDay * basin.imageBytes
      : basin.cameras * (basin.imagesPerDay * basin.resultBytes + 24 * basin.imageBytes),
    raw: () => 0,
  },
  aggregate: {
    title: '15-minute summaries', deadline: 3600, source: 'device', acts: 'cloud',
    compute: { device: 0.02, gateway: 0.01, cloud: 0.001 },
    inputBytes: 24,
    // Raw readings always travel to the archive. Summaries add 96 per node per day.
    results: tier => tier === 'cloud' ? 0 : basin.nodes * 96 * 40,
    raw: () => basin.nodes * 1440 * basin.readingBytes,
  },
  forecast: {
    title: 'Basin flood forecast', deadline: 900, source: 'cloud', acts: 'cloud',
    compute: { device: null, gateway: null, cloud: 240 },
    inputBytes: 0,
    infeasible: {
      device: 'Needs basin-wide inputs and a weather feed.',
      gateway: 'Needs all four clusters and external weather data.',
    },
    results: () => 0, raw: () => 0,
  },
  retrain: {
    title: 'Model retraining', deadline: 7 * 86_400, source: 'cloud', acts: 'cloud',
    compute: { device: null, gateway: null, cloud: 3 * 3600 },
    inputBytes: 0,
    infeasible: { device: 'Needs the labelled archive and accelerators.', gateway: 'Needs the labelled archive and accelerators.' },
    results: () => 0, raw: () => 0,
  },
};

export const defaultPlacement = { trigger: 'device', smoke: 'gateway', aggregate: 'gateway', forecast: 'cloud', retrain: 'cloud' };

const tierLevel = { device: 0, gateway: 1, cloud: 2 };

// One-way transfer time between tiers for `bytes`.
function hopSeconds(from, to, bytes, { linkKbps, rttMs }) {
  let total = 0;
  const [low, high] = [Math.min(tierLevel[from], tierLevel[to]), Math.max(tierLevel[from], tierLevel[to])];
  if (low === 0 && high >= 1) total += basin.radioHopSeconds;
  if (high === 2 && low <= 1) total += rttMs / 2000 + transmissionSeconds(bytes, linkKbps);
  return total;
}

export function placementPlan({ placement = defaultPlacement, linkKbps = basin.backhaulKbps, rttMs = basin.rttMs, outage = false, pricePerGb = basin.pricePerGb } = {}) {
  const link = { linkKbps, rttMs };
  const backhaulDown = outage || linkKbps <= 0;
  const rows = Object.entries(workloads).map(([id, workload]) => {
    const tier = placement[id] ?? defaultPlacement[id];
    const compute = workload.compute[tier];
    if (compute == null) {
      return {
        id, title: workload.title, tier, feasible: false, reason: workload.infeasible?.[tier] ?? 'Not available on this tier.',
        latency: null, meets: null, onlineLatency: null, offline: 'unavailable',
        bytesPerDay: 0, queuedBytesPerDay: 0, onlineBytesPerDay: 0,
      };
    }
    const onlineLatency = finite(
      hopSeconds(workload.source, tier, workload.inputBytes, link) + compute + hopSeconds(tier, workload.acts, 16, link),
    );
    const places = [workload.source, tier, workload.acts];
    let offline;
    if (places.every(place => place !== 'cloud')) offline = 'continues';
    else if (tier !== 'cloud' && workload.source !== 'cloud') offline = 'deferred';
    else if (workload.source !== 'cloud') offline = 'waits';
    else offline = 'stale';
    // A cut link blocks delivery even when computation continues on the gateway.
    const blocked = backhaulDown && (offline === 'waits' || offline === 'deferred');
    const stale = backhaulDown && offline === 'stale';
    const latency = blocked ? null : onlineLatency;
    const onlineBytesPerDay = workload.results(tier) + workload.raw(tier);
    return {
      id, title: workload.title, tier, feasible: true, reason: '',
      onlineLatency, latency, meets: stale ? null : latency !== null && latency <= workload.deadline, offline,
      onlineBytesPerDay,
      bytesPerDay: backhaulDown ? 0 : onlineBytesPerDay,
      queuedBytesPerDay: backhaulDown ? onlineBytesPerDay : 0,
    };
  });
  const sum = field => rows.reduce((total, row) => total + row[field], 0);
  const bytesPerDay = sum('bytesPerDay');
  const connectedMonthlyGb = sum('onlineBytesPerDay') * 30 / 1e9;
  const { capacity, utilisation } = linkUtilisation(bytesPerDay, backhaulDown ? 0 : linkKbps);
  return {
    rows, bytesPerDay, queuedBytesPerDay: sum('queuedBytesPerDay'), capacity, utilisation: finite(utilisation),
    monthlyGb: backhaulDown ? null : connectedMonthlyGb,
    monthlyCost: backhaulDown ? null : connectedMonthlyGb * pricePerGb,
    outage: backhaulDown,
  };
}

// ---------------------------------------------------------------------------
// Filtering: a deterministic synthetic hydrograph and three reduction policies.
function lcg(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
    return state / 2 ** 32;
  };
}

// 1,440 one-minute stage readings in millimetres. Storm rise begins at 12:00 and peaks at 14:00.
export function hydrograph(seed = 7) {
  const random = lcg(seed);
  return Array.from({ length: 1440 }, (_, minute) => {
    const diurnal = 3 * Math.sin(2 * Math.PI * minute / 1440);
    let storm = 0;
    if (minute >= 720 && minute < 840) storm = 380 * ((minute - 720) / 120) ** 2;
    else if (minute >= 840) storm = 380 * Math.exp(-(minute - 840) / 180);
    const noise = (random() - 0.5) * 3;
    return round(420 + diurnal + storm + noise, 2);
  });
}

export const filterPolicies = { all: 'Send every reading', deadband: 'Deadband with heartbeat', window: 'Window summary' };

export function filterSeries({ policy = 'deadband', deadband = 5, heartbeat = 60, window = 15, includeMax = true, seed = 7 } = {}) {
  const series = hydrograph(seed);
  const truePeak = Math.max(...series);
  const peakMinute = series.indexOf(truePeak);
  const sent = [];
  const reconstructed = [];
  if (policy === 'window') {
    const size = Math.max(1, Math.round(window));
    for (let start = 0; start < series.length; start += size) {
      const slice = series.slice(start, start + size);
      const mean = slice.reduce((sum, value) => sum + value, 0) / slice.length;
      const max = Math.max(...slice);
      sent.push({ minute: start + slice.length - 1, value: round(mean, 2), max: includeMax ? max : null });
      for (let index = 0; index < slice.length; index += 1) reconstructed.push(round(mean, 2));
    }
  } else {
    let last = null;
    let lastMinute = -Infinity;
    series.forEach((value, minute) => {
      const sendAll = policy === 'all' || deadband <= 0;
      const due = minute - lastMinute >= Math.max(1, heartbeat);
      if (last === null || sendAll || Math.abs(value - last) >= deadband || due) {
        sent.push({ minute, value, max: null });
        last = value;
        lastMinute = minute;
      }
      reconstructed.push(last);
    });
  }
  const errors = series.map((value, index) => Math.abs(value - reconstructed[index]));
  const reportedPeak = Math.max(...sent.map(item => item.max ?? item.value));
  const bytesPerMessage = policy === 'window' ? (includeMax ? 40 : 32) : basin.readingBytes;
  return {
    series, reconstructed, sent,
    messages: sent.length,
    reduction: 1 - sent.length / series.length,
    bytes: sent.length * bytesPerMessage,
    maxError: round(Math.max(...errors), 3),
    truePeak, peakMinute, reportedPeak: round(reportedPeak, 2),
    peakError: round(truePeak - reportedPeak, 2),
  };
}

// ---------------------------------------------------------------------------
// Resources: node battery life, gateway solar balance and flash endurance.
// These are total currents during separate sleep, sense, transmit and receive states.
export const nodeCurrents = { sleepMa: 0.01, senseMa: 8, senseSeconds: 0.5, txMa: 40, txSeconds: 0.4, rxMa: 12, rxSeconds: 0.2 };
const daysPerYear = 365.25;

export function nodeEnergy({ sampleSeconds = 60, uplinkSeconds = 300, capacityMah = 13_000, usable = 0.8, stormSampleSeconds = 10, stormUplinkSeconds = 60, stormShare = 0 } = {}) {
  if (![sampleSeconds, uplinkSeconds, stormSampleSeconds, stormUplinkSeconds].every(value => Number.isFinite(value) && value > 0)) {
    throw new RangeError('Use finite, positive sampling and upload intervals.');
  }
  if (!isNonnegative(capacityMah) || !Number.isFinite(usable) || usable <= 0 || usable > 1) {
    throw new RangeError('Use a usable fraction above zero and at most one and finite, nonnegative battery capacity.');
  }
  if (!isNonnegative(stormShare) || stormShare > 1) throw new RangeError('Use a storm share from zero to one.');
  const current = (sample, uplink) => {
    const c = nodeCurrents;
    const senseDuty = c.senseSeconds / sample;
    const transmitDuty = c.txSeconds / uplink;
    const receiveDuty = c.rxSeconds / uplink;
    const activeDuty = senseDuty + transmitDuty + receiveDuty;
    // Allow floating-point rounding at exactly 100% active duty.
    if (activeDuty > 1 + Number.EPSILON) throw new RangeError('Sensing and radio operations exceed the time available.');
    const sensing = c.senseMa * senseDuty;
    const transmit = c.txMa * transmitDuty;
    const receive = c.rxMa * receiveDuty;
    const sleep = c.sleepMa * Math.max(0, 1 - activeDuty);
    return { sensing, transmit, receive, sleep, total: sensing + transmit + receive + sleep };
  };
  const normal = current(sampleSeconds, uplinkSeconds);
  const storm = current(stormSampleSeconds, stormUplinkSeconds);
  const average = normal.total * (1 - stormShare) + storm.total * stormShare;
  const hours = capacityMah * usable / average;
  return { normal, storm, average, hours, years: hours / (daysPerYear * 24) };
}

export function gatewayPower({ baseW = 4.5, modemW = 1.5, inferenceJ = 3.22, inferencesPerHour = 60, panelW = 60, sunHours = 3, derate = 0.75, batteryWh = 1200, depth = 0.5 } = {}) {
  if (![baseW, modemW, inferenceJ, inferencesPerHour, panelW, sunHours, derate, batteryWh, depth].every(isNonnegative)
    || derate > 1 || depth > 1 || sunHours > 24) {
    throw new RangeError('Use finite, nonnegative power inputs, fractions up to one and at most 24 sun hours per day.');
  }
  const inferenceW = inferenceJ * inferencesPerHour / 3600;
  const loadW = baseW + modemW + inferenceW;
  const loadWh = loadW * 24;
  const generationWh = panelW * sunHours * derate;
  const balanceWh = generationWh - loadWh;
  const usableWh = batteryWh * depth;
  return {
    inferenceW, loadW, loadWh, generationWh, balanceWh, usableWh,
    autonomyDays: loadWh > 0 ? usableWh / loadWh : null,
    // Days a full battery lasts while the daily balance is negative.
    daysToEmpty: balanceWh < 0 ? usableWh / -balanceWh : null,
  };
}

export function flashLifetime({ writeGbPerDay = 2, amplification = 3, ratingTb = 30 } = {}) {
  if (![writeGbPerDay, amplification, ratingTb].every(isNonnegative) || amplification < 1) {
    throw new RangeError('Use finite, nonnegative write and endurance budgets and write amplification of at least one.');
  }
  const physicalGbPerDay = writeGbPerDay * amplification;
  const days = physicalGbPerDay > 0 ? ratingTb * 1000 / physicalGbPerDay : Infinity;
  return { physicalGbPerDay, days: finite(days), years: finite(days / daysPerYear) };
}

// ---------------------------------------------------------------------------
// Inference: size, roofline-style latency and affine quantization error.
export const precisions = { fp32: 32, fp16: 16, int8: 8, int4: 4 };

// Synthetic effective throughput in operations per second and memory bandwidth in bytes per second.
export const hardware = {
  cpu: { title: 'Gateway CPU', ops: { fp32: 2e9, fp16: 2e9, int8: 6e9, int4: 6e9 }, bandwidth: 4e9, watts: 4 },
  npu: { title: 'Gateway NPU', ops: { fp32: null, fp16: 1e11, int8: 4e11, int4: 4e11 }, bandwidth: 4e9, watts: 1.5 },
};

export function inferenceEstimate({ parameters = 3.5e6, operations = 1.6e9, precision = 'int8', device = 'cpu', activationBytes = 2e6, overheadMs = 5, memoryBudgetMb = 512 } = {}) {
  if (!Object.hasOwn(hardware, device) || !Object.hasOwn(precisions, precision)) throw new RangeError('Choose a fixture device and precision.');
  const bits = precisions[precision];
  const spec = hardware[device];
  const weightBytes = parameters * bits / 8;
  const rate = spec.ops[precision];
  if (!rate) {
    return { weightBytes, supported: false, latencyMs: null, computeMs: null, memoryMs: null, bound: 'unsupported', energyJ: null, fits: false };
  }
  const movedBytes = weightBytes + activationBytes * bits / 32;
  const computeMs = operations / rate * 1000;
  const memoryMs = movedBytes / spec.bandwidth * 1000;
  const latencyMs = Math.max(computeMs, memoryMs) + overheadMs;
  const residentMb = (weightBytes + activationBytes * bits / 32) / 1e6;
  return {
    weightBytes, supported: true, computeMs, memoryMs, latencyMs,
    bound: computeMs >= memoryMs ? 'compute' : 'memory',
    energyJ: spec.watts * latencyMs / 1000,
    residentMb, fits: residentMb <= memoryBudgetMb,
  };
}

// A fixed weight vector spanning [-0.8, 1.2].
export const sampleWeights = Array.from({ length: 64 }, (_, index) => round(-0.8 + 2 * ((index * 37) % 64) / 63, 4));

export function affineQuantize(values, bits = 8) {
  if (!values.length || values.some(value => !Number.isFinite(value)) || !Number.isInteger(bits) || bits < 1 || bits > 32) {
    throw new RangeError('Provide finite sample values and a bit depth from 1 to 32.');
  }
  const levels = 2 ** bits - 1;
  const low = Math.min(0, ...values);
  const high = Math.max(0, ...values);
  const scale = high > low ? (high - low) / levels : 1;
  const zero = clamp(Math.round(-low / scale), 0, levels);
  const quantized = values.map(value => clamp(Math.round(value / scale) + zero, 0, levels));
  const restored = quantized.map(q => scale * (q - zero));
  const errors = values.map((value, index) => Math.abs(value - restored[index]));
  const rms = Math.sqrt(errors.reduce((sum, error) => sum + error * error, 0) / errors.length);
  return { scale, zero, quantized, restored, maxError: Math.max(...errors), rms, bound: scale / 2 };
}

// Round one weight onto the steps found by affineQuantize.
export function quantizeWeight(value, { scale, zero }, bits) {
  const code = clamp(Math.round(value / scale) + zero, 0, 2 ** bits - 1);
  return { code, restored: scale * (code - zero) };
}

// ---------------------------------------------------------------------------
// Threshold: 1,000 labelled images grouped by score in tenths, matching the worked example.
export const imageScores = {
  smoke: [0, 0, 1, 1, 2, 2, 2, 4, 10, 18],
  clear: [520, 230, 106, 54, 26, 12, 7, 3, 2, 0],
};

// `tenths` is the threshold multiplied by ten, so bins compare as whole numbers.
export function thresholdCounts(tenths) {
  if (!Number.isInteger(tenths) || tenths < 0 || tenths > 10) throw new RangeError('Choose a threshold from 0 to 1 in tenths.');
  const above = bins => bins.slice(tenths).reduce((sum, count) => sum + count, 0);
  const found = above(imageScores.smoke);
  const falseAlerts = above(imageScores.clear);
  const smoke = imageScores.smoke.reduce((sum, count) => sum + count, 0);
  const alerts = found + falseAlerts;
  return { smoke, found, missed: smoke - found, falseAlerts, alerts, recall: found / smoke, precision: alerts ? found / alerts : null };
}

// ---------------------------------------------------------------------------
// Outage: one gateway spool with three priority classes.
export const spoolClasses = {
  alert: { title: 'Alerts', rate: 200 / 3600, priority: 0 },
  reading: { title: 'Readings', rate: basin.clusterNodes * basin.readingBytes / basin.sampleSeconds, priority: 1 },
  image: { title: 'Images', rate: basin.imageBytes / 60, priority: 2 },
};

export const overflowPolicies = { newest: 'Drop newest when full', oldest: 'Drop oldest when full', images: 'Evict images first' };
export const drainOrders = { fifo: 'First in, first out', priority: 'Alerts, then readings, then images' };

export function outagePlan({ outageHours = 12, spoolMb = 64, linkKbps = 256, overflow = 'newest', order = 'priority' } = {}) {
  if (!Number.isFinite(outageHours) || !Object.hasOwn(overflowPolicies, overflow) || !Object.hasOwn(drainOrders, order)) {
    throw new RangeError('Use a finite outage duration and a defined queue policy.');
  }
  const seconds = Math.max(0, outageHours) * 3600;
  const capacity = Math.max(0, spoolMb) * 1e6;
  const classes = Object.entries(spoolClasses);
  const totalRate = classes.reduce((sum, [, entry]) => sum + entry.rate, 0);
  const arrived = Object.fromEntries(classes.map(([id, entry]) => [id, entry.rate * seconds]));
  const totalArrived = totalRate * seconds;
  const excess = Math.max(0, totalArrived - capacity);
  const fillSeconds = totalRate > 0 && capacity < totalArrived ? capacity / totalRate : null;
  let lost;
  if (overflow === 'images') {
    const imageLoss = Math.min(arrived.image, excess);
    const remaining = excess - imageLoss;
    const readingLoss = Math.min(arrived.reading, remaining);
    lost = { image: imageLoss, reading: readingLoss, alert: Math.min(arrived.alert, remaining - readingLoss) };
  } else {
    // A constant mix means each class loses the same fraction under newest or oldest.
    const fraction = totalArrived > 0 ? excess / totalArrived : 0;
    lost = Object.fromEntries(classes.map(([id]) => [id, arrived[id] * fraction]));
  }
  const stored = Object.fromEntries(classes.map(([id]) => [id, arrived[id] - lost[id]]));
  const storedBytes = Object.values(stored).reduce((sum, value) => sum + value, 0);
  const service = kbpsToBytesPerSecond(linkKbps);
  const spare = service - totalRate;
  const drainSeconds = storedBytes === 0 ? 0 : spare > 0 ? storedBytes / spare : null;
  let urgentSeconds;
  if (stored.alert + stored.reading === 0) urgentSeconds = 0;
  else if (service <= 0) urgentSeconds = null;
  else if (order === 'fifo') {
    // The last outage reading waits behind the whole stored backlog.
    urgentSeconds = storedBytes / service;
  } else {
    const urgentRate = spoolClasses.alert.rate + spoolClasses.reading.rate;
    urgentSeconds = service > urgentRate ? (stored.alert + stored.reading) / (service - urgentRate) : null;
  }
  const end = Math.max(1, Math.ceil((seconds + (drainSeconds ?? 12 * 3600)) / 3600));
  const refillSeconds = spare < 0 ? (capacity - storedBytes) / -spare : null;
  const transitions = [
    0, seconds, fillSeconds, end * 3600,
    drainSeconds === null ? null : seconds + drainSeconds,
    refillSeconds === null ? null : seconds + refillSeconds,
  ];
  const moments = [...new Set(transitions.filter(t => t !== null && t <= end * 3600))].sort((a, b) => a - b);
  const samples = moments.map(t => {
    let backlog;
    if (t <= seconds) backlog = Math.min(capacity, totalRate * t);
    else {
      const after = t - seconds;
      backlog = spare > 0 ? Math.max(0, storedBytes - spare * after) : Math.min(capacity, storedBytes - spare * after);
    }
    return { hour: t / 3600, backlog };
  });
  const retainedWindows = Object.fromEntries(classes.map(([id, entry]) => {
    const retainedSeconds = Math.min(seconds, stored[id] / entry.rate);
    if (retainedSeconds <= 0) return [id, null];
    const start = overflow === 'newest' ? 0 : seconds - retainedSeconds;
    return [id, [start / 3600, (start + retainedSeconds) / 3600]];
  }));
  return {
    totalRate, arrived, lost, stored, storedBytes, capacity, fillSeconds, retainedWindows,
    lostBytes: Object.values(lost).reduce((sum, value) => sum + value, 0),
    service, spare, drainSeconds, urgentSeconds, samples, end,
  };
}

// ---------------------------------------------------------------------------
// Reconciliation: two replicas of the N07 record edited during a partition.
export const baseRecord = { offset: 0, flags: ['icing'], count: 10_000, note: 'Installed 2026-04-02' };

// Times are true minutes after 08:00. The gateway stamps its edits with its own skewed clock.
export const partitionScript = [
  { replica: 'gateway', minute: 10, field: 'offset', value: 12, label: 'Technician measures offset +12 mm against the staff gauge', kind: 'observation' },
  { replica: 'cloud', minute: 40, field: 'flags', add: 'turbidity-spike', label: 'Analyst flags a turbidity spike' },
  { replica: 'cloud', minute: 50, field: 'flags', add: 'icing', label: 'Frost forecast re-asserts the icing flag' },
  { replica: 'cloud', minute: 65, field: 'offset', value: 9, label: 'Analyst estimates offset +9 mm from a neighbouring node', kind: 'estimate' },
  { replica: 'gateway', minute: 90, field: 'flags', remove: 'icing', add: 'sensor-cleaned', label: 'Technician clears ice and cleans the sensor' },
  { replica: 'gateway', minute: 95, field: 'count', increment: 360, label: 'Gateway ingested 360 readings' },
  { replica: 'cloud', minute: 100, field: 'count', increment: 40, label: 'Cloud ingested 40 readings by satellite fallback' },
];

export const mergeStrategies = {
  'record-lww': 'Whole record, last writer wins',
  'field-lww': 'Each field, last writer wins',
  'version-vector': 'Detect conflicts with version vectors',
  crdt: 'CRDT types with a domain rule',
};

function replay(replica, skewMinutes, until = Infinity) {
  const state = { offset: baseRecord.offset, flags: new Set(baseRecord.flags), count: 0, stamps: {}, last: -Infinity, edits: 0 };
  const tags = new Map(baseRecord.flags.map(flag => [flag, new Set([`base:${flag}`])]));
  const removed = new Set();
  for (const [index, op] of partitionScript.entries()) {
    if (op.replica !== replica || op.minute > until) continue;
    const stamp = op.minute + (replica === 'gateway' ? skewMinutes : 0);
    state.edits += 1;
    state.last = Math.max(state.last, stamp);
    if (op.field === 'offset') {
      state.offset = op.value;
      state.offsetSource = op.kind;
    }
    if (op.field === 'count') state.count += op.increment;
    if (op.field === 'flags') {
      if (op.remove) {
        state.flags.delete(op.remove);
        for (const tag of tags.get(op.remove) ?? []) removed.add(tag);
        tags.set(op.remove, new Set());
      }
      if (op.add) {
        state.flags.add(op.add);
        tags.set(op.add, new Set([...(tags.get(op.add) ?? []), `${replica}:${index}`]));
      }
    }
    state.stamps[op.field] = stamp;
  }
  return { ...state, tags, removed };
}

// One replica as it stands `minute` minutes after 08:00, before anything has crossed the link.
export const replicaAt = (replica, minute) => replay(replica, 0, minute);

export function reconcile({ strategy = 'crdt', skewMinutes = 0 } = {}) {
  if (!Object.hasOwn(mergeStrategies, strategy)) throw new RangeError('Choose a defined merge strategy.');
  const gateway = replay('gateway', skewMinutes);
  const cloud = replay('cloud', skewMinutes);
  const expected = { count: baseRecord.count + gateway.count + cloud.count, preservedFlags: ['icing', 'sensor-cleaned', 'turbidity-spike'] };
  const conflicts = [];
  let merged;
  const pick = (field, value) => (gateway.stamps[field] ?? -Infinity) >= (cloud.stamps[field] ?? -Infinity) ? value.gateway : value.cloud;
  if (strategy === 'record-lww') {
    const winner = gateway.last >= cloud.last ? gateway : cloud;
    merged = { offset: winner.offset, flags: [...winner.flags].sort(), count: baseRecord.count + winner.count, winner: winner === gateway ? 'gateway' : 'cloud' };
  } else if (strategy === 'field-lww') {
    merged = {
      offset: pick('offset', { gateway: gateway.offset, cloud: cloud.offset }),
      flags: [...pick('flags', { gateway: gateway.flags, cloud: cloud.flags })].sort(),
      count: baseRecord.count + pick('count', { gateway: gateway.count, cloud: cloud.count }),
    };
  } else if (strategy === 'version-vector') {
    // Both replicas changed each field since the shared base, so every changed field is concurrent.
    for (const field of ['offset', 'flags', 'count']) {
      if (gateway.stamps[field] !== undefined && cloud.stamps[field] !== undefined) conflicts.push(field);
    }
    merged = { offset: null, flags: null, count: null, held: conflicts };
  } else {
    // Counter: per-replica increments add. Flags: add-wins observed-remove set.
    // Offset: multi-value register resolved by a domain rule that prefers field observations.
    const flags = new Set();
    for (const replica of [gateway, cloud]) {
      for (const [flag, flagTags] of replica.tags) {
        const removedElsewhere = [...flagTags].filter(tag => gateway.removed.has(tag) || cloud.removed.has(tag));
        if (flagTags.size > removedElsewhere.length) flags.add(flag);
      }
    }
    const values = [gateway.offset, cloud.offset].filter((value, index, all) => all.indexOf(value) === index);
    if (values.length > 1) conflicts.push('offset');
    const observed = [gateway, cloud].find(replica => replica.offsetSource === 'observation');
    merged = { offset: observed?.offset ?? values[0], offsetSiblings: values, flags: [...flags].sort(), count: baseRecord.count + gateway.count + cloud.count };
  }
  const count = merged.count;
  return {
    strategy, gateway, cloud, merged, conflicts, expected,
    countError: count === null ? null : count - expected.count,
    lostFlags: merged.flags ? expected.preservedFlags.filter(flag => !merged.flags.includes(flag)) : [],
    converged: strategy !== 'version-vector',
  };
}

// ---------------------------------------------------------------------------
// Availability and NTP helpers used by worked examples and tests.
export function availability(mtbfHours, mttrHours) {
  const totalHours = mtbfHours + mttrHours;
  if (!Number.isFinite(totalHours) || !(mtbfHours >= 0 && mttrHours >= 0 && totalHours > 0)) {
    throw new RangeError('Use nonnegative times with a positive total.');
  }
  return mtbfHours / totalHours;
}

export function ntpOffset({ t1, t2, t3, t4 }) {
  return { offset: ((t2 - t1) + (t3 - t4)) / 2, delay: (t4 - t1) - (t3 - t2) };
}

export function drainSeconds(backlogBytes, linkKbps, arrivalBytesPerSecond) {
  const spare = kbpsToBytesPerSecond(linkKbps) - arrivalBytesPerSecond;
  return spare > 0 ? backlogBytes / spare : null;
}
