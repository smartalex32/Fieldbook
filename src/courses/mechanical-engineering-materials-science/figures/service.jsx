import React from 'react';
import { hoist, results, options } from '../content/case.js';
import { midspanShape, expansion, quote } from '../labs/experiments.js';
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
        {line('M' + x(batch) + ' ' + y(Math.max(machine, cast) / 1000) + 'V178', grey, 1.5, '4 5')}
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
export default {
  'hoist-inputs': drawing(
    'Inputs for the three beams',
    'Use A36 for A and 6061-T6 for B and C. The two fatigue rows pair each fully reversed stress amplitude in MPa with its cycle count. These are the teaching values used in the calculations.',
    284,
    () => (
      <>
        {label(219, 26, 'A36', blue)}
        {label(331, 26, '6061-T6', teal)}
        {repeat(6, (j) => {
          const y = 64 + j * 35;
          return (
            <>
              {line('M13 ' + (y - 23) + 'H387', c.grid, 1.5)}
              {label(
                18,
                y,
                ['E (GPa)', 'ρ (kg/m³)', 'Yield (MPa)', 'Ultimate (MPa)', 'S–N start', 'S–N end'][j],
                grey,
                'start',
              )}
              {repeat(2, (k) => {
                const o = options[k],
                  f = o.fatigue;
                const value = [
                  o.modulus,
                  o.density,
                  o.yield,
                  f.tensile,
                  Math.round(f.baseStress) + ' at 10³',
                  Math.round(f.slopeStress) + ' at ' + (k ? '5×10⁸' : '10⁶'),
                ][j];
                return label(k ? 331 : 219, y, value, k ? teal : blue, 'middle', 15);
              })}
            </>
          );
        })}
        {label(200, 273, 'S–N rows give MPa at a cycle count')}
      </>
    ),
  ),
  'model-test': drawing(
    'Two different checks on one prediction',
    'Sag is exaggerated. The dial under the tip measures movement in the test. Verification compares the fine mesh with the limiting result of the same equations. Validation compares the bracket’s predicted movement with a physical test under the same load and support conditions.',
    364,
    () => (
      <>
        {repeat(3, (j) => (
          <g transform={'translate(0 ' + j * 119 + ')'}>
            {plate(24, 13, 10, 65, grey)}
            {line('M34 38H158', grey, 1.5, '4 4')}
            {line(
              trace(50, (t) => [34 + 124 * t, 38 + (23 * t * t * (3 - t)) / 2]),
              j === 2 ? teal : blue,
              5,
            )}
            {arrow(158, 9, 158, 57)}
            {j === 1 &&
              repeat(7, (i) => {
                const t = i / 6;
                return dot(34 + 124 * t, 38 + (23 * t * t * (3 - t)) / 2, 3, blue, c.plot);
              })}
            {j === 2 && (
              <>
                {dot(158, 99, 14, teal, c.plot)}
                {line('M158 99l6 -6M158 85V64', teal, 2)}
              </>
            )}
            {label(280, 34, ['Model equations', 'Fine mesh', 'Load test'][j])}
            {label(280, 60, ['Limit 6.82 mm', 'Sag 6.79 mm', 'Measure sag'][j])}
          </g>
        ))}
        {arrow(88, 68, 88, 124, blue)}
        {label(246, 105, 'Verification · same model', blue)}
        {arrow(88, 187, 88, 243, teal)}
        {label(246, 224, 'Validation · real bracket', teal)}
      </>
    ),
  ),
  'rivet-area': drawing(
    'Which metal loses more thickness?',
    'Aluminium is the anode in both wet joints. Electrons flow through the metals to the steel cathode. A small aluminium rivet supplies a large cathode, so loss concentrates on the rivet. With the metals reversed, loss spreads across the plate.',
    301,
    () =>
      pair((i) => (
        <>
          {label(0, 24, i ? 'Steel rivet' : 'Aluminium rivet')}
          {label(0, 48, i ? 'Cathode' : 'Anode', i ? teal : warm)}
          {plate(-85, 70, 170, 53, blue, 0.09)}
          {label(0, 90, 'Sea water', blue)}
          {plate(-85, 123, 170, 73, i ? warm : teal, 0.13)}
          {line('M-27 108H27V123H12V196H-12V123H-27Z', i ? teal : warm, 2, undefined, c.plot)}
          {repeat(i ? 6 : 3, (j) => {
            const x = i ? [-74, -53, -34, 34, 53, 74][j] : -15 + 15 * j;
            return line(
              'M' + (x - 4) + ' ' + (i ? 123 : 108) + 'l4 ' + (i ? 4 : 10) + ' 4 -' + (i ? 4 : 10),
              warm,
              2.5,
            );
          })}
          {arrow(i ? 66 : 0, 159, i ? 0 : 66, 159, blue, 2.7)}
          {label(42, 148, 'e⁻', blue)}
          {label(0, 221, i ? 'Aluminium plate' : 'Steel plate')}
          {label(0, 244, i ? 'Anode' : 'Cathode', i ? warm : teal)}
          {label(0, 280, i ? 'Spread loss' : 'Local loss', warm)}
        </>
      )),
  ),
  'growing-joint': drawing(
    'A hot plate stretches its bolt',
    'Compare equal starting lengths. For a 1 m length heated by 40 K, free growth is 0.96 mm in aluminium and 0.48 mm in steel. The clamped growth lies between them. The gaps and changes of length are enlarged.',
    321,
    () =>
      pair((i) => {
        const top = i ? 86 : 122;
        return (
          <>
            {label(0, 24, i ? 'After heating' : 'Before heating')}
            {plate(-70, 212, 140, 21, grey, 0.4)}
            {plate(-66, top, 132, 212 - top, teal, 0.21)}
            {plate(-9, top, 18, 223 - top, blue, 0.95)}
            {plate(-29, top - 14, 58, 14, blue, 0.9)}
            {label(-36, 163, 'Al', teal)}
            {line('M8 190H21',blue,1.7)}
            {label(42, 196, 'Steel', blue)}
            {i && (
              <>
                {line('M-75 122H75', grey, 1.5, '4 4')}
                {line('M-74 74H-32M30 98H76', grey, 1.5, '4 4')}
                {arrow(-62, 122, -62, 74, teal)}
                {arrow(63, 122, 63, 98, blue)}
                {arrow(0, 160, 0, 112, warm)}
                {label(0, 58, 'Bolt stretches', warm)}
              </>
            )}
            {label(0, 258, i ? 'Free plate +0.96 mm' : 'Plate and bolt', teal, 'middle', 15)}
            {label(0, 284, i ? 'Free bolt +0.48 mm' : 'Same grip length', blue, 'middle', 15)}
          </>
        );
      }),
  ),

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
    'At the anode an iron atom enters the water as an ion with two positive charges. Two electrons travel through the metal to the cathode. Oxygen dissolved in the water takes up the electrons there. Moving ions carry current in the water.',
    243,
    () => (
      <>
        {line('M28 139Q200 -94 372 139Z', blue, 2, undefined, c.surfaceMuted)}
        {plate(28, 139, 344, 83, grey)}
        {arrow(124, 144, 124, 83, warm)}
        {label(150, 77, 'Fe²⁺', warm)}
        {arrow(287, 139, 287, 98, teal)}
        {label(226, 100, 'O₂', blue)}
        {arrow(226, 106, 243, 139, blue)}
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
    'Two square beams with the same bending stiffness',
    'For the same span and load, the side ratio is the fourth root of 200 ÷ 69, about 1.30. Squaring gives 1.70 times the area. Multiply by 2700 ÷ 7850 for the mass ratio. A wider aluminium square matches the steel beam at 59% of the mass.',
    257,
    () =>
      pair((i) => {
        const side = i ? (200 / 69) ** 0.25 : 1,
          area = side ** 2,
          mass = i ? (area * 2700) / 7850 : 1;
        return (
          <>
            {label(0, 24, i ? 'Aluminium' : 'Steel')}
            {plate(-45 * side, 102 - 45 * side, 90 * side, 90 * side, i ? teal : blue, 0.27)}
            {span(-45 * side, 45 * side, 114, 'Side ' + side.toFixed(2))}
            {label(0, 201, 'Area ' + area.toFixed(2))}
            {label(0, 232, 'Mass ' + mass.toFixed(2), i ? teal : blue)}
          </>
        );
      }),
  ),
  'rank-line': drawing(
    'Follow a line of equal beam index',
    'The dashed line has the steel index of about 57 in SI units. Aluminium lies above it at 97. Ten times the density needs 100 times the modulus to keep this index fixed. The two scales are unequal, so the line looks shallower than slope 2.',
    285,
    () => {
      const x = (d) => 64 + 280 * Math.log10(d / 1000),
        y = (e) => 208 - 65 * Math.log10(e / 2),
        guide = (d) => 200 * (d / 7850) ** 2;
      const base = y(guide(1000)),
        top = y(guide(10000));
      return (
        <>
          {label(204, 22, 'Modulus (GPa) · log scale')}
          {line('M64 36V208H344')}
          {[10, 100].map((e) => (
            <g key={e}>
              {label(54, y(e) + 5, e, grey, 'end')}
              {line('M64 ' + y(e) + 'H344', c.grid, 1)}
            </g>
          ))}
          {line('M64 ' + base + 'H344V' + top, grey, 2)}
          {line('M64 ' + base + 'L344 ' + top, blue, 3, '7 5')}
          {label(204, base - 8, '×10 across')}
          <g transform="translate(370 126) rotate(-90)">{label(0, 0, '×100 up')}</g>
          {dot(x(2700), y(69), 5, teal)}
          {dot(x(7850), y(200), 5, blue)}
          {label(145, 89, 'Aluminium 69', teal)}
          {label(255, 57, 'Steel 200', blue)}
          {label(64, 231, '1000')}
          {label(344, 231, '10 000')}
          {label(204, 264, 'Density (kg/m³) · log scale')}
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
              return [50 + 300 * t, 59 + (i ? 12 : 48) * midspanShape(t, Boolean(i))];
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
    'The two increases are 6.71 − 6.40 = 0.31 mm and 6.79 − 6.71 = 0.08 mm. Their ratio is 3.875. Smaller steps cannot show that the supports match the real structure. That needs validation.',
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
    'Check all four limits for each option',
    'A exceeds the mass limit. B sags too far. Only C passes all four checks. Life is in millions of lifts. A stays below the steel knee and C exceeds the aluminium fit range. These are model outcomes.',
    291,
    () => (
      <>
        {repeat(4, (j) => {
          const x = [76, 161, 248, 341][j];
          return (
            <>
              {label(x, 23, ['Factor', 'Sag', 'Mass', 'Life'][j])}
              {label(x, 47, ['≥ 2', '≤ 8.33 mm', '≤ 35 kg', '≥ 2 M'][j], grey, 'middle', 14)}
              {repeat(3, (i) => {
                const r = results[i],
                  pass = r.passes[['strength', 'stiffness', 'mass', 'fatigue'][j]],
                  y = 64 + 65 * i;
                const life =
                  r.cycles === Infinity
                    ? 'Knee'
                    : r.fatigueStatus === 'Above the modelled cycle range'
                      ? '>500 M'
                      : (r.cycles / 1e6).toFixed(1) + ' M';
                return (
                  <>
                    {j === 0 && label(18, y + 33, r.id)}
                    {plate(x - 40, y, 80, 57, pass ? teal : warm, 0.08)}
                    {label(
                      x,
                      y + 22,
                      [r.factor.toFixed(2), r.deflection.toFixed(2), r.mass.toFixed(1), life][j],
                    )}
                    {label(x, y + 45, pass ? 'Pass' : 'Fail', pass ? teal : warm)}
                  </>
                );
              })}
            </>
          );
        })}
        {label(200, 280, 'M = million lifts')}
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
