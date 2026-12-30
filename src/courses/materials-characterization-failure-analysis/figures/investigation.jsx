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
  trace,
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
  'connector-claims': drawing(
    'Which claims can you check on the connector?',
    'E-17 stopped giving readings. The dull contacts are an observation. Check for actual metal loss and check the seal against the assembly record before assigning a cause.',
    323,
    () => (
      <>
        {plate(121, 99, 158, 123, grey, 0.13)}
        {plate(141, 118, 118, 84, teal, 0.12)}
        {repeat(4, (i) => (
          <>
            {line('M' + (157 + i * 28) + ' 99V70H' + (156 + i * 28), blue, 4)}
            {plate(151 + i * 28, 134, 12, 50, grey, 0.48)}
          </>
        ))}
        {line('M134 111H266V209H134Z', warm, 2, '5 4')}
        {line('M151 168l5 4 3 -6 4 2', warm, 3)}
        {line('M82 52V71H145M311 52V141H249M83 261V171H146M319 261V204H269', ink, 1.8)}
        {label(83, 22, 'Symptom', grey)}
        {label(83, 44, 'Readings stop')}
        {label(309, 22, 'Observation', grey)}
        {label(309, 44, 'Dull contacts')}
        {label(89, 280, 'Mechanism to test', grey)}
        {label(89, 304, 'Metal lost?', warm)}
        {label(306, 280, 'Root cause to test', grey)}
        {label(306, 304, 'Seal missing?', warm)}
        {label(200, 245, 'E-17')}
      </>
    ),
  ),
  'record-match': drawing(
    'Match the two sides of the break',
    'The image of the second A-12 face is mirrored so the two can be compared directly. Dimples are enlarged symbols. The edge pit and surviving bands line up. Rubbing hides part of the second face. A missing mark there cannot rule out a match.',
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
    'Sections through two wet joints. A sleeve and spacer isolate the bolt from the washer. A test wire joins the two metals on the right. Keep the liquid and gap geometry the same. In this teaching liquid, extra loss on the aluminium washer would support a galvanic effect.',
    286,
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
          <rect x="-51" y="118" width="102" height="8" fill={grey} />
          {label(0, 108, 'Steel bolt')}
          {i ? (
            <>
              {line('M-66 129L-62 148L-51 136L-43 145L-34 129', warm, 2, null, c.plot)}
              {line('M-53 149L-67 191', warm)}
              {label(0, 209, 'Extra loss?', warm)}
              {label(0, 234, 'Expected if galvanic', warm, 'middle', 15)}
            </>
          ) : (
            <>
              {line('M-75 121L-88 136V187H-58', grey, 1.5)}
              {label(-52, 209, 'Liquid', teal)}
              {line('M17 151L35 190', grey)}
              {label(41, 209, 'Sleeve')}
            </>
          )}
          {line('M65 169H86V249L39 254', blue)}
          {label(0, 275, 'Aluminium washer', blue)}
        </>
      )),
  ),
  'pit-profile': drawing(
    'Measure from the original surface',
    'Illustrative profile across a washer with a wide, shallow pit. Height is stretched about 47 times relative to distance along the surface. The deposit reaches 20 µm above zero. The pit reaches 20 µm below. The 40 µm difference includes both. Only the 20 µm below zero measures local loss.',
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
  'wet-film': drawing(
    'Does the polymer recover after drying?',
    'Illustrative stiffness as a percentage of each dry starting value. Both films soften to 60% when wet. After drying one returns to 100% and the other reaches only 75%. A persistent loss needs investigation.',
    253,
    () => (
      <>
        {label(22, 22, 'Stiffness (% of starting value)', ink, 'start')}
        {line('M49 43V182H380')}
        {[0, 60, 75, 100].map((v) => (
          <g key={v}>
            {label(39, 187 - 1.3 * v, v, grey, 'end', 14)}
            {line('M49 ' + (182 - 1.3 * v) + 'H380', c.grid, 1.3)}
          </g>
        ))}
        {['Dry', 'Wet', 'Dried'].map((name, i) => (
          <g key={name}>
            {label(104 + i * 110, 204, name)}
            {repeat(2, (j) => {
              const v = i === 0 ? 100 : i === 1 ? 60 : j ? 75 : 100;
              return plate(72 + i * 110 + j * 36, 182 - 1.3 * v, 28, 1.3 * v, j ? warm : teal, 0.52);
            })}
          </g>
        ))}
        {label(105, 236, 'Film 1 · recovers', teal)}
        {label(294, 236, 'Film 2 · stays soft', warm)}
      </>
    ),
  ),
  'fractography-and-failure-surfaces': drawing(
    'Follow three bands towards the edge',
    'Synthetic bracket A-12. The beach marks share a centre near the pit. The dimples are enlarged symbols. Compare the other face and the load record before deciding where the crack started.',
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
    'From a fracture face to a microscopic feature',
    'The two marked sites on preserved A-12 show fine striation-like lines and dimples. The whole-face dimples are enlarged symbols. Cleavage and grain-boundary faces are comparisons from other breaks. All scale bars are illustrative.',
    585,
    () => (
      <>
        <g transform="translate(200 -8)">{fractureFace()}</g>
        {label(199, 22, 'A-12 · preserved face')}
        {line('M35 105H85', ink, 4)}
        {label(60, 91, '5 mm')}
        {plate(164, 81, 18, 28, blue, 0)}
        {plate(224, 83, 28, 26, teal, 0)}
        {line('M164 109L102 175', blue, 1.7, '5 4')}
        {line('M252 109L298 175', teal, 1.7, '5 4')}
        {label(200, 373, 'Other breaks')}
        {repeat(4, (i) => (
          <g transform={`translate(${102 + 196 * (i % 2)} ${i < 2 ? 184 : 397})`}>
            {label(0, 12, ['Striations', 'Dimples', 'Cleavage facets', 'Grain boundaries'][i])}
            {plate(-78, 28, 156, 105, grey, 0.06)}
            {i === 0 && (
              <>
                {repeat(12, (j) =>
                  line('M' + (-59 + j * 10) + ' 31q18 47 0 99', blue, j === 0 || j === 11 ? 4 : 1.4),
                )}
              </>
            )}
            {i === 1 &&
              repeat(12, (j) => (
                <g
                  transform={`translate(${-58 + 37 * (j % 4) + 5 * (j % 2)} ${46 + 34 * Math.floor(j / 4)})`}
                >
                  {dot(0, 0, 14, teal, c.plot)}
                  {line('M-9 0Q-4 15 8 6', teal, 3)}
                </g>
              ))}
            {i === 2 &&
              repeat(3, (j) => (
                <g transform={'translate(' + (-76 + j * 50) + ' 0)'}>
                  {line('M0 48L32 31L49 47V111L17 128L0 115Z', blue, 2, null, c.surfaceMuted)}
                  {line('M0 70L18 84L48 65M0 78L18 92L48 73M18 84V127', blue, 1.6)}
                </g>
              ))}
            {i === 3 &&
              repeat(6, (j) => (
                <g transform={`translate(${-50 + 50 * (j % 3)} ${55 + 50 * Math.floor(j / 3)})`}>
                  {line(
                    'M-24 -8Q-17 -29 5 -24Q27 -21 24 7Q21 27 -5 23Q-28 20 -24 -8Z',
                    teal,
                    2,
                    null,
                    c.surfaceMuted,
                  )}
                  {line('M-14 -8Q-4 -18 7 -12', grey, 1.4)}
                </g>
              ))}
            {line('M-54 155H-14', ink, 4)}
            {label(27, 160, '5 µm')}
          </g>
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
        {label(200, 241, 'With U1: 60 − 24 = 36 mm²', teal)}
        {label(200, 277, 'Without U1: 60 − ? = unknown', grey)}
      </>
    ),
  ),
  'predict-echo': drawing(
    'Which scan separates the explanations?',
    'Predictions for detectable features under matching conditions. The first column asks what a scan before handling would show if it covered the site. The original C-17 scan missed it. Ordinary insert geometry should also give an echo on sound C-18.',
    292,
    () => (
      <>
        {plate(125, 12, 100, 266, teal, 0.08)}
        {['Before', 'Before', 'Sound'].map((name, i) => (
          <g key={i}>
            {label(175 + 83 * i, 36, name)}
            {label(175 + 83 * i, 57, ['handling', 'load', 'C-18'][i])}
          </g>
        ))}
        {repeat(3, (i) => (
          <g transform={'translate(0 ' + (104 + i * 68) + ')'}>
            {line('M12 -34H388', grey, 1.2)}
            {label(15, -4, ['Made with', 'Handling', 'Insert'][i], ink, 'start')}
            {label(15, 16, ['a flaw', 'damage', 'geometry'][i], ink, 'start')}
            {repeat(3, (j) => {
              const expected = i === 2 || j === 1 || (i === 0 && j === 0);
              return i === 0 && j === 0 ? (
                <>
                  {label(175, -15, 'Echo if', teal, 'middle', 14)}
                  {label(175, 5, 'the scan', teal, 'middle', 14)}
                  {label(175, 25, 'covers it', teal, 'middle', 14)}
                </>
              ) : (
                label(175 + j * 83, 6, expected ? 'Echo' : 'No echo', expected ? teal : ink, 'middle', 15)
              );
            })}
          </g>
        ))}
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
  'detection-curve': drawing(
    'How often does a flaw show up?',
    'Illustrative trials with ten flaws of each size. Solid points show the fraction found. The curve illustrates a possible underlying trend. The numbers below the axis count misses. Nine of ten at 3 mm reaches 90% in this sample. That alone establishes no confidence bound.',
    290,
    () => (
      <>
        {plot('Flaw size (mm)', 'Found (%)', [1, 2, 3, 4], [0, 50, 100], (x, y) => (
          <>
            {line('M70 ' + y(90) + 'H360', warm, 2, '6 4')}
            {label(103, 81, '90%', warm)}
            {line(
              trace(160, (t) => [x(1 + 3 * t), y(100 / (1 + Math.pow(9, 1 - 3 * t)))]),
              teal,
              3,
            )}
            {[1, 2, 3, 4].map((v, i) => (
              <g key={v}>
                {dot(x(v), y([10, 50, 90, 100][i]), 5, teal)}
                {label(x(v), 267, [9, 5, 1, 0][i], warm)}
              </g>
            ))}
          </>
        ))}
        {label(6, 267, 'Missed', warm, 'start', 14)}
      </>
    ),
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
        'Gate',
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
