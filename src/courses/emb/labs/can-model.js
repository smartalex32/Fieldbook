/** Bit-by-bit arbitration between two 11-bit identifiers. A node that sends 1 and hears 0 stops. */
export function arbitrate(ids) {
  const sending = [true, true];
  const bits = [];
  let decidedAt = null;
  for (let bit = 10; bit >= 0; bit--) {
    const sent = ids.map((id, node) => sending[node] ? (id >> bit) & 1 : null);
    const bus = Math.min(...sent.map(value => value ?? 1));
    const loser = sent.findIndex(value => value === 1 && bus === 0);
    if (loser >= 0) {
      sending[loser] = false;
      decidedAt = bit;
    }
    bits.push({ bit, sent, bus, loser });
  }
  return { bits, decidedAt, winner: decidedAt === null ? null : sending.indexOf(true) };
}
