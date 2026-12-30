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
          {[
            [a, b],
            [b, c],
            [c, d],
            [d, a],
          ].map(([start, end], i) => (
            <g key={i}>{p.arrow(blend(start, end, 0.15), blend(start, end, 0.75), i < 2 ? blue : teal)}</g>
          ))}
          {label(200, 235, 'Four outer steps')}
        </>
      )}
    </>
  );
}

function Normals() {
  return pair((i) => {
    const p = plane(35, 180, 129);
    const ring = [[0, 0], i ? [0, 1] : [1, 0], [1, 1]];
    const centre = [0, 1].map((j) => ring.reduce((s, v) => s + v[j] / 3, 0));
    return (
      <>
        {label(100, 20, i ? 'Clockwise' : 'Counterclockwise')}
        {p.shape(ring, i ? teal : blue)}
        {ring.map((v, j) => (
          <g key={j}>
            {p.arrow(blend(v, ring[(j + 1) % 3], 0.12), blend(v, ring[(j + 1) % 3], 0.77), i ? teal : blue)}
            {p.dot(v, (i ? 'ADC' : 'ABC')[j], v[0] ? 14 : -14, 0)}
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

function Fold() {
  return pair((i) => {
    const p = plane(100, 216, 1);
    const a = [0, 0],
      b = [79, 35],
      c = [0, 158],
      d = [-79, 35];
    const midpoint = i ? [0, 35] : [0, 79];
    return (
      <>
        {label(100, 20, i ? 'Valley' : 'Ridge')}
        {p.shape(i ? [a, b, d] : [a, b, c])}
        {p.shape(i ? [b, c, d] : [a, c, d], teal)}
        {p.line(i ? [b, d] : [a, c], orange)}
        {p.dot(midpoint, i ? '0 m' : '1 m', i ? 0 : 26, i ? -18 : 0)}
        {p.dot(c, '2 m', 30, 0, teal)}
        {p.dot(a, '0 m', 0, 16, blue)}
        {p.dot(b, '0 m', 0, 18, blue)}
        {p.dot(d, '0 m', 0, 18, blue)}
      </>
    );
  });
}

function Collapse() {
  return pair((i) => {
    const p = plane(100, 109, 34);
    const a = i ? [0, 0] : [-0.9, 0],
      b = i ? a : [0.9, 0];
    const top = [0, 1.8],
      bottom = [0, -1.8],
      left = [-2.3, 0],
      right = [2.3, 0];
    return (
      <>
        {label(100, 20, i ? 'After' : 'Before')}
        {p.shape([top, left, bottom, a])}
        {p.shape([top, right, bottom, b])}
        {p.line([left, a])}
        {p.line([b, right])}
        {!i && (
          <>
            {p.shape([top, a, b], orange)}
            {p.shape([a, b, bottom], orange)}
            {p.dot(b)}
          </>
        )}
        {p.dot(a)}
        {label(100, 201, i ? 'One vertex' : 'Two vertices')}
        {p.line(
          [
            [-2.1, -5.2],
            [2.1, -5.2],
          ],
          grey,
          true,
        )}
        {p.shape(
          [
            [-1.4, -5.2],
            [1.4, -5.2],
            [0, i ? -6.4 : -4],
          ],
          i ? orange : teal,
        )}
        {p.dot([0, i ? -6.4 : -4])}
        {p.arrow([1.8, -4], [1.8, -6.4], orange)}
        {label(100, 353, i ? 'Flipped · reject' : 'Neighbour')}
      </>
    );
  });
}

function Scanner() {
  const p = plane(193, 132, 37);
  return (
    <>
      {p.box(-0.5, 2.1, 1, 0.6, blue)}
      {p.text([0, 2.4], 'Scanner', 62, 0)}
      {p.line(
        [
          [-4.4, 0],
          [4.4, 0],
        ],
        grey,
      )}
      {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((x, i) => (
        <g key={x}>{p.dot([x, [0.1, -0.1, -0.1, 0.1, 0, 0.1, -0.1, -0.1, 0.1][i]], undefined, 0, 0, blue)}</g>
      ))}
      {p.arrow([0, 0], [0, 1.8], teal)}
      {p.arrow([0, 0], [0, -1.8], orange, true)}
      {p.text([0, 1.1], 'Towards scanner', 88)}
      {p.text([0, -1.1], 'Other direction', 85)}
      {p.text([-3, 0], 'Fitted line', 0, 24)}
    </>
  );
}

function HalfEdges() {
  const p = plane(48, 201, 150);
  return (
    <>
      {p.box(0, 0, 1, 1, grey, 0.05)}
      {p.arrow([0.04, 0.13], [0.87, 0.96], teal)}
      {p.arrow([0.96, 0.87], [0.13, 0.04], orange)}
      {p.arrow([0, 0], [0.9, 0], blue)}
      {p.arrow([1, 1], [0.1, 1], grey)}
      {['A', 'B', 'C', 'D'].map((v, i) => (
        <g key={v}>{p.dot(rectangle(0, 0, 1, 1)[i], v, i === 0 || i === 3 ? -15 : 15, i < 2 ? 12 : -12, grey)}</g>
      ))}
      {label(123, 24, 'Next of 1')}
      {label(241, 67, '1   A → C', teal, 'start')}
      {label(241, 101, '2   Twin C → A', orange, 'start')}
      {label(241, 135, '3   Next A → B', blue, 'start')}
      {label(122, 226, '3', blue)}
      {label(75, 121, '1', teal)}
      {label(169, 131, '2', orange)}
    </>
  );
}

export default {
  'edge-collapse': [
    'Test the neighbours before merging',
    'Top row · merging the two dots removes the two triangles on their edge. Bottom row · a different merge moves a corner across the opposite edge. The triangle turns over, so reject that move.',
    380,
    Collapse,
  ],
  'terrain-fold': [
    'Same heights, different folds',
    'The orange diagonal joins heights 0 and 2 m on the left and two zeros on the right. At the centre one fold gives 1 m and the other 0 m. The actual ground is at 0.5 m.',
    256,
    Fold,
  ],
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
    'Start in ACD on A → C. Cross to its twin in ABC, then follow the next arrow to leave A again. Staying in ACD instead takes you from C to D.',
    248,
    HalfEdges,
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
    'Both bases measure 2 m. Half the base times the height gives 1 m² on the left and just 0.02 m² on the right. The smallest angle falls from 45° to about 1.1°.',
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
            <path
              d={i ? 'M 72 137 A 48 48 0 0 0 71.99 136.04' : 'M 56 137 A 32 32 0 0 0 46.63 114.37'}
              stroke={orange}
              strokeWidth="3"
              fill="none"
            />
            {i === 1 &&
              p.line(
                [
                  [0.1, 0.27],
                  [0.39, 0.05],
                ],
                orange,
                false,
                1.5,
              )}
            {p.dot([0, 0], i ? '1.1°' : '45°', 1, -34)}
            {p.dot([1, height])}
            {p.text([1, 0], '2 m base', 0, 22)}
          </>
        );
      }),
  ],
  'sample-normal': [
    'One patch, two possible normals',
    'In this side view a line fits the sample dots. Both arrows are perpendicular to it. Use the solid arrow if the visible surface faces the scanner.',
    221,
    Scanner,
  ],
  'points-to-surfaces': [
    'Two ways to fill a blind spot',
    'The dots mark measured positions on a tank section. Both dashed joins fit the ends of the 2 m gap. No measurement inside it distinguishes the flat join from the bulge.',
    183,
    Gap,
  ],
};
