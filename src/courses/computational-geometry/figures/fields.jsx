import React from 'react';
import { controls, quadratic, quarterCircle, rectangle, saddleCorners, saddleValues, sample } from '../labs/constructions.js';
import { cellContour, circleDistance } from '../labs/surfaces.js';
import { blue, grey, label, orange, plane, teal } from './parts.jsx';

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
          {p.text([x, 0], distance ? circleDistance(x, 0, 1) + ' m' : x * x - 1 + ' m²', x === 1 ? 20 : 0, -23)}
        </g>
      ))}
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
          <g key={j}>{p.text(v, saddleValues[j], 0, v[1] ? -15 : 15)}</g>
        ))}
        {segments.map((line, j) => (
          <g key={j}>
            {p.line(line, teal)}
            {p.dot(line[0])}
            {p.dot(line[1])}
          </g>
        ))}
        {saddle && p.ring(saddle, 0.09, blue)}
        {p.text([0.5, 1], 'Level ' + level, 0, -44)}
        {p.text([0.5, 0], ['To right', 'Four meet', 'To left'][i], 0, 48)}
      </g>
    );
  });
}

export default {
  'handle-lift': [
    'The handle sits above the curve',
    'At halfway the middle control has weight 2 × 0.5² = 0.5. A handle 2 m high pulls the curve up by 1 m.',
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
    'Use weights 1, √0.5 and 1. Halfway along the parameter both coordinates equal (1 + √2) ÷ (2 + √2) ≈ 0.7071 m. Their squares add to 1 m².',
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
          {p.dot(quarterCircle(0.5), 'Halfway', 87, 0)}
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
