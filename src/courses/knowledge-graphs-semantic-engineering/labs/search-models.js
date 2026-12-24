/** Passages near R-17: how many links away they hang, and whether an answer about the measured flow needs them. */
export const nearby = [
  { id: 'RequirementsV0', hops: 1, says: 'at least 0.38', current: false }, { id: 'RequirementsV1', hops: 1, says: 'at least 0.40', current: true, needed: true },
  { id: 'Guide4', hops: 2, says: 'what the pump does', current: true }, { id: 'Sim17', hops: 2, says: 'predicted 0.46', current: true, simulated: true },
  { id: 'Report17', hops: 3, says: 'measured 0.43', current: true, needed: true },
];

/** Follows links outward from R-17, drops what the filters exclude and hands over the nearest passages that fit. */
export function collectEvidence({ hops = 3, currentOnly = false, skipSimulations = false, room = 3 } = {}) {
  const passages = nearby.map(passage => ({
    ...passage, state: passage.hops > hops ? 'out of reach' : currentOnly && !passage.current ? 'old version' : skipSimulations && passage.simulated ? 'simulation' : 'candidate',
  }));
  const handed = passages.filter(({ state }) => state === 'candidate').slice(0, room);
  const missing = nearby.filter(({ needed, id }) => needed && !handed.some(passage => passage.id === id)).map(({ id }) => id);
  return {
    passages: passages.map(passage => ({ ...passage, state: passage.state !== 'candidate' ? passage.state : handed.some(({ id }) => id === passage.id) ? 'handed over' : 'no room' })),
    handed, missing, outdated: handed.some(({ current }) => !current),
  };
}

/** Distance left between start + relation and a destination. */
export const relationDistance = (start, relation, end) => Math.hypot(...start.map((value, index) => value + relation[index] - end[index]));

export const offsetCase = { start: [1, 0], recorded: [1, 2], other: [4, 2], margin: 1 };

/** Distances of the recorded and the replaced destination, and how far the pair falls short of the margin. */
export function offsetScores(relation) {
  const { start, recorded, other, margin } = offsetCase;
  const [near, far] = [recorded, other].map(end => relationDistance(start, relation, end));
  return { prediction: start.map((value, index) => value + relation[index]), recorded: near, other: far, shortfall: Math.max(0, margin + near - far) };
}
