const radians = degrees => degrees * Math.PI / 180;

function zenithCosine(latitudeDeg, declinationDeg, hourAngleDeg) {
  const latitude = radians(latitudeDeg);
  const declination = radians(declinationDeg);
  return Math.sin(latitude) * Math.sin(declination)
    + Math.cos(latitude) * Math.cos(declination) * Math.cos(radians(hourAngleDeg));
}

// Apparent solar time in hours, latitude/declination in degrees and tilt towards
// the equator (south at the equator by convention). Beam only, ideal horizon.
export function solarGeometry({ latitudeDeg, declinationDeg, solarHour, tiltDeg }) {
  const hourAngleDeg = 15 * (solarHour - 12);
  const horizontalCosine = zenithCosine(latitudeDeg, declinationDeg, hourAngleDeg);
  const panelNormalLatitude = latitudeDeg - (latitudeDeg < 0 ? -tiltDeg : tiltDeg);
  const panelCosine = zenithCosine(panelNormalLatitude, declinationDeg, hourAngleDeg);
  const horizontalBeam = Math.max(0, horizontalCosine);
  return {
    elevationDeg: Math.asin(Math.max(-1, Math.min(1, horizontalCosine))) * 180 / Math.PI,
    horizontalBeam,
    tiltedBeam: horizontalBeam > 1e-12 ? Math.max(0, Math.min(1, panelCosine)) : 0,
  };
}

// A synthetic uniformly illuminated module, valid for the lab controls
// (200–1000 W/m², 0–75 °C). Coefficients are illustrative.
export function pvCurve(irradianceWm2, temperatureC) {
  const shortCircuitA = 10 * irradianceWm2 / 1000;
  const openCircuitV = 40 - 0.12 * (temperatureC - 25);
  const peakVoltageV = openCircuitV * Math.pow(9, -1 / 8);
  function point(voltageV) {
    const currentA = shortCircuitA * Math.max(0, 1 - (voltageV / openCircuitV) ** 8);
    return { currentA, powerW: voltageV * currentA };
  }
  return {
    shortCircuitA,
    openCircuitV,
    peakVoltageV,
    peakPowerW: point(peakVoltageV).powerW,
    point,
  };
}

/** Compass direction of the Sun, as due north or south, or the quarter that it stands in. */
export function sunDirection({ latitudeDeg, declinationDeg, solarHour }) {
  const [latitude, declination, hourAngle] = [latitudeDeg, declinationDeg, 15 * (solarHour - 12)].map(radians);
  const east = -Math.cos(declination) * Math.sin(hourAngle);
  const north = Math.cos(latitude) * Math.sin(declination) - Math.sin(latitude) * Math.cos(declination) * Math.cos(hourAngle);
  const side = north > 0 ? 'north' : 'south';
  // A Sun within 10 degrees of the noon plane counts as due north or south.
  return Math.abs(east) < Math.tan(radians(10)) * Math.abs(north) ? side : `${side}-${east > 0 ? 'east' : 'west'}`;
}

export const turbine = {
  diameterM: 50,
  densityKgM3: 1.225,
  cutInMps: 3,
  ratedMps: 12,
  cutOutMps: 25,
  ratedKw: 800,
};

// Ideal incident and Betz powers are independent of the electrical controller.
export function windPower(speedMps) {
  const { diameterM, densityKgM3, cutInMps, ratedMps, cutOutMps, ratedKw } = turbine;
  const sweptAreaM2 = Math.PI * (diameterM / 2) ** 2;
  const incidentKw = 0.5 * densityKgM3 * sweptAreaM2 * speedMps ** 3 / 1000;
  const betzKw = incidentKw * 16 / 27;
  let electricalKw = 0;
  if (speedMps >= cutInMps && speedMps < cutOutMps) {
    const fraction = (speedMps ** 3 - cutInMps ** 3) / (ratedMps ** 3 - cutInMps ** 3);
    electricalKw = ratedKw * Math.min(1, fraction);
  }
  return { incidentKw, betzKw, electricalKw };
}

const stopSoc = 0.95;

// How full one 21700 cell was when it reached its voltage limit, as [C-rate, state of charge].
// Kalk et al. (2024), Batteries 10, 267, p. 8. Straight lines join the measured points.
const voltageLimitReached = [[0.2, 0.95], [0.5, 0.79], [1, 0.63], [2, 0.29]];

/** State of charge at which the current starts to fall. */
export function taperSoc(rateC) {
  if (rateC <= voltageLimitReached[0][0]) return voltageLimitReached[0][1];
  const next = Math.max(1, voltageLimitReached.findIndex(([rate]) => rateC <= rate));
  const [[rate0, soc0], [rate1, soc1]] = voltageLimitReached.slice(next - 1, next + 1);
  return soc0 + (soc1 - soc0) * (rateC - rate0) / (rate1 - rate0);
}

/** Hours from the start until charging stops at 95%. */
export function chargeHours({ startSoc, rateC }) {
  if (startSoc >= stopSoc) return 0;
  if (rateC === 0) return Infinity;
  const limit = taperSoc(rateC);
  const from = Math.max(startSoc, limit);
  return Math.max(0, limit - startSoc) / rateC + (1 - limit) / rateC * Math.log((1 - from) / (1 - stopSoc));
}

// Simplified charge-based state of charge. The current falls exponentially towards a full cell,
// and the 95% stop is chosen for the exercise. C-rate uses effective capacity in Ah.
export function chargeProfile({ startSoc, rateC, elapsedHours }) {
  if (rateC === 0 || startSoc >= stopSoc) {
    return { soc: startSoc, currentC: 0 };
  }
  const limit = taperSoc(rateC);
  const constantCurrentHours = Math.max(0, (limit - startSoc) / rateC);
  if (elapsedHours < constantCurrentHours) {
    return { soc: startSoc + rateC * elapsedHours, currentC: rateC };
  }
  const taperStart = Math.max(startSoc, limit);
  const taperHours = elapsedHours - constantCurrentHours;
  const remaining = (1 - taperStart) * Math.exp(-rateC * taperHours / (1 - limit));
  const soc = Math.min(stopSoc, 1 - remaining);
  return { soc, currentC: soc < stopSoc ? rateC * remaining / (1 - limit) : 0 };
}

export const intervalHours = 3;
export const station = [
  { hour: 0, loadKw: 2, pvFraction: 0, windFraction: 0.5 },
  { hour: 3, loadKw: 2, pvFraction: 0, windFraction: 0.5 },
  { hour: 6, loadKw: 3, pvFraction: 0.25, windFraction: 0.25 },
  { hour: 9, loadKw: 4, pvFraction: 0.75, windFraction: 0.25 },
  { hour: 12, loadKw: 3, pvFraction: 0.75, windFraction: 0.25 },
  { hour: 15, loadKw: 4, pvFraction: 0.25, windFraction: 0.25 },
  { hour: 18, loadKw: 3, pvFraction: 0, windFraction: 0.5 },
  { hour: 21, loadKw: 2, pvFraction: 0, windFraction: 0.5 },
];

export const defaultDesign = { pvKw: 8, windKw: 4, batteryKwh: 12, converterKw: 4 };

const chargeEfficiency = 0.9;
const dischargeEfficiency = 0.9;

// Interval-mean AC powers, internal usable energy above reserve, no import.
// All capacity and power inputs are nonnegative. Every run starts at zero
// usable kWh, with no recharge or terminal condition beyond the given trace.
export function stationDispatch({
  pvKw, windKw, batteryKwh, converterKw, eveningOutage = false, shiftLoad = false,
}) {
  let storedKwh = 0;
  const intervalLimitKwh = converterKw * intervalHours;
  const rows = station.map(({ hour, loadKw, pvFraction, windFraction }) => {
    const shiftKw = shiftLoad ? (hour === 12 ? 1 : hour === 18 ? -1 : 0) : 0;
    const demandKw = loadKw + shiftKw;
    const pvOutputKw = pvKw * pvFraction;
    const windOutputKw = eveningOutage && hour >= 18 ? 0 : windKw * windFraction;
    const demandKwh = demandKw * intervalHours;
    const generationKwh = (pvOutputKw + windOutputKw) * intervalHours;
    const surplusKwh = Math.max(0, generationKwh - demandKwh);
    const deficitKwh = Math.max(0, demandKwh - generationKwh);
    const chargeKwh = Math.min(surplusKwh, intervalLimitKwh, (batteryKwh - storedKwh) / chargeEfficiency);
    const dischargeKwh = Math.min(deficitKwh, intervalLimitKwh, storedKwh * dischargeEfficiency);
    const lostKwh = chargeKwh * (1 - chargeEfficiency) + dischargeKwh * (1 / dischargeEfficiency - 1);
    storedKwh = Math.min(batteryKwh, Math.max(0, storedKwh + chargeEfficiency * chargeKwh - dischargeKwh / dischargeEfficiency));
    const curtailedKwh = surplusKwh - chargeKwh;
    const unservedKwh = deficitKwh - dischargeKwh;
    return {
      hour, demandKw, pvOutputKw, windOutputKw, demandKwh, generationKwh, chargeKwh,
      dischargeKwh, lostKwh, storedKwh, curtailedKwh, unservedKwh,
    };
  });

  const sum = field => rows.reduce((total, row) => total + row[field], 0);
  return {
    rows,
    demandKwh: sum('demandKwh'),
    generationKwh: sum('generationKwh'),
    curtailedKwh: sum('curtailedKwh'),
    unservedKwh: sum('unservedKwh'),
    dischargeKwh: sum('dischargeKwh'),
    lostKwh: sum('lostKwh'),
    endStoredKwh: storedKwh,
  };
}

// Cash flows and output occur at integer year ends, with year zero at present.
export function presentValue(byYear, rate) {
  return byYear.reduce((sum, value, year) => sum + value / (1 + rate) ** year, 0);
}
