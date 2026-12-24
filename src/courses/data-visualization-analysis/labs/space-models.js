import { observations } from '../study/cedar-basin.js';
import { fitLine, mean } from './models.js';

/** Forecast errors in K on a small map, cooler in the west. One cell has no reading. */
export const errorField = [
  [-6, -4, -2, 0, 2, 4],
  [-5, -3, -1, 1, 3, 6],
  [-4, -2, 0, null, 4, 5],
];

/** Colour-vision matrix for linear RGB: strong green-cone deficiency, Machado, Oliveira and Fernandes (2009). */
export const deuteranopia = [
  [0.367322, 0.860646, -0.227968],
  [0.280085, 0.672501, 0.047413],
  [-0.01182, 0.04294, 0.968881],
];

// A second small grid has a lake in the middle. The model gives no air temperature there.
export const lakeField = { eastRate: 0.005, northRate: 0.02, east: [0, 100, 200, 300], north: [0, 100, 200], gap: [200, 100] };
export const cedarField = { eastRate: 0.02, northRate: 0.01, east: [0, 100, 200], north: [0, 100, 200], gap: [200, 200] };
export const cellTemperature = ({ eastRate, northRate }, eastM, northM) => 18 + eastRate * eastM + northRate * northM;

/**
 * Line of equal temperature between cell centres, west to east, in metres. A point needs values on three
 * sides, so the area nearest to the empty cell has no support. `guess` holds that part. Null marks a break.
 */
export function contourLine(levelC, field) {
  const last = field.east.at(-1);
  const points = Array.from({ length: last + 1 }, (_, eastM) => [eastM, (levelC - 18 - field.eastRate * eastM) / field.northRate]).filter(([, northM]) => northM >= 0 && northM <= 200);
  const inGap = ([eastM, northM]) => Math.abs(eastM - field.gap[0]) + Math.abs(northM - field.gap[1]) < 100;
  const only = keep => points.map(point => keep(point) ? point : [point[0], null]);
  return { supported: only(point => !inGap(point)), guess: only(inGap), broken: points.some(inGap) };
}

/** Speed and compass point towards which a wind with these components blows. */
export function windVector(east, north) {
  const speed = Math.hypot(east, north);
  const names = ['east', 'north-east', 'north', 'north-west', 'west', 'south-west', 'south', 'south-east'];
  const angle = Math.atan2(north, east);
  return { speed, towards: speed ? names[(Math.round(angle / (Math.PI / 4)) + 8) % 8] : null };
}

/** Growth of a small ground square at a latitude, as [width, height], relative to the equator. */
export function mapStretch(latitudeDeg, projection) {
  const widen = 1 / Math.cos(latitudeDeg * Math.PI / 180);
  return projection === 'mercator' ? [widen, widen] : [widen, 1 / widen];
}

// A temperature surface with a warm hill and a cold pocket. Positions are cells from 0 to 12.
export const surfaceSize = 12;
export const coldPocket = [9, 8];
export function surfaceTemperature(x, y) {
  const bump = (cx, cy, spread) => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / spread);
  return 20 + 7 * bump(4.5, 4.5, 7) - 2.5 * bump(...coldPocket, 5);
}

/** Orthographic view from 30 degrees above the ground: [across, up, distance from the viewer]. */
export function projectSurface(x, y, turnDeg, heightScale) {
  const turn = turnDeg * Math.PI / 180;
  const [dx, dy] = [x - surfaceSize / 2, y - surfaceSize / 2];
  const across = dx * Math.cos(turn) - dy * Math.sin(turn);
  const away = dx * Math.sin(turn) + dy * Math.cos(turn);
  const height = (surfaceTemperature(x, y) - 20) * 0.3 * heightScale;
  return [across, away * 0.5 + height * Math.sqrt(0.75), away];
}

function contains(polygon, [x, y]) {
  let inside = false;
  polygon.forEach(([ax, ay], index) => {
    const [bx, by] = polygon[(index + polygon.length - 1) % polygon.length];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
  });
  return inside;
}

/** Surface tiles from far to near, and whether nearer tiles cover the cold pocket. */
export function surfaceView(turnDeg, heightScale) {
  const tiles = [];
  for (let x = 0; x < surfaceSize; x += 1) for (let y = 0; y < surfaceSize; y += 1) {
    const corners = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].map(([cx, cy]) => projectSurface(cx, cy, turnDeg, heightScale));
    tiles.push({ x, y, corners, away: mean(corners.map(corner => corner[2])), valueC: surfaceTemperature(x + 0.5, y + 0.5) });
  }
  tiles.sort((a, b) => b.away - a.away);
  const pocket = projectSurface(...coldPocket, turnDeg, heightScale);
  const hidden = tiles.some(tile => tile.away < pocket[2] - 1 && contains(tile.corners, pocket));
  return { tiles, pocket, hidden };
}

const paired = observations.filter(row => row.quality === 'valid');

/** Accepted readings as centred [wind, temperature] pairs. Units are m/s, km/h or standard deviations. */
export function windTemperature(units) {
  const winds = paired.map(row => row.windMs * (units === 'kmh' ? 3.6 : 1));
  const temperatures = paired.map(row => row.temperatureC);
  const centre = (values, scale) => {
    const middle = mean(values);
    const size = scale ? Math.sqrt(mean(values.map(value => (value - middle) ** 2))) : 1;
    return values.map(value => (value - middle) / size);
  };
  const [x, y] = [winds, temperatures].map(values => centre(values, units === 'spreads'));
  return x.map((value, index) => [value, y[index]]);
}

/** Position of every centred point along a direction, and the share of the total spread this keeps. */
export function alongDirection(points, angleDeg) {
  const [ux, uy] = [Math.cos(angleDeg * Math.PI / 180), Math.sin(angleDeg * Math.PI / 180)];
  const positions = points.map(([x, y]) => x * ux + y * uy);
  const total = mean(points.map(([x, y]) => x * x + y * y));
  return { positions, share: mean(positions.map(value => value * value)) / total };
}

/** Direction with the largest spread, from 0 up to 180 degrees. */
export function firstComponent(points) {
  const [xx, yy, xy] = [([x]) => x * x, ([, y]) => y * y, ([x, y]) => x * y].map(pick => mean(points.map(pick)));
  return (Math.atan2(2 * xy, xx - yy) * 90 / Math.PI + 180) % 180;
}

export const correlation = points => fitLine(points).correlation;

/**
 * Fill for a direction, as a share of a full turn from north. Every colour has the same OKLCH lightness and chroma,
 * so no direction looks more important than another.
 */
export const cyclicColour = { lightness: 0.7, chroma: 0.11, startDeg: 70 };
export const cyclicHue = turn => (cyclicColour.startDeg + 360 * turn) % 360;

/** Linear sRGB of an OKLCH colour, with the published OKLab matrices (Ottosson 2020). */
export function linearRgb(lightness, chroma, hueDeg) {
  const [a, b] = [chroma * Math.cos(hueDeg * Math.PI / 180), chroma * Math.sin(hueDeg * Math.PI / 180)];
  const [l, m, s] = [[0.3963377774, 0.2158037573], [-0.1055613458, -0.0638541728], [-0.0894841775, -1.291485548]].map(([p, q]) => (lightness + p * a + q * b) ** 3);
  return [[4.0767416621, -3.3077115913, 0.2309699292], [-1.2684380046, 2.6097574011, -0.3413193965], [-0.0041960863, -0.7034186147, 1.7076147010]]
    .map(([p, q, r]) => p * l + q * m + r * s);
}

/**
 * First spot at which a label of the given half size stays clear of every obstacle, otherwise the clearest one.
 * Spots and obstacles are [x, y] in screen units.
 */
export function clearSpot(spots, obstacles, [halfWidth, halfHeight], clearance = 4) {
  const room = ([x, y]) => Math.min(...obstacles.map(([ox, oy]) => Math.hypot(Math.max(0, Math.abs(ox - x) - halfWidth), Math.max(0, Math.abs(oy - y) - halfHeight))));
  return spots.find(spot => room(spot) >= clearance) ?? spots.reduce((best, spot) => room(spot) > room(best) ? spot : best);
}

/** Points at most 3 units apart along lines of [x, y] screen points. A null y breaks a line. */
export const pointsAlong = lines => lines.flatMap(line => line.slice(1).flatMap(([x1, y1], index) => {
  const [x0, y0] = line[index];
  if (y0 === null || y1 === null) return [];
  const count = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 3));
  return Array.from({ length: count + 1 }, (_, step) => [x0 + (x1 - x0) * step / count, y0 + (y1 - y0) * step / count]);
}));
