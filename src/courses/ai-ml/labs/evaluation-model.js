import { randomSource } from './advanced/numerics.js';

// Multiply the probabilities of drawing failures to avoid large binomial coefficients.
export function passAtK(candidates, successes, budget) {
  let noPass = 1;
  for (let drawn = 0; drawn < budget; drawn++) {
    const failuresLeft = candidates - successes - drawn;
    if (failuresLeft <= 0) return 1;
    noPass *= failuresLeft / (candidates - drawn);
  }
  return 1 - noPass;
}

export function plugInPass(candidates, successes, budget) {
  return 1 - (1 - successes / candidates) ** budget;
}

/** Picks `budget` different candidates. The same draw number always gives the same pick. */
export function drawAttempts(candidates, budget, draw) {
  const random = randomSource(3001 + draw * 7919);
  const left = Array.from({ length: candidates }, (_, index) => index);
  return Array.from({ length: budget }, () => left.splice(Math.floor(random() * left.length), 1)[0]);
}
