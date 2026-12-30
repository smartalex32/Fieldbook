import React from 'react';
import { beamResponse, criticalCrackLength, stressIntensity, parisCycles } from '../labs/models.js';
import { creepStrain, column, buckledOffset, bendAt } from '../labs/experiments.js';
import {
  arrow,
  blue,
  c,
  dot,
  drawing,
  grey,
  label,
  line,
  plate,
  repeat,
  span,
  supports,
  teal,
  trace,
  warm,
  plot,
  pair,
} from './parts.jsx';

function shear(shade) {
  return plot('Distance from A (m)', 'Shear (kN)', [0, 1.5, 4], [-2.25, 0, 3.75], (x, y) => (
    <>
      {line('M70 ' + y(0) + 'H360', grey, 2, '4 4')}
      {shade && plate(70, 41, x(1.5) - 70, y(0) - 41, blue, 0.25)}
      {line('M70 41H' + x(1.5) + 'V178H360', blue, 3)}
      {shade ? (
        <>
          {label(124, 77, '+5.625')}
          {label(124, 99, 'kN·m')}
        </>
      ) : (
        <>
          {arrow(194, 41, 194, 178)}
          {label(258, 86, '−6 kN', warm)}
        </>
      )}
    </>
  ));
}
export function strut(length, k, bows) {
  const h = length * 31;
  return (
    <>
      {line('M99 221v' + -h, grey, 2, '4 4')}
      {line(
        trace(80, (t) => [99 + (bows ? 35 * buckledOffset(t, k) : 0), 221 - t * h]),
        bows ? blue : warm,
        6,
      )}
      {k === 1 ? dot(99, 221, 6, grey, c.plot) : plate(72, 222, 54, 9, grey, 0.6)}
      {k === 0.5 ? plate(72, 212 - h, 54, 9, grey, 0.6) : k !== 2 && dot(99, 221 - h, 6, grey, c.plot)}
      {arrow(99 + (bows && k === 2 ? 35 : 0), 193 - h, 99 + (bows && k === 2 ? 35 : 0), 210 - h)}
      {label(46, 129, length + ' m')}
      {label(263, 86, 'Effective length')}
      {label(263, 115, (length * k).toFixed(2) + ' m')}
      {label(263, 172, bows ? 'Buckle first' : 'Yield first', bows ? blue : warm)}
      {label(263, 198, 'K = ' + k)}
    </>
  );
}
export function comparison(length, k = 1) {
  const { buckling, yieldLoad } = column(length, k);
  const ticks =
    k === 0.5
      ? [0, 1000, 3000, 6000]
      : k === 0.7
        ? [0, 1000, 2000, 3000]
        : k === 2
          ? [0, 150, 300, 475, 600]
          : [0, 475, 1000, 1500];
  return plot('Length (m)', 'Load (kN)', [2, 3, 4, 5, 6], ticks, (x, y) => (
    <>
      {line(
        trace(100, (t) => [x(2 + 4 * t), y(column(2 + 4 * t, k).buckling)]),
        blue,
        3,
      )}
      {line('M70 ' + y(yieldLoad) + 'H360', warm, 2.5, '6 4')}
      {line('M' + x(length) + ' 41V178', grey, 1.6, '3 5')}
      {label(235, k === 2 ? 97 : 67, 'Euler', blue)}
      {label(Math.abs(x(length) - 295) < 28 ? 232 : 295, k === 2 ? 62 : k === 0.5 ? 135 : 119, 'Yield', warm)}
      {dot(x(length), y(buckling))}
      {plate(x(length) - 5, y(yieldLoad) - 5, 10, 10, warm, 0.6)}
    </>
  ));
}
function crack(edge, width) {
  return (
    <>
      {plate(-76, 52, 152, 112, grey, 0.1)}
      {repeat(3, (i) => (
        <>
          {arrow(i * 55 - 55, 52, i * 55 - 55, 13, blue)}
          {arrow(i * 55 - 55, 164, i * 55 - 55, 203, blue)}
        </>
      ))}
      {line(`M${edge ? -76 : -width} 108h${edge ? width : width * 2}`, warm, 4)}
      {dot(edge ? -76 + width : width, 108, 4, warm)}
      {!edge && dot(-width, 108, 4, warm)}
    </>
  );
}
const centre = beamResponse({ kind: 'ss-point', span: 4, load: 10, modulus: 200, inertia: 2e-5 });
const limit = criticalCrackLength(30, 150, 1.12) * 1000;
export default {
  'relax-trace': drawing(
    'Hold the stretch fixed instead',
    'With the stretch locked, a second specimen needs less stress to hold its length. In this illustrative test the stress falls from 100 MPa to 60 MPa in 100 hours.',
    242,
    () =>
      plot('Time (h)', 'Stress (MPa)', [0, 50, 100], [0, 30, 60, 100], (x, y) => (
        <>
          {line(
            trace(70, (t) => [x(100 * t), y(100 * 0.6 ** t)]),
            teal,
            3,
          )}
          {dot(x(100), y(60), 5, teal)}
          {label(221, 122, 'Fixed strain', teal)}
        </>
      )),
  ),
  'shift-cycle': drawing(
    'The same swing around a higher mean',
    'Each cycle swings 100 MPa above and below its mean. For the example steel with ultimate strength 450 MPa, a mean of 100 MPa gives a fully reversed equivalent of 100 ÷ (1 − 100/450) = 128.6 MPa.',
    301,
    () => (
      <>
        {plot('Time (cycles)', 'Stress (MPa)', [0, 0.5, 1], [-100, 0, 100, 200], (x, y) =>
          repeat(2, (i) => {
            const mean = 100 * i,
              col = i ? teal : blue;
            return (
              <>
                {line('M70 ' + y(mean) + 'H360', col, 1.75, '5 4')}
                {line(
                  trace(80, (t) => [x(t), y(mean + 100 * Math.sin(2 * Math.PI * t))]),
                  col,
                  3,
                )}
                {label(i ? 290 : 143, y(mean) - 7, 'Mean ' + mean, col)}
              </>
            );
          }),
        )}
        {label(200, 261, 'Equivalent reversed swing')}
        {label(200, 286, '±100 MPa', blue, 'end')}
        {label(217, 286, '±128.6 MPa', teal, 'start')}
      </>
    ),
  ),

  'strut-bow': drawing(
    'A sideways bow under a straight push',
    'Compare a pinned strut before instability and at its buckling load. A small disturbance can now bend the strut sideways. The movement is enlarged.',
    252,
    () =>
      pair((j) => (
        <>
          {label(0, 22, j ? 'At buckling' : 'Below buckling')}
          {arrow(0, 33, 0, 63)}
          {line('M0 70V211', grey, 2, '5 5')}
          {line(
            trace(70, (t) => [j ? 35 * buckledOffset(t, 1) : 0, 70 + 141 * t]),
            blue,
            5,
          )}
          {dot(0, 70)}
          {dot(0, 211)}
          {arrow(0, 242, 0, 217)}
        </>
      )),
  ),
  'equal-sections': drawing(
    'Same area, different bending stiffness',
    'Each cut contains 2900 mm² and uses the same scale. The horizontal dashed line is the bending axis. Moving material into the flanges increases the second moment of area I.',
    298,
    () => (
      <>
        {label(200, 25, 'Second moment I (cm⁴)')}
        {plate(35, 115, Math.sqrt(2900), Math.sqrt(2900))}
        {plate(135, 107, 70, 70)}
        {plate(147.64, 119.64, 44.72, 44.72, grey, 0)}
        <rect x="148" y="120" width="44" height="44" fill={c.plot} />
        {plate(255, 42, 100, 10)}
        {plate(302.5, 52, 5, 180)}
        {plate(255, 232, 100, 10)}
        {line('M20 142H381', grey, 1.5, '5 5')}
        {label(209, 55, 'Flange')}
        {line('M240 49H254')}
        {label(268, 99, 'Web')}
        {line('M288 95H301')}
        {label(62, 272, 'Solid 70')}
        {label(170, 272, 'Box 167')}
        {label(305, 272, 'I-beam 2050')}
      </>
    ),
  ),

  'shelf-fibres': drawing(
    'Which layers change length?',
    'In this magnified example the top shortens by 0.1% and the bottom lengthens by 0.1%. The dashed neutral line between them keeps its length.',
    215,
    () => (
      <>
        {repeat(7, (i) =>
          line(`M${52 + i * 49} ${45 + 50 * (1 - ((i - 3) / 3) ** 2)}l${(i - 3) * 7} 64`, grey, 1.5),
        )}
        {repeat(3, (i) =>
          line(
            `M${52 - i * 10.5} ${45 + i * 32}q${147 + 10.5 * i} 100 ${294 + i * 21} 0`,
            [blue, grey, warm][i],
            3,
            i === 1 ? '6 4' : undefined,
          ),
        )}
        {label(200, 58, 'Top −0.1%', blue)}
        {label(223, 118, '0%')}
        {label(200, 192, 'Bottom +0.1%', warm)}
      </>
    ),
  ),
  'edge-turn': drawing(
    'Turn the same beam on edge',
    'The area is unchanged. Doubling depth moves the material twice as far from the middle on average. Its contribution to bending stiffness rises fourfold.',
    226,
    () =>
      pair((i) => (
        <>
          {plate(i ? -40 : -80, i ? 35 : 75, i ? 80 : 160, i ? 160 : 80)}
          {line('M-88 115H88', grey, 2, '6 4')}
          {label(0, 23, i ? '200 mm deep' : '100 mm deep')}
          {label(0, 218, i ? '4 × stiffness' : '1 × stiffness')}
        </>
      )),
  ),
  'area-step': drawing(
    'The first rectangle adds moment',
    'Up to 1.5 m the shear is +3.75 kN. The shaded area is 3.75 × 1.5 = 5.625 kN·m. The rectangle below zero then subtracts the same amount.',
    242,
    () => shear(true),
  ),
  'jump-step': drawing(
    'A sudden drop at one position',
    'At 1.5 m the downward force drops the shear from +3.75 to −2.25 kN. The jump has no width, so the moment stays continuous.',
    242,
    () => shear(false),
  ),
  'cut-result': drawing(
    'Keep just the first metre',
    'The upward reaction turns this piece clockwise about the cut. The missing beam supplies 3.75 kN down and a balancing anticlockwise moment of 3.75 × 1 = 3.75 kN·m.',
    224,
    () => (
      <>
        {plate(62, 79, 193, 28)}
        {line('M255 52V142', grey, 2, '4 4')}
        {label(255, 40, 'Cut')}
        {span(62, 255, 58, '1 m')}
        {arrow(62, 177, 62, 108, teal)}
        {arrow(254, 110, 254, 179)}
        {line('M286 133A49 49 0 0 0 286 54', blue, 3)}
        {arrow(292, 59, 279, 50, blue)}
        {label(316, 154, '3.75 kN·m', blue)}
        {label(62, 201, '3.75 kN', teal)}
        {label(254, 201, '3.75 kN', warm)}
      </>
    ),
  ),
  'shear-and-moment-diagrams': drawing(
    'Read down through the point load',
    'The shear changes sign exactly under the 6 kN load. The moment rises to 3.75 × 1.5 = 5.625 kN·m, then falls by 2.25 × 2.5 to zero.',
    323,
    () => (
      <>
        {plate(79, 52, 280, 9)}
        {supports(62, 79, 359)}
        {arrow(184, 9, 184, 51)}
        {label(230, 29, '6 kN', warm)}
        {line('M184 62V275', grey, 1.5, '4 5')}
        {line('M79 108V182M79 150H359M79 212V275H359', grey, 1.5)}
        {line('M79 105H184V177H359', blue, 3)}
        {label(70, 110, '3.75', grey, 'end')}
        {label(70, 182, '−2.25', grey, 'end')}
        {label(286, 126, 'Shear (kN)', blue)}
        {line('M79 275L184 215L359 275', teal, 3)}
        {dot(184, 215, 4, teal)}
        {label(141, 209, '5.625')}
        {label(296, 216, 'Moment (kN·m)', teal)}
        {label(79, 297, '0')}
        {label(184, 297, '1.5')}
        {label(359, 297, '4')}
        {label(225, 317, 'Position (m)')}
      </>
    ),
  ),
  'stress-wedge': drawing(
    'Opposite signs across the depth',
    'A 25 kN·m moment gives 25 million N·mm divided by 666 667 mm³, or 37.5 MPa at either surface. Negative means compression.',
    224,
    () => (
      <>
        {plate(38, 31, 80, 160)}
        {line('M20 111H376', grey, 2, '5 4')}
        {line('M245 31V191M156 31L334 191', blue, 2)}
        {repeat(9, (i) => arrow(245, 31 + i * 20, 245 + (i - 4) * 22.25, 31 + i * 20, i < 4 ? blue : warm))}
        {label(310, 37, '−37.5 MPa', blue)}
        {label(196, 193, '+37.5 MPa', warm)}
        {label(181, 104, 'Zero')}
        {label(78, 215, '200 mm deep')}
      </>
    ),
  ),
  'bending-stress-and-section-shape': drawing(
    'Which patch contributes more?',
    'For the full rectangle, 100 × 200³ ÷ 12 = 66.67 million mm⁴. Equal small patches at 80 and 40 mm contribute in the ratio 80² ÷ 40² = 4.',
    258,
    () => (
      <>
        {plate(82, 45, 100, 200)}
        {span(82, 182, 31, '100 mm')}
        {line('M56 145H345', grey, 2, '6 4')}
        {label(278, 166, 'Neutral axis')}
        {repeat(2, (i) => (
          <>
            {plate(128, 60 + i * 40, 10, 10, i ? teal : warm, 0.5)}
            {line('M141 ' + (65 + i * 40) + 'H206', grey, 1.3)}
            {label(212, 70 + i * 40, i ? '40 mm · ×1' : '80 mm · ×4', i ? teal : warm, 'start')}
          </>
        ))}
        {label(264, 218, 'Depth 200 mm')}
      </>
    ),
  ),
  'bend-slope': drawing(
    'The tangent turns along a bend',
    'At a constant 10 kN·m, divide 10 000 by 200 × 10⁹ × 0.00002 to get 0.0025 per metre. Over one metre the slope turns by about 0.0025 radians. The turn is enlarged.',
    202,
    () => (
      <>
        {line(
          trace(100, (t) => {
            const x = 33 + t * 334;
            return [x, bendAt(x).y];
          }),
          blue,
          5,
        )}
        {repeat(2, (j) => {
          const x = j ? 278 : 122;
          const { y, slope } = bendAt(x);
          return (
            <>
              {line(`M${x - 78} ${y - 78 * slope}L${x + 78} ${y + 78 * slope}`, warm, 2.5, '6 4')}
              {dot(x, y)}
            </>
          );
        })}
        {span(122, 278, 61, '1 m')}
        {label(200, 174, 'Tangents at two cuts', warm)}
      </>
    ),
  ),
  'beam-deflection': drawing(
    'The centre sags most',
    'A central 10 kN force gives a peak moment of 10 × 4 ÷ 4 = 10 kN·m. With I = 2 × 10⁻⁵ m⁴ and E = 200 GPa the centre moves down 3.33 mm. Sag is enlarged.',
    220,
    () => (
      <>
        {line('M50 83H350', grey, 2, '5 4')}
        {supports(85)}
        {line(
          trace(60, (t) => [50 + 300 * t, 83 + centre.deflection(t * 4) * 18000]),
          blue,
          5,
        )}
        {arrow(200, 13, 200, 80)}
        {label(246, 38, '10 kN', warm)}
        {arrow(200, 84, 200, 141, teal)}
        {label(249, 112, '3.33 mm', teal)}
        {span(50, 350, 200, '4 m span')}
      </>
    ),
  ),
  'column-race': drawing(
    'Which load is lower?',
    'At 3 m compare the pinned Euler load with the yield load of 250 × 1900 = 475 000 N. The lower one governs.',
    242,
    () => comparison(3),
  ),
  'flaw-path': drawing(
    'Force paths crowd at a notch',
    'The pull has to pass around the notch. If the local stress is three times the nominal 50 MPa, the peak is 150 MPa. The multiplier depends on the shape.',
    215,
    () => (
      <>
        {line('M59 53H181Q200 124 219 53H341V170H59Z', grey)}
        {repeat(7, (i) =>
          line(
            `M59 ${63 + i * 16}H115C162 ${63 + i * 16} 155 ${95 + i * 11} 200 ${95 + i * 11}S238 ${63 + i * 16} 285 ${63 + i * 16}H341`,
            blue,
            2,
          ),
        )}
        {arrow(59, 111, 9, 111)}
        {arrow(341, 111, 391, 111)}
        {dot(200, 88, 4, warm)}
        {label(200, 30, 'Notch tip · 150 MPa', warm)}
        {label(200, 198, 'Away from notch · 50 MPa')}
      </>
    ),
  ),
  'cycle-time': drawing(
    'Count repeats or measure a hold',
    'The top trace repeats twice per second. Continue for 60 seconds to count 120 cycles. The bottom load stays steady throughout the same minute.',
    231,
    () => (
      <>
        {label(200, 24, 'Repeated load · first 3 s')}
        {line('M39 68H361M39 172H361', grey, 1.5)}
        {line(
          trace(144, (t) => [39 + t * 322, 68 - 27 * Math.sin(12 * Math.PI * t)]),
          blue,
          3,
        )}
        {repeat(4, (i) => label(39 + (322 * i) / 3, 119, i + ' s'))}
        {label(200, 151, 'Steady load · full minute')}
        {line('M39 172H361', teal, 4)}
        {label(39, 203, '0 s')}
        {label(361, 203, '60 s')}
      </>
    ),
  ),
  'hole-rim': drawing(
    'Two peaks beside a round hole',
    'Pull a wide sheet vertically at 50 MPa. The elastic stress at either side of a small round hole reaches about 3 × 50 = 150 MPa.',
    235,
    () => (
      <>
        {plate(88, 48, 224, 136, grey)}
        {dot(200, 116, 40, blue, c.plot)}
        {repeat(2, (i) => (
          <>
            {dot(160 + 80 * i, 116, 5, warm)}
            {line('M' + (160 + 80 * i) + ' 116h' + (i ? 72 : -72), warm, 2)}
            {label(i ? 347 : 53, 108, '150 MPa', warm)}
          </>
        ))}
        {repeat(5, (i) => (
          <>
            {arrow(117 + i * 42, 48, 117 + i * 42, 10, blue)}
            {arrow(117 + i * 42, 184, 117 + i * 42, 222, blue)}
          </>
        ))}
      </>
    ),
  ),
  'stress-concentration-and-fracture': drawing(
    'Where to measure crack length',
    'Measure 5 mm from the free edge to the tip or 5 mm from the centre to either tip. The central slit is 10 mm long. The geometry factor differs.',
    244,
    () =>
      pair((i) => (
        <>
          {crack(!i, 52)}
          {label(0, 86, i ? '10 mm total' : '5 mm')}
          {label(0, 232, i ? 'Central · Y = 1' : 'Edge · Y = 1.12')}
        </>
      )),
  ),
  'critical-mark': drawing(
    'Find the crossing with fracture toughness',
    'At 150 MPa and an edge factor of 1.12, the intensity reaches 30 MPa√m at (30 ÷ 168)² ÷ π metres, about 10.15 mm. Beyond this point the model predicts fracture.',
    242,
    () =>
      plot('Edge crack (mm)', 'Intensity (MPa√m)', [0, 5, 10.15, 15], [0, 15, 30, 40], (x, y) => (
        <>
          {line(
            trace(120, (t) => [x(15 * t), y(stressIntensity(150, 0.015 * t, 1.12))]),
            blue,
            3,
          )}
          {line('M70 ' + y(30) + 'H360', warm, 2, '6 4')}
          {line('M' + x(limit) + ' ' + y(30) + 'V178', grey, 2, '4 4')}
          {dot(x(limit), y(30), 5, warm)}
          {label(160, 61, 'Fracture toughness', warm)}
        </>
      )),
  ),
  'cycle-gap': drawing(
    'Read one full cycle',
    'A swing from −150 to +150 MPa covers a range of 300 MPa. Its amplitude is half that, 150 MPa. The mean here is zero.',
    240,
    () =>
      plot('Time (cycles)', 'Stress (MPa)', [0, 0.25, 0.5, 0.75, 1], [-150, 0, 150], (x, y) => (
        <>
          {line(
            trace(90, (t) => [x(t), y(150 * Math.sin(t * 2 * Math.PI))]),
            blue,
            3,
          )}
          {arrow(142.5, 109.5, 142.5, 42, teal)}
          {label(225, 65, 'Amplitude', teal)}
        </>
      )),
  ),
  'fatigue-life-and-sn-curves': drawing(
    'A knee in the example steel curve',
    'Both axes use powers of ten. The model falls from 405 MPa at 1000 cycles to 0.4 × 450 = 180 MPa at a million. The plateau is an assumption for this steel.',
    234,
    () => (
      <>
        {line('M70 35V172H367')}
        {label(207, 21, 'Amplitude (MPa) · log scale')}
        {line('M70 51L219 149H367', blue, 3)}
        {dot(219, 149, 5, teal)}
        {label(247, 125, 'Knee', teal)}
        {label(40, 57, '405')}
        {label(40, 155, '180')}
        {repeat(3, (i) => label(70 + 148.5 * i, 195, ['10³', '10⁶', '10⁹'][i]))}
        {label(210, 223, 'Cycles · log scale')}
      </>
    ),
  ),
  'life-slices': drawing(
    'Add the fractions used by two blocks',
    'The first block uses 300 000 ÷ 1 000 000 = 0.30. The second uses 50 000 ÷ 200 000 = 0.25. The sum is 0.55 of the model’s damage threshold.',
    165,
    () => (
      <>
        {plate(30, 63, 340, 44, grey, 0.04)}
        {plate(30, 63, 102, 44, blue, 0.3)}
        {plate(132, 63, 85, 44, teal, 0.35)}
        {label(81, 48, 'Block 1')}
        {label(174, 48, 'Block 2')}
        {label(81, 91, '0.30')}
        {label(174, 91, '0.25')}
        {label(292, 91, 'Unused')}
        {label(30, 136, '0')}
        {label(217, 136, '0.55')}
        {label(364, 136, '1')}
      </>
    ),
  ),
  'growth-rate': drawing(
    'Double the range of stress intensity',
    'For the example Paris exponent of 3, doubling the range from 10 to 20 MPa√m multiplies growth by 2³ = 8. Both scales are logarithmic.',
    235,
    () => (
      <>
        {label(195, 25, 'Growth (nm per cycle) · log scale')}
        {line('M80 38V175H355')}
        {line('M80 157L350 52', blue, 3)}
        {dot(80, 157)}
        {dot(350, 52)}
        {label(46, 162, '6.9')}
        {label(46, 57, '55.2')}
        {label(80, 197, '10')}
        {label(350, 197, '20')}
        {label(207, 225, 'Range (MPa√m) · log scale')}
      </>
    ),
  ),
  'end-crack': drawing(
    'Compare equal increases in length',
    'At a stress range of 150 MPa and zero minimum stress the edge crack grows from 1 to 28.2 mm in about 282 000 cycles. The last millimetre takes fewer cycles than the first.',
    240,
    () =>
      plot('Cycles (thousands)', 'Edge crack (mm)', [0, 100, 200, 300], [0, 10, 20, 30], (x, y) => (
        <>
          {line(
            trace(150, (t) => {
              const final = 0.001 + t * (criticalCrackLength(50, 150, 1.12) - 0.001);
              return [
                x(parisCycles({ initial: 0.001, final, geometry: 1.12, range: 150 }) / 1000),
                y(final * 1000),
              ];
            }),
            blue,
            3,
          )}
          {label(212, 61, '28.2 mm at fracture')}
          {label(128, 155, '1 mm start')}
        </>
      )),
  ),
  'creep-traces': drawing(
    'From first stretch to rupture at fixed load',
    'In this teaching example the initial elastic stretch is 0.5%. Creep slows until 20 hours, adds 0.01 percentage points per hour until 75 hours, then speeds up. The specimen ruptures at 3% after 100 hours.',
    314,
    () => (
      <>
        {plot('Time (h)', 'Strain (%)', [0, 20, 50, 75, 100], [0, 0.5, 1, 2, 3], (x, y) => (
          <>
            {line('M70 178V' + y(0.5), warm, 5)}
            {repeat(2, (j) => line('M' + x(j ? 75 : 20) + ' 41V178', grey, 1.5, '5 4'))}
            {repeat(3, (j) => {
              const [a, b] = [
                [0, 20],
                [20, 75],
                [75, 100],
              ][j];
              return (
                <>
                  {line(
                    trace(80, (t) => {
                      const hours = a + t * (b - a);
                      return [x(hours), y(creepStrain(hours))];
                    }),
                    [blue, teal, warm][j],
                    3,
                  )}
                  {label(x((a + b) / 2), 150, ['I', 'II', 'III'][j], grey, 'middle', 14)}
                </>
              );
            })}
            {dot(x(100), y(3), 5, warm)}
            {label(304, 36, 'Rupture', warm)}
            {label(188, 60, 'Elastic jump', warm)}
            {arrow(111, 67, 73, 163, warm, 1.6)}
          </>
        ))}
        {repeat(3, (j) => (
          <g transform={'translate(' + (67 + 133 * j) + ' 0)'}>
            {label(0, 263, ['I · Primary', 'II · Secondary', 'III · Tertiary'][j], [blue, teal, warm][j])}
            {label(0, 290, ['Slowing', 'Steady', 'Faster'][j])}
          </g>
        ))}
      </>
    ),
  ),
  'hot-life': drawing(
    'Predict a cooler life from a hot test',
    'At 800 K the parameter is 800 × (20 + 3) = 18 400. At 750 K the same value gives 10 raised to (18 400 ÷ 750 − 20), about 34 145 hours. This is an extrapolation.',
    240,
    () =>
      plot('Temperature (K)', 'Time to rupture (h)', [750, 775, 800], [0, 18000, 36000], (x, y) => (
        <>
          {line(
            trace(80, (t) => [x(750 + t * 50), y(10 ** (18400 / (750 + t * 50) - 20))]),
            blue,
            3,
          )}
          {dot(70, y(10 ** (18400 / 750 - 20)))}
          {dot(360, y(1000), 5, teal)}
          {label(166, 62, 'Extrapolated')}
          {label(301, 136, 'Test', teal)}
        </>
      )),
  ),
};
