/** Three workers of the same size on the map, in metres. */
export const workersInView = [[13, 10], [13.5, 13], [6, 15]];

/**
 * Places of the workers on a screen of 640 × 360 pixels, whose centre is (320, 180). From above the camera is centred at y = 8 m.
 * Into the distance it stands at y = 0 m, 2 m above the ground, and `scale` pixels show a metre at a distance of 10 m.
 */
export function cameraView({ view, camera, scale }) {
  return workersInView.map(([x, y], id) => {
    if (view === 'above') return { id, distance: 1, size: scale, pixel: [320 + scale * (x - camera), 180 - scale * (y - 8)] };
    const size = scale * 10 / y;
    return { id, distance: y, size, pixel: [320 + size * (x - camera), 180 + size * 2] };
  });
}
