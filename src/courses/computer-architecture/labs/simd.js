// Additions issued for one loop on a vector unit. Loads, stores and loop control are not counted.

/** `every` is the spacing of the elements that need the addition: 1 for all, 2 for every second one. */
export function vectorise({ elements, lanes, tail = 'mask', every = 1 }) {
  const needs = index => index % every === 0;
  const full = Math.floor(elements / lanes);
  const rest = elements - full * lanes;
  const row = (start, count) => ({ kind: 'vector', cells: Array.from({ length: lanes }, (_, i) => i >= count ? 'off' : needs(start + i) ? 'work' : 'masked') });
  const rows = Array.from({ length: full }, (_, i) => row(i * lanes, lanes));
  if (rest && tail === 'mask') rows.push(row(full * lanes, rest));
  const scalar = tail === 'scalar' ? Array.from({ length: rest }, (_, i) => full * lanes + i).filter(needs) : [];
  const useful = Array.from({ length: elements }, (_, i) => i).filter(needs).length;
  const issued = rows.length + scalar.length;
  return { rows, scalar, rest, useful, issued, laneUse: useful / (rows.length * lanes + scalar.length), speedup: useful / issued };
}
