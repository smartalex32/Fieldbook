import React from 'react';
import { blue, teal, orange, grey, ink, red, text, dot, line, arrow, box, path, group } from './parts.jsx';

import { jobTones } from './job-tones.js';
import { roster, rounds, storage } from '../labs/illustrations.js';
const x = (h) => 113 + h * 37;

function schedule(rooms, proof = false) {
  const { intervals, finish, chain, workBound } = roster(rooms);
  return group(
    (rooms === 1 ? ['Technician', 'Second room'] : ['Room 1', 'Room 2']).map((s, i) => text(55, 60 + i * 54, s)),
    intervals.map(({ id, start, end, room }) =>
      group(
        box(x(start), 40 + (room - 1) * 54, x(end) - x(start), 30, jobTones[id]),
        text(x((start + end) / 2), 61 + (room - 1) * 54, id),
      ),
    ),
    rooms === 1 && text(244, 114, 'Open, nobody to staff it', red),
    proof && group(text(55, 167, 'Bound'), box(x(0), 150, x(Math.max(chain, workBound)) - x(0), 21, teal)),
    line(x(finish), 24, x(finish), 184, orange, '4 4'),
    Array.from({ length: 8 }, (_, i) => text(x(i), 204, i)),
    text(210, 236, 'Hours from opening'),
  );
}
const pairings = [
  ['AB', 'CD'],
  ['AC', 'BD'],
  ['AD', 'BC'],
];
function courtRows(closed, top) {
  const slots = rounds(closed);
  return group(
    text(17, top, closed ? 'Period 3 closed' : 'Both courts open', ink, 'start'),
    [1, 2, 3, 4, 5, 6].map((t) => {
      const i = slots.indexOf(t),
        cx = 50 + 49 * t;
      return group(
        text(cx, top + 26, t),
        i >= 0 &&
          pairings[i].map((p, j) =>
            group(
              box(cx - 21, top + 35 + 32 * j, 42, 28, [blue, teal, orange][i]),
              text(cx, top + 55 + 32 * j, p),
            ),
          ),
        t === 3 &&
          closed &&
          group(line(cx - 18, top + 35, cx + 18, top + 95, red), line(cx + 18, top + 35, cx - 18, top + 95, red)),
      );
    }),
    [1, 2].map((i) => text(36, top + 23 + 32 * i, 'Court ' + i)),
  );
}
export const courts = (closed) => courtRows(closed, 35);
export function tariffs(price) {
  const { charge, wait, best } = storage(price);
  return group(
    text(107, 24, 'Hour 1'),
    text(295, 24, 'Hour 2'),
    [charge, wait].map((v, i) => {
      const y = i ? 242 : 85,
        c = v === best ? teal : grey;
      return group(
        arrow(38, 165, 194, y, c, v !== best),
        arrow(206, y, 362, 165, c, v !== best),
        dot(200, y, c),
        text(200, i ? 270 : 63, i ? 'Empty · 4 to go' : 'Full · 0 to go'),
        text(73, i ? 245 : 84, i ? 'Wait · 0' : 'Charge · ' + price, c),
        text(326, i ? 245 : 84, i ? 'Buy · 4' : 'Use · 0', c),
      );
    }),
    dot(38, 165),
    dot(362, 165),
    text(12, 133, 'Empty', ink, 'start'),
    text(12, 209, best + ' to go', ink, 'start'),
    text(388, 133, 'Empty', ink, 'end'),
    text(388, 209, '0 to go', ink, 'end'),
    text(200, 170, 'Credits'),
  );
}
export default {
  'room-bars': [
    'Start C as soon as A finishes',
    'A occupies room one for three hours and C takes the next two. B uses room two for two hours. Elapsed time is five hours.',
    252,
    () => schedule(2),
  ],
  'room-bound': [
    'Two lower bounds on finish time',
    'Seven hours of work over two rooms require at least four whole hours. Setup and calibration must follow one another, so their five hours give the stronger bound.',
    205,
    () =>
      group(
        [roster(2).workBound, roster(2).chain].map((v, i) =>
          group(
            text(22, 32 + i * 72, i ? 'A then C' : 'Shared work', ink, 'start'),
            box(22, 45 + i * 72, v * 57, 22, i ? teal : blue),
            text(342, 63 + i * 72, v + ' h'),
          ),
        ),
        text(194, 188, 'Hours from opening'),
      ),
  ],
  'pair-wheel': [
    'Four teams make six pairs',
    'Each line is one match. The two solid sides form the first round, the diagonals the second and the dotted sides the third. Every team plays once per round.',
    232,
    () => {
      const p = { A: [44, 46], B: [189, 46], C: [189, 191], D: [44, 191] };
      return group(
        pairings.map((pair, i) =>
          group(
            pair.map(([a, b]) => line(...p[a], ...p[b], [blue, teal, orange][i], [undefined, '9 4', '2 5'][i], 4)),
            text(293, 69 + 51 * i, pair.join(' and '), [blue, teal, orange][i]),
          ),
        ),
        Object.entries(p).map(([k, [u, v]]) => text(u, v + (v > 100 ? 26 : -14), k)),
      );
    },
  ],
  'court-rest': [
    'A closure moves two rounds',
    'Three rounds and two rests exactly fill periods 1 to 5. Closing period 3 blocks that pattern. The earliest finish moves to 6.',
    286,
    () => group(courtRows(false, 23), courtRows(true, 162)),
  ],
  'battery-states': [
    'Carry one hour of charge forward',
    'A 1 kW charge lasting one hour adds 1 kWh. In this lossless store the next hour starts full. Waiting leaves it empty.',
    210,
    () =>
      group(
        box(34, 50, 72, 105, grey, 0.03),
        box(289, 50, 72, 105, teal, 0.4),
        box(58, 43, 24, 7, grey),
        box(313, 43, 24, 7, teal),
        arrow(118, 101, 277, 101),
        text(198, 81, '1 kW for 1 h'),
        text(71, 184, '0 kWh'),
        text(326, 184, '1 kWh'),
      ),
  ],
  'tariff-tree': [
    'Choose the cheaper complete path',
    'Each dot shows the cheapest remaining cost. Start and finish empty, meeting the demand in hour 2. Charging for 1 credit then using the store costs less than waiting and buying for 4 credits.',
    290,
    () => tariffs(1),
  ],
  'witness-check': [
    'Check the finish against the bound',
    'The bars use at most two rooms and C starts when A ends. The five-hour chain matches the five-hour finish. The gap is zero.',
    252,
    () => schedule(2, true),
  ],
  'roster-change': [
    'One technician must cover both rooms',
    'One technician must staff every job, so the seven hours run in sequence even with two rooms open.',
    252,
    () => schedule(1, true),
  ],
};
