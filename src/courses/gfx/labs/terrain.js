/** Height of the example ridge. */
export const ridge = x => 1.2 * Math.sin(x * 1.1) + 0.55 * Math.sin(x * 2.7 + 1) + 0.22 * Math.sin(x * 6.1);

/** Ridge drawn with `count` straight parts between two places, with the largest gap to the full ridge. */
export function simplify(count, from = 0, to = 8) {
  const at = Array.from({ length: count + 1 }, (_, k) => from + k * (to - from) / count);
  const line = x => {
    const k = Math.min(count - 1, Math.max(0, Math.floor((x - from) / (to - from) * count)));
    return ridge(at[k]) + (x - at[k]) / (at[k + 1] - at[k]) * (ridge(at[k + 1]) - ridge(at[k]));
  };
  let [worst, gap] = [from, 0];
  for (let k = 0; k <= 800; k += 1) {
    const x = from + (to - from) * k / 800;
    const difference = Math.abs(line(x) - ridge(x));
    if (difference > gap) [worst, gap] = [x, difference];
  }
  return { points: at.map(x => [x, ridge(x)]), worst, gap, line };
}

/** Size on the screen, in pixels, of a gap in metres seen from a distance in metres. */
export const screenError = (gap, distance, height = 1080, fov = 60) => height * gap / (2 * distance * Math.tan(fov * Math.PI / 360));

/** Eight tiles, each 100 m long, with heights in units of 10 m. */
export const tileMetres = 100;
export const levels = [1, 2, 4, 8, 16, 32];
const table = Array.from({ length: 8 }, (_, tile) => levels.map(count => ({ count, ...simplify(count, tile, tile + 1) })));

/** Coarsest version of every tile whose error stays within `budget` pixels. The finest is used when none does. */
export function chooseDetail({ camera, budget, height = 1080, above = 60 }) {
  return table.map((versions, tile) => {
    const aside = Math.max(0, tile * tileMetres - camera, camera - (tile + 1) * tileMetres);
    const distance = Math.hypot(aside, above);
    const scored = versions.map(version => ({ ...version, error: screenError(version.gap * 10, distance, height) }));
    return { tile, distance, ...(scored.find(({ error }) => error <= budget) ?? scored.at(-1)) };
  });
}
