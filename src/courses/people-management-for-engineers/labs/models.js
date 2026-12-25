// Small calculations behind the people-management labs. They describe work, time and records, never people.

/** The first kind of help, from three facts about the task. A blocked tool comes first, because no advice opens it. */
export function firstHelp({ blocked, fixedRule, seen }) {
  if (blocked) return 'access';
  if (fixedRule) return 'tell';
  return seen ? 'ask' : 'show';
}

/** When a problem that comes up on working day `day` is talked about. Meetings fall every `gap` days from day 0. */
export function nextTalk({ gap, day, needed, early }) {
  const meeting = Math.ceil(day / gap) * gap;
  const talk = early && meeting > day ? day : meeting;
  return { meeting, talk, wait: talk - day, deadline: day + needed, late: talk > day + needed };
}

/** Who settles a request under Alder's agreement, and whether it can move while the lead is away. */
export function requestRoute(request, leadAway) {
  const owner = { layout: 'Jules', path: 'Inez', check: 'Inez', hours: 'Mira' }[request];
  return { owner, proposes: request === 'path', waits: owner === 'Inez' && leadAway };
}

export const shifts = [{ name: 'early', from: 6, to: 14, people: 5 }, { name: 'late', from: 14, to: 22, people: 4 }, { name: 'night', from: 22, to: 30, people: 3 }];
/** People who can attend at least one of the one-hour reviews, by shift. Hours run from 6 to 30, so 26 is 02:00. */
export function reviewAccess(hours, written) {
  const rows = shifts.map(shift => ({ ...shift, attends: hours.some(hour => hour >= shift.from && hour + 1 <= shift.to) }));
  const count = test => rows.filter(test).reduce((sum, row) => sum + row.people, 0);
  return { rows, total: count(() => true), attend: count(row => row.attends), take: written ? count(() => true) : count(row => row.attends) };
}

/** Rating of one answer against the lesson's three anchors. `null` means the record cannot be rated. */
export function anchorRating({ fresh, second, stop, complete }) {
  if (!complete) return null;
  if (fresh && second && stop) return 3;
  return fresh || second || stop ? 2 : 1;
}

/** Can the practice on working day `practice` show the skill? Day 1 is the first day at work, and `latest` is the last day to ask for the account. */
export function firstPractice({ requested, takes, practice, linkWorks }) {
  const ready = 1 - requested + takes;
  return { ready, latest: practice - takes, observed: ready > practice ? 'nothing' : linkWorks ? 'skill' : 'asking' };
}

/** Questions answered before the next shift decides. */
export function questionsRead({ questions, minutesEach, before, readFirst }) {
  const answered = readFirst ? Math.min(questions, Math.floor(before / minutesEach)) : 0;
  return { answered, left: questions - answered, needed: questions * minutesEach };
}

/** Twelve invented handoffs. `missing` has no link, and `obstacle` has a recorded reason. */
export const handoffLog = [0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0].map((missing, k) => ({ missing: missing === 1, obstacle: k === 2 }));
export function sampleWindow(start, length) {
  const share = from => handoffLog.slice(from, from + length).filter(item => item.missing).length / length;
  const every = Array.from({ length: handoffLog.length - length + 1 }, (_, k) => share(k));
  const from = Math.min(start, every.length - 1);
  return { from, every, share: every[from], whole: handoffLog.filter(item => item.missing).length / handoffLog.length, low: Math.min(...every), high: Math.max(...every) };
}

/** What the Alder records say about a claim on a given day: yes, no or open. */
export function claimOnDay(claim, day) {
  if (claim === 'a-absent') return day >= 3 ? 'yes' : 'open';
  if (claim === 'b-absent') return day >= 5 ? 'yes' : 'open';
  if (claim === 'b-checked') return day >= 6 ? 'yes' : 'open';
  if (claim === 'b-skipped') return day >= 6 ? 'no' : 'open';
  return 'open';
}
