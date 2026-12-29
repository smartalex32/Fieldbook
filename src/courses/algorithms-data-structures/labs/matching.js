/** For each prefix length, how long its longest proper prefix that is also a suffix is. */
export function prefixTable(pattern) {
  const table = [0];
  for (let i = 1, k = 0; i < pattern.length; i++) {
    while (k > 0 && pattern[i] !== pattern[k]) k = table[k - 1];
    if (pattern[i] === pattern[k]) k++;
    table.push(k);
  }
  return table;
}

/** Each comparison of a search: where the pattern lies, which letters are compared and the count so far. */
export function traceMatch(text, pattern, method) {
  const table = prefixTable(pattern);
  const steps = [];
  const found = [];
  let compared = 0;
  const capture = (start, at, same, message) => { compared++; steps.push({ start, at, same, compared, found: [...found], message }); };
  if (method === 'restart') {
    for (let start = 0; start + pattern.length <= text.length; start++) {
      for (let k = 0; k < pattern.length; k++) {
        const same = text[start + k] === pattern[k];
        if (same && k === pattern.length - 1) found.push(start);
        capture(start, k, same, same ? (k === pattern.length - 1 ? `All ${pattern.length} letters match. The pattern starts at ${start}.` : `${text[start + k]} matches. Compare the next letter.`)
          : `${text[start + k]} is not ${pattern[k]}. Start again one place to the right.`);
        if (!same) break;
      }
    }
    return steps;
  }
  let k = 0;
  for (let i = 0; i < text.length;) {
    const same = text[i] === pattern[k];
    const start = i - k;
    if (same) {
      if (k === pattern.length - 1) {
        found.push(start);
        capture(start, k, true, `All ${pattern.length} letters match. The pattern starts at ${start}.`);
        k = table[k];
      } else {
        capture(start, k, true, `${text[i]} matches. Compare the next letter.`);
        k++;
      }
      i++;
    } else if (k > 0) {
      const keep = table[k - 1];
      capture(start, k, false, `${text[i]} is not ${pattern[k]}. ${keep ? `The last ${keep === 1 ? 'matched letter also begins' : `${keep} matched letters also begin`} the pattern, so slide it along and keep ${keep === 1 ? 'it' : 'them'}.` : 'Nothing matched so far can be kept, so slide the pattern past it.'}`);
      k = keep;
    } else {
      capture(start, 0, false, `${text[i]} is not ${pattern[0]}. Move on one letter.`);
      i++;
    }
  }
  return steps;
}

/** Huffman tree as nested nodes { weight, symbols, left, right }. Ties take the node made first. */
export function huffman(weights) {
  let made = 0;
  const heap = Object.entries(weights).map(([symbol, weight]) => ({ weight, symbols: symbol, made: made++ }));
  const merges = [];
  while (heap.length > 1) {
    heap.sort((a, b) => a.weight - b.weight || a.made - b.made);
    const [left, right] = heap.splice(0, 2);
    const node = { weight: left.weight + right.weight, symbols: left.symbols + right.symbols, left, right, made: made++ };
    merges.push(node);
    heap.push(node);
  }
  const codes = {};
  const walk = (node, bits) => { if (!node.left) codes[node.symbols] = bits || '0'; else { walk(node.left, bits + '0'); walk(node.right, bits + '1'); } };
  if (heap.length) walk(heap[0], '');
  return { root: heap[0], merges, codes };
}
