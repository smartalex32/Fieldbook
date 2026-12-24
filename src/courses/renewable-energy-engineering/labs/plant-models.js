import { windPower } from './models.js';

const radians = degrees => degrees * Math.PI / 180;

/** Steady base load all day plus one process that starts at 13:00. Energy so far is the area up to `untilHour`. */
export function loadDay({ baseKw, processKw, processHours, untilHour = 24 }) {
  const start = 13;
  const powerAt = hour => baseKw + (hour >= start && hour < start + processHours ? processKw : 0);
  const energyUntil = hour => baseKw * hour + processKw * Math.max(0, Math.min(hour, start + processHours) - start);
  const totalKwh = energyUntil(24);
  return { start, powerAt, energyUntil, soFarKwh: energyUntil(untilHour), totalKwh, peakKw: processHours > 0 ? baseKw + processKw : baseKw, meanKw: totalKwh / 24 };
}

/** Heat engine or heat pump between two absolute temperatures, reaching `quality` of the reversible ideal. */
export function heatMachine({ mode, hotK, coldK, quality, inputKw }) {
  if (mode === 'engine') {
    const ideal = 1 - coldK / hotK;
    const workKw = inputKw * ideal * quality;
    return { ideal, actual: ideal * quality, workKw, rejectedKw: inputKw - workKw };
  }
  const ideal = hotK / (hotK - coldK);
  const actual = Math.max(1, ideal * quality);
  return { ideal, actual, heatKw: inputKw * actual, outdoorKw: inputKw * (actual - 1) };
}

/** Clear-day array and inverter. Sun from 06:00 to 18:00, at `sky` of a full clear day. */
export function arrayDay({ panelKw, inverterKw, sky }) {
  const converted = 0.96;
  const dcAt = hour => (hour > 6 && hour < 18 ? panelKw * sky * Math.sin(Math.PI * (hour - 6) / 12) : 0);
  const acAt = hour => Math.min(inverterKw, dcAt(hour) * converted);
  const steps = 1200;
  let possibleKwh = 0;
  let deliveredKwh = 0;
  for (let k = 0; k < steps; k += 1) {
    const hour = 6 + 12 * (k + 0.5) / steps;
    possibleKwh += dcAt(hour) * converted * 12 / steps;
    deliveredKwh += acAt(hour) * 12 / steps;
  }
  return { dcAt, acAt, possibleKwh, deliveredKwh, clippedKwh: possibleKwh - deliveredKwh };
}

/** Weibull site and the lab turbine, summed over 0.5 m/s bins. */
export function windSite({ scale, shape }) {
  const below = speed => 1 - Math.exp(-((speed / scale) ** shape));
  const bins = Array.from({ length: 80 }, (_, k) => {
    const speed = 0.25 + k * 0.5;
    const share = below(speed + 0.25) - below(speed - 0.25);
    return { speed, share, powerKw: windPower(speed).electricalKw, partKw: share * windPower(speed).electricalKw };
  });
  const meanSpeed = bins.reduce((sum, bin) => sum + bin.share * bin.speed, 0);
  const meanKw = bins.reduce((sum, bin) => sum + bin.partKw, 0);
  return { bins, meanSpeed, meanKw, atMeanKw: windPower(meanSpeed).electricalKw, yearMwh: meanKw * 8.76, capacityFactor: meanKw / 800 };
}

/** Water of 1000 kg/m³ falling through a turbine. */
export function hydroPlant({ headM, flowM3s, volumeM3 = 0, efficiency = 0.85 }) {
  const powerKw = 9.81 * flowM3s * headM * efficiency;
  const hours = flowM3s > 0 ? volumeM3 / flowM3s / 3600 : 0;
  return { powerKw, hours, energyKwh: flowM3s > 0 ? powerKw * hours : 0 };
}

/** Shares one river state between the bypass, the turbine and the spill. */
export function riverSplit({ inflow, bypass, turbineMax, turbineMin = 0 }) {
  const kept = Math.min(inflow, bypass);
  const available = inflow - kept;
  const turbine = available >= turbineMin ? Math.min(available, turbineMax) : 0;
  return { kept, turbine, spill: available - turbine };
}

// Area shared by two circles as a share of the first one.
function overlapShare(radius, wakeRadius, distance) {
  if (distance >= radius + wakeRadius) return 0;
  if (distance <= wakeRadius - radius) return 1;
  const a = radius * radius * Math.acos((distance * distance + radius * radius - wakeRadius * wakeRadius) / (2 * distance * radius));
  const b = wakeRadius * wakeRadius * Math.acos((distance * distance + wakeRadius * wakeRadius - radius * radius) / (2 * distance * wakeRadius));
  const triangle = 0.5 * Math.sqrt((radius + wakeRadius - distance) * (distance + radius - wakeRadius) * (distance - radius + wakeRadius) * (distance + radius + wakeRadius));
  return (a + b - triangle) / (Math.PI * radius * radius);
}

/**
 * Jensen wakes in a square three-by-three farm. Lengths are in rotor diameters. A direction of 0° blows along the rows.
 * Deficits combine by root sum of squares, and power follows the cube of speed below rated.
 */
export function farmWakes({ directionDeg, spacing, growth = 0.05, thrust = 0.8 }) {
  const along = [Math.cos(radians(directionDeg)), Math.sin(radians(directionDeg))];
  const sites = Array.from({ length: 9 }, (_, k) => [(k % 3) * spacing, Math.floor(k / 3) * spacing]);
  const full = 1 - Math.sqrt(1 - thrust);
  const turbines = sites.map(([x, y]) => {
    const squares = sites.reduce((sum, [ox, oy]) => {
      const [dx, dy] = [x - ox, y - oy];
      const behind = dx * along[0] + dy * along[1];
      if (behind < 1e-6) return sum;
      const wakeRadius = 0.5 + growth * behind;
      const deficit = full * (0.5 / wakeRadius) ** 2 * overlapShare(0.5, wakeRadius, Math.abs(dy * along[0] - dx * along[1]));
      return sum + deficit * deficit;
    }, 0);
    const speed = 1 - Math.sqrt(squares);
    return { x, y, speed, power: speed ** 3 };
  });
  return { turbines, output: turbines.reduce((sum, turbine) => sum + turbine.power, 0) / 9 };
}

/** Tidal-stream device over one 14.77-day cycle. The neap peak speed is half the spring peak. */
export function tidalStream({ springMps, diameterM, ratedKw }) {
  const cutIn = 0.7;
  const area = Math.PI * diameterM * diameterM / 4;
  const speedAt = day => springMps * (0.75 + 0.25 * Math.cos(2 * Math.PI * day / 14.77)) * Math.cos(2 * Math.PI * day * 24 / 12.42);
  const powerAt = day => {
    const speed = Math.abs(speedAt(day));
    return speed < cutIn ? 0 : Math.min(ratedKw, 0.5 * 1025 * area * 0.4 * speed ** 3 / 1000);
  };
  const steps = 14770;
  let sum = 0;
  let still = 0;
  for (let k = 0; k < steps; k += 1) {
    const power = powerAt((k + 0.5) * 14.77 / steps);
    sum += power;
    if (power === 0) still += 1;
  }
  return { speedAt, powerAt, meanKw: sum / steps, stillShare: still / steps };
}

/** Energy a pack can deliver as AC after ageing, inside its allowed window. */
export function agedPack({ nominalKwh, retained, window, efficiency = 0.9 }) {
  const effectiveKwh = nominalKwh * retained;
  const usableKwh = effectiveKwh * window;
  return { effectiveKwh, usableKwh, deliveredKwh: usableKwh * efficiency };
}

/** Flow battery with a 96% converter. Tank energy is measured as DC at the stack. */
export function flowPlant({ stackKw, tankKwh, pumpKw }) {
  const netKw = Math.max(0, stackKw * 0.96 - pumpKw);
  const hours = tankKwh / stackKw;
  return { netKw, hours, netKwh: netKw * hours };
}

/** Flywheel or capacitor. Stored energy follows the square of speed or voltage. */
export function squareStore({ fullKj, stopFraction, pulseKw, pulseSeconds }) {
  const usableKj = fullKj * (1 - stopFraction ** 2);
  const neededKj = pulseKw * pulseSeconds;
  return { usableKj, neededKj, seconds: pulseKw > 0 ? usableKj / pulseKw : Infinity, enough: usableKj >= neededKj - 1e-9 };
}

/** Works back from an AC load to hydrogen and to the electricity that made it, on the 33.3 kWh/kg LHV basis. */
export function hydrogenChain({ loadKw, hours, fuelCell, retention, electrolyser }) {
  const deliveredKwh = loadKw * hours;
  const atFuelCellKwh = deliveredKwh / fuelCell;
  const madeKwh = atFuelCellKwh / retention;
  const inputKwh = madeKwh / electrolyser;
  return { deliveredKwh, atFuelCellKwh, madeKwh, inputKwh, tankKg: madeKwh / 33.3, returned: electrolyser * retention * fuelCell };
}

/** Discounted unit cost. Capital is paid now. Upkeep and energy arrive at the end of each year. */
export function unitCost({ capital, upkeep, yearlyKwh, years, rate }) {
  const rows = Array.from({ length: years }, (_, k) => {
    const weight = (1 + rate) ** -(k + 1);
    return { year: k + 1, weight, cost: upkeep * weight, energyKwh: yearlyKwh * weight };
  });
  const presentCost = capital + rows.reduce((sum, row) => sum + row.cost, 0);
  const presentKwh = rows.reduce((sum, row) => sum + row.energyKwh, 0);
  return { rows, presentCost, presentKwh, perKwh: presentCost / presentKwh };
}
