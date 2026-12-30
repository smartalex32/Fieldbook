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
      {!bare &&
        spare === 0 &&
        p.line(
          [
            [0, -0.75],
            [0, 0.75],
          ],
          orange,
          true,
        )}
      {spare < 0 && (
        <>
          <defs>
            <clipPath id={clip}>
              <rect x={0} y={0} width={200 - (146 * width) / 2} height={290} />
              <rect x={200 + (146 * width) / 2} y={0} width={100} height={290} />
            </clipPath>
          </defs>
          <circle cx={200} cy={148} r={146 * inset} clipPath={`url(#${clip})`} fill={orange} />
          {label(200, 271, 'Overlap · ' + (-spare / 2).toFixed(2) + ' m each side', orange)}
        </>
      )}
      {p.line(
        [
          [-0.7, 0.8],
          [0.7, 0.8],
        ],
        grey,
        false,
        1.5,
      )}
      {[-0.7, 0.7].map((x) => (
        <g key={x}>
          {p.line(
            [
              [x, 0.76],
              [x, 0.84],
            ],
            grey,
          )}
        </g>
      ))}
      {label(200, 15, width.toFixed(2) + ' m opening')}
      {label(59, 137, 'Disk', blue)}
      {label(59, 159, '1.10 m', blue)}
      {p.line(
        [
          [-0.85, -0.17],
          [-0.45, -0.17],
        ],
        blue,
        false,
        1.5,
      )}
      {label(
        200,
        296,
        bare
          ? 'Bare gap · 0.30 m'
          : spare > 0
            ? 'Centre strip · ' + spare.toFixed(2) + ' m'
            : spare === 0
              ? 'Contact only · 0.00 m'
              : 'No centre strip',
      )}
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

function MapUnits() {
  return pair((i) => {
    const p = plane(i ? 60 : 49, 197, i ? 1 : 30);
    return i ? (
      <>
        {label(100, 22, '60° to 61° N')}
        {p.shape(
          [
            [0, 0],
            [72, 0],
            [70, 144],
            [2, 144],
          ],
          teal,
        )}
        {p.text([36, 144], '54 km', 0, 16)}
        {p.text([36, 0], '56 km', 0, 17)}
        {p.text([72, 72], '111 km', 33, 0)}
        {p.text([35, 72], '1° × 1°')}
      </>
    ) : (
      <>
        {label(100, 22, 'EPSG:32632')}
        {p.shape([
          [0, 0],
          [3, 0],
          [3, 4],
        ])}
        {p.dot([0, 0], 'A', -15, 3)}
        {p.dot([3, 4], 'B', 0, -18)}
        {p.text([1.5, 0], '3 m', 0, 18)}
        {p.text([3, 2], '4 m', 24)}
        {p.text([1.5, 2], '5 m', -24, -9)}
      </>
    );
  });
}

function Seams() {
  return pair((i) => {
    const p = plane(100, 155, 58);
    return (
      <>
        {label(100, 20, i ? 'Unmatched' : 'Conforming')}
        {p.shape([
          [-1.4, 1],
          [0, 0],
          [0, 2],
        ])}
        {p.shape(
          [
            [0, 0],
            [1.4, 1],
            [0, 2],
          ],
          teal,
        )}
        {i === 1 && (
          <>
            {p.line(
              [
                [0, 1],
                [1.4, 1],
              ],
              teal,
            )}
            {p.dot([0, 1])}
          </>
        )}
        {p.dot([0, 0], undefined, 0, 0, grey)}
        {p.dot([0, 2], undefined, 0, 0, grey)}
        {label(100, 181, i ? 'Extra corner' : 'Same endpoints')}
      </>
    );
  });
}

export default {
  'cell-seams': [
    'Check both sides of a seam',
    'Here are two surface patches from a volume mesh. On the right one side has a corner partway along the edge of its neighbour. Split the neighbouring edge too and update the adjoining cells.',
    205,
    Seams,
  ],
  'map-units': [
    'Metres and degrees',
    'A is (500000, 5100000) m and B is (500003, 5100004) m. Their grid distance is 5 m. On a sphere of radius 6371 km a cell from 60° to 61° north narrows towards the pole. Ground lengths are rounded.',
    242,
    MapUnits,
  ],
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
    'Start, Middle and Goal connect on the map. P1 leaves 0.10 m spare. At P2 the 1.30 m opening exactly matches the disk and margins. Contact is forbidden, so the route stops there.',
    246,
    () => {
      const p = plane(35, 128, 55);
      return (
        <>
          {['Start', 'Middle', 'Goal'].map((name, i) => (
            <g key={name}>
              {p.box(2 * i, -1.35, 2, 2.7, i === 1 ? teal : blue, 0.09)}
              {p.text([2 * i + 1, 1], name)}
            </g>
          ))}
          {p.arrow([0.5, 0], [3.9, 0], orange)}
          {[0.7, 0.65].map((half, i) => {
            const x = 2 + 2 * i;
            return (
              <g key={x}>
                {p.line(
                  [
                    [x, -1.35],
                    [x, -half],
                  ],
                  grey,
                  false,
                  5,
                )}
                {p.line(
                  [
                    [x, half],
                    [x, 1.35],
                  ],
                  grey,
                  false,
                  5,
                )}
                {p.line(
                  [
                    [x, -half],
                    [x, half],
                  ],
                  teal,
                  true,
                  3,
                )}
                {p.text([x, 1.35], 'P' + (i + 1) + ' · ' + (half * 2).toFixed(2) + ' m', 0, -24)}
              </g>
            );
          })}
          {p.dot([2, 0])}
          {[-1, 1].map((s) => (
            <g key={s}>
              {p.line(
                [
                  [3.87, s * 0.13],
                  [4.13, -s * 0.13],
                ],
                orange,
                false,
                4,
              )}
            </g>
          ))}
          {p.text([4.93, 0], 'Blocked')}
          {label(200, 226, 'Required width · 1.30 m')}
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
    'The nearest hit so far is 3 m along the ray. The next box starts at 5 m, so anything inside it is at least 5 m away along the ray. Skip the box.',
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
    214,
    () => pair((i) => <Tetrahedron base={4} depth={4} height={3} order={i + 1} />),
  ],
};
