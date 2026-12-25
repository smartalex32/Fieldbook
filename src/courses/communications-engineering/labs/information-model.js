const term = p => p > 0 ? -p * Math.log2(p) : 0;
export const entropy = probabilities => probabilities.reduce((sum, p) => sum + term(p), 0);

/** Two labels sent through a channel that flips either one with the same chance. Entropies are in bits. */
export function binaryChannel({ pRise, flip }) {
  // joint[sent][received], with 0 for steady and 1 for a rise.
  const joint = [[(1 - pRise) * (1 - flip), (1 - pRise) * flip], [pRise * flip, pRise * (1 - flip)]];
  const received = [joint[0][0] + joint[1][0], joint[0][1] + joint[1][1]];
  const before = entropy([1 - pRise, pRise]);
  const after = entropy(joint.flat()) - entropy(received);
  return { joint, received, before, after, removed: before - after };
}
