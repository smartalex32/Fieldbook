// All quantities are SI except where the function name or parameter states otherwise.
const gravity = 9.8;
export const releaseHeightStep = 0.025;

export function crateForces(mass, pull, staticCoefficient) {
  const normal = mass * gravity;
  const breakaway = staticCoefficient * normal;
  const sliding = pull > breakaway;
  const friction = sliding ? 0.75 * breakaway : pull;
  const net = pull - friction;
  return { normal, breakaway, friction, net, acceleration: net / mass, sliding };
}

export function projectile(speed, angleDegrees, height) {
  const angle = angleDegrees * Math.PI / 180;
  const vx = angleDegrees === 90 ? 0 : speed * Math.cos(angle);
  const vy = speed * Math.sin(angle);
  const time = (vy + Math.sqrt(vy * vy + 2 * gravity * height)) / gravity;
  return {
    time,
    range: vx * time,
    peak: height + vy * vy / (2 * gravity),
    at: seconds => [vx * seconds, Math.max(0, height + seconds * (vy - 0.5 * gravity * seconds))],
  };
}

export function cartCollision(incomingMass, targetMass, speed, restitution) {
  const momentum = incomingMass * speed;
  const totalMass = incomingMass + targetMass;
  const incomingAfter = (momentum - targetMass * restitution * speed) / totalMass;
  const targetAfter = (momentum + incomingMass * restitution * speed) / totalMass;
  const beforeEnergy = 0.5 * incomingMass * speed * speed;
  const afterEnergy = 0.5 * (incomingMass * incomingAfter ** 2 + targetMass * targetAfter ** 2);
  return { incomingAfter, targetAfter, momentum, beforeEnergy, afterEnergy };
}

export function oscillatorGain(naturalHz, dampingRatio, driveHz) {
  const ratio = driveHz / naturalHz;
  return 1 / Math.hypot(1 - ratio ** 2, 2 * dampingRatio * ratio);
}

export function oscillatorPeak(naturalHz, dampingRatio) {
  return naturalHz * Math.sqrt(Math.max(0, 1 - 2 * dampingRatio ** 2));
}

export function idealWaterFlow(inletSpeed, diameterRatio, elevationChange) {
  const density = 1000;
  const outletSpeed = inletSpeed / diameterRatio ** 2;
  const pressureChange = 0.5 * density * (inletSpeed ** 2 - outletSpeed ** 2) - density * gravity * elevationChange;
  return { outletSpeed, pressureChange };
}

export function gasExpansion(initialPressure, volumeRatio, process) {
  const startingVolume = 0.001;
  const startingTemperature = 293.15;
  const gamma = 5 / 3;
  const isothermal = process === 'isothermal';
  const pressure = initialPressure / volumeRatio ** (isothermal ? 1 : gamma);
  const temperatureRatio = isothermal ? 1 : volumeRatio ** (1 - gamma);
  const work = initialPressure * startingVolume * (isothermal
    ? Math.log(volumeRatio)
    : (1 - temperatureRatio) / (gamma - 1));
  return { pressure, temperature: startingTemperature * temperatureRatio, work };
}

export function enclosureHeating(power, resistance, capacity, seconds) {
  const timeConstant = resistance * capacity;
  const steadyRise = power * resistance;
  const rise = steadyRise * -Math.expm1(-seconds / timeConstant);
  return { timeConstant, steadyRise, rise };
}

export function soundAt(distance, pathLossDbPerMetre, sourceSpeed) {
  const referenceDistance = 4;
  const soundSpeed = 340;
  const emittedFrequency = 500;
  return {
    levelChange: -20 * Math.log10(distance / referenceDistance) - pathLossDbPerMetre * (distance - referenceDistance),
    frequency: emittedFrequency * soundSpeed / (soundSpeed - sourceSpeed),
  };
}

// Steady-state displacement lag behind a sinusoidal force, in degrees from 0 to 180.
export function oscillatorPhase(naturalHz, dampingRatio, driveHz) {
  const ratio = driveHz / naturalHz;
  return Math.atan2(2 * dampingRatio * ratio, 1 - ratio ** 2) * 180 / Math.PI;
}
