const radians = Math.PI / 180;
const a = 6378137;
const f = 1 / 298.257223563;
const b = a * (1 - f);
const e2 = f * (2 - f);
const e = Math.sqrt(e2);

export const cities = [
  ['Vancouver', -123.12, 49.28], ['Seattle', -122.33, 47.61],
  ['Denver', -104.99, 39.74], ['Montréal', -73.57, 45.50],
  ['Miami', -80.19, 25.76],
].map(([name, lon, lat]) => ({ name, lon, lat }));

export const projections = {
  equirectangular: 'Equirectangular',
  mercator: 'Web Mercator',
  albers: 'Albers equal-area',
  robinson: 'Robinson',
};

// Robinson's 5° spacing, with piecewise linear interpolation for this display.
const robinsonX = [1, .9986, .9954, .99, .9822, .973, .96, .9427, .9216, .8962, .8679, .835, .7986, .7597, .7186, .6732, .6213, .5722, .5322];
const robinsonY = [0, .062, .124, .186, .248, .31, .372, .434, .4958, .5571, .6176, .6769, .7346, .7903, .8435, .8936, .9394, .9761, 1];

function tableValue(values, latitude) {
  const index = Math.min(18, Math.abs(latitude) / 5);
  const lower = Math.floor(index);
  return values[lower] + (index - lower) * (values[Math.min(18, lower + 1)] - values[lower]);
}

// Ellipsoidal Albers with regional parameters matching NAD83 / Conus Albers,
// applied here to the WGS84 ellipsoid without false offsets.
function authalicQ(phi) {
  const sin = Math.sin(phi);
  return (1 - e2) * (sin / (1 - e2 * sin * sin) + Math.atanh(e * sin) / e);
}
const m = phi => Math.cos(phi) / Math.sqrt(1 - e2 * Math.sin(phi) ** 2);
const phi1 = 29.5 * radians;
const phi2 = 45.5 * radians;
const albersN = (m(phi1) ** 2 - m(phi2) ** 2) / (authalicQ(phi2) - authalicQ(phi1));
const albersC = m(phi1) ** 2 + albersN * authalicQ(phi1);
const rho = phi => a * Math.sqrt(albersC - albersN * authalicQ(phi)) / albersN;

export function project(projection, lon, lat) {
  const lambda = lon * radians;
  const phi = lat * radians;
  switch (projection) {
    case 'mercator': {
      // The display clips latitude to the square XYZ domain.
      const clamped = Math.max(-85.05112878, Math.min(85.05112878, lat)) * radians;
      return [a * lambda, a * Math.asinh(Math.tan(clamped))];
    }
    case 'albers': {
      const theta = albersN * (lon + 96) * radians;
      return [rho(phi) * Math.sin(theta), rho(23 * radians) - rho(phi) * Math.cos(theta)];
    }
    case 'robinson':
      return [.8487 * a * lambda * tableValue(robinsonX, lat), 1.3523 * a * Math.sign(phi) * tableValue(robinsonY, lat)];
    default:
      return [a * lambda, a * phi];
  }
}

// Derivatives per ground metre at a WGS84 point, with centred differences.
export function indicatrix(projection, lon, lat) {
  const delta = .0001;
  const w = Math.sqrt(1 - e2 * Math.sin(lat * radians) ** 2);
  const radiusEast = a * Math.cos(lat * radians) / w;
  const radiusNorth = a * (1 - e2) / w ** 3;
  function derivative(low, high, radius) {
    return high.map((value, i) => (value - low[i]) / (2 * delta * radians * radius));
  }
  const east = derivative(project(projection, lon - delta, lat), project(projection, lon + delta, lat), radiusEast);
  const north = derivative(project(projection, lon, lat - delta), project(projection, lon, lat + delta), radiusNorth);
  return { east, north, areaScale: Math.abs(east[0] * north[1] - east[1] * north[0]) };
}

function shortestLongitude(value) {
  return Math.atan2(Math.sin(value), Math.cos(value));
}

// Vincenty inverse for WGS84. Returns null if the iteration fails near antipodes.
export function geodesicDistance(from, to) {
  const L = shortestLongitude((to.lon - from.lon) * radians);
  if (Math.abs(L) < 1e-14 && from.lat === to.lat) return 0;
  const U1 = Math.atan((1 - f) * Math.tan(from.lat * radians));
  const U2 = Math.atan((1 - f) * Math.tan(to.lat * radians));
  const [s1, c1, s2, c2] = [Math.sin(U1), Math.cos(U1), Math.sin(U2), Math.cos(U2)];
  let lambda = L;
  for (let i = 0; i < 200; i++) {
    const s = Math.sin(lambda);
    const c = Math.cos(lambda);
    const sinSigma = Math.hypot(c2 * s, c1 * s2 - s1 * c2 * c);
    const cosSigma = s1 * s2 + c1 * c2 * c;
    if (sinSigma < 1e-15) return cosSigma > 0 ? 0 : null;
    const sigma = Math.atan2(sinSigma, cosSigma);
    const sinAlpha = c1 * c2 * s / sinSigma;
    const cosSqAlpha = 1 - sinAlpha ** 2;
    const cos2 = cosSqAlpha < 1e-14 ? 0 : cosSigma - 2 * s1 * s2 / cosSqAlpha;
    const C = f / 16 * cosSqAlpha * (4 + f * (4 - 3 * cosSqAlpha));
    const next = L + (1 - C) * f * sinAlpha * (sigma + C * sinSigma * (cos2 + C * cosSigma * (2 * cos2 ** 2 - 1)));
    if (Math.abs(next - lambda) < 1e-12) {
      const u2 = cosSqAlpha * (a ** 2 - b ** 2) / b ** 2;
      const A = 1 + u2 / 16384 * (4096 + u2 * (-768 + u2 * (320 - 175 * u2)));
      const B = u2 / 1024 * (256 + u2 * (-128 + u2 * (74 - 47 * u2)));
      const correction = B * sinSigma * (cos2 + B / 4 * (cosSigma * (-1 + 2 * cos2 ** 2) -
        B / 6 * cos2 * (-3 + 4 * sinSigma ** 2) * (-3 + 4 * cos2 ** 2)));
      return b * A * (sigma - correction);
    }
    lambda = next;
  }
  return null;
}

const isometric = phi => Math.asinh(Math.tan(phi));

/** Length along a WGS84 meridian between two latitudes, by Simpson's rule. */
function meridianArc(phi1, phi2) {
  const steps = 64;
  const width = (phi2 - phi1) / steps;
  let sum = 0;
  for (let i = 0; i <= steps; i++) {
    const w = Math.sqrt(1 - e2 * Math.sin(phi1 + i * width) ** 2);
    sum += (i === 0 || i === steps ? 1 : i % 2 ? 4 : 2) * a * (1 - e2) / w ** 3;
  }
  return sum * width / 3;
}

/** Length of the line of constant bearing on the WGS84 ellipsoid. */
export function rhumbDistance(from, to) {
  const phi1 = from.lat * radians;
  const phi2 = to.lat * radians;
  const north = meridianArc(phi1, phi2);
  // Isometric latitude of the ellipsoid. A constant bearing is a straight line against it.
  const psi = phi => isometric(phi) - e * Math.atanh(e * Math.sin(phi));
  const di = psi(phi2) - psi(phi1);
  const scale = Math.abs(di) < 1e-12 ? a * m(phi1) : north / di;
  return Math.hypot(north, scale * shortestLongitude((to.lon - from.lon) * radians));
}

// Display the rhumb and great-circle paths on a sphere. City pairs stay away
// from the poles, antipodes and the map seam.
export function cityPaths(from, to) {
  const vector = ({ lon, lat }) => [
    Math.cos(lat * radians) * Math.cos(lon * radians),
    Math.cos(lat * radians) * Math.sin(lon * radians),
    Math.sin(lat * radians),
  ];
  const u = vector(from);
  const v = vector(to);
  const angle = Math.acos(Math.max(-1, Math.min(1, u.reduce((sum, value, i) => sum + value * v[i], 0))));
  const greatCircle = [];
  const rhumb = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const opposite = Math.sin(angle * t);
    const adjacent = Math.sin(angle * (1 - t));
    const [x, y, z] = angle < 1e-8 ? u : u.map((value, j) => value * adjacent + v[j] * opposite);
    greatCircle.push([Math.atan2(y, x) / radians, Math.atan2(z, Math.hypot(x, y)) / radians]);
    const psi = isometric(from.lat * radians) * (1 - t) + isometric(to.lat * radians) * t;
    rhumb.push([from.lon + (to.lon - from.lon) * t, Math.atan(Math.sinh(psi)) / radians]);
  }
  return { greatCircle, rhumb };
}
