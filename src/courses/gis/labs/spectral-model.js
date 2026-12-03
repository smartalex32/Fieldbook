export const bands = ['Blue', 'Green', 'Red', 'NIR', 'SWIR1', 'SWIR2'];
export const composites = {
  'True colour': [2, 1, 0],
  'Colour infrared': [3, 2, 1],
  SWIR: [5, 3, 2],
};

export const signatures = {
  'Healthy vegetation': [.04, .10, .07, .49, .22, .12],
  'Open water': [.055, .06, .04, .01, .009, .006],
  'Burn scar': [.07, .095, .135, .22, .31, .39],
  'Built surface': [.15, .19, .23, .31, .36, .32],
  'Bare soil': [.11, .15, .20, .27, .33, .35],
};
export const sceneSize = 96;

export function samplePixel(col, row) {
  const centre = 29 + 10 * Math.sin(row / 12);
  let cover = 'Healthy vegetation';
  if (Math.abs(col - centre) < 6) cover = 'Open water';
  else if ((col - 68) ** 2 + (row - 30) ** 2 < 17 ** 2) cover = 'Burn scar';
  else if (col > 58 && row > 64) cover = 'Built surface';
  else if (col < 16 && row > 45) cover = 'Bare soil';
  const brightness = 1 + .07 * Math.sin(col * .59 + row * .42);
  return { cover, reflectance: signatures[cover].map(value => value * brightness) };
}

export function normalisedDifference(left, right) {
  return left + right > 1e-10 ? (left - right) / (left + right) : null;
}

export const indices = {
  NDVI: [3, 2],
  NDWI: [1, 3],
  NBR: [3, 5],
};

export function spectralIndex(reflectance, name) {
  const [left, right] = indices[name];
  return normalisedDifference(reflectance[left], reflectance[right]);
}
