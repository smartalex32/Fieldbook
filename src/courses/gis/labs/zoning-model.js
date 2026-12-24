/** Invented alert counts on a 12 by 12 grid of equal cells, with one busy patch and one line of small ones. */
export const zoneGrid = 12;
export const alerts = Array.from({ length: zoneGrid ** 2 }, (_, index) => {
  const [col, row] = [index % zoneGrid, Math.floor(index / zoneGrid)];
  const patch = 9 * Math.exp(-(((col - 7.5) / 1.7) ** 2 + ((row - 4.5) / 1.7) ** 2));
  const line = 4 * Math.exp(-(((col - row * 0.4 - 0.5) / 0.8) ** 2));
  return Math.round(Math.max(patch, line));
});

/** Square zones of `size` cells. `shift` moves every boundary east and south. Zones are cut at the edge of the grid. */
export function zoneMeans(size, shift = 0) {
  const zones = new Map();
  alerts.forEach((value, index) => {
    const [col, row] = [index % zoneGrid, Math.floor(index / zoneGrid)];
    const [zoneCol, zoneRow] = [Math.floor((col - shift) / size), Math.floor((row - shift) / size)];
    const key = zoneCol + ':' + zoneRow;
    const zone = zones.get(key) ?? { col, row, right: col, bottom: row, sum: 0, count: 0 };
    zones.set(key, { ...zone, right: Math.max(zone.right, col), bottom: Math.max(zone.bottom, row), sum: zone.sum + value, count: zone.count + 1 });
  });
  return [...zones.values()].map(({ right, bottom, ...zone }) => ({ ...zone, width: right - zone.col + 1, height: bottom - zone.row + 1, mean: zone.sum / zone.count }));
}
