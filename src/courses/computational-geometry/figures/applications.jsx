import React, { useId } from 'react';
import { doorway } from '../labs/constructions.js';
import { Areas, Boundary, Tetrahedron } from './foundations.jsx';
import { blue, grey, label, minus, orange, pair, plane, teal } from './parts.jsx';

export function Door({ margin = 10, bare = false }) {
  const clip = useId();
  const { width, inset, spare } = doorway(margin);
  const p = plane(200, 148, 146);
  return (
    <>
      {[-1, 1].map((sign) => (
        <g key={sign}>
          {p.box(sign === 1 ? 0.7 : -1.21, -0.46, 0.51, 0.92, grey, 0.12)}
          {p.line(
            [
              [sign * 0.7, -0.46],
              [sign * 0.7, 0.46],
            ],
            grey,
            false,
            5,
          )}
        </g>
      ))}
      {p.ring([0, 0], 0.55, blue, false, 0.15)}
      {p.ring([0, 0], inset, orange, true)}
      {!bare && spare > 0 && p.box(-spare / 2, -0.75, spare, 1.5, teal, 0.32)}
      {!bare && spare === 0 && p.line([[0, -0.75], [0, 0.75]], orange, true)}
      {spare < 0 && <>
        <defs><clipPath id={clip}>
          <rect x={0} y={0} width={200 - 146 * width / 2} height={290} />
          <rect x={200 + 146 * width / 2} y={0} width={100} height={290} />
        </clipPath></defs>
        <circle cx={200} cy={148} r={146 * inset} clipPath={`url(#${clip})`} fill={orange} />
        {label(200, 267, 'Overlap · ' + (-spare / 2).toFixed(2) + ' m each side', orange)}
      </>}
      {p.line([[-0.7, 0.8], [0.7, 0.8]], grey, false, 1.5)}
      {[-0.7, 0.7].map(x => <g key={x}>{p.line([[x, 0.76], [x, 0.84]], grey)}</g>)}
      {label(200, 15, width.toFixed(2) + ' m opening')}
      {label(59, 137, 'Disk', blue)}
      {label(59, 159, '1.10 m', blue)}
      {p.line([[-0.85, -0.17], [-0.45, -0.17]], blue, false, 1.5)}
      {label(200, 290, bare ? 'Bare gap · 0.30 m' : spare > 0 ? 'Centre strip · ' + spare.toFixed(2) + ' m' :
        spare === 0 ? 'Contact only · 0.00 m' : 'No centre strip')}
    </>
  );
}

function Check() {
  const p = plane(200, 135, 157);
  return (
    <>
      {p.box(-0.65, -0.47, 1.3, 1.16, orange, 0.08, true)}
      {label(200, 17, 'Required width · 1.30 m')}
      {[120, 130, 140].map((w, i) => {
        const { width, spare } = doorway(10, w),
          y = 0.49 - 0.44 * i;
        return (
          <g key={w}>
            {p.line(
              [
                [-width / 2, y],
                [width / 2, y],
              ],
              blue,
              false,
              6,
            )}
            {p.text([-0.96, y], width.toFixed(2) + ' m')}
            {p.text([0.97, y], (spare > 0 ? '+' : '') + minus(spare.toFixed(2)) + ' m')}
          </g>
        );
      })}
    </>
  );
}

export default {
  'door-fit': [
    'How much space is left?',
    'The bare disk leaves 1.40 − 1.10 = 0.30 m. The dashed circle adds 0.10 m on each side. That leaves just 0.10 m to spare.',
    307,
    () => <Door bare />,
  ],
  'door-check': [
    'Three tests for a doorway',
    'Subtract 1.30 m from each opening. A negative result means the disk and allowances cannot fit. At zero they just touch. A strict no-contact rule admits only the last case.',
    238,
    Check,
  ],
  'robot-band': [
    'Where may the centre travel?',
    'Set aside 0.55 + 0.10 = 0.65 m on each side. The centre strip is 1.40 − 2 × 0.65 = 0.10 m wide. Staying in the middle leaves 0.05 m spare on each side.',
    307,
    Door,
  ],
  'robot-navigation': [
    'Two crossings on a three-cell route',
    'The centre path crosses the openings at 1 and 2 m in a 3 m corridor. The cells connect. Check each opening against the required width before approving the route.',
    209,
    () => {
      const p = plane(38, 161, 108);
      return (
        <>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              {p.box(i, 0, 1, 1, i % 2 ? teal : blue)}
              {p.text([i + 0.5, 0.78], 'Cell ' + (i + 1))}
            </g>
          ))}
          {p.arrow([0.12, 0.45], [2.87, 0.45], orange)}
          {[1, 2].map((x) => (
            <g key={x}>
              {p.line(
                [
                  [x, 0.22],
                  [x, 0.7],
                ],
                teal,
                true,
                5,
              )}
              {p.dot([x, 0.45])}
              {p.text([x, 0], x + ' m', 0, 21)}
            </g>
          ))}
        </>
      );
    },
  ],
  'map-boundary': [
    'A parcel can cover a point on its edge',
    'The 4 m by 3 m parcel covers 12 m². The point (4, 1) m is on the boundary. Its distance from that edge is 4 − 4 = 0 m, so a strict interior test fails.',
    242,
    () => <Boundary height={3} y={1} />,
  ],
  'ray-order': [
    'A box too far away',
    'The current hit is 3 m along the ray. The next box starts at 5 m. If it contains the whole object, no hit inside it can improve the result by arriving first.',
    182,
    () => {
      const p = plane(29, 93, 48);
      return (
        <>
          {p.box(5, -1, 1.7, 2, grey, 0.09, true)}
          {p.ring([3.5, 0], 0.5, teal)}
          {p.arrow([0, 0], [7.3, 0])}
          {p.dot([0, 0], '0 m', 0, 20, blue)}
          {p.dot([3, 0], 'Hit · 3 m', 0, 46)}
          {p.dot([5, 0], '5 m', 24, 22, grey)}
          {p.line(
            [
              [3, 0.65],
              [5, 0.65],
            ],
            orange,
            true,
          )}
          {p.text([4, 0.65], '2 m', 0, -20)}
          {p.text([5.85, 1], 'Box', 0, -17)}
        </>
      );
    },
  ],
  'plane-check': [
    'Check the height two ways',
    'At P (1, 1) m the three area shares are 4/8, 2/8 and 2/8. Weight the corner heights to get 1 + 1.5 + 1 = 3.5 m. The plane gives 2 + 1 + 0.5 = 3.5 m too.',
    250,
    () => <Areas base={4} depth={4} point={[1, 1]} heights={[2, 6, 4]} />,
  ],
  'volume-check': [
    'Check the order of the corners',
    'The three perpendicular edges give 4 × 4 × 3 ÷ 6 = +8 m³ in the order A, B, C, apex. Swap B and C to get −8 m³. Only the orientation changes.',
    204,
    () => <Tetrahedron base={4} depth={4} height={3} />,
  ],
};
