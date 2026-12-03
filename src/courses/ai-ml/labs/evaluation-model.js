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
