/** Who has to say yes before a change to the Alder pilot goes live. Follows the pilot charter. */
export function approvalsFor({ scope, contract, staff, live, versions }) {
  return [
    ['Ruth', 'scope or schedule', scope],
    ['Leena', 'staff time', staff],
    ['Mara', 'technical entry', live || versions || scope || contract],
    ['Ivo', 'archive contract', contract],
    ['Nadia', 'going live', live],
  ].map(([name, what, needed]) => ({ name, what, needed: Boolean(needed) }));
}

/**
 * Backlog while a recorder catches up. Rates are readings per minute, and the backlog falls by the
 * difference between sending and arriving. `minutes` is Infinity when sending cannot keep up.
 */
export function catchUp({ backlog, sending, arriving }) {
  const net = sending - arriving;
  return { net, minutes: net > 0 ? backlog / net : Infinity };
}

/** Working days, counted from day 0, until a release packet is complete. */
export function packetReady({ versionDay, replay, rehearsal, together }) {
  const replayEnd = versionDay + replay;
  const rehearsalStart = together ? versionDay : replayEnd;
  const rehearsalEnd = rehearsalStart + rehearsal;
  return { replayEnd, rehearsalStart, rehearsalEnd, ready: Math.max(replayEnd, rehearsalEnd) };
}

/** Days of work to redo when a wrong turn is first seen at a checkpoint or at the end of the work. */
export function reworkDays({ wrongTurn, checkpoint, length }) {
  const seen = checkpoint >= wrongTurn && checkpoint < length ? checkpoint : length;
  return { seen, rework: Math.max(0, seen - wrongTurn) };
}

const expected = [['N15', 47], ['N16', 48], ['N17', 49], ['N18', 49], ['N19', 50]].map(([id, value]) => ({ id, value, unit: '%' }));
export const replayFaults = {
  none: rows => rows,
  lost: rows => rows.filter(({ id }) => id !== 'N18'),
  swapped: rows => rows.map(row => row.id === 'N18' ? { ...rows[2] } : row),
  unit: rows => rows.map(row => row.id === 'N17' ? { ...row, unit: 'share' } : row),
};

/** Runs the chosen comparison on five expected readings and what the archive received. */
export function compareReplay(fault, check) {
  const received = replayFaults[fault](expected);
  const same = (a, b) => a.id === b.id && a.value === b.value && a.unit === b.unit;
  const rows = expected.map(want => {
    const found = received.filter(({ id }) => id === want.id);
    return { want, found, matches: found.length === 1 && same(found[0], want) };
  });
  const passes = {
    count: received.length === expected.length,
    ids: rows.every(({ found }) => found.length === 1) && received.length === expected.length,
    fields: rows.every(({ matches }) => matches) && received.length === expected.length,
  }[check];
  const intact = rows.every(({ matches }) => matches) && received.length === expected.length;
  return { rows, received, passes, intact, fooled: passes && !intact };
}

/** Open exceptions at the end of each month. `life` is months until expiry, or null for no expiry. */
export function openExceptions({ perMonth, life, months = 12 }) {
  return Array.from({ length: months + 1 }, (_, month) => perMonth * (life === null ? month : Math.min(month, life)));
}

/** Hours spent over a year on each design when a branch costs `each` hours, against one direct upgrade. */
export function upkeepChoice({ branches, upgrade, low, high }) {
  const [a, b] = [Math.min(low, high), Math.max(low, high)];
  const even = branches ? upgrade / branches : Infinity;
  const verdict = a === b && b * branches === upgrade ? 'tie' : a * branches === upgrade || b * branches === upgrade ? 'edge' : b * branches < upgrade ? 'adapter' : a * branches > upgrade ? 'direct' : 'depends';
  return { low: a, high: b, even, verdict };
}
