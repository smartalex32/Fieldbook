export const testRuns = [
  { id: 'Test17', date: '3 May', flow: 0.43 },
  { id: 'Test18', date: '9 May', flow: 0.39 },
  { id: 'Test19', date: '12 May', flow: 0.41 },
];

/**
 * What is left of each result when it is stored on the pump, on a link to the procedure or on a run of its own.
 * A single property holds one value. Parallel links keep every value, but no other link can point to a link.
 */
export function storedResults(place, count) {
  const runs = testRuns.slice(0, count);
  return runs.map((run, index) => ({ ...run, kept: place !== 'pump' || index === runs.length - 1, citable: place === 'run' }));
}

const lines = [
  ['R-17', 'concerns', 'Pump17'],
  ['Pump17', 'hasTest', 'Test17'],
  ['Test17', 'type', 'TestRun'],
  ['Test17', 'flow', '0.43'],
  ['Test17', 'hasReport', 'Report17'],
  ['R-17', 'concerns', 'Pump17'],
];

/** The set of statements after some lines of the file. `quoted` writes Test17 as text where it is an object. */
export function readStatements(count, quoted = false) {
  const read = lines.slice(0, count).map(([subject, predicate, object]) => [subject, predicate, quoted && object === 'Test17' ? '"Test17"' : object]);
  const statements = [...new Map(read.map(statement => [statement.join(' '), statement])).values()];
  const reached = new Set(['R-17']);
  for (const place of reached) {
    for (const [subject, , object] of statements) if (subject === place) reached.add(object);
  }
  return { read, statements, repeated: read.length - statements.length, reachesReport: reached.has('Report17') };
}

export const fileLength = lines.length;
