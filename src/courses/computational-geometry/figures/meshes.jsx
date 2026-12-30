import React from 'react';
import { blend, gapProfile, rectangle, sample } from '../labs/constructions.js';
import { terrainMesh } from '../labs/surfaces.js';
import { blue, grey, label, orange, pair, plane, teal } from './parts.jsx';

function Tile({ mode }) {
  const p = plane(106, 211, 180),
    [a, b, c, d] = rectangle(0, 0, 1, 1);
  return (
    <>
      {p.shape([a, b, c])}
      {p.shape([a, c, d], teal)}
      {[a, b, c, d].map((v, i) => (
        <g key={i}>{p.dot(v, 'ABCD'[i], v[0] ? 18 : -18, 0, blue)}</g>
      ))}
      {mode === 'ids' ? (
        <>
          {p.text([0.68, 0.28], 'ABC')}
          {p.text([0.32, 0.72], 'ACD')}
          {p.ring(a, 0.07, orange)}
          {p.ring(c, 0.07, orange)}
          {p.text([0.5, 0], '1 m', 0, 20)}
        </>
      ) : (
        <>
          {p.arrow([0.8, 0.71], [0.29, 0.2])}
          {p.arrow([0.2, 0.29], [0.71, 0.8], teal)}
          {mode === 'walk' ? (
            [
              [a, b],
              [b, c],
              [c, d],
              [d, a],
            ].map(([start, end], i) => (
              <g key={i}>{p.arrow(blend(start, end, 0.15), blend(start, end, 0.75), i < 2 ? blue : teal)}</g>
            ))
          ) : (
            <>
              {p.text([0.78, 0.23], 'C → A')}
              {p.text([0.22, 0.77], 'A → C')}
            </>
          )}
          {label(200, 235, mode === 'walk' ? 'Four outer steps' : 'One diagonal · two uses')}
        </>
      )}
    </>
  );
}

function Normals({ samples = false }) {
  return pair((i) => {
    const p = plane(35, 180, 129);
    const pts = samples
      ? [
          [0, 0],
          [1, 0],
          [0, 1],
        ]
      : i
        ? [
            [0, 0],
            [0, 1],
            [1, 1],
          ]
        : [
            [0, 0],
            [1, 0],
            [1, 1],
          ];
    const ring = i && samples ? [pts[0], pts[2], pts[1]] : pts;
    const centre = [0, 1].map((j) => pts.reduce((s, v) => s + v[j] / 3, 0));
    return (
      <>
        {label(100, 20, i ? 'Clockwise' : 'Anticlockwise')}
        {p.shape(ring, i ? teal : blue)}
        {ring.map((v, j) => (
          <g key={j}>
            {p.arrow(blend(v, ring[(j + 1) % 3], 0.12), blend(v, ring[(j + 1) % 3], 0.77), i ? teal : blue)}
            {p.dot(v, samples ? 'ABC'[pts.indexOf(v)] : (i ? 'ADC' : 'ABC')[j], v[0] ? 14 : -14, 0)}
          </g>
        ))}
        {p.ring(centre, 0.112, orange)}
        {i ? (
          <>
            {p.line(
              [
                [-0.07, -0.07],
                [0.07, 0.07],
              ].map(([x, y]) => [x + centre[0], y + centre[1]]),
              orange,
            )}
            {p.line(
              [
                [-0.07, 0.07],
                [0.07, -0.07],
              ].map(([x, y]) => [x + centre[0], y + centre[1]]),
              orange,
            )}
          </>
        ) : (
          p.dot(centre)
        )}
        {label(100, 211, i ? '−z · into page' : '+z · out of page')}
      </>
    );
  });
}

function Grid() {
  const { vertices, faces } = terrainMesh(2, 'rising'),
    p = plane(103, 221, 96);
  return (
    <>
      {faces.map((face, i) => (
        <g key={i}>
          {p.shape(
            face.map((id) => vertices[id]),
            i % 2 ? teal : blue,
          )}
        </g>
      ))}
      {vertices.map((v, i) => (
        <g key={i}>{p.dot(v, i, i % 3 === 0 ? -15 : 15, i > 5 ? -12 : 12)}</g>
      ))}
      {label(337, 127, '2 m')}
      {label(200, 266, '9 vertices · 8 faces')}
    </>
  );
}

function Gap() {
  const p = plane(200, 92, 61);
  return (
    <>
      {[-1, 1].map((sign) => (
        <g key={sign}>
          {p.line(sample((t) => [sign * (1 + 1.6 * t), gapProfile(1 + 1.6 * t)]))}
          {sample((t) => [sign * (1 + 1.6 * t), gapProfile(1 + 1.6 * t)], 5).map((v, i) => (
            <g key={i}>{p.dot(v, undefined, 0, 0, blue)}</g>
          ))}
        </g>
      ))}
      {p.line(
        [
          [-1, 0],
          [1, 0],
        ],
        teal,
        true,
      )}
      {p.line(
        sample((t) => [2 * t - 1, gapProfile(2 * t - 1)]),
        orange,
        true,
      )}
      {label(200, 32, 'Bulge · 0.2 m', orange)}
      {p.line(
        [
          [0, 0.82],
          [0, 0.2],
        ],
        grey,
        true,
        1.3,
      )}
      {label(200, 116, 'Flat join', teal)}
      {label(200, 157, 'No samples from −1 to 1 m')}
    </>
  );
}

export default {
  'shared-ids': [
    'Give the seam the same names',
    'The two triangles list six corners in all. Reusing A and C leaves four distinct vertices. Equal coordinates alone do not tell the file to join the panels.',
    258,
    () => <Tile mode="ids" />,
  ],
  'face-walk': [
    'Walk around both faces',
    'Follow ABC and ACD back to their starts. Two of the six steps follow AC in opposite directions. The other four trace the outside of the tile.',
    260,
    () => <Tile mode="walk" />,
  ],
  'half-edge-and-normals': [
    'Read the seam in both directions',
    'The lower triangle uses C to A. The upper one uses A to C. The arrows are separated slightly so you can see the two uses of the same diagonal.',
    261,
    Tile,
  ],
  'normal-flip': [
    'What changes when a face turns over?',
    'For the flat 1 m square, ABC gives a vertical cross product of +1 m². Reversing the other face to ADC gives −1 m². Its normal now points into the page.',
    239,
    Normals,
  ],
  'terrain-grid': [
    'A shared grid of survey points',
    'Number the corners along each row of the 2 m tile. Three rows of three give nine vertices. Splitting four cells in two gives eight triangles.',
    290,
    Grid,
  ],
  'mesh-generation-and-simplification': [
    'Keep the same base and lower the tip',
    'Both bases measure 2 m. Half the base times the height gives 1 m² on the left and just 0.02 m² on the right. The second triangle is almost flat.',
    207,
    () =>
      pair((i) => {
        const p = plane(24, 137, 76),
          height = i ? 0.02 : 1;
        return (
          <>
            {label(100, 23, 'Height ' + height + ' m')}
            {p.shape([
              [0, 0],
              [2, 0],
              [1, height],
            ])}
            {p.line(
              [
                [1, 0],
                [1, height],
              ],
              orange,
              true,
            )}
            {p.dot([1, height])}
            {p.text([1, 0], '2 m base', 0, 22)}
          </>
        );
      }),
  ],
  'sample-normal': [
    'One patch, two possible normals',
    'The same three samples at (0, 0), (1, 0) and (0, 1) m all have zero height. Both normals fit. A known viewing direction can help choose a consistent side.',
    239,
    () => <Normals samples />,
  ],
  'points-to-surfaces': [
    'Two ways to fill a blind spot',
    'The dots mark measured positions on a tank section. Both dashed joins fit the ends of the 2 m gap. No measurement inside it distinguishes the flat join from the bulge.',
    183,
    Gap,
  ],
};
