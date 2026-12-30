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
import {
  loadingStress,
  proofPoint,
  creepStrain,
  engineeringCurve,
  fatigueSummary,
  openingValue,
} from '../labs/models.js';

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
          {arrow(84 + j * 57, 67, 84 + j * 57, 67 - stress * 0.22, blue)}
          {arrow(84 + j * 57, 181, 84 + j * 57, 181 + stress * 0.22, blue)}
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
  return plot('Edge length (mm)', 'Stress intensity (MPa√m)', [0, 2, 4, 6, 8], [0, 10, 20, 30], (x, y) => (
    <>
      {line('M70 ' + y(toughness) + 'H360', warm, 3, '7 5')}
      {label(146, y(toughness) - 8, 'Toughness ' + toughness, warm)}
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
export function runouts(amplitude = 120) {
  const records = fatigueSummary(amplitude).rows;
  const x = (n) => 146 + 202 * Math.log10(n / 1e5);
  return (
    <>
      {label(205, 23, 'B-F' + amplitude + ' · ' + amplitude + ' MPa amplitude')}
      {repeat(3, (i) => {
        const { id, cycles, status } = records[i],
          y = 59 + i * 46;
        return (
          <>
            <g data-outcome={status}>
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
            </g>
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
    'The illustrative curve begins at the A-T1 slope of 100 MPa ÷ 0.0005 = 200 000 MPa. Shift the straight part to start at 0.2% strain. Its crossing with this curve gives about 240 MPa. The six A-T1 readings alone cannot establish a proof stress.',
    242,
    () =>
      plot('Strain (%)', 'Stress (MPa)', [0, 0.1, 0.2, 0.3, 0.4, 0.5], [0, 100, 200, 260], (x, y) => {
        const point = proofPoint();
        return (
          <>
            {line(
              trace(200, (t) => [x(t / 2), y(loadingStress(t / 2))]),
              blue,
              3,
            )}
            {line('M' + x(0.2) + ' 178L' + x(0.33) + ' 41', warm, 3, '5 4')}
            {line('M' + x(point.percent) + ' ' + y(point.stress) + 'L293 89', teal, 1.6)}
            {dot(x(point.percent), y(point.stress), 5, teal)}
            {label(310, 106, '0.2% proof', teal)}
            {label(310, 127, 'stress', teal)}
            {line('M163 143L' + x(0.24) + ' ' + y(80), warm, 1.5)}
            {label(133, 148, 'Offset', warm)}
            {label(164, 28, 'Loading curve', blue, 'start')}
          </>
        );
      }),
  ),
  'last-load': drawing(
    'The maximum comes before the last reading',
    'A-T1 peaks at 4800 ÷ 20 = 240 MPa and ends at 4400 ÷ 20 = 220 MPa. These readings do not establish necking. The separate sketch shows one possible mechanism. Once a neck forms, the force can fall. Engineering stress still divides by the original area.',
    384,
    () => (
      <>
        {plot(
          'Engineering strain (%)',
          'Engineering stress (MPa)',
          [0, 0.1, 0.24, 0.5, 0.64],
          [0, 100, 200, 260],
          (x, y) => (
            <>
              {line(
                'M' + rows.map((r) => [x(100 * r.strain), y(r.stressMpa)].join(' ')).join('L'),
                blue,
                2.5,
              )}
              {repeat(rows.length, (i) =>
                dot(x(100 * rows[i].strain), y(rows[i].stressMpa), 4.5, i === 4 ? warm : blue),
              )}
              {label(298, 30, 'Peak 240', warm)}
              {line('M360 ' + y(220) + 'L335 95', blue, 1.6)}
              {label(321, 112, 'Last 220', blue)}
            </>
          ),
        )}
        {label(200, 267, 'How a ductile specimen can neck')}
        {pair((i) => (
          <>
            {line(
              i
                ? 'M-80 289H-59Q-52 300 -42 300H-32C-10 300 -14 309 0 309S10 300 32 300H42Q52 300 59 289H80V341H59Q52 330 42 330H32C10 330 14 321 0 321S-10 330 -32 330H-42Q-52 330 -59 341H-80Z'
                : 'M-80 289H-59Q-52 300 -42 300H42Q52 300 59 289H80V341H59Q52 330 42 330H-42Q-52 330 -59 341H-80Z',
              blue,
              2,
              null,
              c.surfaceMuted,
            )}
            {i === 1 && line('M-38 300H38M-38 330H38', grey, 2, '4 3')}
            {i === 1 && arrow(0, 349, 0, 324)}
            {label(0, 369, i ? 'Neck' : 'Uniform width')}
          </>
        ))}
      </>
    ),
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
    'Measure both Vickers diagonals',
    'This teaching impression has diagonals of 0.208 and 0.212 mm. Their mean is (0.208 + 0.212) ÷ 2 = 0.210 mm.',
    225,
    () => (
      <>
        {line('M102 122L180 42.5L258 122L180 201.5Z', blue, 2, null, c.surfaceMuted)}
        {line('M102 122H258M180 42.5V201.5', warm)}
        {span(102, 258, 32, '0.208 mm')}
        {line('M264 42.5H276M270 42.5V201.5M264 201.5H276')}
        {label(329, 128, '0.212 mm')}
      </>
    ),
  ),
  'rockwell-depth': drawing(
    'Read the Rockwell depth twice',
    'Press lightly and read the depth. Press hard, return to the light load and read again. Rockwell uses the difference h. The dashed line marks the first tip level. A smaller increase means a harder surface on that scale.',
    247,
    () => (
      <>
        {pair((i) => {
          const depth = i ? 66 : 22;
          return (
            <>
              {label(0, 25, i ? '2 · Small load again' : '1 · Small load')}
              {label(0, 48, i ? 'After the big load' : 'Before the big load', grey)}
              {line(
                `M-83 120H${-depth * 0.63}L0 ${120 + depth}L${depth * 0.63} 120H83V206H-83Z`,
                teal,
                2,
                null,
                c.surfaceMuted,
              )}
              {line(
                `M-45 ${120 + depth - 71.43}L0 ${120 + depth}L45 ${120 + depth - 71.43}Z`,
                grey,
                2,
                null,
                c.plot,
              )}
              {arrow(0, 120 + depth - 87, 0, 120 + depth - 72)}
            </>
          );
        })}
        {line('M102 142H299', warm, 2, '5 4')}
        {line('M200 186H298M200 142V186M194 142H206M194 186H206', warm, 2)}
        {label(164, 170, 'h', warm)}
        {label(200, 234, 'h = increase in depth', warm)}
      </>
    ),
  ),
  'pendulum-loss': drawing(
    'Where did the swing energy go?',
    'Schematic impact test. The hammer starts with 60 J and rises with 35 J left. Subtract 2 J of machine loss. The notched bar absorbs an estimated 23 J. The hammer hits the face opposite the notch.',
    396,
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
        {plate(188, 184, 24, 24, warm, 0.25)}
        {line('M205 185V207', ink, 2, '3 3')}
        {arrow(135, 196, 185, 196)}
        {line('M206 210L235 223H260', grey, 1.6)}
        {label(313, 229, 'Far notch')}
        {label(81, 269, 'From above')}
        {plate(237, 255, 19, 35, grey, 0.5)}
        {plate(237, 344, 19, 35, grey, 0.5)}
        {line('M197 249H237V307L225 317L237 327V385H197Z', warm, 2.5, null, c.surfaceMuted)}
        {arrow(82, 317, 196, 317, blue, 4)}
        {label(77, 307, 'Hammer', blue)}
        {line('M237 317H277')}
        {label(316, 322, 'Notch')}
        {label(319, 278, 'Support')}
        {label(319, 368, 'Support')}
      </>
    ),
  ),
  'fracture-toughness': drawing(
    'Open a small edge crack',
    'Schematic wide plate. At 80 MPa the 2 mm crack gives a stress intensity of 1.12 × 80 × √(π × 0.002) = 7.10 MPa√m. The dot marks the tip. This enlarged detail omits the far edge of the wide plate.',
    240,
    () => plateCrack(2, 80),
  ),
  'toughness-test': drawing(
    'Compare at the same thickness and temperature',
    'Assume a valid toughness of 25 MPa√m under the same conditions. The gap above the stress intensity is 25 − 7.10 = 17.90 MPa√m. This comparison covers opening fracture only.',
    152,
    () =>
      bars(
        [
          ['Stress intensity now', openingValue(2, 80).toFixed(2)],
          ['Toughness', toughness],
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
      plot(
        'Fraction of one cycle',
        'Stress (MPa)',
        [0, 0.25, 0.5, 0.75, 1],
        [20, 100, 180, 210],
        (x, y) => (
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
        ),
      ),
  ),
  'stress-life': drawing(
    'Compare lives at two stress amplitudes',
    'Each solid point marks a failure. At 180 MPa the three lives are 200, 300 and 400 thousand cycles. At 120 MPa one failed at 800 thousand and two survived a million. Lower amplitude gave longer lives here. Two amplitudes do not establish a curve.',
    245,
    () => {
      const x = (n) => 70 + 268 * Math.log10(n / 1e5);
      return (
        <>
          {label(24, 23, 'Stress amplitude (MPa)', ink, 'start')}
          {line('M70 39V177H338')}
          {repeat(2, (i) => {
            const amplitude = i ? 120 : 180,
              y = i ? 143 : 65;
            return (
              <>
                {label(58, y + 5, amplitude, grey, 'end')}
                {line('M70 ' + y + 'H338', c.grid)}
                {fatigueSummary(amplitude).rows.map((r) =>
                  r.status === 'failure' ? <g key={r.id}>{dot(x(r.cycles), y, 5)}</g> : null,
                )}
              </>
            );
          })}
          {dot(x(1e6), 143, 6, warm, c.plot)}
          {arrow(x(1e6) + 7, 143, 383, 143)}
          {label(313, 121, '2 runouts', warm)}
          {[100, 200, 400, 800, 1000].map((n) => (
            <g key={n}>
              {line('M' + x(n * 1000) + ' 177v6')}
              {label(x(n * 1000), 202, n, grey, n === 800 ? 'end' : n === 1000 ? 'start' : 'middle')}
            </g>
          ))}
          {label(200, 238, 'Cycles (thousands) · log scale')}
        </>
      );
    },
  ),
  'runout-arrows': drawing(
    'Keep the two stops distinct',
    'Both groups use a stronger alloy than A-T1. The peaks of 267 and 400 MPa stay below its assumed 600 MPa tensile strength. At 120 MPa amplitude one specimen fails at 800 000 cycles. Two are still intact at one million. Open circles and arrows give lower bounds. The middle life is unknown.',
    241,
    () => runouts(),
  ),
  'hold-pair': drawing(
    'Which quantity stays fixed?',
    'Schematic tests at constant temperature. Under constant load, strain rises from 0.0020 to 0.0026. At fixed extension the pull can fall instead. Only the first test measures creep. Stretch is exaggerated.',
    233,
    () =>
      pair((i) => (
        <>
          {label(0, 24, i ? 'Fixed extension' : 'Fixed load')}
          {plate(-45, 48, 90, 10, grey, 0.4)}
          {plate(-12, 58, 24, i ? 56 : 82, blue)}
          {!i && line('M-46 114H46', grey, 1.6, '5 4')}
          {!i && label(0, 99, 'Start length')}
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
  'creep-stages': drawing(
    'Watch the rate change over a full hold',
    'Illustrative strain history. The initial jump is the immediate stretch. The highlighted chord joins 0.0020 at 10 h to 0.0026 at 30 h. Some materials do not show all three stages.',
    248,
    () =>
      plot('Time (hours)', 'Strain (fraction)', [0, 10, 20, 30, 40], [0, 0.002, 0.004, 0.005], (x, y) => (
        <>
          {line('M70 178V' + y(creepStrain(0)), warm, 4)}
          {line(
            trace(160, (t) => [x(t * 40), y(creepStrain(t * 40))]),
            blue,
            3,
          )}
          {line('M' + x(10) + ' ' + y(creepStrain(10)) + 'L' + x(30) + ' ' + y(creepStrain(30)), teal, 4)}
          {[10, 30].map((h) => (
            <g key={h}>{dot(x(h), y(creepStrain(h)), 4, teal)}</g>
          ))}
          {label(115, 85, 'Slowing', blue)}
          {label(213, 93, 'Steady', teal)}
          {label(286, 52, 'Rising rate', blue)}
          {label(180, 159, 'Initial stretch', warm)}
          {line('M75 169L117 158', warm, 1.5)}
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
