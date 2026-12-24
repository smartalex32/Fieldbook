/*
 * Side-scan section over a flat bed with straight rays. The towfish is `altitude` metres above the bed.
 * A thin upright object `height` metres tall stands `range` metres away along the ground.
 */
export function sideScan({ altitude, range, height }) {
  const tall = height >= altitude;
  const topSlant = Math.hypot(range, altitude - height);
  // The ray over the top of the object reaches the bed where similar triangles close.
  const shadowEnd = tall ? null : range * altitude / (altitude - height);
  return {
    shadowEnd,
    shadowLength: tall ? null : shadowEnd - range,
    firstEcho: Math.min(altitude, topSlant),
    topSlant,
    baseSlant: Math.hypot(range, altitude),
    endSlant: tall ? null : Math.hypot(shadowEnd, altitude),
  };
}

/** Strength from 0 to 1 of the return at one slant range. `present` is false on image rows that miss the object. */
export function returnStrength({ altitude, range, height, slant, present = true, speckle = 0 }) {
  const { topSlant, baseSlant, endSlant } = sideScan({ altitude, range, height });
  // A close wreck can answer before the bed straight below does.
  if (present && height > 0 && slant >= topSlant && slant <= baseSlant) return 1;
  if (slant < altitude) return 0;
  const ground = Math.sqrt(slant ** 2 - altitude ** 2);
  const bed = (0.62 - 0.004 * ground) * (1 - 0.35 * speckle);
  if (!present || height <= 0) return bed;
  return slant > baseSlant && (endSlant === null || slant < endSlant) ? 0 : bed;
}
