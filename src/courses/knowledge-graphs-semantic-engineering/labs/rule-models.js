const step = facts => facts.flatMap(([subject, relation, object]) => facts.flatMap(([left, rule, right]) => {
  if (rule === 'subClassOf' && relation === 'type' && object === left) return [[subject, 'type', right]];
  if (rule === 'subPropertyOf' && relation === left) return [[subject, right, object]];
  if (rule === 'domain' && relation === left) return [[subject, 'type', right]];
  if (rule === 'range' && relation === left) return [[object, 'type', right]];
  return [];
}));

/**
 * Applies four RDFS rules (subclass membership, subproperty, domain and range) until a pass adds nothing.
 * Returns the new statements of each pass. Rules about the vocabulary itself are left out.
 */
export function applyRules(facts) {
  const known = new Map(facts.map(fact => [fact.join(' '), fact]));
  const passes = [];
  for (;;) {
    const added = new Map(step([...known.values()]).map(fact => [fact.join(' '), fact]).filter(([key]) => !known.has(key)));
    if (!added.size) return passes;
    for (const [key, fact] of added) known.set(key, fact);
    passes.push([...added.values()]);
  }
}

/** Copies every statement about one name to the other name of the same individual. */
export function shareFacts(facts, [first, second]) {
  const other = { [first]: second, [second]: first };
  const copies = facts.flatMap(([subject, relation, object]) => [[other[subject], relation, object], [subject, relation, other[object]]])
    .filter(fact => fact.every(Boolean));
  const known = new Set(facts.map(fact => fact.join(' ')));
  return copies.filter(fact => !known.has(fact.join(' ')));
}

/** Follows, open or ruled out: what the recorded parts settle about “some pump” and “only pumps”. */
export function partVerdicts({ pumps = 0, others = 0, complete = false }) {
  return {
    some: pumps ? 'follows' : complete ? 'ruled out' : 'open',
    only: others ? 'ruled out' : complete ? 'follows' : 'open',
  };
}

const plates = [
  { id: 'P-017', serial: 'P-017' }, { id: 'P-022', serial: 'P-022' }, { id: 'none', serial: null },
];

/** Which possible pumps fit the file, and how an archive and a release check answer for it. */
export function readBlank(statement) {
  const worlds = plates.map(plate => ({
    ...plate, fits: statement === 'blank' || (statement === 'stated' ? plate.serial === 'P-017' : plate.serial === null),
  }));
  const fitting = worlds.filter(world => world.fits);
  const hasSerial = fitting.every(world => world.serial) ? 'yes' : fitting.some(world => world.serial) ? 'unknown' : 'no';
  return { worlds, hasSerial, submitted: Number(statement === 'stated'), passes: statement === 'stated' };
}
