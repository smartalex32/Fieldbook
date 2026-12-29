export const decisionItems = [
  { name: 'A', cost: 2, value: 3 },
  { name: 'B', cost: 3, value: 5 },
  { name: 'C', cost: 4, value: 7 },
];

export const tieItems = [
  { name: 'A', cost: 5, value: 9 },
  { name: 'B', cost: 4, value: 8 },
  { name: 'C', cost: 2, value: 3 },
  { name: 'D', cost: 1, value: 2 },
];

export function traceDecisions(items, capacity, evaluation) {
  const table = Array.from({ length: items.length + 1 }, () => Array(capacity + 1).fill(null));
  table[0].fill(0);
  const chosen = new Set();
  const steps = [];

  function capture(message, active = null, witness = [], sources = []) {
    steps.push({ message, active, witness, sources, table: table.map((row) => [...row]) });
  }

  function solve(i, c) {
    if (table[i][c] !== null) return table[i][c];
    const item = items[i - 1];
    const skip = solve(i - 1, c);
    const take = item.cost <= c ? item.value + solve(i - 1, c - item.cost) : -Infinity;
    table[i][c] = Math.max(skip, take);
    if (take > skip) chosen.add(`${i}:${c}`);
    capture(`With ${i} items and ${c} slots, ${take > skip ? 'take' : 'skip'} ${item.name}. Best value ${table[i][c]}.`, [i, c], [], [[i - 1, c, take <= skip], ...(item.cost <= c ? [[i - 1, c - item.cost, take > skip]] : [])]);
    return table[i][c];
  }

  capture('The zero-item row has value zero for every capacity.');
  if (evaluation === 'table') {
    for (let i = 1; i <= items.length; i++) {
      for (let c = 0; c <= capacity; c++) solve(i, c);
    }
  } else {
    solve(items.length, capacity);
  }
  let c = capacity;
  const witness = [];
  for (let i = items.length; i > 0; i--) {
    if (chosen.has(`${i}:${c}`)) {
      witness.unshift(items[i - 1].name);
      c -= items[i - 1].cost;
    }
  }
  capture(`Final value ${table[items.length][capacity]}. Chosen items ${witness.join(', ') || 'none'}.`, [items.length, capacity], witness);
  return steps;
}
