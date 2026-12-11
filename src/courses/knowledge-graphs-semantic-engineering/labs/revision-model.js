const active = (edge, day) => edge.from <= day && day < edge.until;

const relationships = [
  { subject: 'R-17', predicate: 'testedBy', object: 'T1', from: 1, until: 5, logged: 1, source: 'Test register v1' },
  { subject: 'R-17', predicate: 'testedBy', object: 'T2', from: 1, until: 5, logged: 1, source: 'Test register v1' },
  { subject: 'T1', predicate: 'hasReport', object: 'D1', from: 1, until: 3, logged: 1, source: 'Report ledger v1' },
  { subject: 'T1', predicate: 'hasReport', object: 'D2', from: 3, until: 5, logged: 4, source: 'Report ledger v2' },
  { subject: 'T2', predicate: 'hasReport', object: 'D1', from: 1, until: 5, logged: 1, source: 'Report ledger v1' },
];
const cycleEdge = { subject: 'D1', predicate: 'seeAlso', object: 'R-17', from: 1, until: 5, logged: 1, source: 'Reference index' };

export const revisionDefaults = { day: 2, depth: 2, query: 'reports', inventory: 'missing' };

export function revisionPaths(options = {}) {
  const day = [1, 2, 3, 4].includes(options?.day) ? options.day : revisionDefaults.day;
  const depth = [1, 2, 3].includes(options?.depth) ? options.depth : revisionDefaults.depth;
  const inScope = relationships.filter(edge => active(edge, day));
  if (options?.cycle === true) inScope.push(cycleEdge);

  const walks = [];
  let frontier = [[]];
  // Preserve paths with the same endpoint and stop after the fixed depth.
  for (let hop = 0; hop < depth && frontier.length; hop += 1) {
    frontier = frontier.flatMap(path => {
      const endpoint = path.at(-1)?.object ?? 'R-17';
      return inScope.filter(edge => edge.subject === endpoint).map(edge => [...path, edge]);
    });
    walks.push(...frontier);
  }
  const tests = walks.filter(path => path.length === 1).map(path => path[0]);
  const reports = walks.filter(path => path.at(-1).predicate === 'hasReport');
  return {
    day,
    edges: inScope,
    walks,
    tests,
    reports,
    distinctReports: [...new Set(reports.map(path => path.at(-1).object))].sort(),
  };
}

const weights = { name: 30, station: 20, model: 40, serial: 10 };

export function candidateScore(cues) {
  return Object.entries(weights).reduce((sum, [cue, weight]) => sum + (cues?.[cue] === true ? weight : 0), 0) / 100;
}

export function identityView(inventory, requested) {
  const evidence = ['same', 'conflicting'].includes(inventory) ? inventory : 'missing';
  const canConfirm = evidence === 'same';
  const confirmed = canConfirm && requested === true;
  const sourceIds = ['REG-A', 'REG-B'];
  const assetKeys = { missing: [null, null], same: ['NS-044', 'NS-044'], conflicting: ['NS-044', 'NS-052'] }[evidence];
  const candidates = sourceIds.map((source, index) => ({
    source, asset: ['Pump17', 'Pump22'][index], label: 'North pump', assetKey: assetKeys[index],
  }));
  return {
    confirmed,
    canConfirm,
    candidates,
    rows: confirmed
      ? [{ asset: 'Pump17', sourceIds }]
      : candidates.map(({ source, asset }) => ({ asset, sourceIds: [source] })),
    explanation: confirmed
      ? 'The verified shared inventory key supports one asset. Both source rows remain available.'
      : {
        missing: 'The shared name alone leaves identity unresolved.',
        same: 'The same verified asset key permits confirmation. Source rows are still separate.',
        conflicting: 'Conflicting verified keys identify two assets under the inventory contract.',
      }[evidence],
  };
}
