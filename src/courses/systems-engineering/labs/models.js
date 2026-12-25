export const outageTarget = 120;
export const returnOptions = [
  { id: 'direct', name: 'Direct posting', capacity: 0 },
  { id: 'kiosk', name: 'Kiosk storage', capacity: 150, recovery: 4, maintenance: 2 },
  { id: 'branch', name: 'Branch storage', capacity: 180, recovery: 2, maintenance: 5 },
];

export function rankReturnOptions(recoveryPercent, minimumCapacity = outageTarget, options = returnOptions) {
  if (!Number.isInteger(recoveryPercent) || recoveryPercent < 0 || recoveryPercent > 100) {
    throw new RangeError('Recovery weight must be a whole percentage from 0 to 100.');
  }
  if (!Number.isSafeInteger(minimumCapacity) || minimumCapacity < 1) {
    throw new RangeError('Required outage capacity must be a positive whole number.');
  }

  const results = options.map(option => {
    const eligible = option.capacity >= minimumCapacity;
    const points = eligible ? recoveryPercent * option.recovery + (100 - recoveryPercent) * option.maintenance : null;
    return { ...option, score: eligible ? points / 100 : null };
  });
  const bestScore = Math.max(...results.flatMap(({ score }) => score === null ? [] : [score]));
  const leaders = results.filter(({ score }) => score === bestScore).map(({ id }) => id);
  return { results, leaders };
}

export const latencyLimitTenths = 30;

export function classifyLatency(elapsedTenths, boundTenths) {
  if (![elapsedTenths, boundTenths, elapsedTenths + boundTenths]
    .every(value => Number.isSafeInteger(value) && value >= 0)) {
    throw new RangeError('Elapsed time and its bound must be non-negative whole tenths of a second.');
  }

  const lower = Math.max(0, elapsedTenths - boundTenths);
  const upper = elapsedTenths + boundTenths;
  if (upper <= latencyLimitTenths) return { lower, upper, status: 'Pass' };
  if (lower > latencyLimitTenths) return { lower, upper, status: 'Fail' };
  return { lower, upper, status: 'Inconclusive' };
}

/**
 * One return sent across the catalogue interface. `loss` is 'none', 'request' or 'reply' and affects the first try only.
 * Each step holds the message and the records on both sides after it. A retry with a new identifier looks like a new return.
 */
export function returnExchange({ loss = 'none', keepId = true }) {
  const posted = [];
  const steps = [];
  const send = (id, lost) => {
    const known = posted.includes(id);
    if (!lost && !known) posted.push(id);
    steps.push({ from: 'kiosk', id, lost, posted: [...posted], waiting: true });
    return known;
  };
  const reply = (id, lost, known = false) => steps.push({ from: 'catalogue', id, lost, known, posted: [...posted], waiting: lost });
  send('E17', loss === 'request');
  if (loss !== 'request') reply('E17', loss === 'reply');
  if (loss !== 'none') {
    const id = keepId ? 'E17' : 'E18';
    reply(id, false, send(id, false));
  }
  return steps;
}

/** How the exchange ends. A new identifier is luck, not safety, when the first request was the message that got lost. */
export function exchangeOutcome({ loss, keepId }) {
  if (loss === 'none') return 'first';
  if (keepId) return 'safe';
  return returnExchange({ loss, keepId }).at(-1).posted.length > 1 ? 'twice' : 'luck';
}

export const binCapacity = 150;

/** Bin that fills at a steady rate. Times are hours after the alert. Staff empty it `response` hours after the alert. */
export function binResponse({ rate, alertAt, response }) {
  if (!(rate > 0) || alertAt < 0 || alertAt > binCapacity || response < 0) throw new RangeError('Use a positive rate, an alert level inside the bin and a response time of zero or more.');
  const headroom = (binCapacity - alertAt) / rate;
  const closed = Math.max(0, response - headroom);
  return { headroom, closed, turnedAway: closed * rate, atArrival: Math.min(binCapacity, alertAt + rate * response) };
}
