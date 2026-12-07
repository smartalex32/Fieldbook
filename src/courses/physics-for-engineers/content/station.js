// Synthetic operating point for both candidate screens.
export const station = {
  windSpeed: 20,
  airDensity: 1.2,
  dragCoefficient: 1.2,
  armLength: 1,
  waterDensity: 1000,
  gravity: 9.8,
  inletSpeed: 1,
  inletPressureKpa: 35,
  inletDiameterMm: 40,
  outletRise: 0.5,
  intakeLossKpa: 3,
  vapourPressureKpa: 2.3,
  ambientC: 30,
  ambientPressureKpa: 100,
  heatCapacity: 300,
  heatPower: 10,
  heatingMinutes: 20,
  momentLimit: 60,
  vapourMarginMinimumKpa: 20,
  temperatureLimitC: 43,
  differentialLimitKpa: 4.5,
};

export const candidates = {
  A: { exposureArea: 0.24, outletDiameterMm: 20, resistance: 2 },
  B: { exposureArea: 0.18, outletDiameterMm: 25, resistance: 1.2 },
};
