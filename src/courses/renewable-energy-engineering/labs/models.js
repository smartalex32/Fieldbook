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

// Idealised charge-based state of charge, with an 80% transition and
// a 95% stop chosen for the exercise. C-rate uses effective capacity in Ah.
export function chargeProfile({ startSoc, rateC, elapsedHours }) {
  const taperSoc = 0.8;
  const stopSoc = 0.95;
  if (rateC === 0 || startSoc >= stopSoc) {
    return { soc: startSoc, currentC: 0 };
  }
  const constantCurrentHours = Math.max(0, (taperSoc - startSoc) / rateC);
  if (elapsedHours < constantCurrentHours) {
    return { soc: startSoc + rateC * elapsedHours, currentC: rateC };
  }
  const taperStart = Math.max(startSoc, taperSoc);
  const taperHours = elapsedHours - constantCurrentHours;
  const remaining = (1 - taperStart) * Math.exp(-rateC * taperHours / (1 - taperSoc));
  const soc = Math.min(stopSoc, 1 - remaining);
  return { soc, currentC: soc < stopSoc ? rateC * remaining / (1 - taperSoc) : 0 };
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
