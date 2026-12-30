// Vertices on a 200 × 200 polished field, independent of the sampling grid.
const openings = {
  A: [
    [
      [18, 25],
      [38, 16],
      [61, 24],
      [65, 42],
      [53, 60],
      [39, 56],
      [36, 39],
      [21, 38],
    ],
    [
      [95, 103],
      [107, 83],
      [126, 58],
      [142, 69],
      [140, 92],
      [122, 100],
      [115, 119],
      [99, 116],
    ],
    [
      [138, 161],
      [151, 157],
      [165, 168],
      [159, 181],
      [143, 184],
      [136, 176],
    ],
    [
      [53, 137],
      [60, 134],
      [66, 140],
      [62, 147],
      [54, 145],
    ],
  ],
  B: [
    [
      [56, 6],
      [84, 1],
      [102, 8],
      [101, 27],
      [90, 42],
      [62, 38],
    ],
    [
      [114, 50],
      [136, 36],
      [147, 18],
      [162, 27],
      [159, 48],
      [146, 62],
      [121, 61],
    ],
    [
      [96, 84],
      [127, 72],
      [153, 78],
      [163, 62],
      [190, 57],
      [198, 72],
      [175, 99],
      [160, 101],
      [152, 119],
      [112, 124],
      [95, 110],
    ],
    [
      [37, 130],
      [48, 117],
      [61, 127],
      [63, 150],
      [54, 163],
      [39, 154],
    ],
    [
      [76, 168],
      [93, 155],
      [104, 177],
      [98, 198],
      [81, 196],
    ],
    [
      [23, 78],
      [34, 74],
      [43, 79],
      [42, 86],
      [30, 85],
    ],
  ],
};

export function insideOpening(vertices, x, y) {
  let inside = false;
  vertices.forEach(([a, b], i) => {
    const [u, v] = vertices.at(i - 1);
    if (b > y !== v > y && x < a + ((u - a) * (y - b)) / (v - b)) inside = !inside;
  });
  return inside;
}

export function section(key) {
  const polygons = openings[key];
  const voidCells = Array.from({ length: 100 }, (_, i) => i).filter((i) =>
    polygons.some((shape) => insideOpening(shape, 10 + 20 * (i % 10), 10 + 20 * Math.floor(i / 10))),
  );
  const area = polygons.reduce(
    (total, shape) =>
      total +
      Math.abs(
        shape.reduce((sum, [x, y], i) => {
          const [u, v] = shape.at(i - 1);
          return sum + (u * y - x * v) / 2;
        }, 0),
      ),
    0,
  );
  return { polygons, voidCells, areaPercent: area / 400 };
}
