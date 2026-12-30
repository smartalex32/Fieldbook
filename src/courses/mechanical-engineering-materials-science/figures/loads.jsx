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
  pair,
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
      {label(free ? 212 : 265, 55, '600 N', warm, 'start')}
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
            {label(
              i ? 332 : 68,
              162,
              (i ? 'B  ' : 'A  ') + value.toFixed(2) + ' kN',
              teal,
              i ? 'end' : 'start',
            )}
            {!turn && label(i ? 325 : 75, 124, i ? 'Roller B' : 'Pin A', grey, i ? 'end' : 'start')}
          </>
        );
      })}
      {!turn && position > 0 && (
        <>
          {span(50, x, 68, '')}
          {label(Math.max(86, (50 + x) / 2), 59, position.toFixed(2) + ' m')}
        </>
      )}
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
  'uniform-replacement': drawing(
    'Replace the spread load for balance',
    'A uniform 2 kN per metre over 5 m gives 10 kN through the middle. This replacement preserves the total force and moment for support calculations. Internal bending can differ.',
    248,
    () => (
      <>
        {label(200, 24, '2 kN/m')}
        {line('M50 38H350', warm)}
        {repeat(11, (j) => arrow(50 + j * 30, 38, 50 + j * 30, 78))}
        {plate(50, 80, 300, 10)}
        {span(50, 350, 123, '5 m')}
        {arrow(200, 142, 200, 193)}
        {label(248, 160, '10 kN')}
        {plate(50, 194, 300, 10)}
        {span(50, 200, 237, '2.5 m')}
      </>
    ),
  ),
  'truss-section': drawing(
    'Cut the slope and tie together',
    'Keep the left end. The force in AC acts through C, so it cannot turn the piece about C. Balance moments there. The tie force times 1.5 m equals 6 kN times 2 m. The tie pulls with 8 kN.',
    265,
    () => (
      <>
        {line('M80 167L240 47L400 167H80', grey, 1.6, '5 5')}
        {line('M80 167L161 106', blue, 6)}
        {line('M80 167H162', teal, 6)}
        {line('M166 78V194', grey, 2, '5 4')}
        {label(144, 69, 'Cut')}
        {arrow(215, 66, 163, 105, blue)}
        {label(82, 94, 'AC · 10 kN', blue)}
        {arrow(162, 167, 226, 167, teal)}
        {label(201, 203, 'AB · 8 kN', teal)}
        {arrow(80, 228, 80, 170)}
        {label(47, 216, '6 kN')}
        {label(60, 161, 'A')}
        {label(242, 32, 'C')}
        {line('M240 47V167', grey, 2, '3 5')}
        {label(271, 134, '1.5 m')}
        {span(80, 240, 251, '2 m')}
      </>
    ),
  ),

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
    'Replace each support by its reactions',
    'The lower plank stands alone. The pin at A can push sideways and upwards. Its sideways reaction Ax is zero here. B can push upwards. A fixed wall could also resist turning.',
    351,
    () => (
      <>
        {plate(50, 40, 300, 12)}
        {supports(53)}
        {label(50, 25, 'Pin A')}
        {label(350, 25, 'Roller B')}
        {arrow(162.5, 8, 162.5, 39)}
        {label(207, 24, '6 kN')}
        {plate(50, 143, 300, 12)}
        {arrow(162.5, 94, 162.5, 142)}
        {label(202, 110, '6 kN')}
        {arrow(50, 211, 50, 156, teal)}
        {arrow(350, 190, 350, 156, teal)}
        {label(117, 201, 'Ay 3.75 kN', teal)}
        {label(284, 200, 'By 2.25 kN', teal)}
        {label(97, 127, 'Ax = 0')}
        {line('M25 149H49', grey, 1.5, '3 4')}
        {repeat(3, (j) => (
          <g transform={'translate(' + (64 + j * 132) + ' 280)'}>
            {label(0, 58, ['Roller', 'Pin', 'Fixed wall'][j])}
            {dot(0, 0)}
            {arrow(0, 0, 0, -44, teal)}
            {j > 0 && arrow(0, 0, 48, 0, blue)}
            {j === 2 && (
              <>
                {line('M20 -24A31 31 0 1 1 -24 -20', warm)}
                {arrow(-29, -11, -21, -23)}
              </>
            )}
          </g>
        ))}
      </>
    ),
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
        {label(128, 75, '3 m²')}
        {arrow(128, 79, 128, 105, grey, 1.5)}
      </>
    ),
  ),
  'line-load': drawing(
    'From floor load to a safety check',
    'First multiply dead load by 1.2 and live load by 1.6. The two totals use one scale. In a separate force check the factor of safety is capacity divided by demand, 120 ÷ 45 = 2.67.',
    305,
    () => (
      <>
        {label(200, 23, 'Dead + live load (kN/m)')}
        {repeat(2, (j) => (
          <g transform={'translate(0 ' + j * 65 + ')'}>
            {label(24, 53, j ? 'Factored · 15.0' : 'Unfactored · 10.5', grey, 'start')}
            {plate(24, 62, j ? 124.2 : 103.5, 27, blue)}
            {plate(j ? 148.2 : 127.5, 62, j ? 220.8 : 138, 27, teal)}
            {label(79, 81, j ? '5.4' : '4.5')}
            {label(j ? 255 : 198, 81, j ? '9.6' : '6.0')}
          </g>
        ))}
        {label(200, 191, 'Force check · safety factor 2.67')}
        {plate(24, 208, 129.375, 27, warm)}
        {label(235, 228, 'Demand 45 kN')}
        {plate(24, 252, 345, 27, blue)}
        {label(200, 272, 'Capacity 120 kN')}
      </>
    ),
  ),
  'trusses-and-internal-forces': drawing(
    'Two compressed slopes and a stretched tie',
    'The pin and roller each push up with 6 kN. Each 2.5 m slope is squeezed along its length. The 4 m tie is pulled at both ends. The lower arrows act on isolated members.',
    370,
    () => (
      <>
        {line('M56 168L200 60L344 168', blue, 6)}
        {line('M56 168H344', teal, 5)}
        {arrow(200, 8, 200, 55)}
        {label(247, 29, '12 kN')}
        {label(180, 52, 'C')}
        {label(78, 101, '2.5 m')}
        {line('M200 64V166', grey, 2, '4 4')}
        {label(234, 135, '1.5 m')}
        {repeat(2, (j) => (
          <>
            {arrow(j ? 344 : 56, 213, j ? 344 : 56, 171, teal)}
            {label(j ? 364 : 36, 164, j ? 'B' : 'A')}
            {label(j ? 344 : 56, 235, '6 kN')}
          </>
        ))}
        {label(200, 195, 'Tie · 4 m')}
        {line('M95 268H305', blue, 8)}
        {arrow(35, 268, 93, 268, blue)}
        {arrow(365, 268, 307, 268, blue)}
        {label(200, 253, 'Slope · compression 10 kN')}
        {line('M95 331H305', teal, 8)}
        {arrow(95, 331, 35, 331, teal)}
        {arrow(305, 331, 365, 331, teal)}
        {label(200, 315, 'Tie · tension 8 kN')}
      </>
    ),
  ),
  'apex-cut': drawing(
    'Test two pulls at joint A',
    'Start with both members pulling away from A. A vertical balance requires AC to supply 6 kN downwards. Reverse its arrow. The resulting 10 kN push has an 8 kN leftward component balanced by AB.',
    222,
    () =>
      pair((j) => (
        <>
          {label(0, 24, j ? 'Balanced' : 'Assumed pulls')}
          {dot(-52, 125)}
          {label(-71, 130, 'A')}
          {arrow(-52, 125, -52, 65, teal)}
          {label(-52, 52, '6 kN', teal)}
          {arrow(-52, 125, 28, 125, warm)}
          {arrow(j ? 28 : -52, j ? 65 : 125, j ? -52 : 28, j ? 125 : 65, blue)}
          {label(34, 52, j ? '10 kN' : 'AC', blue)}
          {label(50, 148, j ? '8 kN' : 'AB', warm)}
          {label(0, 193, j ? 'AC pushes' : 'Test each sign')}
        </>
      )),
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
    'Braking can raise or lower the pull',
    'Each lift carries 500 kg. Up is positive. Multiply 500 by 9.81 plus the signed acceleration in m/s². A descending lift slowing down accelerates upwards.',
    249,
    () => (
      <>
        {label(200, 23, 'Motion', blue, 'end')}
        {label(239, 23, 'Acceleration', warm, 'start')}
        {repeat(3, (j) => (
          <g transform={'translate(' + (68 + j * 132) + ' 0)'}>
            {line('M0 42V86')}
            {plate(-27, 86, 54, 48)}
            {arrow(-44, j === 2 ? 83 : 136, -44, j === 2 ? 136 : 83, blue)}
            {j !== 0 && arrow(44, j === 1 ? 83 : 136, 44, j === 1 ? 136 : 83)}
            {label(0, 236, ['Steady', 'Brake up', 'Brake down'][j])}
            {label(0, 167, ['0', '−0.8', '+1.0'][j] + ' m/s²', warm)}
            {label(0, 206, [4905, 4505, 5405][j] + ' N')}
          </g>
        ))}
      </>
    ),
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
