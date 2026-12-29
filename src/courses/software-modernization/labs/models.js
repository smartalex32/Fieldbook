// Small models behind the labs. All cases belong to the invented Harbour Workshop.

/** Where a fee travels and which source shows the link. Tracing sees calls that happen in daytime. */
export const flows = [
  { from: 'calculator', to: 'booking', sources: ['code', 'trace'] },
  { from: 'calculator', to: 'console', sources: ['trace'] },
  { from: 'booking', to: 'ledger', sources: ['code', 'trace'] },
  { from: 'console', to: 'ledger', sources: ['trace'] },
  { from: 'ledger', to: 'report', sources: ['schedule'] },
];

/** Every part that a changed value can reach along the links that are known. */
export function reached(start, sources) {
  const found = new Set([start]);
  for (let size = 0; size !== found.size;) {
    size = found.size;
    for (const flow of flows) if (found.has(flow.from) && flow.sources.some(source => sources.includes(source))) found.add(flow.to);
  }
  found.delete(start);
  return [...found];
}

export const breakEven = (cost, saving) => Math.ceil(cost / saving);

/** Answers of the agreed service and of candidates with one planted fault. */
export const savedCases = {
  neighbour: { label: 'fee 12.344', agreed: '12.34' },
  tie: { label: 'fee 12.345', agreed: '12.35' },
  missing: { label: 'no notice field', agreed: '7 days' },
  zero: { label: 'notice 0', agreed: '0 days' },
  text: { label: 'notice "0"', agreed: 'refused' },
  retry: { label: 'K17 sent twice', agreed: '1 loan' },
};
export const plantedFaults = {
  rounding: { label: 'Rounds a tie to the even cent', wrong: { tie: '12.34' } },
  zero: { label: 'Turns 0 days into 7', wrong: { zero: '7 days' } },
  text: { label: 'Accepts text as a number', wrong: { text: '0 days' } },
  retry: { label: 'Stores a repeated loan again', wrong: { retry: '2 loans' } },
};
export const candidateAnswer = (caseId, faultId) => plantedFaults[faultId].wrong[caseId] ?? savedCases[caseId].agreed;
export const faultsCaught = cases => Object.keys(plantedFaults)
  .filter(fault => cases.some(id => candidateAnswer(id, fault) !== savedCases[id].agreed));

/** Which application each caller reaches. The month-end job never passes the router. */
export function routeTraffic(quotes, movedSaves) {
  return [
    { name: 'training desk', task: 'quote', next: quotes !== 'none' },
    { name: 'main desk', task: 'quote', next: quotes === 'all' },
    { name: 'both desks', task: 'save', next: movedSaves, writes: true },
    { name: 'month-end job', task: 'save', next: false, writes: true, direct: true },
  ];
}
export const writersOf = traffic => new Set(traffic.filter(row => row.writes).map(row => row.next)).size;

/** Versions in use at each step of a rollout. The strict old client refuses the field that version 2 adds. */
export function rolloutStep(first, step) {
  const lead = [['old'], ['old', 'new'], ['new'], ['new'], ['new']][step];
  const follow = [['old'], ['old'], ['old'], ['old', 'new'], ['new']][step];
  return first === 'service' ? { service: lead, client: follow } : { service: follow, client: lead };
}
export const pairWorks = (client, service, adapter) => client === 'new' || service === 'old' || adapter;

/** Exact value of a double as [digits, decimals], so that ties can be recognised. */
function exactDouble(value) {
  const [whole, part] = value.toFixed(60).split('.');
  return { units: BigInt(whole + part), scale: 60 };
}

/** Rounds an amount given in thousandths to cents, either from its decimal text or from the stored double. */
export function roundFee(thousandths, rule, reading = 'text') {
  const { units, scale } = reading === 'text' ? { units: BigInt(thousandths), scale: 3 } : exactDouble(thousandths / 1000);
  const cent = 10n ** BigInt(scale - 2);
  const low = units / cent;
  const twice = (units % cent) * 2n;
  const up = twice > cent || (twice === cent && (rule === 'up' || low % 2n === 1n));
  const cents = Number(low + (up ? 1n : 0n));
  return { cents, tie: twice === cent, text: (cents / 100).toFixed(2) };
}

export const noticePayloads = {
  missing: { label: 'no field', value: undefined, agreed: 7 },
  null: { label: 'null', value: null, agreed: 7 },
  zero: { label: '0', value: 0, agreed: 0 },
  three: { label: '3', value: 3, agreed: 3 },
  high: { label: '31', value: 31, agreed: 'invalid' },
  text: { label: '"0"', value: '0', agreed: 'invalid' },
};
export function noticeAnswer(value, operator, checked) {
  if (checked && value !== null && value !== undefined && !(Number.isInteger(value) && value >= 0 && value <= 30)) return 'invalid';
  return operator === '||' ? value || 7 : value ?? 7;
}

/** How Node.js answers the three callers of the notice package. Only a map can send require and import to different files. */
export function openDoor(caller, { files, map, node }) {
  if (caller === 'rules') return map === 'main' ? { ok: false, note: 'path not listed' } : { ok: true, note: 'inner file' };
  const only = files === 'both' ? caller === 'require' || map === 'none' ? 'cjs' : 'mjs' : files;
  if (caller === 'require' && only === 'mjs') {
    return node === '18' ? { ok: false, note: 'cannot require .mjs' } : { ok: true, note: 'loads the .mjs file' };
  }
  return { ok: true, note: `loads the .${only} file` };
}

export const operations = ['K41', 'K42', 'K43'];
/** Copies of each loan in the final ledger. A repeat under its own number is recognised, a new number is not. */
export function finalLedger({ restored, k43Saved, actions }) {
  return operations.map(id => {
    const present = !restored && (id !== 'K43' || k43Saved) ? 1 : 0;
    const action = actions[id];
    return { id, copies: action === 'same' ? 1 : action === 'new' ? present + 1 : present, underOwnNumber: present > 0 || action === 'same' };
  });
}
export const ledgerOk = rows => rows.every(row => row.copies === 1 && row.underOwnNumber);

/** Days on which someone still uses the old route. */
export const routeUsers = [
  { name: 'branch desk', days: [6, 27, 48] },
  { name: 'month-end report', days: [30, 60] },
];
export const usersSeen = (start, length) => routeUsers.filter(user => user.days.some(day => day >= start && day < start + length));
