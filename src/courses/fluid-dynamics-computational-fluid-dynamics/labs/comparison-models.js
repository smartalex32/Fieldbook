// Water at fixed volume flow 0.0006 m³/s. The slot has a constant depth.
export function nozzle(areaMm2) {
  return { areaMm2, speed: 600 / areaMm2 };
}

export function balance(outlet) {
  const inlet = 0.12;
  return { inlet, outlet, correction: inlet - outlet };
}

// Unit integral on an infinite line after 20 seconds at 0.25 m/s.
export function dispersion(diffusivity) {
  const centre = 5;
  const sigma = Math.sqrt(40 * diffusivity);
  const density = x => Math.exp(-0.5 * ((x - centre) / sigma) ** 2) / (Math.sqrt(2 * Math.PI) * sigma);
  return { centre, sigma, density };
}

export function refinement(ratio) {
  const cells = 2e6 * ratio ** 3;
  return { ratio, cells, megabytes: cells * 5 * 8 / 1e6, updates: ratio ** 4 };
}

export function flap(stiffness) {
  const travel = 2000 / stiffness;
  return { travel, clearance: 20 - travel };
}
