/** The part of the station graph that the evidence query reads. */
export const evidenceFacts = [
  ['R-17', 'concerns', 'Pump17'], ['R-17', 'minimumFlow', 0.40], ['R-17', 'condition', 'clean filter'],
  ['Pump17', 'hasTest', 'Test17'], ['Pump17', 'hasTest', 'Test17Clogged'], ['Pump17', 'hasSimulation', 'Sim17'],
  ['Test17', 'flow', 0.43], ['Test17', 'condition', 'clean filter'], ['Test17', 'hasReport', 'Report17'],
  ['Test17Clogged', 'flow', 0.43], ['Test17Clogged', 'condition', 'clogged filter'], ['Sim17', 'flow', 0.46],
];

const isVariable = term => typeof term === 'string' && term.startsWith('?');

/** Extends each row with every fact that fits the pattern. A variable that already has a value must keep it. */
export function matchPattern(facts, rows, pattern) {
  return rows.flatMap(row => facts.flatMap(fact => {
    const next = { ...row };
    const fits = pattern.every((term, index) => {
      if (!isVariable(term)) return term === fact[index];
      if (!Object.hasOwn(next, term)) next[term] = fact[index];
      return next[term] === fact[index];
    });
    return fits ? [next] : [];
  }));
}

/** Rows after each of the five steps of the evidence query. */
export function evidenceQuery({ minimum = 0.40, sameCondition = true, reportLinked = true } = {}) {
  const facts = evidenceFacts.filter(([, relation]) => reportLinked || relation !== 'hasReport')
    .map(fact => fact[1] === 'minimumFlow' ? [fact[0], fact[1], minimum] : fact);
  const match = (rows, ...patterns) => patterns.reduce((found, pattern) => matchPattern(facts, found, pattern), rows);
  const pumps = match([{}], ['R-17', 'concerns', '?pump']);
  const runs = match(pumps, ['?pump', 'hasTest', '?run']);
  const conditions = sameCondition ? match(runs, ['R-17', 'condition', '?condition'], ['?run', 'condition', '?condition']) : runs;
  const flows = match(conditions, ['R-17', 'minimumFlow', '?minimum'], ['?run', 'flow', '?flow']).filter(row => row['?flow'] >= row['?minimum']);
  const reports = flows.flatMap(row => {
    const linked = match([row], ['?run', 'hasReport', '?report']);
    return linked.length ? linked : [row];
  });
  return [pumps, runs, conditions, flows, reports];
}

/** Links followed from one starting record when nothing is shared, and the records read to find that start. */
export function expansionWork({ pumps, tests, reports, records = 40, indexed = true }) {
  const levels = [pumps, pumps * tests, pumps * tests * reports];
  return { levels, visits: levels.reduce((sum, count) => sum + count, 0), paths: levels[2], recordsRead: indexed ? 1 : records };
}
