// Park–Miller generator and Box–Muller normal draws for reproducible lab
// pictures. Lab seeds are positive integers. The result is a unit normal.
export function normalSampler(seed) {
  let state = seed;
  const uniform = () => {
    state = (16807 * state) % 2147483647;
    return state / 2147483647;
  };
  // Advance away from the linearly related first outputs of nearby seeds.
  for (let draw = 0; draw < 8; draw++) uniform();
  return () => Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform());
}
