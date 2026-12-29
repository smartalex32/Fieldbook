import React from 'react';
import {
  c,
  blue,
  teal,
  grey,
  ink,
  warm,
  line,
  arrow,
  plate,
  dot,
  span,
  repeat,
  plot,
  pair,
  trace,
  label,
  drawing,
  bars,
} from './parts.jsx';
import { engineeringCurve, fatigueSummary, openingValue } from '../labs/models.js';

export const toughness = 25;
export function plateCrack(length, stress) {
  const tip = 55 + 18 * length;
  return (
    <>
      {plate(55, 67, 288, 114, teal, 0.14)}
      {line('M343 69V179', c.plot, 5)}
      {line('M343 67v47l-6 6 12 10-6 6v45', grey, 1.6, '5 4')}
      {line('M55 118L' + tip + ' 124L55 130', warm, 3, null, c.plot)}
      {dot(tip, 124, 4, warm)}
      {label(tip + 31, 129, 'Tip', warm)}
      {repeat(5, (j) => (
        <>
          {arrow(84 + j * 57, 67, 84 + j * 57, 67 - stress * 0.32, blue)}
          {arrow(84 + j * 57, 181, 84 + j * 57, 181 + stress * 0.32, blue)}
        </>
      ))}
      {label(200, 20, stress + ' MPa')}
      {line('M55 148H' + tip + 'm0 -5v10M55 143v10')}
      {label(130, 173, length.toFixed(1) + ' mm')}
      {label(273, 93, 'Opening load', blue)}
      {label(200, 236, 'Detail · crack enlarged')}
    </>
  );
}
export function openingCurve(length, stress) {
  return plot('Edge length (mm)', 'Stress intensity (MPa√m)', [0, 2, 4, 6, 8], [0, 10, 20, 25], (x, y) => (
    <>
      {line('M70 41H360', warm, 3, '7 5')}
      {label(160, 65, 'Toughness 25', warm)}
      {line(
        trace(140, (t) => [x(8 * t * t), y(openingValue(8 * t * t, stress))]),
        blue,
        3,
      )}
      {line('M' + x(length) + ' 178V' + y(openingValue(length, stress)), grey, 1.6, '4 4')}
      {dot(x(length), y(openingValue(length, stress)), 6, teal)}
    </>
  ));
}
const { rows } = engineeringCurve();
function cycle(t) {
  return 100 - 80 * Math.cos(t * 2 * Math.PI);
}
function testBar(i) {
  const w = i ? 20 : 40;
  return (
    <>
      {label(0, 24, i ? '10 mm²' : '20 mm²')}
      {plate(-52, 94 - w / 2, 104, w, teal, 0.25)}
      {arrow(-52, 94, -91, 94)}
      {arrow(52, 94, 91, 94)}
      {label(0, 99, '2 kN')}
      {label(0, 157, i ? '200 MPa' : '100 MPa')}
    </>
  );
}
function history(i) {
  return (
    <g transform={'translate(0 ' + i * 110 + ')'}>
      {line('M57 35V95H361')}
      {label(203, 24, i ? 'Repeating load (kN)' : 'Steady load (kN)')}
      {label(34, 49, 2)}
      {label(34, 100, 0)}
      {line(
        i ? trace(320, (t) => [57 + 304 * t, 70 + 25 * Math.cos(t * 20 * Math.PI)]) : 'M57 45H361',
        i ? teal : blue,
        3,
      )}
    </g>
  );
}
function runouts() {
  const records = fatigueSummary().rows;
  const x = (n) => 146 + 202 * Math.log10(n / 1e5);
  return (
    <>
      {label(205, 23, 'A-F120 · 120 MPa amplitude')}
      {repeat(3, (i) => {
        const { id, cycles, status } = records[i],
          y = 59 + i * 46;
        return (
          <>
            {label(69, y + 5, id)}
            {line('M146 ' + y + 'H348', c.grid, 2)}
            {status === 'failure' ? (
              dot(x(cycles), y, 6)
            ) : (
              <>
                {dot(x(cycles), y, 6, warm, c.plot)}
                {arrow(x(cycles) + 7, y, 387, y)}
              </>
            )}
          </>
        );
      })}
      {line('M146 178H348')}
      {[100000, 300000, 1000000].map((n) => (
        <g key={n}>
          {line('M' + x(n) + ' 177v6')}
          {label(x(n), 202, n / 1000)}
        </g>
      ))}
      {label(200, 228, 'Cycles (thousands) · log scale')}
    </>
  );
}
export default {
  'load-history': drawing(
    'The same maximum in two tests',
    'Illustrative bracket loads. A steady 2 kN pull stays at its peak. The repeating pull reaches 2 kN ten times in one second, a frequency of 10 Hz.',
    266,
    () => (
      <>
        {history(0)}
        {history(1)}
        {label(57, 229, 0)}
        {label(209, 229, 0.5)}
        {label(361, 229, 1)}
        {label(209, 255, 'Time (s)')}
      </>
    ),
  ),
  'geometry-pair': drawing(
    'Keep the pull and halve the area',
    'Two schematic strips of equal thickness. Spread 2000 N over 20 mm² to get 100 MPa. Spread it over 10 mm² to get 200 MPa.',
    182,
    () => pair(testBar),
  ),
  'coupon-gauge': drawing(
    'Read the marks on coupon A-T1',
    'Schematic with extension enlarged. The marks move from 50 to 50.025 mm apart. Divide 0.025 by the original 50 to get strain of 0.0005. Measuring grip travel could include slip.',
    224,
    () => (
      <>
        {span(119, 258, 45, '50 mm before loading')}
        {line(
          'M47 74H90Q107 99 119 99H292Q304 99 320 74H353V157H320Q304 132 292 132H119Q107 132 90 157H47Z',
          blue,
          2,
          null,
          c.surfaceMuted,
        )}
        {plate(29, 62, 42, 107, grey, 0.35)}
        {plate(329, 62, 42, 107, grey, 0.35)}
        {line('M119 85V149M292 85V149', teal, 4)}
        {line('M258 52V149', grey, 2, '4 4')}
        {arrow(258, 72, 292, 72)}

        {label(207, 121, 'A-T1')}
        {span(119, 292, 197, '50.025 mm now')}
      </>
    ),
  ),
  'slope-offset': drawing(
    'Slide the elastic line by 0.2%',
    'On A-T1, 100 MPa divided by 0.0005 strain gives a slope of 200 000 MPa. The dashed parallel starts at 0.002 strain. Six readings are too sparse to assign a reliable offset yield value.',
    242,
    () =>
      plot('Strain (%)', 'Stress (MPa)', [0, 0.05, 0.1, 0.2, 0.25, 0.3], [0, 100, 200], (x, y) => (
        <>
          {line('M70 178L' + x(0.1) + ' 41', blue, 3)}
          {line('M' + x(0.2) + ' 178L360 41', warm, 3, '6 5')}
          {dot(x(0.05), y(100))}
          {label(200, 71, 'Elastic', blue)}
          {label(205, 139, 'Offset', warm)}
        </>
      )),
  ),
  'last-load': drawing(
    'The maximum comes before the last reading',
    'In this synthetic A-T1 record the original area is 20 mm². The peak gives 4800 ÷ 20 = 240 MPa. The final reading gives 4400 ÷ 20 = 220 MPa.',
    241,
    () =>
      plot('Record number', 'Engineering stress (MPa)', [1, 2, 3, 4, 5, 6], [0, 100, 200, 260], (x, y) => (
        <>
          {line('M' + rows.map((row, i) => x(i + 1) + ' ' + y(row.stressMpa)).join('L'), blue, 2.5)}
          {repeat(6, (i) => dot(x(i + 1), y(rows[i].stressMpa), 5, i === 4 ? warm : blue))}
          {label(318, 28, 'Peak 240', warm)}
          {label(319, 106, 'Last 220', blue)}
        </>
      )),
  ),
  'crush-bow': drawing(
    'Check for sideways motion',
    'Schematic compression tests with the same original cross-section. Doubling length from 50 to 100 mm makes sideways buckling more likely. End friction can make the shorter piece bulge like a barrel.',
    250,
    () =>
      pair((i) => (
        <>
          {label(0, 23, i ? '100 mm' : '50 mm')}
          {arrow(0, i ? 30 : 90, 0, i ? 54 : 114)}
          {plate(-51, i ? 55 : 115, 102, 10, grey, 0.42)}
          {plate(-51, 185, 102, 10, grey, 0.42)}
          {line(
            i ? 'M-19 65Q42 125 -19 185H19Q80 125 19 65Z' : 'M-19 125Q-37 155 -19 185H19Q37 155 19 125Z',
            blue,
            2.5,
            null,
            c.surfaceMuted,
          )}
          {line('M0 ' + (i ? 65 : 125) + 'V185', grey, 1.6, '4 4')}
          {label(0, 226, i ? 'Buckling' : 'Bulging')}
        </>
      )),
  ),
  'indent-read': drawing(
    'Measure across or down',
    'Schematic examples. A Vickers impression with diagonals of 0.20 and 0.22 mm has a mean diagonal of 0.21 mm. A Rockwell reading uses a depth change under a different loading sequence.',
    219,
    () =>
      pair((i) => (
        <>
          {label(0, 18, i ? 'Rockwell' : 'Vickers')}
          {i ? (
            <>
              {line('M-80 93H-36L0 138L36 93H80V164H-80Z', teal, 2, null, c.surfaceMuted)}
              {line('M-33 47L0 89L33 47Z', grey, 2, null, c.surfaceMuted)}
              {line('M0 138H67M43 93V138', warm, 2, '4 4')}
              {label(0, 197, 'Depth change')}
            </>
          ) : (
            <>
              {line('M-50 110L0 55L50 110L0 165Z', blue, 2, null, c.surfaceMuted)}
              {line('M-50 110H50M0 55V165', warm)}
              {span(-50, 50, 49, '0.20 mm')}
              {line('M57 55H67M62 55V165M57 165H67')}
              {label(0, 195, 'Vertical 0.22 mm')}
            </>
          )}
        </>
      )),
  ),
  'pendulum-loss': drawing(
    'Where did the swing energy go?',
    'Schematic impact test. The hammer starts with 60 J and rises with 35 J left. Subtract 2 J of machine loss. The notched bar absorbs an estimated 23 J.',
    244,
    () => (
      <>
        {line('M54 80A150 150 0 0 0 200 196', blue, 3, '6 4')}
        {line('M200 196A150 150 0 0 0 325.5 128.3', teal, 3)}
        {line('M54 80L200 46L325.5 128.3', grey, 3)}
        {dot(200, 46, 7, ink)}
        {dot(54, 80, 12, blue)}
        {dot(325.5, 128.3, 12, teal)}
        {label(65, 47, 'Start 60 J', blue)}
        {label(325, 94, 'Left 35 J', teal)}
        {line('M157 192H194L200 201L206 192H243V211H157Z', warm, 2, null, c.surfaceMuted)}
        {label(200, 234, 'Notched bar')}
      </>
    ),
  ),
  'fracture-toughness': drawing(
    'Open a small edge crack',
    'Schematic wide plate. At 80 MPa the 2 mm crack gives a tip value of 1.12 × 80 × √(π × 0.002) = 7.10 MPa√m. The dot marks the tip. This enlarged detail omits the far edge of the wide plate.',
    240,
    () => plateCrack(2, 80),
  ),
  'toughness-test': drawing(
    'Compare at the same thickness and temperature',
    'Assume a valid toughness of 25 MPa√m under the same conditions. The gap above the applied value is 25 − 7.10 = 17.90 MPa√m. This comparison covers opening fracture only.',
    152,
    () =>
      bars(
        [
          ['At the tip', openingValue(2, 80).toFixed(2)],
          ['Assumed resistance', toughness],
        ],
        null,
        25,
        'MPa√m',
      ),
  ),
  'cycle-extrema': drawing(
    'Measure from the mean to a peak',
    'This bracket cycles between 20 and 180 MPa. Its range is 160 MPa. Amplitude is half that, 80 MPa. The minimum divided by the maximum gives 0.111. The lab uses separate groups.',
    241,
    () =>
      plot('Fraction of one cycle', 'Stress (MPa)', [0, 0.25, 0.5, 0.75, 1], [20, 100, 180, 210], (x, y) => (
        <>
          {line('M70 ' + y(100) + 'H360', grey, 2, '5 4')}
          {line(
            trace(110, (t) => [x(t), y(cycle(t))]),
            blue,
            3,
          )}
          {line('M215 ' + y(180) + 'V' + y(100), warm, 3)}
          {label(308, 64, 'Peak', blue)}
          {label(239, 102, '80', warm)}
          {label(103, 98, 'Mean')}
        </>
      )),
  ),
  'runout-arrows': drawing(
    'Keep the two stops distinct',
    'At 120 MPa amplitude one specimen fails at 800 000 cycles. Two are still intact at one million. Open circles and arrows give lower bounds. The middle life is unknown.',
    241,
    runouts,
  ),
  'hold-pair': drawing(
    'Which quantity stays fixed?',
    'Schematic tests at constant temperature. Under constant load, strain rises from 0.0020 to 0.0026. At fixed extension the pull can fall instead. Only the first test measures creep.',
    233,
    () =>
      pair((i) => (
        <>
          {label(0, 24, i ? 'Fixed extension' : 'Fixed load')}
          {plate(-45, 48, 90, 10, grey, 0.4)}
          {plate(-12, 58, 24, i ? 56 : 82, blue)}
          {line('M-46 114H46', grey, 1.6, '5 4')}
          {i ? (
            <>
              {plate(-45, 114, 90, 10, grey, 0.4)}
              {arrow(-30, 124, -30, 161)}
              {label(-32, 185, 'Start')}
              {label(34, 185, 'Later')}
              {arrow(30, 124, 30, 145)}
            </>
          ) : (
            <>
              {plate(-37, 140, 74, 26, grey, 0.4)}
              {arrow(0, 166, 0, 188)}
            </>
          )}
          {label(0, 217, i ? 'Stress falls' : 'Strain rises')}
        </>
      )),
  ),
  'rate-segment': drawing(
    'Read the slope over one interval',
    'The measured rise is 0.0026 − 0.0020 = 0.0006 strain in 20 hours. Divide to get 0.000030 per hour. The chord joins two readings and makes no prediction beyond them.',
    240,
    () =>
      plot('Time (hours)', 'Strain (fraction)', [10, 20, 30], [0.002, 0.0023, 0.0026], (x, y) => (
        <>
          {line('M70 178L360 41', blue, 3)}
          {line('M70 178H360V41', warm, 2, '6 4')}
          {dot(70, 178)}
          {dot(360, 41)}
          {label(148, 74, '20 hours')}
          {label(303, 124, '+0.0006', warm)}
        </>
      )),
  ),
};
