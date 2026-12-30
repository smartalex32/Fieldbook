import React from 'react';
import { blend, floor, plots, rectangle, sitesAt, surveyWall } from '../labs/constructions.js';
import { convexHull, quadrilateralDelaunay, triangulateEars, twiceArea, voronoiCells } from '../labs/planar.js';
import { blue, grey, label, orange, pair, plane, teal } from './parts.jsx';

function Room({ mode }) {
  const p = plane(108, 210, 46),
    ear = triangulateEars(floor)[0];
  const cut = [floor[2], floor[4]];
  return (
    <>
      {p.grid(0, 0, 4, 4)}
      {p.shape(floor)}
      {mode === 'wrap' && (
        <>
          {p.shape(floor.slice(2, 5), orange, 0.2)}
          {p.line([...convexHull(floor), floor[0]], teal, true, 3)}
          {p.text([3, 3], '2 m²', 29, -22)}
          {p.text([1.5, 1], '12 m²')}
        </>
      )}
      {mode === 'seam' && (
        <>
          {p.box(0, 2, 2, 2, teal, 0.15)}
          {p.line(
            [
              [0, 2],
              [2, 2],
            ],
            orange,
            true,
          )}
          {p.text([1, 3], '4 m²')}
          {p.text([2, 1], '8 m²')}
        </>
      )}
      {mode === 'fan' && (
        <>
          {p.line([floor[2], floor[0]])}
          {p.line([floor[2], floor[5]], grey, true)}
          {p.line(cut, orange, true)}
          {p.dot(blend(...cut, 0.5), '(3, 3)', 46, -13)}
          {p.text(floor[2], '(4, 2)', 37)}
          {p.text(floor[4], '(2, 4)', 26, -11)}
        </>
      )}
      {mode === 'ear' && (
        <>
          {p.shape(ear, teal, 0.3)}
          {p.line([ear[0], ear[2]], orange, true)}
          {p.text([2.9, 0.62], Number(twiceArea(ear)) / 2 + ' m²')}
          {p.text([1, 2.7], '8 m²')}
        </>
      )}
      {p.text([2, 0], '4 m', 0, 20)}
      {p.text([0, 2], '4 m', -25)}
    </>
  );
}

function Support() {
  const p = plane(115, 203, 83),
    points = [...rectangle(0, 0, 2, 2), [1, 0], [1, 1], [2, 2]];
  const hull = convexHull(points);
  return (
    <>
      {p.shape(hull)}
      {p.line(
        [
          [-1, 0],
          [3, 0],
        ],
        teal,
        true,
      )}
      {hull.map((v, i) => (
        <g key={i}>{p.dot(v, i === 2 ? 'Two records' : undefined, 0, -17, blue)}</g>
      ))}
      {p.dot(points[4], 'On edge', 0, 20)}
      {p.dot(points[5], 'Inside')}
      {p.text([0, 1], '2 m', -32)}
    </>
  );
}

function Stack() {
  const points = [
    [0, 0],
    [1, 1],
    [2, 0],
  ];
  return pair((i) => {
    const p = plane(26, 137, 74);
    return (
      <>
        {label(100, 20, i ? 'Remove the peak' : 'Try the next turn')}
        {p.line(points, i ? grey : orange, !!i)}
        {i && p.arrow(...convexHull(points).slice(0, 2), teal)}
        {points.map((v, j) => (
          <g key={j}>{p.dot(v, '(' + v.join(', ') + ')', 0, j === 1 ? -16 : 18, j === 1 ? orange : blue)}</g>
        ))}
        {label(100, 192, i ? 'Lower edge' : 'Turn = −2 m²')}
      </>
    );
  });
}

function Cuts() {
  return [12, 6, 4].map((area, i) => {
    const p = plane(18 + i * 132, 127, 25);
    return (
      <g key={i}>
        {p.grid(0, 0, 4, 3)}
        {p.box(0, 0, 4, 3, grey, 0, true)}
        {p.box(i ? 2 : 0, i === 2 ? 1 : 0, i ? 2 : 4, i === 2 ? 2 : 3)}
        {i === 1 &&
          p.line(
            [
              [2, -0.3],
              [2, 3.3],
            ],
            orange,
          )}
        {i === 2 &&
          p.line(
            [
              [-0.3, 1],
              [4.3, 1],
            ],
            orange,
          )}
        {p.text([2, 4.2], ['Original', 'x ≥ 2 m', 'y ≥ 1 m'][i])}
        {p.text([2, -1], area + ' m²')}
      </g>
    );
  });
}

export function Overlay({ x = 2, lab = false }) {
  const { first, second, common, area, kind } = plots(x);
  const p = lab ? plane(38, 190, 36) : plane(65, 211, 45);
  return (
    <>
      {p.grid(0, 0, lab ? 9 : 6, 4)}
      {p.shape(first)}
      {p.shape(second, teal, 0.12, true)}
      {area > 0 ? p.shape(common, orange, 0.3) : x === 4 && p.line(common, orange, false, 5)}
      {p.text([2, 0], 'Plot A', 0, 20, blue)}
      {p.text([x + 2, 4], 'Plot B', 0, -19, teal)}
      {lab ? (
        label(200, 238, kind + ' · ' + area + ' m²')
      ) : (
        <>
          {p.text([1, 1.5], '8 m²')}
          {p.text([3, 2], '4 m²')}
          {p.text([5, 2.5], '8 m²')}
        </>
      )}
    </>
  );
}

function Offset() {
  const p = plane(110, 214, 85);
  return (
    <>
      <rect
        x={88.75}
        y={22.75}
        width={212.5}
        height={212.5}
        rx={21.25}
        fill={teal}
        fillOpacity=".14"
        stroke={teal}
        strokeWidth="2.5"
        strokeDasharray="6 3"
      />
      {p.box(0, 0, 2, 2)}
      {p.ring([-0.25, 1], 0.25, orange, false, 0.18)}
      {p.dot([-0.25, 1])}
      {p.text([-0.25, 1], '−0.25 m', -43, -40)}
      {p.text([1, 1], '2 m × 2 m')}
      {p.text([2.25, 1], 'Limit', 35, 0, teal)}
    </>
  );
}

function Passage() {
  return pair((i) => {
    const p = plane(20, 185, 145);
    const wall = [
      [0, 0.5],
      [0.15, 0.5],
      [0.3, 0.6],
      [0.8, 0.6],
      [0.95, 0.5],
      [1.1, 0.5],
    ];
    return (
      <>
        {label(100, 21, i ? 'Shortcut' : 'Survey')}
        {p.box(0.45, -0.22, 0.2, 0.22, grey)}
        {p.line(wall, i ? grey : blue, !!i)}
        {i === 1 &&
          p.line(
            [
              [0, 0.5],
              [1.1, 0.5],
            ],
            orange,
          )}
        {p.ring([0.55, i ? 0.25 : 0.3], 0.25, teal)}
        {p.dot([0.55, i ? 0.25 : 0.3])}
        {p.line(
          [
            [0.34, 0],
            [0.27, 0],
            [0.27, i ? 0.5 : 0.6],
            [0.34, i ? 0.5 : 0.6],
          ],
          grey,
        )}
        {label(101, 61, i ? '0.50 m' : '0.60 m')}
        {label(149, 201, 'Pillar')}
      </>
    );
  });
}

function Reflected() {
  return pair((i) => {
    const p = plane(i ? 160 : 40, 98, 116);
    const sign = i ? -1 : 1;
    return (
      <>
        {label(100, 22, i ? 'Forbidden positions' : 'Robot')}
        {p.shape(
          [
            [-0.12 * sign, 0.38],
            [-0.12 * sign, -0.38],
            [sign, 0],
          ],
          i ? orange : blue,
        )}
        {p.arrow([0, 0], [sign, 0], i ? orange : blue)}
        {p.dot([0, 0], i ? 'P' : 'R', -sign * 23, 0)}
        {p.dot([sign, 0], i ? 'R' : 'P', sign * 18, 0)}
        {label(100, 162, i ? '1 m west' : '1 m east')}
      </>
    );
  });
}

export function SurveyWall({ toleranceCm = 15, showTolerance = false }) {
  const p = plane(32, 120, 420);
  const { samples, chosen, split } = surveyWall(toleranceCm);
  return (
    <>
      {showTolerance && toleranceCm > 0 && p.box(0, 0, 0.8, toleranceCm / 100, teal, 0.18, false, 0)}
      {p.line(samples, grey)}
      {p.line([samples[0], samples[4]], grey, true)}
      {p.line([[0.4, 0], samples[2]], orange, true)}
      {p.text([0.4, 0.12], '0.12 m', 0, -23)}
      {samples.map((a, i) => (
        <g key={i}>{p.dot(a, undefined, 0, 0, i === 2 ? orange : grey)}</g>
      ))}
      {p.line(
        chosen.map(([x, y]) => [x, y - 0.28]),
        teal,
      )}
      {chosen.map(([x, y], i) => (
        <g key={i}>{p.dot([x, y - 0.28], undefined, 0, 0, teal)}</g>
      ))}
      {label(200, 18, 'Survey')}
      {label(200, 162, split ? 'Split at the peak' : 'Keep the ends')}
    </>
  );
}

const pairSites = [
  [-2, 0],
  [2, 0],
];
function Territory({ mode }) {
  const p = plane(200, 142, 38),
    [left, right] = voronoiCells(pairSites, -3, 3);
  return (
    <>
      {p.shape(left, blue, 0.14, false, 0)}
      {mode === 'stations' && p.shape(right, teal, 0.14, false, 0)}
      {p.line(
        [
          [0, -3],
          [0, 3],
        ],
        grey,
        true,
      )}
      {p.text([0, 3], 'x = 0', 0, -14)}
      {mode === 'window' ? (
        <>
          {p.box(-3, -3, 6, 6, grey, 0, true)}
          {p.text([-1.5, 1.6], '18 m²')}
          {p.text([-1.5, -3], '3 m', 0, 17)}
          {p.text([-3, 0], '6 m', -26)}
        </>
      ) : (
        <>
          {p.line(pairSites, grey)}
          {p.dot(
            [mode === 'stations' ? 1 : -1, 0],
            mode === 'stations' ? 'Playground' : 'x = −1 m',
            mode === 'stations' ? 20 : 0,
            -22,
          )}
          {p.text([-1.5, -1.6], mode === 'stations' ? 'To A · 3 m' : 'A closer')}
          {p.text([1.5, -1.6], mode === 'stations' ? 'To B · 1 m' : 'B closer')}
        </>
      )}
      {p.dot(pairSites[0], 'A', 0, 19, blue)}
      {p.dot(pairSites[1], 'B', 0, 19, teal)}
    </>
  );
}

function FourSites({ mode }) {
  const sites = sitesAt(mode === 'disk' ? 1 : 2),
    p = plane(200, 135, 38);
  const mesh = quadrilateralDelaunay(sites);
  return (
    <>
      {mode === 'cells' ? (
        <>
          {voronoiCells(sites, -3, 3).map((cell, i) => (
            <g key={i}>{p.shape(cell, i % 2 ? blue : teal)}</g>
          ))}
          {p.dot([0, 0], 'Tie', 23, 17)}
          {p.line([...sites, sites[0]], grey, true)}
        </>
      ) : (
        <>
          {p.ring([0, 0], Math.sqrt(8), grey, true)}
          {mode === 'disk' ? (
            <>
              {p.shape(sites.slice(0, 3))}
              {p.line([[0, 0], sites[3]], orange)}
              {p.dot([0, 0], 'Centre', 43, 24, grey)}
            </>
          ) : (
            <>
              {mesh.faces.map((face, i) => (
                <g key={i}>
                  {p.shape(
                    face.map((j) => sites[j]),
                    i ? teal : blue,
                  )}
                </g>
              ))}
              {p.line(
                mesh.diagonal.map((i) => sites[i]),
                blue,
                false,
                4,
              )}
              {p.line(
                mesh.choices[1].map((i) => sites[i]),
                orange,
                true,
              )}
            </>
          )}
        </>
      )}
      {sites.map((v, i) => (
        <g key={i}>
          {p.dot(
            v,
            'ABCD'[i],
            mode === 'disk' && i === 3 ? 5 : v[0] * 9,
            mode === 'disk' && i === 3 ? -16 : 0,
            i === 3 ? orange : blue,
          )}
        </g>
      ))}
    </>
  );
}

function Bank() {
  return pair((i) => {
    const p = plane(32, 172, 34);
    const a = [0, 0],
      b = [4, 0],
      c = [4, 3],
      d = [0, 4];
    return (
      <>
        {label(100, 18, i ? 'Bank retained' : 'Free diagonal')}
        {p.shape([a, b, c, d])}
        {!i && p.line([a, c], orange)}
        {p.line([d, b], teal, !i, 3)}
        {[a, b, c, d].map((q, j) => (
          <g key={j}>{p.dot(q, undefined, 0, 0, blue)}</g>
        ))}
        {label(100, 199, i ? 'Bank is an edge' : 'Crossing')}
      </>
    );
  });
}

export default {
  riverbank: [
    'Make the riverbank a required edge',
    'The dashed bank crosses the free diagonal. Requiring the bank as an edge makes the triangles meet along it instead.',
    222,
    Bank,
  ],
  'wall-samples': [
    'Five samples and one shortcut',
    'Measure straight down from the peak to the dashed shortcut. At a tolerance of 0.15 m even this largest gap is allowed, so the lower drawing keeps just the ends.',
    260,
    SurveyWall,
  ],
  'reflected-triangle': [
    'When the nose touches P',
    'P is a point on the obstacle and R is the robot’s reference point. The nose touches P when R is one metre west of it. Turn the footprint half a turn about R, then place R at P. The turned triangle covers every position of R that makes the robot hit P.',
    188,
    Reflected,
  ],
  'notch-string': [
    'The string bridges the missing corner',
    'A 4 m square loses a 2 m square, leaving 12 m². The taut string encloses an extra triangle of 2 × 2 ÷ 2 = 2 m².',
    253,
    () => <Room mode="wrap" />,
  ],
  'floor-seam': [
    'Cut along a seam',
    'A 4 m by 2 m strip and a 2 m square fill the room. Their areas add to 8 + 4 = 12 m². The seam adds no area.',
    253,
    () => <Room mode="seam" />,
  ],
  'square-support': [
    'Seven records, four corners',
    'The lower support line has every site on or above it. Merge one duplicate and leave out the two points that add no corner. That leaves 7 − 1 − 2 = 4.',
    245,
    Support,
  ],
  'lower-stack': [
    'Undo one stop on the lower route',
    'The step to (1, 1) m followed by (2, 0) m gives 1 × 0 − 1 × 2 = −2 m². Undo the middle stop on the lower chain. It can still appear on the upper one.',
    220,
    Stack,
  ],
  'escaped-fan': [
    'A diagonal outside the room',
    'Halfway between (4, 2) and (2, 4) m sits (3, 3) m. Both coordinates exceed 2 m, putting the midpoint in the missing corner.',
    253,
    () => <Room mode="fan" />,
  ],
  'first-ear': [
    'Remove one corner',
    'The first triangle has a 4 m base and a 2 m height. Removing its 4 m² leaves 12 − 4 = 8 m² inside the remaining outline.',
    253,
    () => <Room mode="ear" />,
  ],
  'clip-cut': [
    'Two cuts through one plot',
    'Keep the right half of the 4 m by 3 m plot. Then cut away the bottom metre. The remaining area is 2 × 2 = 4 m².',
    180,
    Cuts,
  ],
  'clip-and-overlay': [
    'Count the common ground once',
    'The plots share a 2 m by 2 m patch. Counting both full plots counts it twice. The union covers 12 + 12 − 4 = 20 m².',
    258,
    Overlay,
  ],
  'offset-and-simplify': [
    'The centre follows a rounded path',
    'The robot has radius 0.25 m. Its centre reaches x = −0.25 m at the left wall. As the rim follows a corner the centre traces a quarter circle of that same radius.',
    259,
    Offset,
  ],
  'clearance-retest': [
    'A shortcut can close a route',
    'Subtract the 0.50 m diameter from each gap. The centre can move across 0.10 m in the survey. After simplification only a touching position remains.',
    236,
    Passage,
  ],
  'station-halves': [
    'Which station serves the playground?',
    'From (1, 0) m it is 3 m to A at (−2, 0) and 1 m to B at (2, 0). On the dashed line the distances tie.',
    279,
    () => <Territory mode="stations" />,
  ],
  'neighbours-only': [
    'A shared point is different from an edge',
    'The four stations at (±2, ±2) m lie √8 m from the centre. A and C share only that point. A and B share a whole boundary ray. Dashed links join stations whose territories share an edge.',
    272,
    () => <FourSites mode="cells" />,
  ],
  'bisector-strip': [
    'The dividing line is straight',
    'Subtract the squared distance to B from that to A. At x = −1 m the result is 1 − 9 = −8 m². Everywhere on the shaded side A is at least as close.',
    279,
    () => <Territory mode="bisector" />,
  ],
  'clipped-cell': [
    'A window makes an unbounded cell look finite',
    'The dashed window runs from −3 to 3 m on each axis. Only 3 × 6 = 18 m² of the left cell is visible. It continues beyond the frame.',
    297,
    () => <Territory mode="window" />,
  ],
  'empty-disk': [
    'D lies inside the circle through A, B and C',
    'The squared radius is 2² + 2² = 8 m². D at (−2, 1) m gives 4 + 1 = 5 m². Triangle ABC fails the empty-disk test.',
    270,
    () => <FourSites mode="disk" />,
  ],
  'choose-diagonal': [
    'One mesh at a four-way tie',
    'All four sites are √8 m from the centre, so they lie on one circle and none is inside it. Either diagonal is allowed. The circle test decides this, regardless of the diagonal length. Use solid AC for two triangles. Dashed BD is an alternative, never a third edge across them.',
    270,
    () => <FourSites mode="choice" />,
  ],
};
