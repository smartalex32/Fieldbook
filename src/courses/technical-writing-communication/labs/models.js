import { deadline, observationEnd } from '../content/parkline.js';

/** Words of a five-line note that a reader gets through before their time is up. */
export function readNote({ lines, actionAt, seconds, wordsPerMinute = 240 }) {
  const order = lines.filter(line => !line.action);
  order.splice(actionAt - 1, 0, lines.find(line => line.action));
  let budget = seconds * wordsPerMinute / 60;
  const read = order.map(line => {
    const share = Math.max(0, Math.min(1, budget / line.words));
    budget -= line.words;
    return { ...line, share };
  });
  const before = read.slice(0, actionAt).reduce((sum, line) => sum + line.words, 0);
  return { read, reached: read[actionAt - 1].share === 1, needed: before * 60 / wordsPerMinute };
}

/** One example run of the current design. The first list is invented, the second is run B1. */
export const eventTimes = { sent: [2, 6, 11, 17], logged: [9, 14, 22, 27] };

/** Verdict for one run under one reading of the requirement. */
export function judgeRun({ stop, count, limit = deadline }) {
  const times = eventTimes[stop];
  const judged = count === 'first' ? times[0] : count === 'average' ? times.reduce((sum, time) => sum + time, 0) / times.length : Math.max(...times);
  return { times, judged, passes: judged <= limit };
}

/**
 * One link, one message at a time. Outage readings wait from second 0, and live readings arrive at a steady gap.
 * Returns each send with its start and end in seconds.
 */
export function shareTheLink({ backlog, sendTime, liveEvery, first, until = 60 }) {
  const old = Array.from({ length: backlog }, (_, k) => ({ kind: 'old', ready: 0, name: k }));
  const live = Array.from({ length: Math.floor(until / liveEvery) + 1 }, (_, k) => ({ kind: 'live', ready: k * liveEvery, name: k }));
  const sends = [];
  for (let now = 0; now < until;) {
    const waiting = live[0]?.ready <= now;
    const next = old.length && (first === 'old' || !waiting) ? old.shift() : waiting ? live.shift() : null;
    if (!next) {
      if (!live.length) break;
      now = live[0].ready;
      continue;
    }
    sends.push({ ...next, from: now, to: now + sendTime });
    now += sendTime;
  }
  const done = sends.filter(send => send.to <= until);
  const recovered = done.filter(send => send.kind === 'old');
  const liveWaits = done.filter(send => send.kind === 'live').map(send => send.to - send.ready);
  const stuck = live.filter(item => item.ready + sendTime <= until).map(item => until - item.ready);
  return {
    sends, recovered: recovered.length === backlog ? recovered.at(-1).to : null,
    longestLive: Math.max(0, ...liveWaits, ...stuck),
  };
}

/** The average of run Q2 under four ways to treat the missing time. */
export function treatMissing(times, way) {
  const filled = way === 'zero' ? times.map(time => time ?? 0) : way === 'end' ? times.map(time => time ?? observationEnd) : times.filter(time => time !== null);
  return { filled, average: way === 'show' ? null : filled.reduce((sum, time) => sum + time, 0) / filled.length };
}

/** Verdict for one recorded time with an error bound and an inclusive limit. */
export function verdictFor({ time, bound, limit = deadline }) {
  const [low, high] = [time - bound, time + bound];
  return { low, high, verdict: high <= limit ? 'timely' : low > limit ? 'late' : 'unresolved' };
}

/** Every condition that keeps the pilot gate shut under proposal P-02. */
export function pilotGate({ slowest, liveDelay, liveLimit, bound, done, planned }) {
  const reasons = [];
  const recovery = verdictFor({ time: slowest, bound }).verdict;
  const live = verdictFor({ time: liveDelay, bound, limit: liveLimit }).verdict;
  if (recovery !== 'timely') reasons.push('recovery');
  if (live !== 'timely') reasons.push('live');
  if (done < planned) reasons.push('coverage');
  return { recovery, live, reasons, open: reasons.length === 0 };
}

/** Lowest true success rate that would still give `trials` successes in a row at least 5% of the time. */
export const lowestPlausible = trials => 0.05 ** (1 / trials);
