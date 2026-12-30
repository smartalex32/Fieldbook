import { station as s, candidates } from '../content/station.js';
import { idealWaterFlow, enclosureHeating } from './models.js';

export function stationScreen(name) {
  const { exposureArea, outletDiameterMm, resistance } = candidates[name];
  const drag = 0.5 * s.airDensity * s.windSpeed ** 2 * s.dragCoefficient * exposureArea;
  const moment = drag * s.armLength;
  const flow = idealWaterFlow(s.inletSpeed, outletDiameterMm / s.inletDiameterMm, s.outletRise);
  const margin = s.inletPressureKpa + flow.pressureChange / 1000 - s.intakeLossKpa - s.vapourPressureKpa;
  const temperature = (minutes) =>
    s.ambientC + enclosureHeating(s.heatPower, resistance, s.heatCapacity, minutes * 60).rise;
  const finalC = temperature(s.heatingMinutes);
  const pressure = (s.ambientPressureKpa * (finalC - s.ambientC)) / (s.ambientC + 273.15);
  const checks = [
    ['Moment', 'N·m', moment, s.momentLimit],
    ['Temperature', '°C', finalC, s.temperatureLimitC],
    ['Pressure difference', 'kPa', pressure, s.differentialLimitKpa],
    ['Vapour margin', 'kPa', margin, s.vapourMarginMinimumKpa, true],
  ].map(([label, unit, value, limit, minimum = false]) => ({
    label,
    unit,
    value,
    limit,
    minimum,
    pass: minimum ? value >= limit : value <= limit,
  }));
  return {
    drag,
    moment,
    temperature,
    finalC,
    pressure,
    margin,
    speed: flow.outletSpeed,
    checks,
    steadyC: s.ambientC + s.heatPower * resistance,
  };
}
