export const deletedSlot = 'Deleted';

export function collisionOperations(pattern, capacity) {
  const start = capacity - 1;
  const keys = pattern === 'collision' ? [start, start + capacity, start + 2 * capacity] : [0, 1, 2];
  return [
    ...keys.map((key) => ({ kind: 'Insert', key })),
    { kind: 'Delete', key: keys[1] },
    { kind: 'Look up', key: keys[2] },
    { kind: 'Look up', key: keys[1] },
  ];
}

export function traceCollisions(strategy, capacity, operations) {
  const slots = Array.from({ length: capacity }, () => (strategy === 'chaining' ? [] : null));
  const steps = [{ slots: [...slots], visited: [], message: 'Start with an empty table.' }];

  for (const { kind, key } of operations) {
    const start = ((key % capacity) + capacity) % capacity;
    const visited = [];
    let index = -1;
    let destination = -1;
    if (strategy === 'chaining') {
      visited.push(start);
      const bucket = slots[start];
      index = bucket.indexOf(key);
      if (kind === 'Insert' && index < 0) slots[start] = [...bucket, key];
      if (kind === 'Delete' && index >= 0) slots[start] = bucket.filter((item) => item !== key);
      destination = start;
    } else {
      for (let offset = 0; offset < capacity; offset++) {
        const slot = (start + offset) % capacity;
        visited.push(slot);
        if (slots[slot] === key) {
          index = slot;
          break;
        }
        if (slots[slot] === deletedSlot || slots[slot] === null) {
          if (destination < 0) destination = slot;
          if (slots[slot] === null) break;
        }
      }
      if (kind === 'Insert' && index < 0 && destination >= 0) slots[destination] = key;
      if (kind === 'Delete' && index >= 0) slots[index] = deletedSlot;
    }
    const found = index >= 0;
    const outcome = kind === 'Insert'
      ? (found ? 'already present' : destination >= 0 ? `stored in slot ${destination}` : 'table full')
      : (found ? (kind === 'Delete' ? 'deleted' : 'found') : 'absent');
    steps.push({ slots: [...slots], visited, found, outcome, message: `${kind} ${key}: ${outcome}.` });
  }
  return steps;
}
