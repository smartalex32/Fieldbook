import React from 'react';
import { reactions, rotor } from '../labs/experiments.js';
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
} from './parts.jsx';

function shelf(free) {
  return (
    <>
      {!free && (
        <>
          {plate(22, 85, 356, 105, grey, 0.06)}
          {repeat(2, (i) => (
            <g transform={'translate(' + (i ? 320 : 80) + ' 109)'}>
              {line('M-24 0H24L0 45Z', grey, 4)}
              {dot(0, 42, 4, grey, c.plot)}
              {arrow(0, 0, 0, 31, teal)}
            </g>
          ))}
          {plate(152, 29, 96, 63, grey)}
          {line('M152 46H248M200 29V46', grey)}
          {label(200, 180, 'Wall')}
        </>
      )}
      {plate(37, 92, 326, 16)}
      {arrow(200, 30, 200, 91)}
      {label(265, 55, '600 N', warm, 'start')}
      {repeat(2, (i) => (
        <>
          {free && arrow(i ? 320 : 80, 140, i ? 320 : 80, 109, teal)}
          {label(i ? 320 : 80, 177, '300 N', teal)}
        </>
      ))}
      {label(82, 76, 'Shelf', blue)}
      {!free && label(200, 137, 'Brackets')}
    </>
  );
}

export function plank(position, turn = false) {
  const x = 50 + position * 75;
  const { left, right } = reactions(position);
  return (
    <>
      {plate(35, 91, 330, 12)}
      {arrow(x, 19, x, 90)}
      {label(x + (x > 295 ? -12 : 12), 38, '6 kN', warm, x > 295 ? 'end' : 'start')}
      {turn ? (
        <>
          {span(50, x, 66, '1.5 m')}
          {span(50, 350, 217, '4 m')}
          {line('M50 81A22 22 0 0 0 28 103', warm, 2)}
          {arrow(28, 103, 32, 115)}
          {label(82, 29, '+ anticlockwise')}
        </>
      ) : (
        <>
          {supports(104)}
          {span(50, 350, 240, '4 m span')}
        </>
      )}
      {repeat(2, (i) => {
        const value = i ? right : left,
          px = i ? 350 : 50,
          y = turn ? 105 : 134;
        return (
          <>
            {arrow(px, y + 12 * value, px, y, teal)}
            {label(i ? 332 : 68, 162, (i ? 'B  ' : 'A  ') + value.toFixed(2) + ' kN', teal, i ? 'end' : 'start')}
            {!turn && label(i ? 325 : 75, 124, i ? 'Roller B' : 'Pin A', grey, i ? 'end' : 'start')}
          </>
        );
      })}
      {!turn && label(200, 196, position.toFixed(2) + ' m from A')}
    </>
  );
}

function lift(cable) {
  return (
    <>
      {cable ? (
        <>
          {line('M65 10H205', grey, 1)}
          {plate(78, 84, 114, 50)}
          {label(135, 115, '500 kg')}
        </>
      ) : (
        <>
          {plate(77, 84, 116, 50)}
          {line('M80 89H190M135 89V133M65 72V150M205 72V150')}
          {line('M135 84V12', grey, 1)}
        </>
      )}
      {arrow(135, 83, 135, 14, teal)}
      {arrow(135, 135, 135, 199, warm)}
      {label(151, 56, 'Pull 5305 N', teal, 'start')}
      {label(151, 179, 'Weight 4905 N', warm, 'start')}
      {arrow(293, 132, 293, 87, blue)}
      {label(310, 114, '0.8 m/s²', blue, 'start')}
      {label(200, 227, 'Net upward force 400 N')}
    </>
  );
}

export function spin(rpm, ms) {
  const { angle, force, horizontal } = rotor(rpm, ms);
  const x = 200 + ms * 4.5;
  return (
    <>
      {dot(95, 104, 76, grey, c.plot)}
      <g transform={`translate(95 104) rotate(${(-angle * 180) / Math.PI})`}>
        {line('M0 0H60', grey, 3, '4 4')}
        {dot(60, 0, 8, blue, c.plot)}
        {arrow(60, 0, 60 - (58 * force) / 1e4, 0, warm, 4)}
      </g>
      {dot(95, 104, 4, grey)}
      {label(95, 20, '2 kg mass', blue)}
      {label(95, 205, 'Inward force', warm)}
      {line('M200 40V168H380M200 104H380', grey, 1.5)}
      {label(290, 20, 'Bearing pull (kN)')}
      {label(193, 45, '10', grey, 'end')}
      {label(193, 171, '−10', grey, 'end')}
      {line(
        trace(160, (t) => [200 + 180 * t, 104 - (64 * rotor(rpm, 40 * t).horizontal) / 1e4]),
        blue,
        3,
      )}
      {line('M' + x + ' 40V168', teal, 2, '4 4')}
      {dot(x, 104 - horizontal * 0.0064, 5, teal)}
      {label(200, 191, '0')}
      {label(380, 191, '40')}
      {label(290, 213, 'Time (ms)')}
    </>
  );
}

export default {
  'shelf-path': drawing(
    'From the box to the wall',
    'The box sits halfway between matching brackets. Each transfers half of 600 N to the wall. Ignore the weight of the shelf.',
    205,
    () => shelf(false),
  ),
  'shelf-free': drawing(
    'The forces on the shelf',
    'Each bracket pushes back up. With the shelf isolated, the two upward forces balance the box. Together they give 300 + 300 − 600 = 0 N.',
    198,
    () => shelf(true),
  ),
  'equilibrium-and-free-bodies': drawing(
    'A pin and a roller carry a plank',
    'The 6 kN load sits closer to A. The supports push upwards with 3.75 and 2.25 kN. No sideways force is needed here.',
    255,
    () => plank(1.5),
  ),
  'plank-turn': drawing(
    'Take moments about A',
    'The load turns clockwise with a moment of 6 × 1.5 = 9 kN·m. B has a 4 m arm, so a push of 9 ÷ 4 = 2.25 kN balances that turn. A supplies the remaining 3.75 kN.',
    231,
    () => plank(1.5, true),
  ),
  'strip-width': drawing(
    'One metre along a floor beam',
    'Look down on a 3 m wide strip. Each metre of beam takes 3 m² of floor. At 1.5 kN/m² the permanent weight adds 4.5 kN per metre.',
    248,
    () => (
      <>
        {plate(65, 52, 270, 171, grey, 0.07)}
        {plate(65, 88, 270, 90, teal)}
        {repeat(14, (i) => line(`M${65 + i * 18} 178l18 -90`, teal, 1.2))}
        {line('M200 52V223', blue, 9)}
        {label(214, 211, 'Beam', blue, 'start')}
        {span(65, 335, 38, '3 m across the floor')}
        {line('M350 88h8v90h-8')}
        {label(373, 137, '1 m')}
        {label(128, 138, '3 m²')}
      </>
    ),
  ),
  'line-load': drawing(
    'Weight per metre before factors',
    'Each metre also carries 2 × 3 = 6 kN of live load. Add that to 4.5 kN of dead load for a total of 10.5 kN/m.',
    220,
    () => (
      <>
        {repeat(7, (i) => (
          <>
            {arrow(40 + 30 * i, 22, 40 + 30 * i, 94, warm)}
            {arrow(40 + 30 * i, 94, 40 + 30 * i, 148, teal)}
          </>
        ))}
        {line('M40 22H220', warm)}
        {line('M40 94H220', teal)}
        {plate(27, 149, 206, 14)}
        {label(249, 65, 'Live 6 kN/m', warm, 'start')}
        {label(249, 127, 'Dead 4.5 kN/m', teal, 'start')}
        {span(40, 220, 201, '1 m of beam')}
      </>
    ),
  ),
  'trusses-and-internal-forces': drawing(
    'Two slopes and a bottom tie',
    'Each half spans 2 m and rises 1.5 m. The sloping length is √(2² + 1.5²) = 2.5 m. The base holds the feet together.',
    266,
    () => (
      <>
        {line('M56 187L200 79L344 187', blue, 6)}
        {line('M56 187H344', teal, 5)}
        {supports(194, 56, 344)}
        {line('M200 79V187', grey, 2, '5 5')}
        {arrow(200, 13, 200, 73)}
        {label(217, 40, '12 kN', warm, 'start')}
        {dot(56, 187)}
        {dot(344, 187)}
        {dot(200, 79)}
        {label(85, 126, '2.5 m')}
        {label(233, 165, '1.5 m')}
        {label(35, 188, 'A')}
        {label(365, 188, 'B')}
        {label(179, 75, 'C')}
        {label(200, 211, 'Tie', teal)}
        {span(56, 344, 251, '4 m')}
      </>
    ),
  ),
  'apex-cut': drawing(
    'Isolate the top joint',
    'Each slope supplies 6 kN upwards. Divide by 1.5 ÷ 2.5 = 0.6 to get a 10 kN push. Its horizontal part is 10 × 0.8 = 8 kN. At each foot the tie balances that outward push.',
    230,
    () => (
      <>
        {line('M104 120V168H296V120', grey, 2, '5 5')}
        {arrow(104, 168, 192, 102, blue)}
        {arrow(296, 168, 208, 102, blue)}
        {dot(200, 96, 5)}
        {arrow(200, 9, 200, 90)}
        {label(212, 41, '12 kN', warm, 'start')}
        {label(115, 107, '10 kN', blue)}
        {label(285, 107, '10 kN', blue)}
        {label(69, 142, '6 kN')}
        {label(331, 142, '6 kN')}
        {arrow(104, 186, 200, 186, teal)}
        {arrow(296, 186, 200, 186, teal)}
        {label(152, 211, '8 kN', teal)}
        {label(248, 211, '8 kN', teal)}
      </>
    ),
  ),
  'lift-start': drawing(
    'Starting a lift upwards',
    'In this example a 500 kg lift weighs 4905 N. The extra 400 N from the cable gives an upward acceleration of 400 ÷ 500 = 0.8 metres per second squared.',
    240,
    () => lift(false),
  ),
  'repeated-lift': drawing(
    'Three bursts of extra pull',
    'The extra pull reaches 400 N every two seconds. That makes 1 ÷ 2 = 0.5 cycles per second. Only the upward bursts are shown.',
    212,
    () => (
      <>
        {line('M55 41V154H365')}
        {label(55, 22, 'Extra pull (N)', undefined, 'start')}
        {label(45, 65, '400', grey, 'end')}
        {label(45, 159, '0', grey, 'end')}
        {line('M55 60H365', grey, 1.5, '4 5')}
        {line('M55 154v-94h25v94h75v-94h25v94h75v-94h25v94h75', blue, 3)}
        {repeat(4, (i) => label(55 + 100 * i, 177, 2 * i))}
        {label(205, 202, 'Time (s)')}
      </>
    ),
  ),
  'cable-load': drawing(
    'The two forces on the load',
    'The cable must supply 500 × 9.81 = 4905 N to balance gravity, plus 500 × 0.8 = 400 N to accelerate the load. The blue arrow shows the direction of acceleration.',
    240,
    () => lift(true),
  ),
  'eccentric-spin': drawing(
    'The shaft pulls the mass inwards',
    'The same 2 kg mass turns at a radius of 0.05 m. Doubling the speed multiplies the inward force by four. The bearing feels the opposite pull.',
    231,
    () =>
      repeat(2, (i) => (
        <g transform={'translate(' + (100 + 200 * i) + ' 109)'}>
          {dot(0, 0, 78, grey, c.plot)}
          {line('M0 0H65', grey, 2, '4 4')}
          {dot(0, 0, 4, grey)}
          {dot(65, 0, 9, blue, c.plot)}
          {arrow(65, 0, 65 - (60 * rotor(1500 * (i + 1)).force) / 10000, 0, warm, 4)}
          {label(0, -88, (i + 1) * 1500 + ' rpm')}
          {span(0, 65, 36, '0.05 m')}
          {label(0, 107, Math.round(rotor(1500 * (i + 1)).force) + ' N', warm)}
        </g>
      )),
  ),
};
