// Small calculations behind the ethics labs. None of them scores a person or an ethical choice.

/** What makes each source apply to one engineer. The reason owed to affected people never depends on a rule. */
export function applicableSources({ agreement, member, registrant }) {
  return { reason: true, code: agreement || member, law: registrant };
}

export const procurementSteps = ['criteria', 'shortlist', 'scoring', 'award'];
/** State of each purchasing step when an independent person takes over at `start`. Earlier steps stay influenced unless redone, and later ones inherit them. */
export function influenceChain(start, redo) {
  const clean = start === 0 || redo;
  return procurementSteps.map((name, index) => ({ name, by: index < start && !redo ? 'conflicted' : 'independent', influenced: !clean }));
}

/** Counts and rates once some of the unresolved runs have been settled. */
export function runCounts({ passes, unresolved, laterPasses, laterFailures }) {
  const failures = Math.min(laterFailures, unresolved);
  const added = Math.min(laterPasses, unresolved - failures);
  const open = unresolved - failures - added;
  const passed = passes + added;
  const attempted = passes + unresolved;
  return { attempted, passed, failures, open, classified: passed + failures, rate: passed / (passed + failures), lowest: passed / attempted, highest: (passed + open) / attempted };
}

/** Notices under GDPR articles 33 and 34, leaving out the exceptions in article 34(3). `risk` is none, some or high. */
export function breachNotices({ risk, hours }) {
  return { regulator: risk !== 'none', people: risk === 'high', late: risk !== 'none' && hours > 72 };
}

/** Sixty invented appointments: east and north position in kilometres, and week. Half of them fall in one town, and every week mixes town and countryside. */
export const appointments = Array.from({ length: 60 }, (_, k) => {
  const mix = seed => { const v = Math.sin((k + 1) * seed) * 43758.5453; return v - Math.floor(v); };
  const town = k % 2 === 0;
  return { x: town ? 4 + mix(12.9898) * 4 : mix(12.9898) * 12, y: town ? 2 + mix(78.233) * 3 : mix(78.233) * 8, week: Math.floor(((k + 36) % 60) / 15) };
});

/** Counts by square area over the first `weeks` weeks, with counts below `least` held back. */
export function areaCounts({ size, weeks, least }) {
  const used = appointments.filter(visit => visit.week < weeks);
  const cells = [];
  for (let row = 0; row < 8 / size; row++) for (let col = 0; col < 12 / size; col++) {
    const count = used.filter(({ x, y }) => Math.floor(x / size) === col && Math.floor(y / size) === row).length;
    cells.push({ col, row, count, shown: count >= least });
  }
  const shown = cells.filter(cell => cell.shown && cell.count > 0);
  return { cells, total: used.length, visible: shown.reduce((sum, cell) => sum + cell.count, 0), alone: shown.filter(cell => cell.count === 1).length, smallest: shown.length ? Math.min(...shown.map(cell => cell.count)) : null };
}

/** Electricity in gigajoules up to a year, and the year at which replacing the lockers catches up with repairing them. */
export function lockerEnergy({ repairSite, replaceSite, repairUpstream, replaceUpstream }) {
  const extra = replaceUpstream - repairUpstream;
  const saving = repairSite - replaceSite;
  return {
    repair: year => repairUpstream + repairSite * year,
    replace: year => replaceUpstream + replaceSite * year,
    level: extra === 0 && saving === 0 ? 'always' : saving !== 0 && extra / saving >= 0 ? extra / saving : null,
  };
}

/** Observed error rate with its 95% Wilson score interval. */
export function errorRate(errors, checked) {
  const z = 1.959964;
  const p = errors / checked;
  const centre = (p + z * z / (2 * checked)) / (1 + z * z / checked);
  const half = z * Math.sqrt(p * (1 - p) / checked + z * z / (4 * checked * checked)) / (1 + z * z / checked);
  return { p, low: Math.max(0, centre - half), high: Math.min(1, centre + half) };
}
