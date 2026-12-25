/* Coordinates that a drawing's meaning depends on, kept apart from the drawing so that a test can check them. */

/** Straight pieces of the bounced routes in 'ways-to-arrive'. Both bounces are on level surfaces. */
export const routes = {
  roof: [[36, 62], [157, 20], [364, 92]],
  ground: [[36, 62], [118, 164], [170, 99]],
};

/** 'spreading-patches': one patch at distance d, a block of four at 2d, and the edge of the slice they fill. */
export const patches = { source: [28, 104], near: 168, far: 308, side: 24 };
export const sliceEdge = x => (x - patches.source[0]) * (patches.side / 2) / (patches.near - patches.source[0]);

/** Two −20 dBm tones, 20 kHz apart, seen through a filter `widthKHz` wide, at `f` kilohertz from the centre. The noise floor follows the width. */
export const twoTones = widthKHz => f => 10 * Math.log10([-10, 10].reduce(
  (sum, at) => sum + 10 ** (-20 / 10) * Math.exp(-2.77 * ((f - at) / widthKHz) ** 2), 10 ** (-70 / 10) * widthKHz / 3));
