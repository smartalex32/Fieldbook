export const boundaryCases = [
  {
    id: 'legacy',
    label: 'Legacy sensor feed',
    need: 'The client expects degrees Celsius. The sensor returns tenths of a degree through a different method.',
    pattern: 'Adapter',
    reason: 'Let the app call its usual method and get degrees Celsius. The adapter handles the older method and units.',
    trace: ['Client calls readC(Hill)', 'Wrapper calls readDeciC(Hill)', 'Sensor returns 183', 'Client receives 18.3 °C'],
  },
  {
    id: 'import',
    label: 'One-call import',
    need: 'Import requires decoding, validating and saving in order. Most callers need one entry point.',
    pattern: 'Facade',
    reason: 'Give callers one import operation that runs all three steps in order.',
    trace: ['Client calls import(packet)', 'Wrapper calls decode and validate', 'Wrapper calls save', 'Client receives import result'],
  },
  {
    id: 'lazy',
    label: 'Lazy connection',
    need: 'Keep the same read contract and open the costly connection on demand.',
    pattern: 'Proxy',
    reason: 'Keep the read call the same and let the wrapper open the connection when the first request arrives.',
    trace: ['Client calls readC(Hill)', 'Wrapper opens connection on first call', 'Wrapper calls subject.readC(Hill)', 'Client receives subject result'],
  },
  {
    id: 'timing',
    label: 'Timing layer',
    need: 'Keep the same read call. Let the app add or remove the timer.',
    pattern: 'Decorator',
    reason: 'Add timing around the read call so callers can use the same read operation.',
    trace: ['Client calls readC(Hill)', 'Wrapper starts timer and calls subject.readC(Hill)', 'Wrapper records elapsed time', 'Client receives subject result'],
  },
];

export const boundaryPatterns = {
  Adapter: 'Makes an existing tool fit the interface the caller needs.',
  Facade: 'Offers one simple call for a group of operations.',
  Proxy: 'Stands in for an object and controls access to it.',
  Decorator: 'Adds a job around the same call and can stack with other wrappers.',
};

export function classifyBoundary(caseId, choice) {
  const scenario = boundaryCases.find(({ id }) => id === caseId);
  return { correct: choice === scenario.pattern, pattern: scenario.pattern, reason: scenario.reason, trace: scenario.trace };
}
