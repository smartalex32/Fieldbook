export const boundaryCases = [
  {
    id: 'legacy',
    label: 'Legacy sensor feed',
    need: 'The client expects degrees Celsius. The sensor returns tenths of a degree through a different method.',
    pattern: 'Adapter',
    reason: 'Translate both the method call and the result into the client contract.',
    trace: ['Client calls readC(Hill)', 'Wrapper calls readDeciC(Hill)', 'Sensor returns 183', 'Client receives 18.3 °C'],
  },
  {
    id: 'import',
    label: 'One-call import',
    need: 'Import requires decoding, validating and saving in order. Most callers need one entry point.',
    pattern: 'Facade',
    reason: 'Offer one simple operation over the subsystem and keep orchestration in one place.',
    trace: ['Client calls import(packet)', 'Wrapper calls decode and validate', 'Wrapper calls save', 'Client receives import result'],
  },
  {
    id: 'lazy',
    label: 'Lazy connection',
    need: 'Keep the same read contract and open the costly connection on demand.',
    pattern: 'Proxy',
    reason: 'Control when the subject is created while keeping its client interface.',
    trace: ['Client calls readC(Hill)', 'Wrapper opens connection on first call', 'Wrapper calls subject.readC(Hill)', 'Client receives subject result'],
  },
  {
    id: 'timing',
    label: 'Timing layer',
    need: 'Keep the same read contract and make timing an independently composable layer.',
    pattern: 'Decorator',
    reason: 'Add one optional responsibility around the unchanged read operation.',
    trace: ['Client calls readC(Hill)', 'Wrapper starts timer and calls subject.readC(Hill)', 'Wrapper records elapsed time', 'Client receives subject result'],
  },
];

export const boundaryPatterns = {
  Adapter: 'Translates between a supplier interface and the client contract.',
  Facade: 'Provides a simpler entry point over several subsystem operations.',
  Proxy: 'Stands in for a subject and controls access or creation.',
  Decorator: 'Adds a responsibility that can be layered with other wrappers.',
};

export function classifyBoundary(caseId, choice) {
  const scenario = boundaryCases.find(({ id }) => id === caseId);
  return { correct: choice === scenario.pattern, pattern: scenario.pattern, reason: scenario.reason, trace: scenario.trace };
}
