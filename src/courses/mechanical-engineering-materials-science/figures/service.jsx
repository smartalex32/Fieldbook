import React from 'react';
import { hoist, results, options } from '../content/case.js';
import { expansion, quote } from '../labs/experiments.js';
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
  bars,
} from './parts.jsx';

function corrosion(initial) {
  const depth = initial * 13;
  return (
    <>
      {plate(52, 45, 215, depth, grey, 0.05)}
      {repeat(2, (i) => (
        <g transform={'translate(0 ' + (45 + i * (depth - 32.5)) + ')'}>
          {repeat(13, (j) => line('M' + (52 + j * 16) + ' 32l20 -32', warm, 1.6))}
          {label(312, 22, '2.5 mm', warm)}
        </g>
      ))}
      {plate(52, 77.5, 215, depth - 65, blue, 0.22)}
      {label(158, 51 + depth / 2, initial - 5 + ' mm left')}
      {label(158, 25, initial + ' mm at the start')}
      {label(162, 220, 'After 25 years')}
    </>
  );
}
export function rail(temperature, fixed) {
  const { movement, stress } = expansion(temperature, fixed);
  const end = 277 + 4 * movement;
  return (
    <>
      {span(68, 277, 43, '30 m before heating')}
      {plate(53, 66, 15, 92, grey, 0.42)}
      {plate(68, 94, end - 68, 36)}
      {line('M277 55V159', grey, 2, '4 4')}
      {fixed ? (
        <>
          {plate(277, 66, 15, 92, grey, 0.42)}
          {arrow(68, 112, 68 - stress * 0.55, 112)}
          {arrow(277, 112, 277 + stress * 0.55, 112)}
        </>
      ) : (
        <>
          {arrow(277, 79, end, 79, teal)}
          {line('M378 76V145', grey, 4)}
        </>
      )}
      {label(
        174,
        183,
        fixed ? 'Locked · ' + stress.toFixed(1) + ' MPa' : 'Free · ' + movement.toFixed(2) + ' mm',
      )}
    </>
  );
}
export function costs(batch) {
  const { machine, cast } = quote(batch);
  return plot(
    'Batch (parts)',
    'Total cost (thousands of units)',
    [0, 500, 1000, 1500, 2000],
    [0, 40, 100],
    (x, y) => (
      <>
        {line('M70 178L360 41', blue, 3)}
        {line('M70 ' + y(40) + 'L360 ' + y(50), teal, 3, '7 5')}
        {line('M' + x(batch) + ' 41V178', grey, 1.5, '4 5')}
        {label(240, 55, 'Machining', blue)}
        {label(299, 147, 'Casting', teal)}
        {dot(x(batch), y(machine / 1000), 6, blue, c.plot)}
        {plate(x(batch) - 3, y(cast / 1000) - 3, 6, 6, teal, 0.9)}
      </>
    ),
  );
}
function spring(fixed, bar) {
  return (
    <>
      {fixed && (
        <>
          {line('M48 50V147', grey, 4)}
          {repeat(6, (i) => line('M36 ' + (64 + i * 16) + 'l12 -12'))}
        </>
      )}
      {repeat(2, (i) => (
        <g transform={'translate(' + (48 + 130 * i) + ' 99)'}>
          {bar
            ? plate(0, -23, 130, 46, i ? teal : blue)
            : line('M0 0H21L29 -18L43 18L57 -18L71 18L85 -18L99 18L107 0H130', i ? teal : blue, 3)}
          {label(65, 63, bar ? '1 m' : fixed ? '80 kN/mm' : '+0.1 mm')}
        </g>
      ))}
      {repeat(3, (i) => (
        <>
          {dot(48 + 130 * i, 99, 6, grey, c.plot)}
          {label(48 + 130 * i, 28, [0, 0.1, 0.2][i] + ' mm')}
          {arrow(48 + 130 * i, 48, 48 + 146 * i, 48, teal)}
        </>
      ))}
      {fixed && arrow(315, 99, 390, 99)}
      {fixed && label(357, 83, '8 kN', warm)}
      {label(200, 201, 'Joint movements enlarged')}
    </>
  );
}
function hoistBars(key, limit, scale, unit, y) {
  return (
    <g transform={'translate(0 ' + y + ')'}>
      {label(26, 22, key === 'mass' ? 'Mass (kg)' : 'Sag (mm)', grey, 'start')}
      {label(363, 22, 'Limit ' + limit.toFixed(key === 'mass' ? 0 : 2) + ' ' + unit, warm, 'end')}
      {repeat(3, (i) => (
        <>
          {label(32, 54 + i * 30, results[i].id)}
          {plate(52, 39 + i * 30, results[i][key] * scale, 17, blue, 0.32)}
          {label(366, 54 + i * 30, results[i][key].toFixed(1), undefined, 'end')}
        </>
      ))}
      {line('M' + (52 + limit * scale) + ' 32v92', warm, 2.5, '5 4')}
    </g>
  );
}
export default {
  'rail-gate': drawing(
    'Apply the mass limit first',
    'The lighter rail leaves 35 − 29 = 6 kg to spare. The heavier one exceeds the same limit by 9.7 kg. Check stiffness and durability separately.',
    168,
    () =>
      bars(
        [
          ['Rail C', 29],
          ['Rail A', 44.7],
        ],
        35,
        50,
        'kg',
      ),
  ),
  'service-loss': drawing(
    'Two exposed faces',
    'Assume uniform loss of 0.1 mm each year on each side. In 25 years each face loses 2.5 mm. A 10 mm plate ends up just 5 mm thick.',
    238,
    () => corrosion(10),
  ),
  'rail-gap': drawing(
    'Allow room for expansion',
    'Heating this free steel rail by 40 K adds 12 × 10⁻⁶ × 30 × 40 = 0.0144 m, or 14.4 mm. Movement beyond the dashed line is enlarged.',
    203,
    () => rail(40, false),
  ),
  'rail-clamp': drawing(
    'Stop the ends moving apart',
    'Locking both ends cancels a free strain of 0.00048. The stress is −200 000 × 0.00048 = −96 MPa. Both ends push inwards.',
    203,
    () => rail(40, true),
  ),
  'wet-cell': drawing(
    'Follow charge under a drop',
    'At the anode an iron atom enters the water as an ion with two positive charges. Two electrons travel through the metal to the cathode. Moving ions carry current in the water.',
    243,
    () => (
      <>
        {line('M28 139Q200 -94 372 139Z', blue, 2, undefined, c.surfaceMuted)}
        {plate(28, 139, 344, 83, grey)}
        {arrow(124, 144, 124, 83, warm)}
        {label(150, 77, 'Fe²⁺', warm)}
        {arrow(287, 139, 287, 98, teal)}
        {label(256, 89, 'OH⁻', teal)}
        {label(202, 49, 'Water')}
        {label(90, 166, 'Anode')}
        {label(306, 166, 'Cathode')}
        {arrow(100, 192, 303, 192, blue)}
        {label(202, 184, '2 electrons', blue)}
        {label(201, 214, 'Iron')}
      </>
    ),
  ),
  'loss-faces': drawing(
    'Start with enough metal',
    'For a target of 6 mm after 25 years, allow for 0.1 × 25 = 2.5 mm per exposed face. Two faces need 6 + 5 = 11 mm initially. Pits can penetrate faster.',
    235,
    () => corrosion(11),
  ),
  'shape-index': drawing(
    'Double both dimensions',
    'Each side doubles. Area grows by 2² = 4 while bending inertia grows by 2⁴ = 16. With length and material fixed, bending stiffness grows faster than mass.',
    224,
    () =>
      pair((i) => (
        <>
          {plate(i ? -66 : -33, i ? 33 : 66, i ? 132 : 66, i ? 132 : 66)}
          {i === 1 && line('M0 33V165M-66 99H66', grey, 2, '4 4')}
          {label(0, 22, i ? 'Side 2b' : 'Side b')}
          {label(0, 195, i ? 'Area ×4' : 'Area ×1')}
          {label(0, 217, i ? 'Inertia ×16' : 'Inertia ×1')}
        </>
      )),
  ),
  'rank-line': drawing(
    'Compare beam stiffness per mass',
    'Both axes are logarithmic. The dashed line has the steel index of about 57 in SI units. Aluminium lies above it at 97. Divide the square root of modulus in pascals by density in kg/m³.',
    246,
    () => {
      const x = (d) => 62 + 293 * Math.log10(d / 1000),
        y = (e) => 187 - (146 * Math.log10(e / 2)) / 2.25;
      return (
        <>
          {line('M62 35V187H355')}
          {label(180, 22, 'Modulus (GPa) · log scale')}
          {line(
            trace(40, (t) => {
              const d = 1000 * 10 ** t;
              return [x(d), y(200 * (d / 7850) ** 2)];
            }),
            grey,
            2,
            '6 4',
          )}
          {dot(x(2700), y(69), 6, teal)}
          {dot(x(7850), y(200))}
          {label(140, 70, 'Aluminium', teal)}
          {label(277, 43, 'Steel', blue)}
          {label(45, y(200) + 5, '200', grey, 'end')}
          {label(45, y(69) + 5, '69', grey, 'end')}
          {label(62, 207, '1000')}
          {label(355, 207, '10 000')}
          {label(205, 233, 'Density (kg/m³) · log scale')}
        </>
      );
    },
  ),
  'stock-cut': drawing(
    'Which material ends up in the part?',
    'A 5 kg blank yields a 2 kg part. The remaining 3 kg becomes cuttings. Buy 5 ÷ 2 = 2.5 kg for each kilogram kept, before any scrap credit.',
    206,
    () => (
      <>
        {plate(50, 42, 300, 135, grey)}
        {repeat(15, (i) => line('M' + (51 + 19 * i) + ' 176l27 -133', grey, 1))}
        {line('M80 66H320V111H260V156H140V111H80Z', blue, 3, undefined, c.plot)}
        {label(200, 28, 'Stock 5 kg')}
        {label(200, 101, 'Part 2 kg', blue)}
        {label(200, 196, 'Constant thickness')}
      </>
    ),
  ),
  'cost-cross': drawing(
    'Where does casting become cheaper?',
    'The tool costs 40 000 units. Saving 45 per part recovers that at 40 000 ÷ 45 = 888.89 parts. The first whole batch that favours casting is 889.',
    242,
    () => costs(889),
  ),
  'support-choice': drawing(
    'Same centre load, different supports',
    'For span L and central force P, simple supports give sag PL³/(48EI). Fixed ends resist rotation and give PL³/(192EI), one quarter as much. Both deflections are enlarged by the same factor.',
    256,
    () =>
      repeat(2, (i) => (
        <g transform={'translate(0 ' + i * 125 + ')'}>
          {label(88, 24, i ? 'Fixed ends' : 'Simple ends')}
          {arrow(200, 8, 200, 57)}
          {label(216, 30, 'P', warm)}
          {line('M50 59H350', grey, 1.5, '4 4')}
          {i ? (
            <>
              {plate(41, 33, 9, 53, grey)}
              {plate(350, 33, 9, 53, grey)}
            </>
          ) : (
            supports(60)
          )}
          {line(
            trace(60, (t) => {
              const a = 2 * Math.min(t, 1 - t);
              return [50 + 300 * t, 59 + (i ? 12 * a * a * (3 - 2 * a) : 24 * a * (3 - a))];
            }),
            blue,
            4,
          )}
          {label(289, 112, i ? '¼ sag' : 'Full sag')}
        </g>
      )),
  ),
  'dial-check': drawing(
    'Compare the gauge with the prediction',
    'The observed sag is 7.0 − 6.8 = 0.2 mm greater than the prediction. Compare that gap with measurement and modelling uncertainty before drawing a conclusion.',
    202,
    () => (
      <>
        {line('M40 171A120 120 0 0 1 280 171', grey, 3)}
        {repeat(11, (i) => (
          <g transform={'translate(160 171) rotate(' + (-90 + 18 * i) + ')'}>{line('M0 -120V-108')}</g>
        ))}
        {line('M160 171L127.24 70.22', blue, 3, '6 4')}
        {line('M160 171L192.76 70.22', warm, 3)}
        {dot(160, 171, 6, grey)}
        {label(40, 194, '6.4')}
        {label(280, 194, '7.4')}
        {label(160, 32, '6.9 mm')}
        {label(325, 62, 'Predicted 6.8', blue)}
        {label(329, 96, 'Read 7.0', warm)}
      </>
    ),
  ),
  'joint-motion': drawing(
    'One movement at the shared joint',
    'Subtract neighbouring movements. The first spring stretches by 0.1 − 0 = 0.1 mm. The next stretches by 0.2 − 0.1 = 0.1 mm. The middle point belongs to both.',
    215,
    () => spring(false, false),
  ),
  'fixed-spring': drawing(
    'Anchor the left end',
    'Each spring transmits the same 8 kN. At 80 kN/mm each stretches 8 ÷ 80 = 0.1 mm. Without the anchor the same extensions would allow a free shift of the chain.',
    215,
    () => spring(true, false),
  ),
  'finite-element-fundamentals': drawing(
    'Two elements share a node',
    'An 8 kN force divided by 80 million N/m gives 0.0001 m per element. The middle node moves 0.1 mm and the tip 0.2 mm. Both elements agree at the shared node.',
    215,
    () => spring(true, true),
  ),
  'taper-error': drawing(
    'Where did the element sample the bar?',
    'A single element uses the midpoint area of 750 mm². It reports 10 000 ÷ 750 = 13.33 MPa throughout. The actual root stress is only 10 000 ÷ 1000 = 10 MPa.',
    224,
    () => (
      <>
        {line('M50 44L310 74V134L50 164Z', blue, 3)}
        {line('M50 59H310V149H50Z', teal, 2, '6 4')}
        {line('M180 59V149', warm, 3)}
        {label(60, 26, '1000 mm²')}
        {label(316, 51, '500 mm²')}
        {arrow(310, 104, 384, 104)}
        {label(353, 92, '10 kN')}
        {label(184, 182, 'Midpoint 750 mm²', warm)}
        {label(183, 209, 'Dashed outline · one element', teal)}
      </>
    ),
  ),
  'mesh-triplet': drawing(
    'Halve the mesh size twice',
    'The two increases are 6.71 − 6.40 = 0.31 mm and 6.79 − 6.71 = 0.08 mm. Their ratio is 3.875. Smaller steps alone cannot verify the supports.',
    241,
    () =>
      plot('Number of halvings', 'Tip sag (mm)', [0, 1, 2], [6.4, 6.6, 6.8], (x, y) => (
        <>
          {line('M70 178L215 ' + y(6.71) + 'L360 ' + y(6.79), blue, 3)}
          {repeat(3, (i) => dot(x(i), y([6.4, 6.71, 6.79][i])))}
          {label(214, 105, '6.71')}
          {label(321, 34, '6.79')}
        </>
      )),
  ),
  'margin-span': drawing(
    'Measure spare capacity against demand',
    'A 120 MPa allowable leaves 20 MPa beyond the 100 MPa demand. Divide by demand for a margin of 0.20, or 20%.',
    155,
    () =>
      bars(
        [
          ['Demand', 100],
          ['Allowable', 120],
        ],
        null,
        120,
        'MPa',
      ),
  ),
  'hoist-sections': drawing(
    'One lift, three square tubes',
    'The central load is 6131 N before beam weight. A and B have 100² − 90² = 1900 mm² of material. C has 120² − 104² = 3584 mm², with more material farther from the middle.',
    254,
    () => (
      <>
        {arrow(200, 10, 200, 48)}
        {label(251, 33, Math.round(hoist.designLoad) + ' N', warm)}
        {plate(50, 49, 300, 9)}
        {supports(59)}
        {repeat(3, (i) => {
          const width = options[i].outer * 800,
            inside = width - 1600 * options[i].wall;
          return (
            <g transform={'translate(' + (72 + 128 * i) + ' 155)'}>
              {plate(-width / 2, -width / 2, width, width, blue, 0.6)}
              <rect
                x={-inside / 2}
                y={-inside / 2}
                width={inside}
                height={inside}
                fill={c.plot}
                stroke={blue}
              />
              {label(0, 5, options[i].id)}
              {label(0, 230 - 155, i === 2 ? '3584 mm²' : '1900 mm²')}
            </g>
          );
        })}
      </>
    ),
  ),
  'hoist-limits': drawing(
    'Check mass and sag separately',
    'A exceeds the 35 kg limit. B exceeds the sag limit of 3000 ÷ 360 = 8.33 mm. Only C meets both. Check strength and fatigue before taking it forward.',
    274,
    () => (
      <>
        {hoistBars('mass', hoist.massLimit, 5.5, 'kg', 0)}
        {hoistBars('deflection', 3000 / hoist.deflectionDivisor, 13.7, 'mm', 136)}
      </>
    ),
  ),
  'hoist-detail': drawing(
    'Look beyond the mid-span moment',
    'The central lift alone gives 6131 × 3 ÷ 4 ≈ 4598 N·m in the middle and zero at the simple supports. Wheel pressure and joint forces still act locally. The plot excludes self-weight.',
    273,
    () => (
      <>
        {plate(49, 93, 302, 15)}
        {supports(109)}
        {dot(200, 72, 20, grey, c.surfaceMuted)}
        {arrow(200, 8, 200, 52)}
        {dot(200, 93, 5, warm)}
        {dot(50, 110, 5, teal)}
        {line('M50 103V56H89', teal)}
        {label(95, 44, 'End joint', teal)}
        {label(298, 74, 'Wheel contact', warm)}
        {line('M50 155V232H350')}
        {line('M50 232L200 162L350 232', blue, 3)}
        {label(210, 152, '4598 N·m')}
        {label(50, 255, '0 m')}
        {label(350, 255, '3 m')}
        {label(200, 255, 'Lift moment')}
      </>
    ),
  ),
};
