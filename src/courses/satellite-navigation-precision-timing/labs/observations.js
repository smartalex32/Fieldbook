export function visibility(bearing, elevation) {
  const cutoff = bearing === 90 ? 20 : 10;
  return { cutoff, margin: elevation - cutoff, visible: elevation >= cutoff };
}

export function skyPoint(x, y, radius, bearing, elevation) {
  const distance = radius * (1 - elevation / 90);
  const angle = bearing * Math.PI / 180;
  return [x + distance * Math.sin(angle), y - distance * Math.cos(angle)];
}
