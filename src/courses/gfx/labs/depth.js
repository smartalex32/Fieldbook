/** Stored depth from 0 to 1 for a surface at `distance`, with a perspective camera. */
export const storedDepth = (distance, near, far) => far * (distance - near) / ((far - near) * distance);

/** Distance covered by one step of a fixed-point depth buffer. */
export const depthStep = (distance, near, far, bits) => distance ** 2 * (far - near) / (far * near * 2 ** bits);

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
