import React from 'react';
import { svgColors as c } from '../../../components/lab/FigureKit.jsx';
import { blend, hole, oblique, rail, square, triangleAreas } from '../labs/constructions.js';
import { containmentTrace, orientation, segmentIntersection } from '../labs/planar.js';
import { blue, grey, label, orange, pair, plane, teal } from './parts.jsx';

function Warehouse() {
  return pair((i) => {
    const p = plane(34, 153, 32);
    return (
      <>
        {label(100, 21, i ? 'East by 1 m' : 'Original corner')}
        {p.grid(0, 0, 4, 3)}
        {p.arrow([i, 0], [3, 0])}
        {p.arrow([3, 0], [3, 2], teal)}
        {p.dot([i, 0], 'Start', 0, 18, blue)}
        {p.box(2.75, 1.75, 0.5, 0.5, orange, 0.4)}
        {p.text([3, 2], 'Crate', 0, -21)}
        {p.text([3, 0], 3 - i + ' m', -16 * (3 - i), -15)}
        {p.text([3, 1], '2 m', 24)}
      </>
    );
  });
}

function Crossing() {
  const p = plane(110, 204, 45),
    a = [
      [0, 2],
      [4, 2],
    ],
    b = [
      [3, 0],
      [3, 4],
    ];
  const hit = segmentIntersection(...a, ...b).points[0];
  return (
    <>
      {p.grid(0, 0, 4, 4)}
      {p.line(a, blue, false, 4)}
      {p.line(b, teal, false, 4)}
      {p.dot(hit, '(3, 2)', 38, -18)}
      {p.text(a[0], '(0, 2)', -35)}
      {p.text(a[1], '(4, 2)', 35)}
      {p.text(b[0], '(3, 0)', 38)}
      {p.text(b[1], '(3, 4)', 38)}
      {p.text([1.5, 2], '3 of 4 m', 0, 22)}
    </>
  );
}

function Beam() {
  const p = plane(8, 179, 44);
  return (
    <>
      {p.arrow([1, 2], [8.5, 2], teal, true)}
      {p.line(
        [
          [1, 2],
          [5, 2],
        ],
        blue,
        false,
        5,
      )}
      {[0, 0.5, 1, 1.5].map((t) => (
        <g key={t}>
          {p.dot(blend([1, 2], [5, 2], t), 't = ' + t, 0, -20, t > 1 ? teal : blue)}
          {p.text([1 + 4 * t, 2], 1 + 4 * t + ' m', 0, 22)}
        </g>
      ))}
      {label(140, 27, 'Painted segment', blue)}
      {label(316, 27, 'Ray continues', teal)}
      {label(200, 153, 'Distance east · y = 2 m')}
    </>
  );
}

function Membership() {
  const p = plane(284, 112, 37);
  return (
    <>
      {p.line(
        [
          [-6.8, 0],
          [-2.8, 0],
        ],
        blue,
        false,
        4,
      )}
      {p.dot([-6.8, 0], '1 m', 0, 20, blue)}
      {p.dot([-2.8, 0], '5 m', 0, 20, blue)}
      {p.dot([-4.8, 0], '(3, 2)')}
      {label(106, 54, 'On the segment')}
      {p.ring([0, 0], 2, teal)}
      {p.line(
        [
          [0, 0],
          [0, 2],
        ],
        grey,
        true,
      )}
      {p.text([0, 1], '2 m', -22)}
      {p.dot([1, 0], '(1, 0)', 0, 20)}
      {label(284, 17, 'Inside the disk')}
    </>
  );
}

export function Rail({ x = 5, clamp = true }) {
  const { point, foot, closest } = rail(x),
    p = plane(122, 178, 39);
  const outside = foot[0] !== closest[0];
  return (
    <>
      {p.grid(-2, 0, 8, 3)}
      {p.line(
        [
          [-2.5, 0],
          [6.5, 0],
        ],
        grey,
        true,
      )}
      {p.line(
        [
          [0, 0],
          [4, 0],
        ],
        blue,
        false,
        6,
      )}
      {p.line([point, foot], teal, true)}
      {p.line(
        [
          [x - 0.24, 0],
          [x - 0.24, 0.24],
          [x, 0.24],
        ],
        teal,
        false,
        1.6,
      )}
      {clamp && p.line([point, closest], orange)}
      {p.dot(point, 'P (' + x + ', 3)', 0, -19)}
      {p.dot([0, 0], 'A', 0, 20, blue)}
      {p.dot([4, 0], 'B', 0, 20, blue)}
      {outside && p.dot(foot, 'F', 0, 20, teal)}
      {clamp && p.ring(closest, 0.23, orange)}
      {p.text([2, 0], '4 m rail', 0, 42)}
      {p.text([x, 1.5], '3 m', x < 0 ? -24 : 24)}
    </>
  );
}

export function Tetrahedron({ base = 6, depth = 3, height = 2, order = 0 }) {
  const p = order ? plane(77, 142, 24) : plane(130, 164, 38);
  const [a, b, c, top] = [
    [0, 0],
    [base, 0],
    [0, depth],
    [0, 0, height],
  ].map(oblique);
  const path = order === 1 ? [a, b, c] : [a, c, b];
  return (
    <>
      {p.shape([a, c, top], teal)}
      {p.shape([a, b, top], blue)}
      {p.line([c, b], grey, true, 1.5)}
      {p.line([a, top], orange)}
      {order !== 0 && (
        <>
          {p.arrow(blend(path[0], path[1], 0.16), blend(path[0], path[1], 0.8), orange)}
          {p.arrow(blend(path[1], path[2], 0.16), blend(path[1], path[2], 0.8), orange, true)}
          {label(100, 21, order === 1 ? 'A → B → C' : 'A → C → B')}
          {label(100, 191, order === 1 ? '+8 m³' : '−8 m³')}
        </>
      )}
      {p.dot(a, 'A', 0, 19)}
      {p.dot(top, 'Apex', 0, -16)}
      {p.dot(b, 'B', 10, 16, blue)}
      {p.dot(c, 'C', -14, 1, blue)}
      {!order && (
        <>
          {p.text(blend(a, b, 0.5), base + ' m', 0, 20)}
          {p.text(blend(a, c, 0.5), depth + ' m', -24, 19)}
          {p.text(top, height + ' m', 44, -16)}
          {p.line(
            [
              [0, 1.8],
              [0.65, 2.32],
            ],
            orange,
            false,
            1.4,
          )}
        </>
      )}
    </>
  );
}

export function Areas({ base = 6, depth = 3, point = [2, 1], heights = [1, 4, 7] }) {
  const corners = [
      [0, 0],
      [base, 0],
      [0, depth],
    ],
    p = plane(64, 202, depth === 3 ? 46 : 41);
  const { parts, weights } = triangleAreas(corners, point);
  const value = weights.reduce((s, w, i) => s + w * heights[i], 0);
  return (
    <>
      {corners.map((v, i) => (
        <g key={i}>{p.shape([point, corners[(i + 1) % 3], corners[(i + 2) % 3]], [blue, orange, teal][i], 0.22)}</g>
      ))}
      {corners.map((v, i) => (
        <g key={i}>{p.dot(v, 'ABC'[i] + ' · ' + heights[i] + ' m', 0, i === 2 ? -18 : 20, blue)}</g>
      ))}
      {p.dot(point, 'P', 14, -16)}
      {label(296, 87, 'P · ' + Number(value.toFixed(3)) + ' m', orange)}
      {label(296, 34, 'Areas (m²)')}
      {label(296, 58, parts.join(' + '))}
    </>
  );
}

export function Boundary({ height = 4, y = 2 }) {
  const p = plane(68, 198, 42);
  return (
    <>
      {p.grid(0, 0, 4, height)}
      {p.box(0, 0, 4, height)}
      {p.line(
        [
          [4, 0],
          [4, height],
        ],
        teal,
        false,
        5,
      )}
      {p.dot([4, y], '(4, ' + y + ')', 43, 0)}
      {p.text([2, 0], '4 m', 0, 19)}
      {p.text([0, height / 2], height + ' m', -26)}
      {p.text([4, height], 'Edge', 38, 0, teal)}
    </>
  );
}

function Products() {
  const p = plane(43, 117, 3.2);
  return (
    <>
      {[80, 81].map((v, i) => (
        <g key={i}>
          {p.box(0, 16 - 16 * i, v, 8, i ? teal : blue, 0.25)}
          {p.text([v, 20 - 16 * i], v + ' m²', 39)}
          {p.text([30, 20 - 16 * i], i ? '9 × 9' : '10 × 8')}
        </g>
      ))}
      {p.line(
        [
          [80, 25],
          [80, -3],
        ],
        orange,
        true,
        1.5,
      )}
      {p.line(
        [
          [80, -3],
          [38, -15],
        ],
        grey,
        true,
        1.2,
      )}
      {p.line(
        [
          [81, -3],
          [81, -15],
        ],
        grey,
        true,
        1.2,
      )}
      {p.box(38, -21, 43, 6, orange, 0.25)}
      {label(232, 209, 'Last 1 m² · enlarged')}
    </>
  );
}

function IntegerGrid() {
  const p = plane(148, 155, 88);
  return (
    <>
      {p.grid(-1, 0, 3, 1)}
      {p.line(
        [
          [-0.2, -0.2],
          [1.2, 1.2],
        ],
        grey,
        true,
      )}
      {p.arrow([1, 1], [0, 0])}
      {p.dot([1, 1], 'B (n, n − 1)', -69, -18, blue)}
      {p.dot([0, 0], 'C (n − 1, n − 2)', 75, 18)}
      {label(101, 112, 'line AB')}
      {p.text([0.5, 0.5], '1 m west', 82, 7)}
      {p.text([0.5, 0.5], '1 m south', 82, 29)}
      {label(200, 213, 'Last metre of each axis · n = 10⁹')}
    </>
  );
}

function Band() {
  const n = 1e9,
    result = orientation([0, 0], [n, n - 1], [n - 1, n - 2], 1e-9);
  const p = plane(200, 108, 65),
    d = result.distance * 1e9;
  return (
    <>
      {p.box(-2.25, -1, 4.5, 2, teal, 0.1, true)}
      {p.arrow([-2.3, 0], [2.3, 0])}
      {p.text([-2, 0], 'A', 0, -15)}
      {p.text([2, 0], 'B', 0, -15)}
      {p.line(
        [
          [0, 0],
          [0, d],
        ],
        orange,
      )}
      {p.dot([0, d], 'C', -17, 0)}
      {p.text([0, d], '−0.707 nm', 65, -8)}
      {label(200, 23, '+1 nm')}
      {label(200, 196, '−1 nm')}
    </>
  );
}

function Parcel({ ray = false }) {
  return pair((i) => {
    const p = plane(94, 105, 22),
      q = [2 * i, 0];
    const { kind, crossings } = containmentTrace(q, square, [hole]);
    return (
      <>
        {p.shape(square)}
        {p.shape(hole, c.plot, 1)}
        {p.shape(hole, teal, 0, true)}
        {ray ? (
          <>
            {p.arrow(q, [4.3, 0], grey, true)}
            {crossings.map((v, j) => (
              <g key={j}>{p.dot(v)}</g>
            ))}
            {p.dot(q, 'Q', 0, -15, blue)}
            {label(96, 17, 'Q = (' + q.join(', ') + ')')}
            {label(96, 193, crossings.length + ' · ' + kind)}
          </>
        ) : (
          <>
            {i === 0 && p.shape(hole, blue, 0.14)}
            {i === 0 && p.box(-3, -3, 6, 6, blue, 0.04)}
            {label(94, 17, i ? 'Courtyard removed' : 'Outer plot')}
            {label(94, 194, i ? '36 − 4 = 32 m²' : '6 × 6 = 36 m²')}
            {i ? p.dot([0, 0]) : p.text([0, 0], '2 m')}
          </>
        )}
      </>
    );
  });
}

function Normal() {
  const p = plane(58, 152, 61);
  return (
    <>
      {p.line([
        [-0.6, 0],
        [5.2, 0],
      ])}
      {p.dot([0, 0], 'A (1, 2)', 6, 24)}
      {p.arrow([0, 0], [0, 1], teal)}
      {p.text([0, 1], 'n = (0, 1)', 13, -21)}
      {p.line(
        [
          [2, 0],
          [2, 1],
        ],
        grey,
        true,
      )}
      {p.dot([2, 0], '(3, 2)', 0, 23)}
      {p.dot([2, 1], '(3, 3)')}
      {p.text([2, 1], '1 · off the line', 45, 0, undefined, 'start')}
      {p.text([2, 0], '0 · on the line', 45, 23, undefined, 'start')}
      {label(341, 133, 'y = 2')}
    </>
  );
}

function Steps() {
  const p = plane(58, 203, 159);
  return (
    <>
      {p.shape([
        [0, 0],
        [1, 0],
        [0, 1],
      ])}
      {p.dot([0, 0], 'A', -16, 10)}
      {p.dot([1, 0], 'B', 16, 10)}
      {p.dot([0, 1], 'C', -16, -5)}
      {p.arrow([0, 0], [0.5, 0], teal)}
      {p.arrow([0, 0], [0, 0.25], teal)}
      {p.text([0.25, 0], 'u = ½', 0, 19)}
      {p.text([0, 0.125], 'v = ¼', -29)}
      {p.line(
        [
          [0, 0.25],
          [0.5, 0.25],
          [0.5, 0],
        ],
        teal,
        true,
      )}
      {p.dot([0.5, 0.25], 'Inside', -43, 18)}
      {p.dot([0.75, 0.75], 'Outside', 47, 0)}
      {p.text([0.75, 0.75], '¾ + ¾ > 1', 57, 24)}
    </>
  );
}

function Nearest() {
  const p = plane(94, 150, 60);
  return (
    <>
      {p.shape([
        [0, 0],
        [3, 0],
        [0, 2],
      ])}
      {p.ring([0.7, 0.65], 0.14, teal)}
      {p.dot([0.7, 0.65], 'Inside', 38, 2)}
      {p.line(
        [
          [1, -1],
          [1, 0],
        ],
        grey,
        true,
      )}
      {p.dot([1, -1], 'Query', 0, 19)}
      {p.dot([1, 0], 'Edge', 32, 19, teal)}
      {p.line(
        [
          [4, 0.5],
          [3, 0],
        ],
        grey,
        true,
      )}
      {p.dot([4, 0.5], 'Query')}
      {p.dot([3, 0], 'Corner', 16, 21, teal)}
    </>
  );
}

function Rounded() {
  const p = plane(69, 105, 1);
  return (
    <>
      {p.line(
        [
          [-40, 0],
          [300, 0],
        ],
        grey,
      )}
      {[0, 128, 256].map((x) => (
        <g key={x}>
          {p.line([
            [x, -8],
            [x, 8],
          ])}
          {p.text([x, 0], x ? 'N + ' + x : 'N', 0, 26)}
        </g>
      ))}
      {p.dot([0, 0], undefined, 0, 0, blue)}
      {p.line(
        [
          [1, 8],
          [90, 56],
        ],
        orange,
        true,
      )}
      {p.text([90, 56], 'N + 1', 32, 0)}
      {p.line(
        [
          [1, 0],
          [1, 10],
        ],
        orange,
      )}
      {label(200, 174, 'First two values · enlarged')}
      {p.dot([40, -122], 'N', 0, 20, blue)}
      {p.dot([222, -122], 'N + 1', 0, 20)}
      {p.arrow([214, -122], [49, -122], orange)}
      {label(200, 207, 'Rounds back')}
    </>
  );
}

function RayHeights() {
  const p = plane(281, 146, 43);
  return (
    <>
      {p.ring([0, 0], 1)}
      {[0, 1, 2].map((y) => (
        <g key={y}>
          {p.arrow([-5, y], [2, y], teal)}
          {p.dot([-5, y], 'y = ' + y, -32, 0, blue)}
          {p.text([-3, y], ['Two hits', 'One hit', 'Miss'][y], 0, -18)}
        </g>
      ))}
      {p.dot([-1, 0], '4', -14, 22)}
      {p.dot([1, 0], '6', 14, 22)}
      {p.dot([0, 1], '5', 0, -16)}
    </>
  );
}

function RayCorner() {
  const p = plane(49, 117, 45);
  return (
    <>
      {p.shape([
        [0, -2],
        [3, -2],
        [4, 0],
        [3, 2],
        [0, 2],
      ])}
      {p.arrow([1, 0], [7, 0], orange)}
      {p.dot([1, 0], 'Inside')}
      {p.line(
        [
          [4, 0],
          [3, 2],
        ],
        teal,
        false,
        5,
      )}
      {p.line(
        [
          [3, -2],
          [4, 0],
        ],
        grey,
        true,
        4,
      )}
      {p.dot([4, 0])}
      {p.text([4, 1], 'Counts', 22, 0, undefined, 'start')}
      {p.text([4, -1], 'Does not count', 22, 0, undefined, 'start')}
    </>
  );
}

export default {
  'ray-corner': [
    'One crossing at a shared corner',
    'Only the upper edge reaches above the ray. Counting both edges would give two crossings and wrongly put this inside point outside.',
    230,
    RayCorner,
  ],
  'three-rays': [
    'Two hits, one hit or a miss',
    'Each ray starts at x = −5 m and goes right by 1 m per step. The numbers beside the circle give the step counts at the hits.',
    215,
    RayHeights,
  ],
  'rounded-products': [
    'One square metre between products',
    'N is 999,999,998,000,000,000 m². The blue marks are 128 m² apart. The orange mark is just 1 m² to the right of N. The enlarged view shows why it rounds back to N.',
    273,
    Rounded,
  ],
  'triangle-nearest': [
    'Three places a shortest trip can end',
    'Look down on the triangle. The inside query is already on the triangle. Follow the dashed lines from the other two queries to the nearest edge point and corner.',
    255,
    Nearest,
  ],
  'triangle-steps': [
    'Two fractions place a point',
    'Go halfway along AB and add a quarter of AC. These fractions add to less than one. Three quarters of each would take you outside.',
    248,
    Steps,
  ],
  'line-normal': [
    'A normal points straight across the line',
    'Move from A to each test point. The dot product with the upward arrow reads just the change in height, in metres.',
    201,
    Normal,
  ],
  'warehouse-grid': [
    'One crate, two starting points',
    'Each square is one metre wide. Move the origin 1 m east. The same crate now reads (3 − 1, 2) = (2, 2) m.',
    200,
    Warehouse,
  ],
  'crossing-answer': [
    'Where the paths cross',
    'The paths cross. To mark the spot, go three quarters of the 4 m horizontal path to reach (3, 2) m.',
    232,
    Crossing,
  ],
  'beam-steps': [
    'One step covers four metres',
    'Half a step takes the beam from 1 to 3 m. At one and a half steps it reaches 7 m, beyond the paint at 5 m.',
    180,
    Beam,
  ],
  'parametric-and-implicit': [
    'Two different membership tests',
    'The paint includes (3, 2) m. For a circle of radius 2 m centred at the origin, (1, 0) m gives 1² + 0² = 1 m². That falls short of 4 m², so the point misses the rim.',
    210,
    Membership,
  ],
  'projection-and-closest-points': [
    'A right angle beyond the rail',
    'The perpendicular from P reaches F at 5 m. The step fraction is 20 ÷ 16 = 1.25. There is no rail at F.',
    244,
    () => <Rail clamp={false} />,
  ],
  'rail-clamp': [
    'Use the last available fixing',
    'Stop at B. The cable now spans 1 m across and 3 m up. Its length is √10 ≈ 3.162 m, longer than the 3 m drop to F.',
    244,
    Rail,
  ],
  'turn-area': [
    'One turn, half a rectangle',
    'The 6 m by 3 m rectangle covers 18 m². Going A, B, C gives +9 m² for the triangle. Going A, C, B gives −9 m².',
    220,
    () => {
      const p = plane(75, 178, 43);
      return (
        <>
          {p.grid(0, 0, 6, 3)}
          {p.box(0, 0, 6, 3, grey, 0, true)}
          {p.shape([
            [0, 0],
            [6, 0],
            [0, 3],
          ])}
          {p.arrow([0, 0], [6, 0])}
          {p.arrow([0, 0], [0, 3], teal)}
          {p.text([0, 0], 'A', -16, 14)}
          {p.text([6, 0], 'B', 15, 14)}
          {p.text([0, 3], 'C', -16, -9)}
          {p.text([3, 0], 'U = (6, 0)', 0, 20)}
          {p.text([0, 3], 'W = (0, 3)', 53, -22)}
          {p.text([1.6, 1], '9 m²')}
        </>
      );
    },
  ],
  'lifted-area': [
    'A point above the survey triangle',
    'Lift the apex 2 m above A. The triangular pyramid fills one third of a prism with the same base and height. Its volume is 9 × 2 ÷ 3 = 6 m³.',
    201,
    Tetrahedron,
  ],
  'area-volume-barycentrics': [
    'Three equal shares',
    'Each opposite triangle covers 3 of the 9 m². At P (2, 1) m the three corner heights have equal weight, giving (1 + 4 + 7) ÷ 3 = 4 m.',
    250,
    Areas,
  ],
  'paint-contact': [
    'A point or a length?',
    'The first pair of stripes shares only the mark at 4 m. Bring the second stripe back to 3 m and the common length becomes 4 − 3 = 1 m.',
    213,
    () => {
      return [4, 3].map((start, i) => {
        const p = plane(50, 52 + i * 102, 50);
        return (
          <g key={start}>
            {p.line(
              [
                [0, 0],
                [4, 0],
              ],
              blue,
              false,
              9,
            )}
            {p.line(
              [
                [start, 0],
                [6, 0],
              ],
              teal,
              true,
              5,
            )}
            {p.line(
              [
                [start, 0],
                [4, 0],
              ],
              orange,
              false,
              9,
            )}
            {p.dot([start, 0])}
            {p.dot([4, 0])}
            {[0, ...new Set([start, 4]), 6].map((x) => (
              <g key={x}>{p.text([x, 0], x + ' m', 0, 23)}</g>
            ))}
            {p.text([3, 0], i ? 'Overlap · 1 m' : 'Touch · 0 m', 0, -25)}
          </g>
        );
      });
    },
  ],
  'door-edge': [
    'A mark on the bay boundary',
    'At (4, 2) m the distance to the right edge is 4 − 4 = 0 m. A closed bay includes the mark. A strict interior test excludes it.',
    239,
    Boundary,
  ],
  'close-products': [
    'The sign is in the last square metre',
    'The first area falls short by 1 m². Here 80 − 81 is exact. At much larger scales rounding can erase a difference this small.',
    232,
    Products,
  ],
  'ray-roots': [
    'Two forward hits',
    'Start at (−2, 0) m and move 1 m per step. The ray enters the unit disk at step 1 and leaves at step 3. Here a = 1, b = −4 and c = 3. The discriminant is 16 − 12 = 4, so there are two hits at t = 1 and t = 3.',
    216,
    () => {
      const p = plane(223, 105, 78);
      return (
        <>
          {p.ring([0, 0], 1)}
          {p.arrow([-2, 0], [1.9, 0], teal)}
          {p.dot([-2, 0], 'Start', 0, 20, blue)}
          {[-1, 1].map((x) => (
            <g key={x}>{p.dot([x, 0], 't = ' + (2 + x), 38 * x, -22)}</g>
          ))}
          {p.line(
            [
              [0, 0],
              [0, 1],
            ],
            grey,
            true,
          )}
          {p.text([0, 0.5], '1 m', 22)}
          {p.text([0, 0], '0', 0, 20)}
        </>
      );
    },
  ],
  'integer-grid': [
    'Read the grid before rounding',
    'Enlarged near B. C is 0.707 nm off line AB, far too little to see here. Both coordinates of C are 1 m smaller. Keep the original integers so the turn test can use that difference.',
    238,
    IntegerGrid,
  ],
  'band-distance': [
    'Clockwise and within the band',
    'Turn AB horizontal and enlarge the perpendicular scale. Divide −1 m² by the length of AB. C sits 0.707 nanometres below the line, within a 1 nm band. C is moved to the middle for space. It really lies about 1.4 m from B.',
    221,
    Band,
  ],
  'endpoint-turn': [
    'The segments touch at B',
    'The two turns about AB give −12 and +12 m². About CD, A gives +24 m² and B gives 0. The zero puts B on the line through CD. B is between its ends. Both closed segments include that point.',
    230,
    () => {
      const p = plane(179, 112, 39);
      return (
        <>
          {p.grid(-3, -2, 6, 4)}
          {p.line([
            [-3, 0],
            [3, 0],
          ])}
          {p.line(
            [
              [3, -2],
              [3, 2],
            ],
            teal,
          )}
          {p.dot([-3, 0], 'A', -16, 0, blue)}
          {p.dot([3, 0], 'B', 17, 0)}
          {p.dot([3, 2], 'D', 17, 0, teal)}
          {p.dot([3, -2], 'C', 17, 0, teal)}
          {p.text([0, 0], '6 m', 0, 21)}
          {p.text([3, 1], '+12 m²', -51)}
          {p.text([3, -1], '−12 m²', -51)}
        </>
      );
    },
  ],
  'forward-ray': [
    'Only one ray reaches the floor',
    'Start 1 m above the floor with a 1 m step. Pointing up requires t = −1 to reach it. Pointing down reaches it at t = 1.',
    208,
    () =>
      pair((i) => {
        const p = plane(100, 150, 60);
        return (
          <>
            {p.line(
              [
                [-1.3, 0],
                [1.3, 0],
              ],
              grey,
            )}
            {p.line(
              [
                [0, 1],
                [0, 0],
              ],
              grey,
              true,
            )}
            {p.arrow([0, 1], [0, i ? 0 : 2])}
            {p.dot([0, 1], '1 m', 27, 0)}
            {p.text([0, 0], 'Floor · 0 m', 0, 20)}
            {label(48, 29, i ? 'Down' : 'Up')}
            {p.text([0, 0], i ? 'Hit' : 'Behind', -45, -17)}
          </>
        );
      }),
  ],
  'parcel-hole': [
    'Remove the courtyard',
    'The outer square covers 36 m². Removing the central 2 m by 2 m garden leaves 32 m². The centre belongs to the hole.',
    220,
    Parcel,
  ],
  'parcel-ray': [
    'Count crossings to the right',
    'From the garden centre the ray crosses two boundaries. From (2, 0) m it crosses just the outer edge. Only the second point lies in the building.',
    220,
    () => <Parcel ray />,
  ],
};
