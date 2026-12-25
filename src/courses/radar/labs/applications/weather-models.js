/* Models for weather, wind and ocean-current radar. Angles in degrees. */

const rad = degrees => degrees * Math.PI / 180;
const earthKm = 6371;

/** Width in kilometres of a beam of 1 degree at a range in kilometres. */
export const beamWidthKm = rangeKm => rangeKm * rad(1);

/** Echo power in dB, compared with 20 km, for an aircraft and for a shower of the given width that fills the beam or not. */
export function echoFade(rangeKm, showerKm) {
  const filled = range => Math.min(1, showerKm / beamWidthKm(range)) ** 2;
  return { aircraft: -40 * Math.log10(rangeKm / 20), rain: -20 * Math.log10(rangeKm / 20) + 10 * Math.log10(filled(rangeKm) / filled(20)) };
}

/** Height in kilometres of the middle of a beam above a smooth Earth, with the usual bending of the air. */
export const beamHeight = (rangeKm, tilt) => rangeKm * Math.sin(rad(tilt)) + rangeKm ** 2 / (2 * 4 / 3 * earthKm);

/** Side view of a beam over the curved ground: drop of the ground below level in km, and heights in drawing units with one scale for both. */
export const groundDrop = rangeKm => rangeKm ** 2 / (2 * 4 / 3 * earthKm);
export const sideView = (rangeKm, height, unitsPerKm = 20, level = 150) => level + (groundDrop(rangeKm) - height) * unitsPerKm;

/** Closing speed of a steady wind that blows from `from` with `speed`, seen towards `bearing`. */
export const windClosing = (speed, from, bearing) => speed * Math.cos(rad(bearing - from));
export const nyquist = (prf, wavelength = 0.107) => wavelength * prf / 4;
export const clearRangeKm = prf => 3e5 / (2 * prf);
/** Value shown when speeds beyond the limit wrap around. */
export const wrapSpeed = (value, limit) => ((value + limit) % (2 * limit) + 2 * limit) % (2 * limit) - limit;

/* Steady rain with two showers. The strong one is 80 km away in the north-west. Strength in dBZ at a distance in km and a bearing in degrees. */
export const stormCore = { km: 80, bearing: 315, dbz: 55 };
const showers = [[stormCore, 24], [{ km: 72, bearing: 125, dbz: 42 }, 28]];
export function stormAt(km, bearing) {
  const place = (r, b) => [r * Math.sin(rad(b)), r * Math.cos(rad(b))];
  const [east, north] = place(km, bearing);
  return Math.max(22, ...showers.map(([shower, size]) => { const [x, y] = place(shower.km, shower.bearing); return shower.dbz * Math.exp(-((east - x) ** 2 + (north - y) ** 2) / size ** 2); }));
}
/** Cells of the echo map inside the clear range, 10 km deep and 7.5 degrees wide. */
export const stormCells = clearKm => Array.from({ length: 14 }, (_, ring) => 10 * ring + 10).filter(km => km <= clearKm)
  .flatMap(km => Array.from({ length: 48 }, (_, k) => ({ km, bearing: k * 7.5, from: km - 5, to: Math.min(km + 5, clearKm), dbz: stormAt(km, k * 7.5) })));

/** Profiler: reading of a tilted beam, positive away from the radar, and the wind worked out from it. */
export const tiltedReading = (wind, rising, tilt = 15) => wind * Math.sin(rad(tilt)) + rising * Math.cos(rad(tilt));
export const windFromTilted = (reading, rising, tilt = 15) => (reading - rising * Math.cos(rad(tilt))) / Math.sin(rad(tilt));

export const reflectivity = (rate, a = 200, b = 1.6) => a * rate ** b;
export const rainFrom = (z, a = 200, b = 1.6) => (z / a) ** (1 / b);
export const dbz = z => 10 * Math.log10(z);
export const melting = { from: 2.6, to: 3.2 };
/** Echo of steady rain at the height of the beam: 8 dB stronger in melting snow and 8 dB weaker above it. */
export function rainAloft(rate, rangeKm) {
  const height = beamHeight(rangeKm, 0.5);
  const layer = height < melting.from ? 'rain' : height <= melting.to ? 'melting snow' : 'snow';
  const change = { rain: 0, 'melting snow': 8, snow: -8 }[layer];
  return { height, layer, z: reflectivity(rate) * 10 ** (change / 10) };
}

/** Current error along and across the middle of two views that cross at `angle`, for equal errors of `each`. */
export const currentErrors = (angle, each) => ({ along: each / Math.sqrt(1 + Math.cos(rad(angle))), across: each / Math.sqrt(1 - Math.cos(rad(angle))) });

/** Speed of sound in dry air in m/s, and the temperature in Celsius that belongs to a speed. */
export const soundSpeed = celsius => 20.05 * Math.sqrt(celsius + 273.15);
export const soundTemperature = speed => (speed / 20.05) ** 2 - 273.15;

/** Bragg frequency in Hz of sea waves half as long as the radio wave, in deep water. */
export const seaBragg = frequencyMHz => Math.sqrt(9.81 * frequencyMHz * 1e6 / (Math.PI * 3e8));
