import { activities, daySixRecords, statusDay } from '../content/case.js';
import { birchStatus } from '../content/status-model.js';

/** Largest gap between logger and reference over a day, and the largest gap the chosen checks would see. Kelvin. */
export function referenceChecks({ offset, drift, swing, checks, limit = 0.5 }) {
  const gap = hour => offset + drift * hour / 24 + swing * Math.sin(2 * Math.PI * hour / 8);
  const hours = Array.from({ length: checks }, (_, k) => k * 24 / checks);
  const every = Array.from({ length: 97 }, (_, k) => k / 4);
  const largest = list => Math.max(...list.map(hour => Math.abs(gap(hour))));
  const [seen, actual] = [largest(hours), largest(every)];
  return { gap, hours, seen, actual, passes: seen <= limit + 1e-9, sound: actual <= limit + 1e-9 };
}

/** Working-day boundaries for serial work. A partly used last day still counts as a day. */
export function effortToDays({ setup, configurations, each, perDay, inputDay }) {
  const effort = setup + configurations * each;
  const days = Math.ceil(effort / perDay - 1e-9);
  return { effort, days, start: inputDay, finish: inputDay + days, unused: days * perDay - effort };
}

/** Forward pass over the Birch network with other durations and an outside delivery that F waits for. */
export function handoffSchedule({ durations = {}, delivery = 0 }) {
  const byId = {};
  for (const { id, after, days } of activities) {
    const length = durations[id] ?? days;
    const start = Math.max(id === 'F' ? delivery : 0, ...after.map(parent => byId[parent].finish), 0);
    byId[id] = { id, after, start, finish: start + length };
  }
  const arrivals = [['firmware', byId.D.finish], ['fixture', byId.E.finish], ['delivery', delivery]];
  return { rows: Object.values(byId), finish: byId.G.finish, last: arrivals.filter(([, day]) => day === byId.F.start).map(([name]) => name) };
}

/** Day-6 forecast: A and B are finished, C has `remaining` days left, and the rest has not begun. */
export function statusForecast({ remaining, verify = 2, qualify = 2 }) {
  const c = statusDay + remaining;
  const d = statusDay + verify;
  const e = c + qualify;
  const f = Math.max(d, e);
  return { C: [2, c], D: [statusDay, d], E: [c, e], F: [f, f + 3], G: [f + 3, f + 4], finish: f + 4, last: d === e ? 'both' : d > e ? 'firmware' : 'fixture' };
}

/** Earned value on day 6 when accepted work earns its budget and open work earns `openCredit` of it. */
export function earnedValue({ accepted, openCredit = 0, spent }) {
  const { planned } = birchStatus();
  const earned = activities.reduce((sum, { id, budget }) => sum + (accepted.includes(id) ? budget : daySixRecords[id].actualStart !== null ? budget * openCredit : 0), 0);
  return { planned, earned, spent, sv: earned - planned, cv: earned - spent, spi: earned / planned, cpi: spent ? earned / spent : null };
}

/** Cost at completion when the remaining budget is earned at a chosen efficiency. Thousands of euros. */
export function costToFinish({ efficiency, extra = 0 }) {
  const { budget, earned, actual, toComplete } = birchStatus();
  const left = budget - earned;
  return { left, atEfficiency: actual + left / efficiency + extra, fromOwners: actual + toComplete + extra, impliedEfficiency: left / toComplete };
}

/** Showing work every `every` days. A wrong guess wastes, on average, half the days since the last look. */
export function feedbackCost({ length, every, showing, wrongGuesses }) {
  const shows = Math.ceil(length / every);
  const rework = wrongGuesses * every / 2;
  return { shows, showCost: shows * showing, rework, total: shows * showing + rework };
}

/** Which checks still hold the trial gate shut. Each name says what is true now, split into short lines for the drawing. */
export function gateState({ firmware, fixture, station, witness }) {
  const tested = (part, version) => version === 'v1' ? [part + ' v1', 'is tested'] : ['No test record', `for ${part.toLowerCase()} ${version}`];
  const items = [
    [tested('Firmware', firmware), firmware === 'v1', 'Firmware lead'],
    [tested('Fixture', fixture), fixture === 'v1', 'Fixture lead'],
    [station ? ['Station booked'] : ['No written', 'station booking'], station, 'Site owner'],
    [witness ? ['Witness confirmed'] : ['Witness has', 'not confirmed'], witness, 'Site owner'],
  ].map(([lines, ok, owner]) => ({ name: lines.join(' '), lines, ok, owner }));
  return { items, open: items.every(({ ok }) => ok), missing: items.filter(({ ok }) => !ok) };
}

/** Recovery choices on day 6. Costs are in thousands of euros. */
export function recoveryPlan({ station, stationCost, overtime, required = 12, ceiling = 54 }) {
  const { finish, last } = statusForecast({ remaining: 1, verify: overtime ? 1 : 2, qualify: station ? 1 : 2 });
  const cost = birchStatus().costAtCompletion + (station ? stationCost : 0) + (overtime ? 1 : 0);
  return { finish, last, cost, onTime: finish <= required, affordable: cost <= ceiling };
}
