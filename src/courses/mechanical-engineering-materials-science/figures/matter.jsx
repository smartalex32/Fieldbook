import React from 'react';
import { clipForce, ply, solder } from '../labs/experiments.js';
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
} from './parts.jsx';

function grains(n) {
  const size = 140 / n;
  return (
    <>
      {repeat(n, (row) =>
        repeat(n, (col) => (
          <g transform={`translate(${-70 + col * size} ${42 + row * size})`}>
            {plate(0, 0, size, size, grey, 0.06)}
            <g transform={`rotate(${[0, 45, 90, -45][(row * 3 + col) % 4]} ${size / 2} ${size / 2})`}>
              {repeat(3, (i) =>
                line(`M${size * 0.2} ${size * (0.3 + i * 0.2)}h${size * 0.6}`, blue, n === 2 ? 3 : 1),
              )}
            </g>
          </g>
        )),
      )}
      {span(-70, 70, 29, '100 µm')}
      {label(0, 209, n + ' across')}
    </>
  );
}

function layers(steel) {
  return (
    <>
      {plate(36, 39, 328, 142, teal, 0.18)}
      {repeat(17, (i) => line(`M${42 + i * 19} 40v140`, blue, steel ? 4 : 7))}
      {repeat(3, (i) => (
        <g transform={`translate(${101 + i * 95} ${i === 1 ? 87 : 125})`}>
          {line('M-49 -3L-34 -42L10 -37L48 -18L39 27L-8 44L-42 29Z', grey, 2, undefined, c.plot)}
          {label(0, 6, steel ? 'Ferrite' : 'Alpha')}
        </g>
      ))}
      {label(200, 23, steel ? 'Pearlite layers' : 'Alpha and beta layers', blue)}
      {label(200, 211, 'Sketch · areas are schematic')}
    </>
  );
}
export function lever(tin) {
  const alpha = solder(tin),
    x = 46 + (1 - alpha) * 308;
  return (
    <>
      {label(200, 23, 'Tin by mass (%)')}
      {line('M46 72H354', grey, 4)}
      {line(`M${x} 73l-13 19h26Z`, warm, 2, undefined, c.surfaceMuted)}
      {dot(46, 72, 5, blue)}
      {dot(354, 72, 5, teal)}
      {label(46, 55, '18.3')}
      {label(354, 55, '61.9')}
      {label(x, 114, tin.toFixed(1), warm)}
      {plate(46, 141, 308, 33, grey, 0.04)}
      {alpha > 0 && plate(46, 141, 308 * alpha, 33, blue, 0.36)}
      {alpha < 1 && plate(46 + 308 * alpha, 141, 308 * (1 - alpha), 33, teal, 0.4)}
      {label(100, 203, 'Alpha ' + (100 * alpha).toFixed(1) + '%', blue)}
      {label(296, 203, 'Liquid ' + (100 * (1 - alpha)).toFixed(1) + '%', teal)}
    </>
  );
}
export function relaxation(hours) {
  const fraction = clipForce(hours);
  return (
    <>
      {line('M134 123H64C-2 123 3 54 64 54H134', blue, 7)}
      {plate(103, 57, 39, 63, grey)}
      {arrow(117, 57 - 35 * fraction, 117, 57)}
      {arrow(117, 120 + 35 * fraction, 117, 120)}
      {label(85, 185, 'Fixed gap')}
      {line('M207 40V163H374')}
      {label(285, 21, 'Force left (%)')}
      {line(
        trace(90, (t) => [207 + 167 * t, 163 - 123 * clipForce(3000 * t)]),
        teal,
        3,
      )}
      {dot(207 + (167 * hours) / 3000, 163 - 123 * fraction, 5, warm)}
      {label(199, 47, '100', grey, 'end')}
      {label(195, 168, '0')}
      {label(206, 188, '0')}
      {label(368, 188, '3000')}
      {label(283, 211, 'Time (h)')}
    </>
  );
}
export function fibres(percent) {
  const { along, across } = ply(percent);
  return (
    <>
      {plate(26, 44, 348, 92, grey, 0.14)}
      {percent > 0 &&
        repeat(10, (i) => (
          <rect
            x={26 + (i + 0.5) * 34.8 - (17.4 * percent) / 100}
            y={44}
            width={(34.8 * percent) / 100}
            height={92}
            fill={blue}
            opacity={0.77}
          />
        ))}
      {label(200, 26, percent ? percent + '% fibre by volume' : 'Matrix only')}
      {label(77, 167, 'Along')}
      {arrow(138, 161, 138 + (240 * along) / 185, 161, blue, 5)}
      {label(77, 209, 'Across')}
      {arrow(138, 203, 138 + (240 * across) / 185, 203, teal, 5)}
      {label(241, 251, 'Modulus (GPa)')}
      {label(134, 228, '0')}
      {label(373, 228, '185')}
      {line('M138 147V217M378 147V217', grey, 1.3, '4 4')}
    </>
  );
}
export default {
  'grain-count': drawing(
    'Count grains across the same width',
    'In a 100 micrometre (µm) strip, two 50 µm grains or ten 10 µm grains fit across. Each change of orientation is a boundary that can interrupt sliding inside the metal.',
    225,
    () => pair((i) => grains(i ? 10 : 2)),
  ),
  'cool-map': drawing(
    'Two rates through a 100 K interval',
    'Cooling by 100 kelvin (K) takes 100 seconds at 1 K/s and 10 seconds at 10 K/s. The faster path leaves less time for atoms to rearrange.',
    242,
    () =>
      plot('Time (s)', 'Temperature drop (K)', [0, 10, 50, 100], [0, 50, 100], () => (
        <>
          {line('M70 178L360 41', blue, 3)}
          {line('M70 178L99 41', teal, 3, '6 4')}
          {label(148, 66, '10 K/s', teal)}
          {label(283, 134, '1 K/s', blue)}
        </>
      )),
  ),
  'iron-cell': drawing(
    'A tiny cube of alpha iron',
    'Each edge is 0.2866 nanometres (nm). Cubing the edge gives 2.354 × 10⁻²³ cm³. Two atoms per cell give a density of about 7.88 g/cm³.',
    248,
    () => (
      <>
        {line('M77 78H206V207H77ZM77 78L139 25H268L206 78M268 25V154L206 207')}
        {line('M139 25V154H268M139 154L77 207', grey, 2, '5 4')}
        {repeat(8, (i) =>
          dot(
            77 + (i % 2) * 129 + Math.floor(i / 4) * 62,
            78 + Math.floor((i % 4) / 2) * 129 - Math.floor(i / 4) * 53,
            8,
            blue,
          ),
        )}
        {dot(172.5, 116, 11, warm)}
        {line('M187 116H298', warm)}
        {label(338, 111, 'Whole')}
        {label(338, 132, 'atom')}
        {span(77, 206, 236, '0.2866 nm')}
      </>
    ),
  ),
  'defects-slip-and-strengthening': drawing(
    'Follow the end of an extra row',
    'Read from left to right. The highlighted half-plane ends at the dashed slip plane. As atoms change neighbours, this defect travels two spacings of 0.25 nm each, or 0.5 nm.',
    209,
    () =>
      repeat(3, (i) => (
        <g transform={`translate(${70 + i * 130} 0)`}>
          {label(0, 25, ['Start', '0.25 nm', '0.50 nm'][i])}
          {repeat(6, (row) =>
            repeat(row < 3 ? 7 : 6, (col) => {
              const extra = row < 3 && col === 2 + i;
              return dot(
                (col - (row < 3 ? 3 : 2.5)) * 17,
                52 + row * 22,
                extra ? 6 : 5,
                extra ? warm : grey,
                extra ? warm : c.plot,
              );
            }),
          )}
          {line('M-57 107H57', blue, 2, '5 4')}
          {arrow(-32, 186, 32, 186, warm)}
        </g>
      )),
  ),
  'grain-barrier': drawing(
    'Smaller grains, higher yield stress',
    'Convert micrometres to metres before using 100 + 0.6 ÷ √d. The assumed yield stress rises from 185 MPa at 50 µm to 290 MPa at 10 µm.',
    242,
    () =>
      plot('Grain diameter (µm)', 'Yield stress (MPa)', [10, 20, 30, 40, 50], [150, 200, 250, 300], (x, y) => (
        <>
          {line(
            trace(80, (t) => [x(10 + 40 * t), y(100 + 0.6 / Math.sqrt((10 + 40 * t) * 1e-6))]),
            blue,
            3,
          )}
          {label(140, 66, '290 MPa')}
          {label(314, 119, '185 MPa')}
        </>
      )),
  ),
  'solder-islands': drawing(
    'Where the rest of the alpha forms',
    'At 40% tin by mass, 50.2% of the mass is already alpha just above 183 °C. Below it, alpha also forms in the stripes. Total alpha is (97.8 − 40) ÷ 79.5 = 72.7% by mass.',
    226,
    () => layers(false),
  ),
  'pearlite-fields': drawing(
    'Ferrite before and inside pearlite',
    'With 0.40% carbon by mass, the fraction of ferrite formed first is (0.76 − 0.40) ÷ 0.738 = 48.8%. The remaining 51.2% becomes pearlite, alternating ferrite and iron carbide.',
    226,
    () => layers(true),
  ),
  'quench-section': drawing(
    'The outside cools first',
    'For a 40 mm shaft with an assumed hard layer 5 mm deep all round, the softer core measures 40 − 2 × 5 = 30 mm across. Cooling conditions and alloy set the actual depth.',
    239,
    () => (
      <>
        {dot(157, 112, 86, blue, blue)}
        {dot(157, 112, 64.5, grey, c.plot)}
        {span(92.5, 221.5, 112, '30 mm')}
        {label(157, 140, 'Core')}
        {span(71, 243, 228, '40 mm')}
        {line('M238 100H283', warm, 2)}
        {label(332, 89, 'Hard rim')}
        {label(332, 115, '5 mm')}
      </>
    ),
  ),
  'handle-cut': drawing(
    'A cutting tool and a choice of grips',
    'The metal blade carries the load and a ceramic insert resists wear. A grip might be a polymer or a composite. In the composite, fibres meet the surrounding material at an interface. A uniform glass would have just one phase.',
    240,
    () => (
      <>
        {line('M15 51H218V96H87Q36 96 15 51Z', grey, 2, undefined, c.surfaceMuted)}
        {line('M64 86H218V96H87Z', warm, 2, undefined, warm)}
        {plate(218, 44, 159, 60, teal, 0.28)}
        {repeat(5, (i) => line('M' + (240 + i * 28) + ' 52v44', teal))}
        {label(104, 32, 'Metal blade')}
        {label(294, 29, 'Polymer grip')}
        {label(132, 122, 'Ceramic insert', warm)}
        {plate(217, 143, 160, 62, grey, 0.22)}
        {repeat(5, (i) => line('M226 ' + (152 + i * 11) + 'h142', blue, 4))}
        {label(107, 171, 'Alternative grip')}
        {label(105, 194, 'Fibres in resin', blue)}
      </>
    ),
  ),
  'mass-cubes': drawing(
    'Equal volumes on a balance',
    'A litre is 0.001 m³. Multiply by density to get 7.85 kg of steel or 2.70 kg of aluminium. The blocks have identical dimensions.',
    218,
    () =>
      pair((i) => (
        <>
          {label(0, 23, i ? 'Aluminium' : 'Steel')}
          {line(
            'M-65 71H29V165H-65ZM-65 71L-33 42H61L29 71M61 42V136L29 165',
            i ? teal : blue,
            2.5,
            undefined,
            c.surfaceMuted,
          )}
          {label(-18, 122, '1 litre')}
          {label(0, 197, i ? '2.70 kg' : '7.85 kg')}
        </>
      )),
  ),
  'tie-areas': drawing(
    'Cut across equally stiff ties',
    'For two metres of tie we need area times modulus to equal 80 million newtons. Dividing by 200 000 and 69 000 MPa gives about 400 and 1159 mm² respectively.',
    204,
    () =>
      pair((i) => (
        <>
          {label(0, 24, i ? 'Aluminium' : 'Steel')}
          {plate(i ? -72.46 : -25, 53, i ? 144.92 : 50, 84, i ? teal : blue, 0.34)}
          {label(0, 170, i ? '1159 mm²' : '400 mm²')}
        </>
      )),
  ),
  'tie-masses': drawing(
    'Compare two metres of each tie',
    'For steel, 7850 × 0.0004 × 2 = 6.28 kg. For aluminium, 2700 × 0.001159 × 2 ≈ 6.26 kg. The greater area nearly cancels the lower density.',
    224,
    () => (
      <>
        {span(48, 352, 32, '2 m')}
        {plate(48, 57, 304, 21)}
        {label(200, 102, 'Steel · 6.28 kg')}
        {plate(48, 124, 304, 61, teal)}
        {label(200, 211, 'Aluminium · 6.26 kg')}
      </>
    ),
  ),
  'chain-links': drawing(
    'What stops chains sliding?',
    'In the sketch three crosslinks join the chains on the right. These bonds restrict how far one chain can slip past its neighbour.',
    214,
    () =>
      pair((i) => (
        <>
          {label(0, 27, i ? 'Linked chains' : 'Separate chains')}
          {repeat(2, (j) =>
            line(
              trace(60, (t) => [-78 + 156 * t, 77 + 60 * j + 10 * Math.sin(4 * Math.PI * t)]),
              j ? teal : blue,
              4,
            ),
          )}
          {i ? (
            repeat(3, (k) => line('M' + (39 * k - 39) + ' 77v60', warm, 4))
          ) : (
            <>
              {arrow(-42, 52, 45, 52)}
              {arrow(45, 162, -42, 162)}
            </>
          )}
          {label(0, 197, i ? 'Three crosslinks' : 'Can slide')}
        </>
      )),
  ),
  'clip-force': drawing(
    'Hold the jaws apart',
    'The gap stays fixed. With a 1000 hour relaxation time, the remaining fraction after 500 hours is exp(−500 ÷ 1000) ≈ 0.607. The clip still supplies 60.7% of its initial force.',
    228,
    () => relaxation(500),
  ),
  'ceramic-flaws': drawing(
    'Compare two surface flaws',
    'For the same assumed toughness of 4 MPa√m and edge factor of 1.12, increasing the flaw from 30 to 100 µm drops the estimated fracture stress from 368 to 201 MPa. The openings are enlarged.',
    218,
    () =>
      pair((i) => (
        <>
          {label(0, 25, i ? '100 µm' : '30 µm')}
          {plate(-72, 46, 144, 115, grey)}
          {line(`M-72 95l${i ? 110 : 33} 8L-72 111`, warm, 2, undefined, c.plot)}
          {dot(i ? 38 : -39, 103, 4, warm)}
          {label(0, 195, i ? '201 MPa' : '368 MPa')}
        </>
      )),
  ),
  'crack-faces': drawing(
    'Pull opens the faces, pressure closes them',
    'In this example +100 MPa pulls across the crack. At −100 MPa the faces press together. Sliding or new cracks can still cause failure.',
    216,
    () =>
      pair((i) => (
        <>
          {plate(-68, 58, 136, 90, grey)}
          {line(i ? 'M-68 103H29' : 'M-68 91L29 103L-68 115', warm, 3, undefined, c.plot)}
          {repeat(2, (j) =>
            arrow(0, 103 + (j ? 1 : -1) * (i ? 89 : 45), 0, 103 + (j ? 1 : -1) * (i ? 45 : 89), blue),
          )}
          {label(0, 211, i ? '−100 MPa' : '+100 MPa')}
        </>
      )),
  ),
  'fibre-cut': drawing(
    'Count the fibre volume',
    'Each repeating strip is six tenths fibre and four tenths surrounding matrix. With the same depth and length throughout, the fibres occupy 60% of the volume.',
    207,
    () => (
      <>
        {plate(40, 54, 320, 92, grey)}
        {repeat(10, (i) => (
          <>
            {plate(46.4 + i * 32, 54, 19.2, 92, blue, 0.5)}
            {line('M' + (40 + i * 32) + ' 46v108', grey, 1, '3 5')}
          </>
        ))}
        {label(200, 28, 'Aligned fibres seen from above')}
        {label(200, 181, '10 strips · 60% fibre in each')}
      </>
    ),
  ),
  'fibre-axes': drawing(
    'Pull along or across the same fibres',
    'At 60% fibre the weighted average along the fibres gives 139.4 GPa. Adding the flexibilities across them gives 8.55 GPa after inversion. These are ideal bounds.',
    263,
    () => fibres(60),
  ),
};
