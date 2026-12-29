/** Rules for the duplicate scan: the correct one and two with a planted fault. */
export const scanRules = { correct: 'Keep first copies', unchecked: 'Ignore the check', stuck: 'Forget to move on' };

/** First copies of `records`, in arrival order. */
export const firstCopies = records => records.filter((value, index) => records.indexOf(value) === index);

/** State before each record is read: output, records left to read, and whether the invariant holds. */
export function traceScan(records, rule) {
  const output = [];
  const steps = [];
  let comparisons = 0;
  const capture = (index, message) => {
    const expected = firstCopies(records.slice(0, index));
    steps.push({ index, output: [...output], left: records.length - index, comparisons, holds: expected.join() === output.join(), message });
  };
  capture(0, 'Nothing has been read, so the output is empty. The rule holds before the first record.');
  for (let index = 0; index < records.length; index++) {
    const value = records[index];
    const at = output.indexOf(value);
    const checks = at < 0 ? output.length : at + 1;
    comparisons += checks;
    const repeat = at >= 0 && rule !== 'unchecked';
    if (!repeat) output.push(value);
    if (rule === 'stuck' && at >= 0) {
      for (let turn = 1; turn <= 3; turn++) {
        if (turn > 1) comparisons += checks;
        capture(index, `Turn ${turn} on the record at index ${index}: ${value} is a repeat, and the scan does not move on. The output stays correct but the work left never shrinks.`);
      }
      return steps;
    }
    capture(index + 1, `Read ${value}. ${at < 0 ? 'It is new, so add it to the output.' : repeat ? 'It is already in the output, so leave the output alone.' : 'It is already in the output, but this version adds it again.'}`);
  }
  return steps;
}

/** Longest window whose sum stays within `budget`, moving two ends to the right only. */
export function traceWindow(samples, budget) {
  const steps = [];
  let [left, sum, best] = [0, 0, [0, 0]];
  let moves = 0;
  const capture = (right, message) => steps.push({ left, right, sum, best: [...best], moves, message });
  capture(0, 'The window is empty, so its total is 0.');
  for (let right = 1; right <= samples.length; right++) {
    sum += samples[right - 1];
    moves++;
    capture(right, `Take in ${samples[right - 1]}. The total is ${sum}${sum > budget ? `, over the budget of ${budget}.` : '.'}`);
    while (sum > budget && left < right) {
      sum -= samples[left];
      left++;
      moves++;
      capture(right, `Let ${samples[left - 1]} go on the left. The total is ${sum}${sum > budget ? ', still over the budget.' : '.'}`);
    }
    if (right - left > best[1] - best[0]) {
      best = [left, right];
      steps.at(-1).best = [...best];
    }
  }
  return steps;
}

/** Longest window found by trying every start and end. */
export function longestWindow(samples, budget) {
  let best = 0;
  for (let l = 0; l < samples.length; l++) {
    for (let r = l + 1; r <= samples.length; r++) if (samples.slice(l, r).reduce((a, b) => a + b, 0) <= budget) best = Math.max(best, r - l);
  }
  return best;
}
