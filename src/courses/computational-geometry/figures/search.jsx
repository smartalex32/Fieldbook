import React from 'react';
import { collisionFixture } from '../labs/spatial.js';
import { blue, grey, label, minus, orange, pair, plane, teal } from './parts.jsx';

function Shelf() {
  const p = plane(28, 148, 43);
  return (
    <>
      {[0, 2, 4, 6].map((x, i) => (
        <g key={x}>
          {p.box(x, 0, 2, 2, i === 1 ? blue : grey, 0.08)}
          {p.text([x + 1, 0], i === 1 ? 'Check' : 'Skip', 0, 21)}
        </g>
      ))}
      {p.box(2.5, -0.18, 1, 2.36, orange, 0.24, true)}
      {p.text([3, 2], '2.5–3.5 m', 0, -29)}
      {p.text([7, 1], '2 m')}
    </>
  );
}

function Split({ compare = false }) {
  return pair((i) => {
    const p = plane(32, 178, 34);
    return (
      <>
        {label(100, 20, compare ? (i ? 'Object bounds' : 'Space divided') : i ? 'Split one again' : 'First split')}
        {compare && i ? (
          <>
            {p.box(0, 0, 3, 3)}
            {p.box(2, 2, 2, 2, teal, 0.16, true)}
            {p.box(2, 2, 1, 1, orange, 0.34)}
          </>
        ) : (
          <>
            {p.box(0, 0, 4, 4)}
            {p.line([
              [0, 2],
              [4, 2],
            ])}
            {p.line([
              [2, 0],
              [2, 4],
            ])}
            {i && (
              <>
                {p.box(2, 2, 2, 2, teal, 0.16)}
                {p.line(
                  [
                    [2, 3],
                    [4, 3],
                  ],
                  teal,
                )}
                {p.line(
                  [
                    [3, 2],
                    [3, 4],
                  ],
                  teal,
                )}
              </>
            )}
          </>
        )}
        {compare && (
          <>
            {p.dot([0.5, 1], 'A', 12, 0)}
            {p.dot([1.5, 2.5], 'B', -13, 0)}
            {p.dot([3.5, 3.5], 'C', -13, 0)}
          </>
        )}
        {label(100, 202, compare ? (i ? 'Overlap · 1 m²' : 'Overlap · 0 m²') : i ? '7 leaves' : '4 leaves')}
      </>
    );
  });
}

function Sensors({ range = false }) {
  const p = plane(200, 128, 43);
  return (
    <>
      {p.grid(-3, -2, 6, 4)}
      {range ? (
        <>
          {p.box(-2, -2, 4, 4)}
          {p.dot([0, -3], 'Out', 37, 0)}
          {p.line(
            [
              [0, -2],
              [0, -3],
            ],
            orange,
            true,
          )}
          {p.text([0, -2.5], '1 m', -26)}
        </>
      ) : (
        <>
          {p.box(2, -2, 1.4, 4, teal, 0.12, true)}
          {p.text([2.7, 1.5], 'Box')}
          {p.line(
            [
              [-2, 0],
              [2, 0],
            ],
            blue,
            true,
          )}
          {[-1, 1].map((x) => (
            <g key={x}>{p.text([x, 0], '2 m', 0, 19)}</g>
          ))}
        </>
      )}
      {p.dot([-2, 0], 'S1', -20, -13, blue)}
      {p.dot([2, 0], 'S2', 20, -13, blue)}
      {p.dot([0, 0], 'Query')}
    </>
  );
}

function Boxes({ project = false }) {
  const { first, second, intervalsMetres } = collisionFixture('rotated', 10);
  const p = plane(221, 136, 76),
    r = plane(90, 123, 210);
  return project ? (
    <>
      {label(200, 22, 'Along the short axis (m)')}
      {intervalsMetres.map(([lo, hi], i) => (
        <g key={i}>
          {r.box(lo, 0, hi - lo, 0.15, i ? teal : blue, 0.25)}
          {r.text([(lo + hi) / 2, 0.075], i ? 'B' : 'A')}
          {r.text([lo, 0], minus(lo), 0, 22)}
          {r.text([hi, 0], minus(hi), 0, 22)}
        </g>
      ))}
      {r.line(
        [
          [0.25, 0.15],
          [0.25, 0.3],
          [0.75, 0.3],
          [0.75, 0.15],
        ],
        orange,
      )}
      {r.text([0.5, 0.3], '0.50 m', 0, -16)}
    </>
  ) : (
    <>
      {[first, second].map((points, i) => {
        const xs = points.map((v) => v[0]),
          ys = points.map((v) => v[1]),
          x = Math.min(...xs),
          y = Math.min(...ys);
        return (
          <g key={i}>
            {p.box(x, y, Math.max(...xs) - x, Math.max(...ys) - y, i ? teal : blue, 0.05, true)}
            {p.shape(points, i ? teal : blue, 0.21)}
          </g>
        );
      })}
      {p.line(
        [
          [0.64, -0.48],
          [-1.92, 1.44],
        ],
        grey,
        true,
        1.3,
      )}
      {p.text([0, 0], 'A', -9, 15)}
      {p.text([-0.8, 0.6], 'B', 10, -15)}
      {p.arrow([-0.2, 0.15], [-0.6, 0.45], orange)}
      {label(52, 16, 'Short axis')}
    </>
  );
}

function PointTree() {
  const p = plane(35, 192, 40);
  return (
    <>
      {p.box(0, 0, 4, 4)}
      {p.line(
        [
          [1.5, 0],
          [1.5, 4],
        ],
        teal,
        true,
      )}
      {p.dot([0.5, 1], 'A', 15, 0)}
      {p.dot([1.5, 2.5], 'B', 17, 0)}
      {p.dot([3.5, 3.5], 'C', -18, 0)}
      {p.text([1.5, 0], 'x = 1.5 m', 0, 22)}
      {p.line(
        [
          [5.6, 1.4],
          [6.6, 3],
          [7.6, 1.4],
        ],
        grey,
      )}
      {p.dot([6.6, 3], 'B · root', 0, -21)}
      {p.dot([5.6, 1.4], 'A', 0, 20)}
      {p.dot([7.6, 1.4], 'C', 0, 20)}
    </>
  );
}

function Sweep() {
  const p = plane(200, 160, 240);
  return (
    <>
      {p.box(-0.7, 0, 1.4, 0.32, teal, 0.19, true)}
      {p.box(-0.7, 0, 0.4, 0.32, blue)}
      {p.box(0.3, 0, 0.4, 0.32, blue)}
      {p.box(-0.1, -0.1, 0.2, 0.52, orange, 0.4)}
      {p.dot([-0.5, 0.16], 'Start', 0, 20)}
      {p.dot([0.5, 0.16], 'End', 0, 20)}
      {p.arrow([-0.5, 0.51], [0.5, 0.51], teal)}
      {p.text([0, 0.51], '1 m', 0, -18)}
      {p.text([0, -0.1], 'Barrier · 0.2 m', 0, 19)}
    </>
  );
}

export default {
  'swept-crate': [
    'What happens between the snapshots?',
    'The dashed outline covers every position of the 0.4 m crate. Each snapshot leaves 0.2 m clear, but the swept region crosses the barrier.',
    228,
    Sweep,
  ],
  'point-tree': [
    'One split makes two branches',
    'B at (1.5, 2.5) m sits at the root. A has a smaller x coordinate and C a larger one. The next trees here contain just one point each.',
    239,
    PointTree,
  ],
  'shelf-window': [
    'Search just one bay',
    'Four bays span 8 m. The window from 2.5 to 3.5 m lies entirely in the second bay. Skip the other three.',
    197,
    Shelf,
  ],
  'loose-envelope': [
    'A hit on the box can miss the part',
    'A point at (1.5, 1.5) m is inside the 2 m square. The triangular part ends where x + y = 2 m. The point gives 3 m, so it misses.',
    235,
    () => {
      const p = plane(106, 190, 82);
      return (
        <>
          {p.box(0, 0, 2, 2, grey, 0.02, true)}
          {p.shape([
            [0, 0],
            [2, 0],
            [0, 2],
          ])}
          {p.dot([1.5, 1.5], '(1.5, 1.5)', 75, 0)}
          {p.text([0.55, 0.55], 'Part')}
          {p.text([1, 0], '2 m', 0, 20)}
          {p.text([0, 1], '2 m', -30)}
        </>
      );
    },
  ],
  'quadtree-split': [
    'More detail in one corner',
    'Divide a 4 m square into four. Replace one 2 m square with four 1 m squares. The final cells, called leaves, number 4 − 1 + 4 = 7.',
    229,
    Split,
  ],
  'spatial-indexes': [
    'Two ways to group the same space',
    'A is in the lower left cell, B in the upper left and C in the upper right. The first box holds A and B, the dashed one C. Check both boxes for a query in their 1 m² overlap.',
    229,
    () => <Split compare />,
  ],
  'equal-bound': [
    'A tie at the nearest side of a box',
    'The sensor on the left is 2 m away. The box starts 2 m to the right. Its squared lower bound equals the best value of 4 m², and S2 ties S1.',
    247,
    Sensors,
  ],
  'closed-window': [
    'Both boundary sensors count',
    'With a half-width of 2 m the window includes S1 and S2. The third point at (0, −3) m misses by 3 − 2 = 1 m.',
    287,
    () => <Sensors range />,
  ],
  'broad-box': [
    'The dashed boxes overlap',
    'The bounds overlap by 1.6 − 0.8 = 0.8 m horizontally and 1.9 − 0.6 = 1.3 m vertically. Check the solid crates along the short axis next.',
    241,
    Boxes,
  ],
  'short-gap': [
    'A gap along the short axis',
    'Project onto the unit direction (−0.8, 0.6). A ends at 0.25 m and B starts at 0.75 m. A 0.50 m gap rules out contact.',
    182,
    () => <Boxes project />,
  ],
};
