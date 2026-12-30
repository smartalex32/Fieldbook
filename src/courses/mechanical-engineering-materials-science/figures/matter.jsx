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
      {label(200, 22, percent ? percent + '% fibre by volume' : 'Matrix only')}
      {pair((i) => {
        const value = i ? across : along,
          col = i ? teal : blue;
        return (
          <>
            {plate(-46, 76, 92, 72, grey, 0.14)}
            {percent > 0 &&
              repeat(8, (j) => (
                <rect
                  x={-46 + 11.5 * (j + 0.5 - percent / 200)}
                  y={76}
                  width={(11.5 * percent) / 100}
                  height={72}
                  fill={blue}
                  opacity={0.8}
                />
              ))}
            {repeat(2, (j) => {
              const sign = j ? 1 : -1;
              return i
                ? arrow(46 * sign, 112, 82 * sign, 112)
                : arrow(0, 112 + 36 * sign, 0, 112 + 72 * sign);
            })}
            {label(0, 207, i ? 'Across' : 'Along', col)}
            {label(0, 230, value.toFixed(value >= 100 ? 1 : 2) + ' GPa', col)}
            {line('M-78 251H78', grey, 1)}
            <rect x="-78" y="244" width={(156 * value) / 185} height="14" fill={col} />
            {label(-78, 278, '0')}
            {label(78, 278, '185')}
          </>
        );
      })}
      {label(200, 304, 'Modulus (GPa)')}
    </>
  );
}

export default {
  'phase-point': drawing(
    'Find the phases at one temperature',
    'This schematic alloy has one solid phase. At 50% of metal B and 700 °C, the marked sample contains liquid and solid together. Cooling straight down takes it into the all-solid region.',
    243,
    () =>
      plot('Metal B by mass (%)', 'Temperature (°C)', [0, 50, 100], [500, 600, 700, 800, 900], (x, y) => (
        <>
          {repeat(2, (i) =>
            line(
              trace(80, (t) => [x(100 * t), y(550 + 300 * t + (i ? 1 : -1) * 320 * t * (1 - t))]),
              i ? blue : teal,
              3,
            ),
          )}
          {line('M215 109.5V178', warm, 1.5, '3 4')}
          {dot(215, 109.5, 5, warm)}
          {label(114, 98, 'Liquid', blue)}
          {label(282, 166, 'Solid', teal)}
          {label(202, 57, 'Liquid + solid')}
          {line('M202 63L214 103', warm, 1.5)}
        </>
      )),
  ),
  'bond-types': drawing(
    'Four ways to hold atoms together',
    'In a metal, electrons move among positive ions. In an ionic solid, neighbours have opposite charges. Covalent bonds share electron pairs along particular directions. Weak attractions link neighbouring polymer chains.',
    301,
    () => (
      <>
        {pair((i) => (
          <>
            {!i && plate(-77, 17, 154, 94, teal, 0.14)}
            {repeat(3, (j) =>
              repeat(2, (k) => {
                const x = -51 + j * 51,
                  y = 42 + 44 * k,
                  negative = i && (k + j) % 2;
                return (
                  <>
                    {dot(x, y, 15, negative ? warm : blue, c.plot)}
                    {label(x, y + 5, negative ? '−' : '+', negative ? warm : blue)}
                  </>
                );
              }),
            )}
            {!i &&
              repeat(4, (j) => (
                <>
                  {dot(-44 + j * 29, 64, 2, teal)}
                  {dot(-26 + (j % 2) * 52, 32 + 53 * Math.floor(j / 2), 2, teal)}
                </>
              ))}
            {label(0, 136, i ? 'Alternating ions' : 'Mobile electrons')}
          </>
        ))}
        {repeat(3, (i) => {
          const a = (i * 2 * Math.PI) / 3 - Math.PI / 2;
          return (
            <g transform={'translate(102 217) rotate(' + (a * 180) / Math.PI + ')'}>
              {line('M0 0H54', grey)}
              {dot(54, 0, 11, blue, c.plot)}
              {dot(27, -5, 2, warm)}
              {dot(27, 5, 2, warm)}
            </g>
          );
        })}
        {dot(102, 217, 11, blue, c.plot)}
        {repeat(2, (i) => (
          <g transform={'translate(0 ' + (182 + 60 * i) + ')'}>
            {line('M229 0H365', blue, 3)}
            {repeat(6, (j) => dot(229 + j * 27, 0, 6, blue, c.plot))}
          </g>
        ))}
        {repeat(4, (i) => line('M' + (256 + i * 27) + ' 190v44', teal, 2, '3 5'))}
        {label(102, 285, 'Shared pairs')}
        {label(298, 285, 'Weak links')}
      </>
    ),
  ),
  'steel-corner': drawing(
    'Find the phases in 0.40% carbon steel',
    'Read the dashed tie line just above 727 °C. Ferrite at 0.022% carbon and austenite at 0.76% bracket the 0.40% steel. Below 727 °C, ferrite and cementite coexist. Curved boundaries in this iron–cementite diagram are schematic.',
    314,
    () => {
      const x = (c) => 74 + 370 * c,
        y = (t) => 235 - (t - 650) * 0.64,
        tie = y(727);
      return (
        <>
          {label(36, 23, 'Temperature (°C)', grey, 'start')}
          {line('M74 40V235H371')}
          {line(
            trace(80, (t) => [x(0.76 * t * t), y(912 - 185 * t)]),
            blue,
            3,
          )}
          {line(
            trace(60, (t) => [x(0.022 * t), y(912 - 185 * t)]),
            teal,
            2,
          )}
          {line(
            trace(60, (t) => [x(0.022 * (1 - t) ** 2), y(727 - 77 * t)]),
            teal,
            2,
          )}
          {line('M' + x(0.022) + ' ' + tie + 'H371', grey, 2)}
          {label(65, tie + 5, '727', grey, 'end')}
          {label(65, y(912) + 5, '912', grey, 'end')}
          {line('M' + x(0.022) + ' ' + (tie - 5) + 'H' + x(0.76), warm, 3, '6 4')}
          {repeat(3, (j) => {
            const v = [0.022, 0.4, 0.76][j];
            return (
              <>
                {line('M' + x(v) + ' ' + (tie - 5) + 'V238', grey, 1.5, '4 4')}
                {dot(x(v), tie - 5, 4, j === 1 ? warm : grey)}
                {label(x(v), 259, ['0.022', '0.40', '0.76'][j], j === 1 ? warm : grey)}
              </>
            );
          })}
          {label(29, 126, 'Ferrite', teal)}
          {arrow(37, 133, 76, 139, teal, 1.5)}
          {label(270, 84, 'Austenite', blue)}
          {label(134, 150, 'Ferrite +')}
          {label(149, 170, 'austenite')}
          {label(287, 206, 'Ferrite +')}
          {label(287, 226, 'cementite')}
          {label(220, 296, 'Carbon by mass (%)')}
        </>
      );
    },
  ),
  'steel-paths': drawing(
    'Three paths down from austenite',
    'Schematic paths for a 0.40% carbon steel. Slow cooling leaves time for ferrite and pearlite. An intermediate path can give bainite. A fast quench can leave mostly martensite. Real products can be mixtures. Tempering the quenched steel reduces hardness and usually increases toughness.',
    309,
    () => (
      <>
        {label(34, 22, 'Temperature', grey, 'start')}
        {line('M43 38V196H371')}
        {label(216, 220, 'Elapsed time · log scale')}
        {label(239, 53, 'Start in austenite')}
        {repeat(3, (i) => {
          const end = [115, 220, 350][i],
            col = [warm, teal, blue][i];
          return (
            <>
              {line(
                trace(80, (t) => [
                  44 + (end - 44) * t,
                  59 + (125 * (1 - Math.exp(-3 * t ** 3))) / (1 - Math.exp(-3)),
                ]),
                col,
                3,
                i === 1 ? '7 3' : undefined,
              )}
              {dot(end, 184, 4, col)}
              {label([73, 155, 325][i], [176, 176, 105][i], ['Fast', 'Medium', 'Slow'][i], col)}
              {label(
                41,
                246 + 24 * i,
                ['Fast → mostly martensite', 'Medium → bainite possible', 'Slow → ferrite + pearlite'][i],
                col,
                'start',
              )}
            </>
          );
        })}
      </>
    ),
  ),
  'glass-step': drawing(
    'Crystals support a softened polymer',
    'Compare each polymer relative to its own glass transition (Tg). Acrylic softens sharply around 105 °C. High-density polyethylene softens near −90 °C but its crystals help carry the load until melting near 137 °C. These curves show the trend only.',
    279,
    () => (
      <>
        {label(32, 24, 'Relative stiffness', grey, 'start')}
        {line('M43 38V207H375')}
        {line('M159 38V212M321 38V212', grey, 1.5, '4 4')}
        {repeat(2, (i) =>
          line(
            trace(120, (t) => {
              const x = 44 + 326 * t;
              const drop = (centre) => 1 / (1 + Math.exp((centre - x) / 7));
              return [x, 57 + 12 * t + (i ? 49 * drop(159) + 78 * drop(321) : 119 * drop(159))];
            }),
            i ? teal : blue,
            3,
            i ? '6 4' : undefined,
          ),
        )}
        {label(159, 231, 'Tg')}
        {label(321, 231, 'Melting')}
        {label(246, 98, 'Partly crystalline', teal)}
        {label(242, 169, 'Amorphous', blue)}
        {label(210, 260, 'Rising temperature →')}
      </>
    ),
  ),
  'yield-spread': drawing(
    'What does the supplier guarantee?',
    'Each dot is one invented plate test. The middle result is 280 MPa. The SSAB A36 minimum of 36 ksi is about 248 MPa. A measured 260 MPa clears that minimum even though it lies below the middle of the sample.',
    244,
    () => {
      const x = (n) => 42 + (n - 240) * 4;
      return (
        <>
          {label(204, 24, 'Yield stress (MPa)')}
          {line('M42 176H362')}
          {repeat(5, (j) => label(42 + 80 * j, 202, 240 + 20 * j))}
          {line('M74 65V176', warm, 2, '6 4')}
          {label(74, 55, 'Minimum 248', warm)}
          {line('M202 84V176', teal, 2, '5 3')}
          {label(235, 75, 'Typical 280', teal)}
          {[260, 270, 275, 280, 285, 290, 300].map((v, i) => (
            <g key={v}>{repeat([1, 2, 3, 5, 3, 2, 1][i], (j) => dot(x(v), 164 - 16 * j, 5, blue))}</g>
          ))}
          {label(201, 231, 'One dot per test')}
        </>
      );
    },
  ),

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
    'Follow the extra half-plane to the edge',
    'The extra column ends above the dashed slip plane. As neighbours change, its end moves one 0.25 nm spacing to the right. Only after it leaves the crystal does a step appear. The upper half has slipped by one spacing.',
    251,
    () => (
      <>
        {repeat(3, (i) => {
          const core = 2 + i,
            done = i === 2;
          // Above the plane there is one extra site. Lower rows spread out near
          // the core, returning to one-to-one matching away from the defect.
          const x = (col, row) => {
            if (done) return -51 + 17 * col;
            if (row < 3) return -51 + 17 * col;
            return (
              -51 +
              17 * (col + (col < core ? 0 : 1)) +
              (col === core - 1 ? 1 : col === core ? -1 : 0) * (5 + row - 3)
            );
          };
          const y = (r) => 58 + r * 20;
          return (
            <g transform={'translate(' + (69 + 131 * i) + ' 0)'}>
              {label(0, 23, ['Start', '+0.25 nm', 'Step'][i])}
              {arrow(-35, 38, 35, 38, teal, 2)}
              {repeat(6, (col) =>
                line(
                  trace(5, (t) => {
                    const r = Math.round(5 * t);
                    const j = !done && r < 3 && col >= core ? col + 1 : col;
                    return [x(j, r), y(r)];
                  }),
                  grey,
                  1.6,
                ),
              )}
              {!done && line('M' + x(core, 0) + ' 58v40', warm, 4)}
              {line('M-59 108H59', blue, 1.4, '4 3')}
              {repeat(6, (r) =>
                repeat(r < 3 ? 7 : 6, (col) => {
                  const extra = r < 3 && !done && col === core;
                  return dot(x(col, r), y(r), extra ? 5 : 4, extra ? warm : grey, extra ? warm : c.plot);
                }),
              )}
              {done && line('M51 58V98', grey, 1.6)}
              {done && line('M34 117V107H51V97', warm, 3)}
              {arrow(35, 178, -35, 178, teal, 2)}
            </g>
          );
        })}
        {label(96, 209, 'Defect moves', warm)}
        {arrow(165, 204, 260, 204, warm)}
        {label(200, 238, 'Opposing arrows apply shear', teal)}
      </>
    ),
  ),
  'grain-barrier': drawing(
    'Smaller grains, higher yield stress',
    'Convert micrometres to metres before using 100 + 0.6 ÷ √d. The assumed yield stress rises from 185 MPa at 50 µm to 290 MPa at 10 µm.',
    242,
    () =>
      plot(
        'Grain diameter (µm)',
        'Yield stress (MPa)',
        [10, 20, 30, 40, 50],
        [150, 200, 250, 300],
        (x, y) => (
          <>
            {line(
              trace(80, (t) => [x(10 + 40 * t), y(100 + 0.6 / Math.sqrt((10 + 40 * t) * 1e-6))]),
              blue,
              3,
            )}
            {label(140, 66, '290 MPa')}
            {label(314, 119, '185 MPa')}
          </>
        ),
      ),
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
    'The metal blade carries the load and a ceramic insert resists wear. A grip might be a polymer or a composite. In the composite, fibres meet the surrounding material at an interface.',
    240,
    () => (
      <>
        {line('M15 51H218V96H87Q36 96 15 51Z', grey, 2, undefined, c.surfaceMuted)}
        {line('M64 86H218V96H87Z', warm, 2, undefined, warm)}
        {plate(218, 44, 159, 60, teal, 0.28)}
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
    'Same volume, different mass, nearly equal stiffness per kilogram',
    'A litre is 0.001 m³. Multiply by density to get 7.85 kg of steel or 2.70 kg of aluminium. Divide modulus by density. The results differ by less than 1%.',
    311,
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
          {label(0, 224, i ? '69 GPa' : '200 GPa')}
          {plate(-74, 239, (148 * (i ? 69 / 2700 : 200 / 7850)) / 0.026, 16, i ? teal : blue, 0.42)}
          {label(0, 282, i ? '25.6 MJ/kg' : '25.5 MJ/kg')}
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
    'For the same assumed fracture toughness of 4 MPa√m and edge factor of 1.12, increasing the flaw from 30 to 100 µm drops the estimated fracture stress from 368 to 201 MPa. The openings are enlarged.',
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
    'At 60% fibre the weighted average along the fibres gives 139.4 GPa. Adding the flexibilities across them gives 8.55 GPa after inversion. The arrows show the pull. The bars use one scale for both ideal bounds.',
    316,
    () => fibres(60),
  ),
};
