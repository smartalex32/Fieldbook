// A small heap model for comparing garbage-collection strategies. Objects have identifiers,
// a size in words and outgoing references. Roots stand for stack slots and globals.

export const heapScenarios = {
  'list-and-garbage': {
    title: 'Linked list with detached nodes',
    roots: ['A'],
    objects: {
      A: { size: 2, refs: ['B'] },
      B: { size: 2, refs: ['C'] },
      C: { size: 2, refs: [] },
      D: { size: 2, refs: ['E'] },
      E: { size: 2, refs: [] },
      F: { size: 3, refs: ['C'] },
    },
  },
  cycle: {
    title: 'Unreachable cycle',
    roots: ['A'],
    objects: {
      A: { size: 2, refs: ['B'] },
      B: { size: 2, refs: [] },
      C: { size: 2, refs: ['D'] },
      D: { size: 2, refs: ['C'] },
      E: { size: 1, refs: ['C'] },
    },
  },
  generations: {
    title: 'Old object pointing to a young object',
    roots: ['R'],
    objects: {
      R: { size: 2, refs: ['O1'], old: true },
      O1: { size: 4, refs: ['O2'], old: true },
      O2: { size: 4, refs: ['Y3'], old: true },
      Y1: { size: 1, refs: [] },
      Y2: { size: 1, refs: ['Y1'] },
      Y3: { size: 1, refs: [] },
    },
  },
};

const ordered = (scenario) => Object.keys(scenario.objects);

// Mark-sweep with the tricolour abstraction: white objects are unvisited, grey objects are
// known to be reachable but not yet scanned, and black objects have been scanned.
export function markSweep(scenario) {
  const colour = Object.fromEntries(ordered(scenario).map((id) => [id, 'white']));
  const grey = [];
  const steps = [];
  let markingWork = 0;
  const snapshot = (text) => steps.push({ text, colour: { ...colour }, worklist: [...grey], markingWork });
  snapshot('Start: every object is white (not yet known to be reachable).');
  for (const root of scenario.roots) {
    colour[root] = 'grey';
    grey.push(root);
  }
  snapshot(scenario.roots.length ? `Mark roots grey: ${scenario.roots.join(', ')}.` : 'There are no roots, so nothing is marked.');
  while (grey.length) {
    const id = grey.pop();
    markingWork += 1;
    const found = [];
    for (const ref of scenario.objects[id].refs) {
      markingWork += 1;
      if (colour[ref] === 'white') { colour[ref] = 'grey'; grey.push(ref); found.push(ref); }
    }
    colour[id] = 'black';
    snapshot(`Scan ${id}: ${found.length ? `shade ${found.join(', ')} grey` : 'no new white references'}; ${id} becomes black.`);
  }
  const freed = ordered(scenario).filter((id) => colour[id] === 'white');
  const work = markingWork + ordered(scenario).length;
  const reclaimed = freed.reduce((sum, id) => sum + scenario.objects[id].size, 0);
  steps.push({ text: `Sweep: free the white objects ${freed.join(', ') || '(none)'} and reclaim ${reclaimed} words.`, colour: { ...colour, ...Object.fromEntries(freed.map((id) => [id, 'freed'])) }, worklist: [], markingWork });
  return { steps, freed, reclaimed, live: ordered(scenario).filter((id) => colour[id] === 'black'), work };
}

// Reference counting frees an object when its count reaches zero. It needs no tracing, but a
// cycle keeps its own counts above zero even after the program can no longer reach it.
export function referenceCounting(scenario, dropRoot = scenario.roots[0]) {
  const counts = Object.fromEntries(ordered(scenario).map((id) => [id, 0]));
  for (const id of ordered(scenario)) for (const ref of scenario.objects[id].refs) counts[ref] += 1;
  for (const root of scenario.roots) counts[root] += 1;
  const steps = [{ text: `Counts include references from roots and objects: ${Object.entries(counts).map(([id, count]) => `${id}=${count}`).join(', ')}.`, counts: { ...counts }, freed: [], dropped: false }];
  const freed = [];
  const queue = [];
  // Reclaim objects that start with a zero reference count.
  for (const id of ordered(scenario)) if (counts[id] === 0) queue.push(id);
  let dropped = false;
  const record = text => steps.push({ text, counts: { ...counts }, freed: [...freed], dropped });
  const release = (id) => {
    freed.push(id);
    const { refs } = scenario.objects[id];
    for (const ref of refs) {
      counts[ref] -= 1;
      if (counts[ref] === 0) queue.push(ref);
    }
    record(`The count of ${id} is 0. ${id} is freed${refs.length ? `, so ${refs.map(ref => `${ref} falls to ${counts[ref]}`).join(' and ')}` : ''}.`);
  };
  while (queue.length) release(queue.shift());
  if (dropRoot) {
    counts[dropRoot] -= 1;
    dropped = true;
    record(`The program drops root ${dropRoot}; its count falls to ${counts[dropRoot]}.`);
    if (counts[dropRoot] === 0) queue.push(dropRoot);
    while (queue.length) release(queue.shift());
  }
  const roots = scenario.roots.filter(id => id !== dropRoot);
  const unreachable = markSweep({ ...scenario, roots }).freed;
  const leaked = unreachable.filter(id => !freed.includes(id));
  record(leaked.length ? `Unreachable but still allocated: ${leaked.join(', ')}. Their counts never reached zero.` : 'Every unreachable object was freed.');
  return { steps, freed, leaked };
}

// Cheney's copying collector: copy roots to to-space, then scan to-space left to right,
// copying each referenced object once and leaving a forwarding address behind.
export function copying(scenario) {
  const toSpace = [];
  const forwarded = new Map();
  const steps = [];
  const copy = (id) => {
    if (!forwarded.has(id)) { forwarded.set(id, toSpace.length); toSpace.push(id); }
    return forwarded.get(id);
  };
  for (const root of scenario.roots) copy(root);
  steps.push({ text: `Copy roots: to-space holds ${toSpace.join(', ')}.`, toSpace: [...toSpace], scan: 0 });
  let scan = 0;
  while (scan < toSpace.length) {
    const id = toSpace[scan];
    const copied = scenario.objects[id].refs.filter((ref) => !forwarded.has(ref));
    scenario.objects[id].refs.forEach(copy);
    scan += 1;
    steps.push({ text: `Scan ${id}: ${copied.length ? `copy ${copied.join(', ')}` : 'references already forwarded'}.`, toSpace: [...toSpace], scan });
  }
  const left = ordered(scenario).filter((id) => !forwarded.has(id));
  const words = toSpace.reduce((sum, id) => sum + scenario.objects[id].size, 0);
  steps.push({ text: `Flip spaces. ${left.length ? `${left.join(', ')} stayed behind and ${left.length > 1 ? 'are' : 'is'} reclaimed at once` : 'Nothing stayed behind'}. Live data is compact in ${words} words.`, toSpace: [...toSpace], scan });
  return { steps, live: [...toSpace], freed: left, copiedWords: words };
}

// A minor collection traces only young objects, starting from roots and from old objects
// recorded in the remembered set by the write barrier.
export function minorCollection(scenario, { rememberedSet = true } = {}) {
  const young = ordered(scenario).filter((id) => !scenario.objects[id].old);
  const remembered = rememberedSet
    ? ordered(scenario).filter((id) => scenario.objects[id].old && scenario.objects[id].refs.some((ref) => !scenario.objects[ref].old))
    : [];
  const reached = new Set();
  const stack = [...scenario.roots.filter((id) => !scenario.objects[id].old), ...remembered.flatMap((id) => scenario.objects[id].refs)];
  // Roots that are old objects are already promoted; their young referents still count.
  for (const root of scenario.roots.filter((id) => scenario.objects[id].old)) {
    stack.push(...scenario.objects[root].refs.filter((ref) => !scenario.objects[ref].old));
  }
  while (stack.length) {
    const id = stack.pop();
    if (scenario.objects[id].old || reached.has(id)) continue;
    reached.add(id);
    stack.push(...scenario.objects[id].refs);
  }
  const freed = young.filter((id) => !reached.has(id));
  return { young, remembered, survivors: [...reached], freed, scanned: reached.size + remembered.length };
}
