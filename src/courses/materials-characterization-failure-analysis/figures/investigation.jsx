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
  label,
  drawing,
  bars,
} from './parts.jsx';
import { mappedArea } from './inspection.jsx';
import {
  compositeRecords,
  compressionRecords,
  baselineAreaMm2,
  postLoadAreaMm2,
  retentionGate,
  referenceLoadKn,
} from '../content/composite-case.js';

function timeline(events) {
  const minutes = ([, stamp]) => {
    const [hour, minute] = stamp.split(':').map(Number);
    return 60 * hour + minute;
  };
  const times = events.map(([record]) => minutes(record));
  const x = (i) => 47 + (298 * (times[i] - times[0])) / (times[2] - times[0]);
  return (
    <>
      {arrow(26, 94, 382, 94, grey, 2)}
      {repeat(3, (i) => (
        <>
          {label(x(i), 32, events[i][1])}
          {label(x(i), 67, events[i][0][1])}
          {dot(x(i), 94, 7, i === 1 ? teal : blue)}
          {i > 0 && span(x(i - 1), x(i), 146, times[i] - times[i - 1] + ' min')}
        </>
      ))}
    </>
  );
}
function fractureFace(rubbed = false) {
  return (
    <>
      {line('M-75 42H71L77 114L63 164H-75V110Q-57 103 -75 96Z', grey, 2, null, c.plot)}
      {repeat(3, (i) => {
        const r = 29 + i * 16;
        return line(`M-75 ${103 - r}a${r} ${r} 0 0 1 0 ${2 * r}`, blue, 2.5);
      })}
      {repeat(15, (i) =>
        dot(16 + 17 * (i % 3) + 5 * (i % 2), 62 + 19 * Math.floor(i / 3), 5 + (i % 3), teal, c.plot),
      )}
      {dot(-69, 103, 5, warm)}
      {rubbed && (
        <>
          {line('M-47 54L52 78L21 152L-61 114Z', grey, 1.5, null, c.plot)}
          {repeat(9, (i) =>
            line('M' + (-43 + i * 11) + ' ' + (59 + 2.6 * i) + 'l-15 ' + (52 + i * 2), grey, 3),
          )}
        </>
      )}
    </>
  );
}
export function mapComparison(preload) {
  return pair((i) => (
    <>
      {label(0, 25, i ? 'U2 · After' : preload ? 'U1 · Before' : 'U1 · Withheld')}
      {mappedArea(i ? postLoadAreaMm2 : preload ? baselineAreaMm2 : null)}
    </>
  ));
}
const load = compressionRecords(216)[0];
const gate = (referenceLoadKn * retentionGate) / 100;
export default {
  'event-line': drawing(
    'Which record came first?',
    'Synthetic plate C-17. The scan from face A (U1) came 65 minutes before compression. The signal was already there when loading began.',
    173,
    () =>
      timeline([
        [compositeRecords.intake, 'Intake'],
        [compositeRecords.map, 'U1 scan'],
        [load, 'Load'],
      ]),
  ),
  'record-match': drawing(
    'Match the two sides of the break',
    'A-12 faces turned to the same orientation. The edge pit and surviving bands line up. Rubbing hides part of the second face. A missing mark there cannot rule out a match.',
    219,
    () =>
      pair((i) => (
        <>
          {label(0, 25, i ? 'Matching face' : 'Preserved face')}
          {fractureFace(i)}
          {label(0, 199, i ? 'Rubbed patch' : 'Edge pit', i ? grey : warm)}
          {line(i ? 'M0 180V126' : 'M-44 194H-85V103H-76', i ? grey : warm, 1.7)}
        </>
      )),
  ),
  'washer-pairs': drawing(
    'Change the electrical path alone',
    'Sections through two wet joints. A sleeve and spacer isolate the bolt from the washer. A test wire joins the two metals on the right. Keep the liquid and gap geometry the same.',
    236,
    () =>
      pair((i) => (
        <>
          {label(0, 26, i ? 'Wire connected' : 'Wire open')}
          {plate(-78, 114, 156, 54, teal, 0.21)}
          {plate(-69, 129, 48, 39, blue, 0.37)}
          {plate(21, 129, 48, 39, blue, 0.37)}
          {plate(-20, 118, 40, 65, grey, 0.1)}
          {plate(-11, 110, 22, 74, warm, 0.32)}
          {plate(-50, 89, 100, 28, warm, 0.32)}
          {line(i ? 'M0 88V56H61V127' : 'M0 88V56H21M42 56H61V127', ink, 3)}
          {dot(21, 56, 3, ink)}
          {dot(42, 56, 3, ink)}
          {label(0, 108, 'Bolt')}
          {label(0, 216, 'Washer', blue)}
          {line('M28 194L47 170', blue, 2)}
        </>
      )),
  ),
  'pit-profile': drawing(
    'Measure from the original surface',
    'Illustrative profile across a washer. The deposit reaches 20 µm above zero. The pit reaches 20 µm below. The 40 µm difference includes both. Only the 20 µm below zero measures local loss.',
    241,
    () =>
      plot('Position (mm)', 'Height (µm)', [0, 1, 2, 3, 4], [-20, 0, 20], (x, y) => (
        <>
          {line('M70 ' + y(0) + 'H360', grey, 2, '5 5')}
          {line('M70 109.5H104Q123 41 142.5 41T181 109.5H238M331 109.5H360', teal, 3)}
          {line('M238 109.5Q266 178 287.5 178T331 109.5', warm, 3)}
          {label(269, 67, 'Deposit', teal)}
          {line('M225 62L164 49', teal)}
          {label(160, 156, 'Pit', warm)}
          {line('M184 153L258 165', warm)}
        </>
      )),
  ),
  'fractography-and-failure-surfaces': drawing(
    'Follow three bands towards the edge',
    'Synthetic bracket A-12. The arcs share a centre near the pit. Compare the other face and the load record before deciding where the crack started.',
    273,
    () => (
      <>
        <g transform="translate(200 -42) scale(1.7)">{fractureFace()}</g>
        {label(39, 104, 'Pit', warm)}
        {arrow(40, 115, 76, 132, warm, 2)}
        {label(173, 263, 'Curved bands', blue)}
        {line('M173 244V199', blue)}
        {label(294, 263, 'Dimples', teal)}
        {line('M294 244V215', teal)}
      </>
    ),
  ),
  'feature-inset': drawing(
    'Check local marks against the whole face',
    'Sketches at different magnifications. Curved bands and tiny hollows come from different regions of the preserved face. The rubbed area limits comparison. The marks alone give no confirmed cycle count.',
    368,
    () => (
      <>
        <g transform="translate(102 0)">{fractureFace()}</g>
        <g transform="translate(298 0)">{fractureFace(true)}</g>
        {label(102, 25, 'A-12 · Preserved')}
        {label(298, 25, 'Matching face')}
        {plate(46, 81, 56, 46, blue, 0)}
        {plate(112, 81, 56, 46, teal, 0)}
        {line('M74 128L83 215', blue, 1.6, '5 4')}
        {line('M140 128L284 215', teal, 1.6, '5 4')}
        {pair((i) => (
          <>
            {plate(-66, 216, 132, 108, i ? teal : blue, 0.06)}
            <svg
              x={-66}
              y={216}
              width={132}
              height={108}
              viewBox={i ? '10 81 56 46' : '-56 81 56 46'}
              overflow="hidden"
            >
              {fractureFace()}
            </svg>
            {label(0, 350, i ? 'Dimples' : 'Bands', i ? teal : blue)}
          </>
        ))}
      </>
    ),
  ),
  'record-order': drawing(
    'When could the separation have begun?',
    'C-17. The opposite-face scan (O1) came 30 minutes before compression. The cut 75 minutes after loading confirms local separation at the time of cutting. It cannot date the start.',
    173,
    () =>
      timeline([
        [compositeRecords.opposite, 'O1 scan'],
        [load, 'Load'],
        [compositeRecords.section, 'Cut'],
      ]),
  ),
  'map-withheld': drawing(
    'What survives without a baseline?',
    'The C-17 maps use one threshold and align on the insert ring. With U1, the increase is 60 − 24 = 36 mm². Without U1 the change is unknown. O1 still records a signal before loading.',
    300,
    () => (
      <>
        {mapComparison(false)}
        {label(200, 241, 'With U1     60 − 24 = 36 mm²', teal)}
        {label(200, 277, 'Without U1     60 − ? = ?', grey)}
      </>
    ),
  ),
  'reference-target': drawing(
    'Check both a known target and a sound part',
    'Separate checks in the teaching case. REF-P1 returns a signal from its known reflector. C-18 gives no corresponding early return near its insert. One of each cannot establish a detection probability.',
    241,
    () =>
      pair((i) => (
        <>
          {label(0, 24, i ? 'C-18 · Sound' : 'REF-P1 · Target')}
          {plate(-79, 61, 158, 124, blue, 0.1)}
          {plate(-29, 39, 58, 22, grey, 0.35)}
          {i ? plate(32, 61, 28, 124, grey, 0.3) : line('M-53 127H53', teal, 5)}
          {arrow(-10, 64, -10, i ? 181 : 123, blue)}
          {arrow(10, i ? 181 : 123, 10, 64, blue)}
          {label(0, 219, i ? 'Wall return' : 'Early return')}
        </>
      )),
  ),
  'load-gate': drawing(
    'How far below the required load?',
    'Synthetic compression results. The gate is 90% of 320 kN, or 288 kN. C-17 falls short by 72 kN. The 304 kN trial is a separate alternative.',
    257,
    () =>
      bars(
        [
          ['C-17', 216],
          ['Alternate trial', 304],
          ['C-18', referenceLoadKn],
        ],
        gate,
        referenceLoadKn,
        'kN',
      ),
  ),
  'release-gap': drawing(
    'Which evidence is still missing?',
    'Two separate examples. The alternate plate retains 304 ÷ 320 = 95%, five percentage points above the gate. Film N-04 still needs electrical results after humidity exposure on all three lots.',
    275,
    () => (
      <>
        {label(200, 25, 'Plate trial · 95% retained')}
        {plate(30, 49, 340, 23, grey, 0.04)}
        {plate(30, 49, 323, 23, teal, 0.38)}
        {line('M336 39V92', warm, 3)}
        {label(336, 114, '90% gate', warm)}
        {label(200, 154, 'N-04 · 0 of 3 lots documented')}
        {repeat(3, (i) => (
          <>
            {line('M' + (36 + 116 * i) + ' 177h96v44h-96Z', grey, 2, '5 5')}
            {label(84 + i * 116, 205, '?')}
            {label(84 + i * 116, 249, 'Lot ' + (i + 1))}
          </>
        ))}
      </>
    ),
  ),
};
