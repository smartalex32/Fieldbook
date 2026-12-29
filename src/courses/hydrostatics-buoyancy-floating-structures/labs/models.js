export const gravity = 9.81; // m/s², fixed for all synthetic cases
export const freshwater = 1000; // kg/m³
export const denserWater = 1025; // kg/m³
const radians = Math.PI / 180;

export const panelDefaults = { density: freshwater, topDepth: 0, height: 2, inclination: 90 };

// Plane face against atmospheric air, constant density. The height is measured along the face in metres.
export function pressurePanel({ density, topDepth, height, inclination = 90 }) {
  if (!Number.isFinite(topDepth) || topDepth < 0 || !Number.isFinite(height) || height < 0) {
    throw new RangeError('Panel top depth and face length must be finite and non-negative.');
  }
  const verticalFraction = Math.sin(inclination * radians);
  const verticalSpan = height * verticalFraction;
  const topPressure = density * gravity * topDepth;
  const bottomPressure = density * gravity * (topDepth + verticalSpan);
  const width = 1;
  const centroidDepth = height > 0 ? topDepth + verticalSpan / 2 : null;
  const force = (topPressure + bottomPressure) * width * height / 2;
  // Take moments of the uniform rectangle and the depth-dependent triangle about the top.
  const moment = width * height ** 2 * (topPressure / 2 + (bottomPressure - topPressure) / 3);
  return {
    topPressure, bottomPressure, force, moment, centroidDepth,
    pressureDepth: force > 0 ? topDepth + verticalFraction * moment / force : null,
    pressureAlongFace: force > 0 ? moment / force : null,
  };
}

export const pontoon = { length: 6, beam: 3, baseMass: 8400, baseKG: 0.8, payloadMass: 600 };
export const loadingDefaults = {
  density: freshwater, beam: pontoon.beam, hullDepth: 1.2, payloadHeight: 1.55, transverse: 0, longitudinal: 0,
  ballastMass: 0, tank: 'fixed',
};

export function waterplaneMoment(length, breadth) {
  return length * breadth ** 3 / 12; // m⁴ about the centroidal axis parallel to length
}

// Synthetic dry structure, one movable load and centred ballast at 0.15 m above keel.
// The slack comparison uses 1,000 kg of the ballast as water with the same upright centre.
// Additional ballast is fixed. Below 1,000 kg only the fixed comparison is available.
export function pontoonLoading(input) {
  const { density, hullDepth, payloadHeight, transverse, longitudinal, ballastMass, tank } = input;
  const { length, baseMass, baseKG, payloadMass } = pontoon;
  const { beam } = input;
  const mass = baseMass + payloadMass + ballastMass;
  const weight = mass * gravity;
  const gravityPoint = {
    x: payloadMass * transverse / mass,
    y: payloadMass * longitudinal / mass,
    z: (baseMass * baseKG + payloadMass * payloadHeight + ballastMass * 0.15) / mass,
  };
  const targetVolume = mass / density;
  const waterplaneArea = length * beam;
  const reserve = waterplaneArea * hullDepth - targetVolume;
  if (reserve <= 1e-10) {
    return { mass, weight, gravityPoint, targetVolume, reserve, status: reserve < -1e-10 ? 'overloaded' : 'immersed' };
  }
  const draft = targetVolume / waterplaneArea;
  const kb = draft / 2;
  const transverseMoment = waterplaneMoment(length, beam);
  const longitudinalMoment = waterplaneMoment(beam, length);
  const bm = transverseMoment / targetVolume;
  const gm = kb + bm - gravityPoint.z;
  const longitudinalGM = kb + longitudinalMoment / targetVolume - gravityPoint.z;
  const cells = tank === 'split' ? 2 : 1;
  const tankMoment = tank === 'fixed' || ballastMass < 1000 ? 0 : cells * waterplaneMoment(2, 2 / cells);
  const freeSurfaceCorrection = freshwater * tankMoment / mass;
  // Splitting across the beam leaves the summed longitudinal moment of the free surfaces unchanged.
  const tankPitchMoment = tankMoment ? waterplaneMoment(2, 2) : 0;
  const effectiveGM = gm - freeSurfaceCorrection;
  const effectiveLongitudinalGM = longitudinalGM - freshwater * tankPitchMoment / mass;
  const list = localTilt(gravityPoint.x, effectiveGM);
  // Check side contact independently of the fore-and-aft estimate.
  const sideShift = list === null ? null : beam / 2 * Math.abs(gravityPoint.x) / effectiveGM;
  const validList = sideShift !== null && sideShift < Math.min(draft, hullDepth - draft) - 1e-10;
  const trimAngle = localTilt(gravityPoint.y, effectiveLongitudinalGM);
  const endShift = trimAngle === null ? null : length / 2 * gravityPoint.y / effectiveLongitudinalGM;
  // The level waterplane only describes trim while both ends cut the water between keel and deck.
  const validTrim = endShift !== null && draft - Math.abs(endShift) > 0 && draft + Math.abs(endShift) < hullDepth;
  return {
    mass, weight, gravityPoint, targetVolume, reserve, status: 'floating',
    draft, freeboard: hullDepth - draft, kb, transverseMoment, longitudinalMoment, bm, gm, longitudinalGM,
    freeSurfaceCorrection, effectiveGM, effectiveLongitudinalGM, list: validList ? list : null,
    trimAngle: validTrim ? trimAngle : null,
    bowDraft: validTrim ? draft + endShift : null,
    sternDraft: validTrim ? draft - endShift : null,
  };
}

// Keep the local stiffness estimate within a stated teaching range.
function localTilt(offset, gm) {
  if (gm <= 1e-10) return null;
  const angle = Math.atan(offset / gm) / radians;
  return Math.abs(angle) <= 10 ? angle : null;
}

// All section points are [horizontal x, vertical z] in metres, ordered around the perimeter.
function clipBelow(points, waterline) {
  const below = [];
  points.forEach((point, index) => {
    const previous = points[(index + points.length - 1) % points.length];
    const inside = point[1] <= waterline;
    if (inside !== (previous[1] <= waterline)) {
      const fraction = (waterline - previous[1]) / (point[1] - previous[1]);
      below.push([previous[0] + fraction * (point[0] - previous[0]), waterline]);
    }
    if (inside) below.push(point);
  });
  return below;
}

export function polygonProperties(points) {
  let twiceArea = 0;
  let firstX = 0;
  let firstZ = 0;
  points.forEach(([x, z], index) => {
    const [nextX, nextZ] = points[(index + 1) % points.length];
    const cross = x * nextZ - nextX * z;
    twiceArea += cross;
    firstX += (x + nextX) * cross;
    firstZ += (z + nextZ) * cross;
  });
  return {
    area: Math.abs(twiceArea) / 2,
    centroid: twiceArea === 0 ? null : [firstX / (3 * twiceArea), firstZ / (3 * twiceArea)],
  };
}

// Positive heel (degrees) drops the right side. The model solves heave only.
// Beam and length match pontoonLoading; no trim, flooding or moving liquid is modelled here.
export function heeledPontoon(input, angle, loading = pontoonLoading(input)) {
  if (loading.status !== 'floating') return null;
  const { length } = pontoon;
  const { hullDepth, beam } = input;
  const phase = angle * radians;
  const cos = Math.cos(phase);
  const sin = Math.sin(phase);
  const rotate = ([x, z]) => [x * cos + z * sin, z * cos - x * sin];
  const hull = [[-beam / 2, 0], [beam / 2, 0], [beam / 2, hullDepth], [-beam / 2, hullDepth]].map(rotate);
  const targetArea = loading.targetVolume / length;
  let low = Math.min(...hull.map(([, z]) => z));
  let high = Math.max(...hull.map(([, z]) => z));
  // Forty halvings give sub-nanometre waterline increments in this metre-scale box.
  for (let iteration = 0; iteration < 40; iteration += 1) {
    const middle = (low + high) / 2;
    if (polygonProperties(clipBelow(hull, middle)).area < targetArea) low = middle;
    else high = middle;
  }
  const waterline = (low + high) / 2;
  const wetHull = clipBelow(hull, waterline);
  const { area, centroid: buoyancy } = polygonProperties(wetHull);
  const centreOfGravity = rotate([loading.gravityPoint.x, loading.gravityPoint.z]);
  const rightingArm = buoyancy[0] - centreOfGravity[0];
  return {
    hull, wetHull, area, buoyancy, centreOfGravity, waterline, rightingArm,
    rightingMoment: loading.weight * rightingArm,
    volumeResidual: area * length - loading.targetVolume,
    lowDeckClearance: Math.min(hull[2][1], hull[3][1]) - waterline,
    initialArm: loading.gm * sin - loading.gravityPoint.x * cos,
  };
}

// At first deck contact the area is a trapezoid if both sidewalls intersect the water,
// or a triangle after the high-side keel corner has emerged.
export function deckContactAngle(draft, hullDepth, beam = pontoon.beam) {
  const tangent = draft >= hullDepth / 2
    ? 2 * (hullDepth - draft) / beam
    : hullDepth ** 2 / (2 * beam * draft);
  return Math.atan(tangent) / radians;
}

export function wallSidedArm(loading, angle) {
  const phase = angle * radians;
  return Math.sin(phase) * (loading.gm + loading.bm * Math.tan(phase) ** 2 / 2)
    - loading.gravityPoint.x * Math.cos(phase);
}

// Centred, full-width midship compartment in free communication with still water.
// The upright waterplane remains rectangular, less the specified flooded fraction.
export function floodedPontoon({ density, hullDepth, floodedLength, permeability }) {
  const { length, beam, baseMass, payloadMass } = pontoon;
  const volume = (baseMass + payloadMass) / density;
  const intactDraft = volume / (length * beam);
  const floodedArea = floodedLength * beam * permeability;
  const effectiveArea = length * beam - floodedArea;
  const lostAtIntactDraft = floodedArea * intactDraft;
  if (effectiveArea <= 0 || volume >= hullDepth * effectiveArea) {
    return { intactDraft, effectiveArea, lostAtIntactDraft, status: 'deck-limit' };
  }
  const draft = volume / effectiveArea;
  return { intactDraft, effectiveArea, lostAtIntactDraft, draft, freeboard: hullDepth - draft, status: 'floating' };
}

export const stationsDefaults = { intervals: 2, taper: 1, draft: 0.5 };

// Upright, vertical-sided hull with quadratic width. taper is in [0, 1] m;
// intervals is a positive even integer for Simpson's rule, used at the same stations.
export function integrateStations({ intervals, taper, draft }) {
  if (!Number.isInteger(intervals) || intervals < 2 || intervals % 2 !== 0) {
    throw new RangeError('Use an even number of station intervals, at least two.');
  }
  const { length, beam } = pontoon;
  const step = length / intervals;
  const stations = Array.from({ length: intervals + 1 }, (_, index) => {
    const x = index * step - length / 2;
    return { x, area: draft * (beam - taper * (2 * x / length) ** 2) };
  });
  let trapezoidSum = 0;
  let simpsonSum = 0;
  stations.forEach(({ area }, index) => {
    const end = index === 0 || index === intervals;
    trapezoidSum += area * (end ? 0.5 : 1);
    simpsonSum += area * (end ? 1 : index % 2 ? 4 : 2);
  });
  return {
    stations, step,
    trapezoid: step * trapezoidSum,
    simpson: step * simpsonSum / 3,
    analytical: draft * length * (beam - taper / 3),
  };
}

export const instrument = { height: 1, area: 0.1, interfaceDepth: 3 };
export const instrumentDefaults = { offset: 0, mass: 101.25, lowerDensity: denserWater };

export function layeredPressure(depth, lowerDensity) {
  const upperDepth = Math.min(depth, instrument.interfaceDepth);
  return gravity * (freshwater * upperDepth + lowerDensity * (depth - upperDepth));
}

// Rigid, vertical prism. Offset is depth of its midpoint relative to the layer boundary.
// The supported range keeps the prism fully below the free surface.
export function layeredInstrument({ offset, mass, lowerDensity }) {
  const { height, area, interfaceDepth } = instrument;
  const lowerHeight = Math.max(0, Math.min(height, offset + height / 2));
  const upperHeight = height - lowerHeight;
  const upperMass = freshwater * area * upperHeight;
  const lowerMass = lowerDensity * area * lowerHeight;
  const displacedMass = upperMass + lowerMass;
  const buoyancyOffset = (lowerMass * upperHeight - upperMass * lowerHeight) / (2 * displacedMass);
  const midpoint = interfaceDepth + offset;
  const topPressure = layeredPressure(midpoint - height / 2, lowerDensity);
  const bottomPressure = layeredPressure(midpoint + height / 2, lowerDensity);
  return {
    upperHeight, lowerHeight, displacedMass, buoyancyOffset, topPressure, bottomPressure,
    buoyancy: gravity * displacedMass, weight: gravity * mass,
    netUp: gravity * (displacedMass - mass),
  };
}
