import React from 'react';
import { impact } from '../labs/experiments.js';
import { tensileState, planeStress } from '../labs/models.js';
import { materials } from '../content/materials-data.js';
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
  teal,
  trace,
  warm,
  plot,
  pair,
  bars,
} from './parts.jsx';

export function fall(gap) {
  const travel = impact(gap);
  return (
    <>
      {plate(53, 121 - gap * 1.8, 67, 30, blue)}
      {line('M24 151H150', grey, 2, '4 4')}
      {line('M24 151Q87 ' + (151 + 3.6 * travel) + ' 150 151', teal, 4)}
      {arrow(136, 151 - 1.8 * gap, 136, 151)}
      {label(86, 21, 'Gap (mm)')}
      {label(86, 216, gap + ' mm', warm)}
      {line('M202 40V178H370')}
      {label(286, 21, 'Peak travel (mm)')}
      {repeat(3, (i) => label(194, 183 - i * 69, 9 * i, grey, 'end'))}
      {line(
        trace(100, (t) => [202 + t * 168, 178 - (impact(50 * t) * 138) / 18]),
        blue,
        3,
      )}
      {line('M202 162.67H370', grey, 2, '5 4')}
      {dot(202 + gap * 3.36, 178 - (travel * 138) / 18, 5, warm)}
      {label(202, 201, '0')}
      {label(370, 201, '50')}
      {label(286, 222, 'Gap (mm)')}
    </>
  );
}
function stressFace(combined) {
  return (
    <>
      {plate(78, 69, 109, 109)}
      {line('M187 69V178', teal, 5)}
      {arrow(190, 123, 310, 123, blue)}
      {arrow(190, 123, 190, 63, warm)}
      {label(257, 145, '80 MPa', blue)}
      {label(181, 46, '40 MPa', warm)}
      {combined ? (
        <>
          {line('M190 123L310 63', teal, 3, '5 4')}
          {dot(310, 63, 4, teal)}
          {label(340, 46, '89.4 MPa', teal)}
        </>
      ) : null}
    </>
  );
}
function bolt(double) {
  const a = double ? 3 : 2;
  return (
    <>
      {label(0, 24, double ? 'Two cuts' : 'One cut')}
      {repeat(a, (i) => plate(i === 1 ? -36 : -79, 54 + i * 32, 115, 32, i === 1 ? teal : grey))}
      {plate(-14, 40, 28, 32 * a + 26, blue, 0.4)}
      {plate(-24, 34, 48, 12, blue, 0.6)}
      {repeat(a - 1, (i) => line('M-43 ' + (86 + i * 32) + 'h86', warm, 3, '6 4'))}
      {arrow(42, 102, 82, 102, teal)}
      {arrow(-40, 70, -(double ? 60 : 80), 70)}
      {double && arrow(-40, 134, -60, 134)}
      {label(0, 203, double ? '66.3 MPa' : '132.6 MPa')}
    </>
  );
}
const steel = materials.a36;
const state = planeStress(80, -20, 40);
export default {
  'step-sag': drawing(
    'Release from first contact',
    'The dashed line marks the gentle 2 mm sag. Release the weight all at once and it travels twice as far before first coming to rest. One cycle returns it to its starting point.',
    242,
    () =>
      plot('Time (cycles)', 'Deflection (mm)', [0, 0.5, 1], [0, 2, 4], (x, y) => (
        <>
          {line('M70 ' + y(2) + 'H360', teal, 2, '6 5')}
          {line(
            trace(80, (t) => [x(t), y(2 - 2 * Math.cos(2 * Math.PI * t))]),
            blue,
            3,
          )}
          {dot(x(0.5), y(4))}
          {label(216, 91, 'First peak')}
          {label(213, 131, 'Gentle load', teal)}
        </>
      )),
  ),
  'drop-gap': drawing(
    'Fall before contact, then sag',
    'The box falls 50 mm before touching the shelf. The shelf then moves 2 × (1 + √51) = 16.28 mm at the centre. The dashed level marks first contact and the dashed graph line marks gentle loading.',
    239,
    () => fall(50),
  ),
  'strap-sections': drawing(
    'Looking along the pull',
    'Both straps carry 8000 N. Divide by the cut area. Halving the area doubles the stress from 20 to 40 megapascals (MPa).',
    196,
    () =>
      pair((i) => (
        <>
          {label(0, 24, '8000 N')}
          {plate(i ? -40 : -80, 47, i ? 80 : 160, 80, i ? teal : blue, 0.3)}
          {label(0, 93, i ? '200 mm²' : '400 mm²')}
          {label(0, 166, i ? '40 MPa' : '20 MPa')}
        </>
      )),
  ),
  'strap-slopes': drawing(
    'Read the height at the same strain',
    'At 0.1% strain these ideal elastic lines give 200 MPa for steel and 69 MPa for aluminium. The steeper line means more force per area for the same fractional stretch.',
    240,
    () =>
      plot('Strain (%)', 'Stress (MPa)', [0, 0.05, 0.1], [0, 69, 200], (x, y) => (
        <>
          {line('M70 178L360 41', blue, 3)}
          {line('M70 178L360 ' + y(69), teal, 3, '6 4')}
          {label(211, 84, 'Steel', blue)}
          {label(302, 168, 'Aluminium', teal)}
        </>
      )),
  ),
  'tie-stress': drawing(
    'Cut through the bottom tie',
    'The dashed cut in the truss tie exposes 400 mm². Away from the joints, spread 8000 N evenly over that area to get 20 N/mm² or 20 MPa.',
    225,
    () => (
      <>
        {line('M64 108L200 24L336 108', grey, 4)}
        {line('M64 108H336', blue, 7)}
        {line('M195 91V130', warm, 3, '4 4')}
        {label(200, 80, 'Cut')}
        {plate(82, 144, 113, 60)}
        {repeat(4, (i) => arrow(195, 150 + i * 16, 250, 150 + i * 16, teal))}
        {arrow(82, 174, 18, 174)}
        {label(289, 181, '8 kN', teal)}
        {label(138, 180, '400 mm²')}
      </>
    ),
  ),
  'gauge-marks': drawing(
    'Follow two pencil marks',
    'The distance grows by 0.01 mm. Divide by the original 100 mm to get 0.0001 strain. Only the change is magnified.',
    216,
    () =>
      repeat(2, (i) => (
        <g transform={'translate(0 ' + i * 96 + ')'}>
          {plate(38, 58, 304 + 35 * i, 31)}
          {line('M87 51V96M' + (285 + i * 35) + ' 51V96', blue, 3)}
          {span(87, 285 + i * 35, 39, i ? '100.01 mm' : '100 mm')}
          {i === 1 && line('M285 -5V96', grey, 2, '5 4')}
        </g>
      )),
  ),
  'equal-pulls': drawing(
    'Two 2 m bars at 20 MPa',
    'Divide stress by modulus and multiply by 2000 mm. Steel extends 0.20 mm and aluminium 0.580 mm. The dashed line marks the original end. Extensions are magnified equally.',
    204,
    () =>
      repeat(2, (i) => (
        <g transform={'translate(0 ' + i * 98 + ')'}>
          {label(28, 27, i ? 'Aluminium' : 'Steel', grey, 'start')}
          {label(365, 27, i ? '0.580 mm' : '0.20 mm', undefined, 'end')}
          {plate(34, 50, 194, 26)}
          {plate(228, 50, i ? 87 : 30, 26, teal, 0.35)}
          {line('M228 36V88', grey, 2, '5 3')}
          {arrow(i ? 315 : 258, 63, i ? 370 : 313, 63)}
        </g>
      )),
  ),
  'poisson-grid': drawing(
    'A stretched square narrows',
    'The dashed square is the starting grid. With a Poisson ratio of 0.3, a lengthwise strain of +0.1% gives −0.03% across the bar. Both changes are enlarged 300 times.',
    232,
    () => (
      <>
        {line('M130 43H270V183H130Z', grey, 2, '5 4')}
        {repeat(5, (i) => (
          <>
            {line('M109 ' + (49.3 + 31.85 * i) + 'h182', blue)}
            {line('M' + (109 + 45.5 * i) + ' 49.3v127.4', blue)}
          </>
        ))}
        {arrow(109, 113, 40, 113)}
        {arrow(291, 113, 360, 113)}
        {label(200, 25, 'Length +0.1%')}
        {label(200, 215, 'Width −0.03%')}
      </>
    ),
  ),
  'coupon-grips': drawing(
    'Pull a test piece between grips',
    'The narrow section originally measures 100 mm². The grips transmit the same 25 kN through it. Engineering stress is 25 000 ÷ 100 = 250 MPa.',
    192,
    () => (
      <>
        {line(
          'M68 56H120Q136 76 151 76H249Q264 76 280 56H332V130H280Q264 110 249 110H151Q136 110 120 130H68Z',
          blue,
          2,
          undefined,
          c.surfaceMuted,
        )}
        {repeat(2, (i) => (
          <>
            {plate(i ? 299 : 54, 43, 47, 100, grey, 0.4)}
            {arrow(i ? 347 : 53, 93, i ? 391 : 9, 93)}
            {label(i ? 331 : 69, 26, '25 kN')}
          </>
        ))}
        {line('M200 75V111', teal, 5)}
        {line('M200 116V149')}
        {label(200, 173, 'Original cut 100 mm²', teal)}
      </>
    ),
  ),
  'tensile-test-and-stress-strain-curve': drawing(
    'Where the offset meets the curve',
    'The dashed line starts at 0.2% strain. At 250 MPa add 250 ÷ 200 000 = 0.125% elastic strain. The crossing is at 0.325% total strain on the example steel curve.',
    241,
    () =>
      plot('Total strain (%)', 'Stress (MPa)', [0, 0.2, 0.325, 0.5], [0, 125, 250, 300], (x, y) => (
        <>
          {line(
            trace(120, (t) => [x(0.5 * t), y(tensileState(steel, 0.005 * t).stress)]),
            blue,
            3,
          )}
          {line(`M${x(0.2)} 178L${x(0.35)} 41`, warm, 2.5, '6 4')}
          {dot(x(0.325), y(250), 5, teal)}
          {line('M' + x(0.325) + ' ' + y(250) + 'V178', grey, 1.5, '3 5')}
          {label(145, 54, 'Steel', blue)}
          {label(323, 114, 'Proof', teal)}
          {label(154, 153, 'Offset', warm)}
        </>
      )),
  ),
  'curve-work': drawing(
    'Energy in the first stretch',
    'For an ideal straight start, half the base times the height gives ½ × 0.0005 × 100 = 0.025 megajoules per cubic metre (MJ/m³). This area uses fractional strain.',
    240,
    () =>
      plot('Strain (fraction)', 'Stress (MPa)', [0, 0.00025, 0.0005], [0, 50, 100], () => (
        <>
          <path d="M70 178L360 41V178Z" fill={blue} fillOpacity={0.19} stroke={blue} strokeWidth={2} />
          {label(277, 147, '0.025 MJ/m³')}
        </>
      )),
  ),
  'set-intercept': drawing(
    'Release the pull at 5% strain',
    'The enlarged view starts at 4.7%. Unloading from 383.5 MPa recovers 100 × 383.5 ÷ 200 000 = 0.192 percentage points. The steel keeps 4.808% strain.',
    241,
    () =>
      plot('Strain (%)', 'Stress (MPa)', [4.7, 4.808, 5], [0, 200, 400], (x, y) => (
        <>
          {line(
            trace(40, (t) => [x(4.7 + 0.3 * t), y(tensileState(steel, 0.047 + 0.003 * t).stress)]),
            blue,
            3,
          )}
          {arrow(360, y(383.5), x(4.808), 178, teal)}
          {label(168, 89, 'Release', teal)}
          {label(289, 157, 'Permanent set')}
          {dot(x(4.808), 178, 4, teal)}
        </>
      )),
  ),
  'neck-cut': drawing(
    'Same pull through a smaller cut',
    'At 10 kN the original 100 mm² gives 100 MPa. The same force over the current 80 mm² gives an average of 125 MPa there. Stress within a neck can vary.',
    210,
    () =>
      repeat(2, (i) => (
        <g transform={'translate(0 ' + i * 97 + ')'}>
          {line(i ? 'M76 38H135Q200 48 265 38H324V88H265Q200 78 135 88H76Z' : 'M76 38H324V88H76Z', blue)}
          {line(i ? 'M200 43V83' : 'M200 38V88', teal, 5)}
          {arrow(76, 63, 13, 63)}
          {arrow(324, 63, 387, 63)}
          {label(50, 26, '10 kN')}
          {label(200, 26, i ? '80 mm²' : '100 mm²')}
          {label(267, 69, i ? '125 MPa' : '100 MPa')}
        </g>
      )),
  ),
  'blade-plane': drawing(
    'Sliding along a cut',
    'Opposite blade forces try to slide neighbouring pieces past one another. A 1000 N force along a cut of 20 mm² gives 50 MPa average shear.',
    204,
    () => (
      <>
        {plate(54, 87, 146, 28)}
        {plate(200, 87, 146, 28, teal)}
        {line('M135 25H190V85L135 61Z', grey, 2, undefined, c.surfaceMuted)}
        {line('M210 117L265 141V177H210Z', grey, 2, undefined, c.surfaceMuted)}
        {line('M200 32V170', warm, 2, '5 5')}
        {arrow(174, 31, 174, 79)}
        {arrow(226, 171, 226, 123)}
        {label(80, 56, '1000 N')}
        {label(316, 156, '1000 N')}
        {label(283, 65, 'Cut 20 mm²')}
      </>
    ),
  ),
  'stress-tile': drawing(
    'Two stresses on the right face',
    'The pull acts across the face and shear acts along it. Their combined force per area, called traction, is √(80² + 40²) = 89.4 MPa. Other faces are omitted.',
    202,
    () => stressFace(true),
  ),
  'bolt-planes': drawing(
    'One bolt, one or two shear planes',
    'The dashed cuts pass through a 12 mm bolt. One cut takes 15 000 N over π × 6² mm². Two symmetric cuts share that load equally.',
    218,
    () => pair(bolt),
  ),
  'bolt-shadow': drawing(
    'The projected contact area',
    'Imagine flattening the view of the bolt onto a screen. Use its 12 mm width and the 8 mm plate thickness. The nominal bearing pressure is 15 000 ÷ 96 = 156.25 MPa.',
    200,
    () => (
      <>
        {plate(22, 72, 151, 64, grey)}
        {plate(50, 40, 96, 130)}
        {plate(50, 72, 96, 64, teal, 0.35)}
        {arrow(178, 104, 230, 104)}
        {plate(248, 72, 96, 64, teal, 0.35)}
        {span(248, 344, 53, '12 mm')}
        {label(296, 110, '96 mm²')}
        {label(371, 108, '8 mm')}
        {label(98, 27, 'Bolt')}
        {label(297, 166, 'Shadow')}
      </>
    ),
  ),
  'shaft-radius': drawing(
    'Shear grows towards the rim',
    'At 95.5 N·m the rim stress is 95.5 × 0.02 ÷ (2.513 × 10⁻⁷) pascals, or 7.60 MPa. Arrows show tangential shear on the cut face.',
    232,
    () => (
      <>
        {dot(105, 116, 79, grey, c.plot)}
        {line('M105 116H184')}
        {repeat(5, (i) => arrow(105 + 19.75 * i, 116, 105 + 19.75 * i, 116 - 15 * i))}
        {dot(105, 116, 4)}
        {label(105, 148, 'Centre 0')}
        {label(106, 220, 'Radius 20 mm')}
        {line('M240 45V175H367')}
        {line('M240 175L367 45', blue, 3)}
        {label(304, 25, 'Shear (MPa)')}
        {label(240, 196, '0')}
        {label(367, 196, '20')}
        {label(216, 50, '7.60')}
        {label(300, 220, 'Radius (mm)')}
      </>
    ),
  ),
  'hollow-core': drawing(
    'Remove the middle half of the diameter',
    'Area depends on diameter squared, so the hole removes 25%. The polar second moment depends on diameter to the fourth power. Only 6.25% is lost.',
    208,
    () =>
      pair((i) => (
        <>
          {dot(0, 95, 65, blue, c.surfaceMuted)}
          {i === 1 && dot(0, 95, 32.5, teal, c.plot)}
          {span(-65, 65, 24, '40 mm')}
          {i === 1 && label(0, 101, '20 mm')}
          {label(0, 191, i ? '93.75% of J' : 'Full J')}
        </>
      )),
  ),
  'combined-stress-and-yield-criteria': drawing(
    'A face and its point on Mohr’s circle',
    'On the right face the normal stress is 80 MPa and shear is +40 MPa. The other normal stress is −20 MPa. With centre 30 and radius √4100 = 64.03 MPa the zero-shear crossings are −34.03 and 94.03 MPa.',
    250,
    () => (
      <>
        {plate(40, 88, 76, 76)}
        {arrow(116, 126, 180, 126, blue)}
        {arrow(116, 126, 116, 94)}
        {arrow(78, 72, 78, 88, teal)}
        {label(78, 58, '−20')}
        {label(149, 89, '+40', warm)}
        {label(153, 148, '80', blue)}
        {label(91, 196, 'Stress (MPa)')}
        {line('M204 125H390M260 33V209', grey, 1.4)}
        {dot(290, 125, state.radius, blue, 'none')}
        {line('M290 125L340 85', warm, 2.5)}
        {dot(340, 85, 5, warm)}
        {dot(290, 125, 3)}
        {label(315, 23, 'Shear (MPa)')}
        {label(294, 148, '30')}
        {label(340, 55, '(80, 40)')}
        {label(296, 231, 'Normal (MPa)')}
      </>
    ),
  ),
  'yield-marker': drawing(
    'Compare like with like',
    'The combined von Mises value is √(80² + 20² + 1600 + 3 × 40²) = 114.89 MPa. This is below the assumed 250 MPa yield stress for a ductile metal.',
    170,
    () =>
      bars(
        [
          ['von Mises', +state.vonMises.toFixed(2)],
          ['Example yield', 250],
        ],
        null,
        260,
        'MPa',
      ),
  ),
};
