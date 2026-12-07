export function quadraticLoss([x, y], kappa) {
  return 0.5 * (x * x + kappa * y * y);
}

// The gradient of the two-coordinate quadratic has curvatures 1 and kappa.
// Zero momentum gives ordinary gradient descent.
export function quadraticDescent(kappa, rate, momentum, steps) {
  const points = [[-4, 1]];
  let velocity = [0, 0];
  for (let step = 0; step < steps; step++) {
    const [x, y] = points.at(-1);
    velocity = [momentum * velocity[0] + x, momentum * velocity[1] + kappa * y];
    points.push([x - rate * velocity[0], y - rate * velocity[1]]);
  }
  return { points, losses: points.map(point => quadraticLoss(point, kappa)) };
}
