export const startingAssertions = {
  pumpType: true,
  circulationSubclass: true,
  pumpSubclass: true,
  serial: false,
};

export const optionalTriples = {
  pumpType: ['Pump17', 'rdf:type', 'CirculationPump'],
  circulationSubclass: ['CirculationPump', 'rdfs:subClassOf', 'Pump'],
  pumpSubclass: ['Pump', 'rdfs:subClassOf', 'Component'],
  serial: ['Pump17', 'serialNumber', '"P-017"'],
};

const stationLinks = [
  ['R-17', 'concerns', 'Pump17'],
  ['R-17', 'cites', 'RequirementsV1'],
  ['Pump17', 'hasTest', 'Test17'],
  ['Test17', 'hasReport', 'Report17'],
  ['Pump17', 'hasSimulation', 'Sim17'],
  ['Sim17', 'hasModel', 'Model17'],
];

export function typesFromSubclasses(edges, directTypes) {
  const types = new Set(directTypes);
  // Set iteration includes a new type once, even when a subclass cycle exists.
  for (const type of types) {
    for (const [child, parent] of edges) {
      if (child === type) types.add(parent);
    }
  }
  return [...types];
}

export function constructionState(options = {}) {
  const asserted = Object.entries(startingAssertions).flatMap(([key, initial]) => {
    const selected = typeof options?.[key] === 'boolean' ? options[key] : initial;
    return selected ? [optionalTriples[key]] : [];
  });
  const explicitTypes = asserted
    .filter(([subject, predicate]) => subject === 'Pump17' && predicate === 'rdf:type')
    .map(([, , object]) => object);
  const classes = asserted.filter(([, predicate]) => predicate === 'rdfs:subClassOf')
    .map(([subject, , object]) => [subject, object]);
  const derived = typesFromSubclasses(classes, explicitTypes)
    .filter(type => !explicitTypes.includes(type))
    .map(type => ['Pump17', 'rdf:type', type]);
  const serialValues = asserted.filter(([, predicate]) => predicate === 'serialNumber');
  return {
    asserted: [...stationLinks, ...asserted],
    derived,
    assertedComponents: Number(explicitTypes.includes('Component')),
    inferredComponents: Number(derived.some(([, , type]) => type === 'Component')),
    serialCount: serialValues.length,
    violations: Number(serialValues.length === 0),
  };
}
