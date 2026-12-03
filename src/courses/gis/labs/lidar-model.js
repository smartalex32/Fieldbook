export const transects = 25;
export const samplesPerTransect = 50;
export const lidarSpacing = 2;

// Each synthetic pulse has two ordered returns. Class codes use LAS ground,
// high vegetation and building. The regular pulses guarantee ground support.
export const returns = Array.from({ length: transects * samplesPerTransect }, (_, pulse) => {
  const row = Math.floor(pulse / samplesPerTransect);
  const col = pulse % samplesPerTransect;
  const x = col * lidarSpacing;
  const ground = 22 + .25 * x + 4 * Math.sin(x / 11 + row / 9);
  const building = row >= 8 && row <= 15 && col >= 29 && col <= 36;
  const surface = ground + (building ? 9 : 13 + 8 * Math.sin(col * .23 + row * .28));
  // The built patch also has ground support in its bin in this teaching model.
  return [
    { pulse, row, col, x, z: surface, number: 1, total: 2, classification: building ? 6 : 5 },
    { pulse, row, col, x, z: ground, number: 2, total: 2, classification: 2 },
  ];
}).flat();

export function sliceReturns(row, filter = 'All') {
  return returns.filter(point => point.row === row && (
    filter === 'All' || (filter === 'First' && point.number === 1)
    || (filter === 'Last' && point.number === point.total)
    || (filter === 'Ground-classified' && point.classification === 2)
  ));
}

export function elevationProfile(row) {
  const points = sliceReturns(row);
  return Array.from({ length: samplesPerTransect }, (_, col) => {
    const [first, last] = points.slice(col * 2, col * 2 + 2);
    return { x: first.x, dtm: last.z, dsm: first.z, chm: first.z - last.z };
  });
}
