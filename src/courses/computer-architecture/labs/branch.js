// Dynamic branch predictors on synthetic branch streams.
// Assumptions: predictor tables have 16 entries and the fixture branches use different table slots, so there is no
// aliasing; two-bit counters start weakly taken, the one-bit predictor starts at taken; branch frequency is fixed.

export const branchFrequency = 0.2;
export const counterNames = ['SN', 'WN', 'WT', 'ST'];
export const tableSize = 16;
export const historyBits = 2;

const repeat = (pattern, times) => Array.from({ length: times }, () => pattern).flat();
const events = (pc, outcomes) => outcomes.map((taken) => ({ pc, taken }));

// An outcome sequence in which branch B repeats whatever branch A just did.
const guardOutcomes = [1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1];
const correlated = guardOutcomes.flatMap((taken) => [{ pc: 0x10, taken: !!taken }, { pc: 0x20, taken: !!taken }]);

export const patterns = {
  nested: { title: 'Loop branch, 4 taken then 1 not taken', events: events(0x40, repeat([1, 1, 1, 1, 0], 5).map(Boolean)) },
  alternating: { title: 'Alternating taken and not taken', events: events(0x40, repeat([1, 0], 12).map(Boolean)) },
  correlated: { title: 'Two correlated branches', events: correlated },
  warmup: { title: 'Long loop, 9 taken then 1 not taken', events: events(0x40, repeat([1, 1, 1, 1, 1, 1, 1, 1, 1, 0], 3).map(Boolean)) },
};

export const predictors = {
  taken: 'Always taken',
  onebit: '1-bit bimodal',
  twobit: '2-bit saturating',
  gshare: '2-bit with global history (gshare)',
};

const slot = (pc) => (pc >> 2) % tableSize;

function bump(counter, taken) {
  return taken ? Math.min(3, counter + 1) : Math.max(0, counter - 1);
}

/**
 * Run one predictor over a stream. Each step records the prediction, the state before and after, and the outcome.
 * `state` is the counter value 0..3 for two-bit predictors and 0 or 1 for the one-bit predictor.
 */
export function runPredictor(kind, stream) {
  const bimodal = new Array(tableSize).fill(kind === 'onebit' ? 1 : 2);
  const global = new Array(tableSize).fill(2);
  let history = 0;
  const steps = [];
  let correct = 0;
  for (const [index, { pc, taken }] of stream.entries()) {
    let predicted;
    let before;
    let after;
    let entry;
    if (kind === 'taken') {
      predicted = true; before = after = 3; entry = 'none';
    } else if (kind === 'onebit') {
      entry = slot(pc);
      before = bimodal[entry]; predicted = before === 1;
      bimodal[entry] = taken ? 1 : 0; after = bimodal[entry];
    } else if (kind === 'twobit') {
      entry = slot(pc);
      before = bimodal[entry]; predicted = before >= 2;
      bimodal[entry] = bump(before, taken); after = bimodal[entry];
    } else {
      entry = ((pc >> 2) ^ history) % tableSize;
      before = global[entry]; predicted = before >= 2;
      global[entry] = bump(before, taken); after = global[entry];
      history = ((history << 1) | (taken ? 1 : 0)) & ((1 << historyBits) - 1);
    }
    if (predicted === taken) correct += 1;
    steps.push({ event: index + 1, pc, taken, predicted, before, after, correct: predicted === taken, entry, accuracy: correct / (index + 1) });
  }
  return { steps, correct, total: stream.length, accuracy: stream.length ? correct / stream.length : 0 };
}

/** Added cycles per instruction caused by mispredicted branches. */
export function addedBranchCpi(accuracy, penaltyCycles, frequency = branchFrequency) {
  return frequency * (1 - accuracy) * penaltyCycles;
}

export function stateLabel(kind, value) {
  if (kind === 'taken') return 'Always taken';
  if (kind === 'onebit') return value === 1 ? 'Predict taken' : 'Predict not taken';
  return counterNames[value];
}
