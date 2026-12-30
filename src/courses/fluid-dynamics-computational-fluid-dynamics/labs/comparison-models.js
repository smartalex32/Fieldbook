// Water at fixed volume flow 0.0006 m³/s. The slot has a constant depth.
export function nozzle(areaMm2) {
  return { areaMm2, speed: 600 / areaMm2 };
}

export function balance(outlet) {
  const inlet = 0.12;
  return { inlet, outlet, correction: inlet - outlet };
}

// Unit integral on an infinite line at 0.25 m/s.
export function dispersion(diffusivity, time = 20) {
  const centre = .25 * time;
  const sigma = Math.sqrt(2 * time * diffusivity);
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

// Read the same spreading pulse at a fixed probe instead of a fixed time.
export function probeTrace() {
  const concentration = t => dispersion(.01, t).density(5);
  const peak = 25 / (Math.sqrt(.01 ** 2 + .25 ** 2 * 25) + .01);
  const threshold = concentration(peak) * .1;
  let lo = 0, hi = peak;
  for (let i = 0; i < 40; i++) {
    const t = (lo + hi) / 2;
    if (concentration(t) < threshold) lo = t;
    else hi = t;
  }
  return { concentration, peak, first: hi, mean: 5/.25 + 2*.01/.25**2 };
}
