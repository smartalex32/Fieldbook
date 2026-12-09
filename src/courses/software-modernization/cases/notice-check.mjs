import earlier from './notice-baseline.cjs';
import { divergentNoticeDays, noticeDays } from './notice-candidate.ts';

const noticeFixtures = [
  { input: {}, expected: 7 },
  { input: { noticeDays: null }, expected: 7 },
  { input: { noticeDays: 0 }, expected: 0 },
  { input: { noticeDays: 4 }, expected: 4 },
  { input: { noticeDays: 30 }, expected: 30 },
  { input: { noticeDays: 31 }, expected: 'invalid' },
  { input: { noticeDays: '0' }, expected: 'invalid' },
  { input: { noticeDays: 1.5 }, expected: 'invalid' },
  { input: null, expected: 'invalid' },
  { input: [], expected: 'invalid' },
];

const suppliers = new Map([
  ['baseline', earlier.noticeDays],
  ['divergent', divergentNoticeDays],
  ['matching', noticeDays],
]);

const mode = process.argv[2];
const supplier = suppliers.get(mode);
if (!supplier) throw new Error('Choose baseline, divergent or matching');

const comparisons = noticeFixtures.map(({ input, expected }) => ({ input, expected, observed: supplier(input) }));
const mismatches = comparisons.filter(({ expected, observed }) => expected !== observed);
for (const { input, expected, observed } of mismatches) {
  console.log(JSON.stringify(input), 'expected', expected, 'observed', observed);
}
console.log(mode + ': ' + mismatches.length + ' mismatches in ' + comparisons.length + ' fixtures');
process.exitCode = mismatches.length ? 1 : 0;
