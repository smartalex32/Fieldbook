import { armLengths, radians } from './geometry.js';

export const wheelRadius = 0.1; // m
export const trackWidth = 0.5; // m
export const gravity = 9.81; // m/s²

/** Forward speed in m/s and yaw rate in rad/s from wheel rates in rad/s, rolling without slip. */
export function bodyRates(left, right) {
  return { speed: wheelRadius * (right + left) / 2, yaw: wheelRadius * (right - left) / trackWidth };
}

/** Exact constant-rate pose [x, y, heading] after `seconds`, starting at the origin facing +x. */
export function drivePose(left, right, seconds) {
  const { speed, yaw } = bodyRates(left, right);
  if (Math.abs(yaw) < 1e-9) return [speed * seconds, 0, 0];
  const heading = yaw * seconds;
  return [speed / yaw * Math.sin(heading), speed / yaw * (1 - Math.cos(heading)), heading];
}

/** Torque in N·m for a point load on a massless arm, angle in degrees above horizontal. */
export function loadTorque(mass, reach, angle, acceleration = 0) {
  return { holding: mass * gravity * reach * Math.cos(radians(angle)), speeding: mass * reach ** 2 * acceleration };
}

/**
 * One joint lifting a point load from rest at 0° to `target` degrees. The motor torque is
 * proportional–derivative feedback plus optional gravity compensation, clamped to `limit`.
 */
export function trackJoint({ target = 40, mass = 1, reach = 0.4, stiffness, damping, limit, compensate, seconds = 3, step = 0.002 }) {
  const inertia = mass * reach ** 2;
  const goal = radians(target);
  let angle = 0;
  let rate = 0;
  const trace = [];
  const count = Math.round(seconds / step);
  for (let index = 0; index <= count; index += 1) {
    const load = mass * gravity * reach * Math.cos(angle);
    const feedforward = compensate ? load : 0;
    const wanted = feedforward + stiffness * (goal - angle) - damping * rate;
    const torque = Math.max(-limit, Math.min(limit, wanted));
    if (index % 10 === 0) trace.push({ time: index * step, angle, rate, wanted, torque, feedforward, load });
    rate += (torque - load) / inertia * step;
    angle += rate * step;
    // The arm rests on a stop 10° below horizontal.
    if (angle < radians(-10)) { angle = radians(-10); rate = 0; }
  }
  return trace;
}

/** Distance covered while the response is delayed and then while braking, in metres. */
export function stoppingDistance(speed, delay, braking) {
  return { reacting: speed * delay, braking: speed ** 2 / (2 * braking), seconds: delay + speed / braking };
}

/** Distance travelled and speed `time` seconds after an obstacle is detected. */
export function stoppingState(speed, delay, braking, time) {
  const stop = stoppingDistance(speed, delay, braking);
  if (time >= stop.seconds) return { travelled: stop.reacting + stop.braking, speed: 0 };
  if (time <= delay) return { travelled: speed * time, speed };
  const since = time - delay;
  return { travelled: stop.reacting + speed * since - braking * since ** 2 / 2, speed: speed - braking * since };
}

/** Moment the rover front meets an obstacle or walking person, or null if it stops first. */
export function contactTime(speed, delay, braking, distance, walking = 0) {
  const { seconds } = stoppingDistance(speed, delay, braking);
  const gap = time => distance - walking * time - stoppingState(speed, delay, braking, time).travelled;
  if (gap(seconds) > 0) return null;
  let [clear, met] = [0, seconds];
  for (let step = 0; step < 60; step++) {
    const middle = (clear + met) / 2;
    if (gap(middle) > 0) clear = middle;
    else met = middle;
  }
  return met;
}

/**
 * How far a free shoulder turns when only the elbow motor swings the second link, in degrees.
 * Point load at the tip of a weightless arm, moving level, so gravity does nothing. The motor sits at the
 * elbow and adds no turning effect about the shoulder, so the angular momentum there stays zero.
 */
export function shoulderKick(fromElbow, toElbow, [first, second] = armLengths) {
  const steps = 200;
  const step = (toElbow - fromElbow) / steps;
  return Array.from({ length: steps }, (_, index) => {
    const reach = first * second * Math.cos(radians(fromElbow + (index + 0.5) * step));
    return -(second ** 2 + reach) / (first ** 2 + second ** 2 + 2 * reach) * step;
  }).reduce((sum, turn) => sum + turn, 0);
}
