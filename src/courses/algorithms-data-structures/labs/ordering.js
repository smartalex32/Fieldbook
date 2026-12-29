export const orderFixtures = {
  mixed: [3, 3, 1, 5, 2, 4],
  instability: [3, 3, 1],
  sorted: [1, 2, 3, 3, 4, 5],
  reverse: [5, 4, 3, 3, 2, 1],
};

export function traceOrder(values, algorithm, target) {
  const records = values.map((key, index) => ({ key, tag: String.fromCharCode(65 + index) }));
  const steps = [];
  let comparisons = 0;
  let writes = 0;
  const record = (message, active = [], boundary, area) => {
    steps.push({ message, active, boundary, area, records: [...records], comparisons, writes });
  };

  if (algorithm === 'binary') {
    records.sort((a, b) => a.key - b.key);
    let lo = 0;
    let hi = records.length;
    record(`Start with the sorted range [${lo}, ${hi}).`, [], undefined, [lo, hi]);
    while (lo < hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      const { key } = records[mid];
      comparisons++;
      if (key < target) lo = mid + 1;
      else hi = mid;
      record(`Compare ${key} with ${target} at index ${mid}. Remaining records [${lo}, ${hi}). The boundary can equal ${hi}.`, [mid], undefined, [lo, hi]);
    }
    record(`Lower bound is index ${lo}.`, [], lo, [lo, lo]);
    return steps;
  }

  record('Start in the original arrival order.');
  if (algorithm === 'selection') {
    for (let i = 0; i < records.length - 1; i++) {
      let min = i;
      for (let j = i + 1; j < records.length; j++) {
        comparisons++;
        if (records[j].key < records[min].key) min = j;
        record(`Scan position ${j}. The current minimum is at position ${min}.`, [i, min, j], undefined, [0, i]);
      }
      if (min !== i) {
        [records[i], records[min]] = [records[min], records[i]];
        writes += 2;
      }
      record(`Fix the minimum remaining key at index ${i}.`, [i, min], undefined, [0, i + 1]);
    }
  } else if (algorithm === 'insertion') {
    for (let i = 1; i < records.length; i++) {
      let j = i;
      const item = records[i];
      while (j > 0) {
        comparisons++;
        if (records[j - 1].key <= item.key) break;
        j--;
      }
      for (let k = i; k > j; k--) records[k] = records[k - 1];
      if (i !== j) {
        records[j] = item;
        writes += i - j + 1;
      }
      record(`Insert ${item.key}${item.tag} at index ${j}. The prefix of length ${i + 1} is sorted.`, [j], undefined, [0, i + 1]);
    }
  } else {
    const merge = (lo, hi) => {
      if (hi - lo < 2) return;
      const mid = lo + Math.floor((hi - lo) / 2);
      merge(lo, mid);
      merge(mid, hi);
      const left = records.slice(lo, mid);
      const right = records.slice(mid, hi);
      let i = 0;
      let j = 0;
      for (let k = lo; k < hi; k++) {
        if (i < left.length && j < right.length) comparisons++;
        if (j === right.length || (i < left.length && left[i].key <= right[j].key)) records[k] = left[i++];
        else records[k] = right[j++];
        writes++;
      }
      record(`Merged [${lo}, ${mid}) with [${mid}, ${hi}). Equal keys from the left run go first.`, [], undefined, [lo, hi]);
    };
    merge(0, records.length);
  }
  record('The array is sorted.', [], undefined, [0, records.length]);
  return steps;
}
