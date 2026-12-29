/** Stored depth from 0 to 1 for a surface at `distance`, with a perspective camera. */
export const storedDepth = (distance, near, far) => far * (distance - near) / ((far - near) * distance);

/** Distance covered by one step of a fixed-point depth buffer. */
export const depthStep = (distance, near, far, bits) => distance ** 2 * (far - near) / (far * near * 2 ** bits);

/** The sentence under the depth lab. `lost` is the share of sampled places without the sign, `safe` the distance at which the gap equals one step. */
export function signSentence({ lost, safe, to = 100 }) {
  if (safe >= to && lost === 0) return 'The gap covers at least one depth step along the whole wall, so the sign is complete.';
  if (safe < 5) return 'Even at the near end the gap is smaller than one depth step. Both surfaces often round to the same depth, and the wall shows through.';
  const from = `about ${safe.toFixed(0)} m on, the gap is smaller than one depth step.`;
  return lost === 0 ? `The sign is complete in the places sampled here. But from ${from} There a small movement can break it up.` : `From ${from} There the two surfaces can round to the same depth.`;
}

/**
 * A wall that leads away from the camera, with a sign `gap` metres in front of it.
 * The wall is drawn first. The sign replaces it only where its rounded depth is smaller.
 */
export function signOnWall({ near, far = 500, bits = 16, gap, from = 5, to = 100, columns = 40, rows = 10 }) {
  const top = 2 ** bits - 1;
  const store = distance => Math.round(storedDepth(distance, near, far) * top);
  return Array.from({ length: rows }, (_, row) => Array.from({ length: columns }, (_, column) => {
    // Equal steps on the screen are equal steps in 1 / distance.
    const share = (column + (row + 0.5) / rows) / columns;
    const distance = 1 / (1 / from + (1 / to - 1 / from) * share);
    return { distance, sign: store(distance - gap) < store(distance) };
  }));
}
