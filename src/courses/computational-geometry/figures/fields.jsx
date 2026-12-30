import React from 'react';
import {
  controls,
  quadratic,
  quarterCircle,
  rectangle,
  saddleCorners,
  saddleValues,
  sample,
} from '../labs/constructions.js';
import { cellContour, circleDistance } from '../labs/surfaces.js';
import { blue, grey, label, minus, orange, pair, plane, teal } from './parts.jsx';

export function Profile({ t = 0.5, steps = true, lab = false }) {
  const p = plane(42, 207, 79),
    { left, right, point } = quadratic(t);
  return (
    <>
      {p.grid(0, 0, 4, 2)}
      {p.line(controls, grey, true)}
      {p.line(
        sample((s) => quadratic(s).point),
        blue,
        false,
        3.5,
      )}
      {controls.map((v, i) => (
        <g key={i}>{p.dot(v, i === 1 ? 'Handle (2, 2)' : '(' + v.join(', ') + ')', 0, i === 1 ? -19 : 20, grey)}</g>
      ))}
      {steps ? (
        <>
          {p.line([left, right], teal, false, 3)}
          {[left, right].map((v, i) => (
            <g key={i}>{p.dot(v, lab ? undefined : '(' + v.join(', ') + ')', i ? 26 : -26, -17, teal)}</g>
          ))}
        </>
      ) : (
        p.line([controls[1], point], orange, true)
      )}
      {p.dot(point, lab ? undefined : '(2, 1)', 0, 22)}
      {label(200, 252, lab ? 'Fraction t = ' + t.toFixed(2) : 'Distances in metres')}
    </>
  );
}

function Grid() {
  const p = plane(102, 228, 98),
    corners = rectangle(0, 0, 2, 2),
    values = [-1, 1, 1, -1];
  const { segments } = cellContour(corners, values, 0);
  return (
    <>
      {p.shape(corners, grey, 0.04)}
      {p.line(segments[0], teal, false, 4)}
      {corners.map((v, i) => (
        <g key={i}>{p.dot(v, values[i] > 0 ? '+1' : '−1', v[0] ? 23 : -23, 0, blue)}</g>
      ))}
      {segments[0].map((v, i) => (
        <g key={i}>{p.dot(v, '0', 0, v[1] ? -16 : 16)}</g>
      ))}
      {p.text([0.5, 0], '1 m', 0, 18)}
      {p.text([1.5, 0], '1 m', 0, 18)}
    </>
  );
}

function Field({ distance = false }) {
  const p = plane(146, 119, 87);
  return (
    <>
      {p.ring([0, 0], 1, teal)}
      {p.arrow([-0.25, 0], [2.57, 0], grey)}
      {[0, 1, 2].map((x) => (
        <g key={x}>
          {p.dot([x, 0], x + ' m', x === 1 ? 20 : 0, 21)}
          {p.text(
            [x, 0],
            distance ? (x === 2 ? '+' : '') + minus(circleDistance(x, 0, 1)) + ' m' : minus(x * x - 1) + ' m²',
            x === 1 ? 20 : 0,
            -23,
          )}
        </g>
      ))}
      {label(300, 49, distance ? 'Signed distance' : 'Squared rule')}
      {label(148, 226, 'Radius 1 m', teal)}
      {label(298, 182, 'Position along x')}
    </>
  );
}

function Saddle() {
  return [-0.25, 0, 0.25].map((level, i) => {
    const { segments, saddle } = cellContour(saddleCorners, saddleValues, level);
    const p = plane(24 + 133 * i, 152, 86);
    return (
      <g key={level}>
        {p.shape(saddleCorners, grey, 0.04)}
        {saddleCorners.map((v, j) => (
          <g key={j}>{p.text(v, minus(saddleValues[j]), 0, v[1] ? -15 : 15)}</g>
        ))}
        {segments.map((line, j) => (
          <g key={j}>
            {p.line(line, teal)}
            {p.dot(line[0])}
            {p.dot(line[1])}
          </g>
        ))}
        {saddle && p.ring(saddle, 0.09, blue)}
        {p.text([0.5, 1], 'Level ' + minus(level), 0, -44)}
        {p.text([0.5, 0], ['To right', 'Four meet', 'To left'][i], 0, 48)}
      </g>
    );
  });
}

// The middle control of seven moves vertically. Both curves have x = 5t.
// Open quadratic knots 0,0,0,1,2,3,4,5,5,5 put this control over [1,4].
function Influence() {
  return pair((i) => {
    const p = plane(20, 170, 32);
    const curve = sample((t) => {
      const x = 5 * t,
        d = Math.abs(x - 2.5);
      const weight = i ? (d < 0.5 ? 0.75 - d * d : 0.5 * Math.max(0, 1.5 - d) ** 2) : 20 * t ** 3 * (1 - t) ** 3;
      return [x, 3.5 * weight];
    });
    return (
      <>
        {label(100, 22, i ? 'B-spline' : 'Bézier')}
        {i === 1 && p.box(1, -0.12, 3, 3.96, teal, 0.12, true)}
        {p.line(
          [
            [0, 0],
            [5, 0],
          ],
          grey,
          true,
        )}
        {p.line(curve, blue)}
        {p.arrow([2.5, 0], [2.5, 3.5], orange, true)}
        {p.dot([2.5, 3.5])}
        {(i ? [0, 0.5, 1.5, 2.5, 3.5, 4.5, 5] : [0, 5 / 6, 10 / 6, 2.5, 20 / 6, 25 / 6, 5]).map((x) => (
          <g key={x}>{p.dot([x, 0], undefined, 0, 0, grey)}</g>
        ))}
        {i
          ? [0, 1, 2, 3, 4, 5].map((x) => <g key={x}>{p.text([x, 0], x, 0, 23)}</g>)
          : label(100, 194, 'Whole interval')}
        {i === 1 && label(100, 218, 'Knot positions')}
      </>
    );
  });
}

function Combinations() {
  const clip = React.useId();
  return pair((i) => {
    const p = plane(82, 108, 60);
    return (
      <>
        {label(100, 20, i ? 'Intersection' : 'Union')}
        <clipPath id={clip + i}>
          <circle cx="82" cy="108" r="60" />
        </clipPath>
        <g clipPath={i ? 'url(#' + clip + i + ')' : undefined}>
          <circle cx="118" cy="108" r="60" fill={teal} opacity=".3" />
        </g>
        {!i && <circle cx="82" cy="108" r="60" fill={teal} opacity=".3" />}
        {p.ring([0, 0], 1, blue, false, 0)}
        {p.ring([0.6, 0], 1, grey, true, 0)}
        {p.dot([-0.8, 0], 'P', 14, -15)}
        {label(100, 194, i ? 'max = +0.4 m' : 'min = −0.2 m')}
        {label(100, 217, i ? 'Outside' : 'Inside')}
      </>
    );
  });
}

function Corner() {
  const p = plane(165, 194, 37);
  return (
    <>
      {p.box(-2.5, -1, 2.5, 1, teal)}
      {p.line(
        [
          [0, 0],
          [0, 4],
          [3, 4],
        ],
        grey,
        true,
      )}
      {p.line(
        [
          [0, 0],
          [3, 4],
        ],
        orange,
      )}
      {p.dot([3, 4], '(3, 4)', 32, 0)}
      {p.dot([0, 0], 'Corner', 35, 21)}
      {p.text([0, 2], '4 m', -23)}
      {p.text([1.5, 4], '3 m', 0, -20)}
      {p.text([1.5, 2], '5 m', 33)}
    </>
  );
}

function Cube() {
  const p = plane(125, 153, 99);
  const back = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  const front = back.map(([x, y]) => [x + 0.46, y + 0.31]);
  return (
    <>
      {p.shape(back, blue, 0.05)}
      {p.shape(front, blue, 0.05)}
      {back.map((a, i) => (
        <g key={i}>{p.line([a, front[i]], grey)}</g>
      ))}
      {p.shape(
        [
          [0, 0.5],
          [0.5, 0],
          [0.23, 0.155],
        ],
        orange,
        0.65,
      )}
      {p.dot([0, 0], '−1', -22, 5)}
      {p.dot([1, 0], '+1', 19, 4, blue)}
      {p.dot([0, 1], '+1', -22, 4, blue)}
      {p.dot(front[0], '+1', 21, -12, blue)}
      {pair((i) => {
        const q = plane(44, 334, 111);
        const a = [0, 0.5],
          b = [0.5, 1],
          c = [1, 0.5],
          d = [0.5, 0];
        return (
          <>
            {label(100, 195, i ? 'Gap' : 'Match')}
            {q.box(0, 0, 1, 1, grey, 0.04)}
            {back.map((corner, j) => (
              <g key={j}>{q.text(corner, j % 2 ? '+' : '−', corner[0] ? 18 : -18)}</g>
            ))}
            {i === 1 && q.shape([a, b, c, d], orange, 0.2, false, 0)}
            {q.line([a, b], blue, false, 5)}
            {q.line([c, d], blue, false, 5)}
            {q.line([a, i ? d : b], orange, true)}
            {q.line([c, i ? b : d], orange, true)}
            {[a, b, c, d].map((v, j) => (
              <g key={j}>{q.dot(v, undefined, 0, 0, grey)}</g>
            ))}
          </>
        );
      })}
    </>
  );
}

export default {
  'cube-pairing': [
    'Match the cut across a shared face',
    'With one −1 corner and seven +1 corners the zero surface cuts three edges halfway. Join the crossings to form a triangle. Below is a different case. The signs alternate around a face shared by two cubes, so there are two ways to join its four crossings. The solid and dashed cuts must agree to avoid a gap.',
    355,
    Cube,
  ],
  'corner-distance': [
    'How far to the corner?',
    'The shaded region continues left and down. The larger of the two separate readings is 4 m. The shortest trip to the region covers the diagonal, 5 m.',
    253,
    Corner,
  ],
  'combined-fields': [
    'One point, two answers',
    'Both disks have radius 1 m. P is 0.8 m from the solid circle’s centre and 1.4 m from the dashed circle’s centre. The signed readings are −0.2 and +0.4 m. The shading shows what each rule keeps.',
    238,
    Combinations,
  ],
  'local-influence': [
    'Lift one handle by the same amount',
    'The grey dots start on a line. Lifting the middle one changes the Bézier curve everywhere between the ends. The quadratic B-spline changes only between knots 1 and 4, inside the shading.',
    240,
    Influence,
  ],
  'handle-lift': [
    'The handle sits above the curve',
    'At halfway the curve reaches 1 m, half the height of the 2 m handle. The handle pulls the curve towards it without touching it.',
    277,
    () => <Profile steps={false} />,
  ],
  'contour-grid': [
    'Find zero along each row',
    'The samples change from −1 to +1 over 2 m. With a constant rate of change the zero lies 1 m along each edge. Join those two points to trace the contour.',
    271,
    Grid,
  ],
  'bezier-splines-and-nurbs': [
    'Halve each pair, then halve again',
    'The first two midpoints are (1, 1) and (3, 1) m. Their midpoint is (2, 1) m, one metre below the handle.',
    277,
    Profile,
  ],
  'rational-arc': [
    'A circular corner from three weighted controls',
    'Use weights 1, √0.5 and 1. At t = 0.5 both coordinates equal (1 + √2) ÷ (2 + √2) ≈ 0.7071 m. Their squares add to 1 m².',
    261,
    () => {
      const p = plane(96, 217, 178);
      return (
        <>
          {p.line(
            [
              [0, 1],
              [1, 1],
              [1, 0],
            ],
            grey,
            true,
          )}
          {p.line(sample(quarterCircle))}
          {p.line([[0, 0], quarterCircle(0.5)], teal)}
          {p.dot(quarterCircle(0.5), 't = 0.5', -47, -3)}
          {p.dot([0, 1], '(0, 1)', -37, 0, grey)}
          {p.dot([1, 1], '(1, 1)', 31, 0, grey)}
          {p.dot([1, 0], '(1, 0)', 31, 0, grey)}
          {p.dot([0, 0], 'Centre', 0, 19, teal)}
          {p.text([0.3, 0.3], '1 m', -27, -10)}
        </>
      );
    },
  ],
  'zero-ring': [
    'Which positions give zero?',
    'Subtract 1 m² from the squared distance to the centre. At x = 0, 1 and 2 m the results are −1, 0 and 3 m². Only zero marks the rim.',
    248,
    Field,
  ],
  'distance-ruler': [
    'How far from the rim?',
    'Subtract the 1 m radius from the distance to the centre. At x = 2 m the result is +1 m. The earlier reading of 3 m² measured a different quantity.',
    248,
    () => <Field distance />,
  ],
  'edge-fraction': [
    'A crossing before the midpoint',
    'The reading must rise 0.25 m out of a total rise of 1 m. Move a quarter of the 2 m edge, or 0.5 m. A midpoint guess would go twice as far.',
    172,
    () => {
      const p = plane(58, 87, 142);
      const [[hit]] = cellContour(rectangle(0, 0, 2, 1), [-0.25, 0.75, 0.75, -0.25], 0).segments;
      return (
        <>
          {p.line([
            [0, 0],
            [2, 0],
          ])}
          {p.dot([0, 0], '−0.25 m', 0, -29, blue)}
          {p.dot([2, 0], '+0.75 m', 0, -29, blue)}
          {p.dot(hit, 'Zero', 0, -21)}
          {p.dot([1, 0], 'Midpoint', 0, 24, grey)}
          {p.text(hit, '0.5 m', 0, 24)}
          {p.text([2, 0], '2 m', 0, 24)}
        </>
      );
    },
  ],
  'saddle-crossings': [
    'Follow the branch from the bottom',
    'At level zero the opposite products tie at 6. All four branches meet at (⅔, ¼) m in this 1 m square. Lower the level and the bottom joins the right. Raise it and the bottom joins the left.',
    228,
    Saddle,
  ],
};
