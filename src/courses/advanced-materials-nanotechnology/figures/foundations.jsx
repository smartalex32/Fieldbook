import React from 'react';
import {
  blue,
  teal,
  warm,
  ink,
  c,
  label,
  path,
  arrow,
  span,
  bar,
  dot,
  guide,
  repeat,
  Chart,
  Curve,
  samples,
} from './parts.jsx';
import { cubeScaling, wellLevels, wellProfile, stripTransport } from '../labs/models.js';

export function Camera({ cell = false }) {
  return (
    <>
      {bar(93, 62, 242, 109, ink, 0.08)}
      {path('M93 91V62H335V171H93V142', ink, 3)}
      {bar(88, 83, 20, 67, teal, 0.55)}
      {bar(81, 74, 34, 10, warm)}
      {bar(81, 149, 34, 10, warm)}
      {bar(236, 84, 11, 65, blue)}
      {label(99, 27, 'Window', teal)}
      {path('M98 35V62', teal)}
      {label(286, 44, 'Housing')}
      {label(241, 190, 'Sensor', blue)}
      {path('M241 173V154', blue)}
      {label(53, 193, 'Seal', warm)}
      {path('M60 177L86 156', warm)}
      {repeat(3, (i) => arrow(15, 98 + 18 * i, 230, 98 + 18 * i, blue, 2))}
      {cell ? (
        <>
          {bar(277, 101, 39, 45, teal)}
          {bar(289, 94, 15, 7, teal)}
          {label(297, 88, 'Cell', teal)}
          {label(200, 230, '1.92 Wh delivered · 1.80 Wh needed')}
        </>
      ) : (
        <>
          {label(47, 62, '100 in', blue)}
          {label(170, 83, '88 pass', blue)}
        </>
      )}
    </>
  );
}

function Seam() {
  return (
    <>
      {repeat(2, (i) => (
        <g transform={'translate(0 ' + i * 110 + ')'}>
          {label(20, 23, i ? 'Gap enlarged below' : 'Continuous seal · 100 mm', ink, 'start')}
          {bar(20, 52, 360, 19, teal)}
          {i === 1 && (
            <>
              {bar(221, 50, 28, 24, c.plot, 1)}
              {arrow(235, 32, 235, 91, blue)}
              {label(305, 99, '1 mm gap', blue)}
            </>
          )}
          {path('M20 46H380M20 77H380', ink, 1.3, '4 6')}
          {!i && repeat(5, (j) => arrow(60 + 70 * j, 28, 60 + 70 * j, 49, blue, 2))}
        </g>
      ))}
    </>
  );
}

function Water() {
  return (
    <>
      {label(200, 24, 'Oxygen')}
      {repeat(2, (i) => (
        <>
          {path('M200 74L' + (i ? 302 : 98) + ' 153', ink, 6)}
          {dot(i ? 302 : 98, 153, teal, 25, c.plot)}
          {label(i ? 302 : 98, 159, 'H', teal)}
          {label(i ? 302 : 98, 207, 'Hydrogen', teal)}
        </>
      ))}
      {dot(200, 74, warm, 32, c.plot)}
      {label(200, 80, 'O', warm)}
      {label(200, 171, '2 bonds')}
    </>
  );
}

function Cell() {
  const xy = (a, b, d) => [43 + 112 * a + 44 * d, 187 - 112 * b - 37 * d];
  return (
    <>
      {repeat(2, (d) => (
        <>
          {d ? (
            <>
              {path('M87 38H199V150')}
              {guide('M87 38V150H199')}
            </>
          ) : (
            path('M43 187h112v-112h-112Z')
          )}
          {repeat(4, (j) => {
            const [x, y] = xy(j % 2, j >> 1, d);
            return (
              <>
                {!d && path('M' + x + ' ' + y + 'l44 -37', ink, 2, j === 0 ? '4 4' : undefined)}
                {dot(x, y, teal, 6)}
              </>
            );
          })}
        </>
      ))}
      {[
        [0, 0.5, 0.5],
        [1, 0.5, 0.5],
        [0.5, 0, 0.5],
        [0.5, 1, 0.5],
        [0.5, 0.5, 0],
        [0.5, 0.5, 1],
      ].map(([a, b, d], i) => {
        const [x, y] = xy(a, b, d);
        return <g key={i}>{bar(x - 6, y - 6, 12, 12, blue, 1)}</g>;
      })}
      {label(118, 23, '8 corners × ⅛', teal)}
      {label(120, 220, '6 faces × ½', blue)}
      {label(303, 55, 'Two cells')}
      {path('M230 80h146v73H230Z M303 80v73')}
      {dot(303, 116, blue, 15, c.plot)}
      {path('M303 101a15 15 0 0 1 0 30Z', blue, 1, undefined, blue, 0.65)}
      {label(303, 183, 'One shared site', blue)}
    </>
  );
}

function Grains() {
  return (
    <>
      {bar(45, 23, 310, 17, teal, 0.4)}
      {bar(45, 40, 310, 12, ink, 0.3)}
      {path('M146 20h64v24h-64Z', warm)}
      {guide('M146 44L25 86M210 44L375 86')}
      {label(175, 75, 'Enlarged section')}
      {repeat(3, (i) => (
        <g transform={'translate(' + (83 + 117 * i) + ' 144) rotate(' + [0, 22, -13][i] + ')'}>
          {repeat(25, (j) => dot(((j % 5) - 2) * 17, (Math.floor(j / 5) - 2) * 17, [blue, teal, blue][i], 3.8))}
        </g>
      ))}
      {path('M25 86H375V200H25Z M142 86V200 M258 86V200')}
      {arrow(12, 151, 387, 151, warm, 2)}
      {[142, 258].map((x) => (
        <g key={x}>
          {dot(x, 151, warm, 5)}
          {path('M' + x + ' 202v12', warm)}
        </g>
      ))}
      {label(200, 235, 'Two boundary crossings', warm)}
    </>
  );
}

function Pores() {
  return repeat(2, (i) => (
    <g transform={'translate(' + (15 + i * 195) + ' 0)'}>
      {label(87, 25, i ? 'Connected' : 'Isolated')}
      {bar(0, 58, 174, 120, teal, 0.25)}
      {bar(0, 178, 174, 17, ink)}
      {repeat(3, (j) => dot(i ? 87 : 45 + 40 * j, i ? 78 + 40 * j : 86 + 32 * j, blue, 22, c.plot))}
      {i ? arrow(87, 34, 87, 177, blue, 3) : arrow(87, 34, 87, 56, blue, 3)}
      {label(87, 224, i ? '1 open path' : '0 open paths', blue)}
    </g>
  ));
}

function cube(x, y, w, colour = blue) {
  const dx = w * 0.33,
    dy = -w * 0.27;
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      {path('M0 0h' + w + 'v' + w + 'H0Z', colour, 2, undefined, colour, 0.15)}
      {path('M0 0l' + dx + ' ' + dy + 'h' + w + 'l' + -dx + ' ' + -dy + 'Z', colour, 2, undefined, colour, 0.35)}
      {path('M' + w + ' 0l' + dx + ' ' + dy + 'v' + w + 'l' + -dx + ' ' + -dy + 'Z', colour, 2, undefined, colour, 0.6)}
    </g>
  );
}

function Split() {
  return (
    <>
      {cube(25, 72, 94)}
      {label(87, 203, '100 nm', blue)}
      {arrow(163, 117, 197, 117, ink)}
      {repeat(8, (i) =>
        cube(
          218 + (i % 2) * 73 + (i < 4 ? 32 : 0),
          82 + Math.floor((i % 4) / 2) * 75 - (i < 4 ? 42 : 0),
          47,
          i < 4 ? warm : teal,
        ),
      )}
      {label(293, 234, '8 × 50 nm cubes', teal)}
    </>
  );
}

function Faces() {
  return (
    <>
      {label(200, 25, '1 cube · 6 large faces', blue)}
      {repeat(6, (i) => bar(35 + 56 * i, 38, 52, 52))}
      {label(200, 127, '8 cubes · 48 small faces', teal)}
      {repeat(48, (i) => bar(35 + (i % 12) * 28, 142 + Math.floor(i / 12) * 28, 26, 26, teal))}
    </>
  );
}

function Joint() {
  return (
    <>
      {cube(31, 57, 82)}
      {cube(261, 57, 82)}
      {path('M113 57l27 -22v82l-27 22Z', warm, 2, undefined, warm, 0.85)}
      {path('M261 139V57l27 -22', warm, 4)}
      {arrow(150, 87, 192, 87, warm)}
      {arrow(251, 87, 209, 87, warm)}
      {label(200, 164, 'Two matching faces · 50 nm each', warm)}
      {cube(109, 206, 78)}
      {cube(187, 206, 78)}
      {path('M187 284V206l26 -21', warm, 5)}
      {label(200, 312, 'Hidden joint · 5,000 nm²', warm)}
    </>
  );
}

function Border() {
  return (
    <>
      {repeat(2, (i) => (
        <g transform={'translate(' + (22 + i * 190) + ' 0)'}>
          {repeat(i ? 40 : 100, (j) =>
            bar(
              (j % 10) * 16,
              16 + Math.floor(j / 10) * 16,
              14,
              14,
              j < 10 || j >= (i ? 30 : 90) || j % 10 === 0 || j % 10 === 9 ? warm : teal,
            ),
          )}
          {label(80, 196, i ? '24 outside · 60%' : '36 outside · 36%', warm)}
          {label(80, 220, i ? '16 inside' : '64 inside', teal)}
        </g>
      ))}
    </>
  );
}

function Trip() {
  return (
    <>
      {repeat(2, (i) => {
        const h = i ? 16 : 160,
          x = i ? 288 : 110;
        return (
          <>
            {label(x, 25, i ? '10 nm film' : '100 nm film')}
            {bar(x - 69, 133 - h / 2, 138, h, teal, 0.25)}
            {path('M' + (x - 69) + ' ' + (133 - h / 2) + 'h138 M' + (x - 69) + ' ' + (133 + h / 2) + 'h138', teal)}
            {arrow(x, 133, x, 133 - h / 2, warm)}
            {dot(x, 133, warm, 3)}
            {label(x, 239, i ? '5 nm' : '50 nm', warm)}
          </>
        );
      })}
    </>
  );
}

function Patterns({ density = false }) {
  return (
    <>
      {repeat(2, (i) => {
        const cy = 62 + 110 * i;
        return (
          <>
            {label(15, cy - 38, 'Level ' + (i + 1), ink, 'start')}
            {path('M94 ' + (cy - 40) + 'v80 M370 ' + (cy - 40) + 'v80', ink, 4)}
            {guide('M94 ' + cy + 'H370')}
            {density &&
              path(
                'M94 ' +
                  cy +
                  ' ' +
                  samples((x) => wellProfile(i + 1, x, 0).density, 0, 1)
                    .map(([x, y]) => 'L' + (94 + x * 276) + ' ' + (cy - y * 31))
                    .join(' ') +
                  'Z',
                teal,
                2,
                '4 3',
                teal,
                0.3,
              )}
            <Curve
              points={samples((x) => wellProfile(i + 1, x, 0).real, 0, 1)}
              px={(x) => 94 + 276 * x}
              py={(y) => cy - 31 * y}
              tone={blue}
              width={3}
            />
            {repeat(i + 2, (j) => dot(94 + (j * 276) / (i + 1), cy, warm, 4))}
            {label(44, cy - 12, 'n = ' + (i + 1))}
            {!density && label(232, cy + 54, i ? 'Wavelength 2 nm' : 'Wavelength 4 nm', blue)}
          </>
        );
      })}
      {span(94, 238, 370, 238)}
      {label(232, 263, '2 nm between fixed ends')}
    </>
  );
}

function Rungs() {
  return (
    <>
      {label(20, 22, 'Energy ÷ lowest energy', ink, 'start')}
      {arrow(56, 217, 56, 36, ink)}
      {repeat(5, (i) => (
        <>
          {label(35, 222 - i * 41, i)}
          {path('M50 ' + (217 - i * 41) + 'h12')}
        </>
      ))}
      {[1, 4].map((n, i) => (
        <g key={n}>
          {path('M62 ' + (217 - n * 41) + 'H267', blue, 4)}
          {label(151, 205 - n * 41, 'Level ' + (i + 1), blue)}
        </g>
      ))}
      {span(287, 53, 287, 176)}
      {label(338, 121, 'Gap 3', warm)}
    </>
  );
}

function Levels() {
  return (
    <Chart
      xLabel="Width (nm)"
      yLabel="Energy (eV)"
      xDomain={[1, 4]}
      xTicks={[1, 2, 3, 4]}
      yTicks={[0, 0.4, 0.8, 1.2, 1.6]}
    >
      {(x, y) => (
        <>
          {['first', 'second'].map((level, i) => (
            <g key={level}>
              <Curve
                points={samples((w) => wellLevels(w)[level], 1, 4)}
                px={x}
                py={y}
                tone={i ? teal : blue}
                dash={i ? '6 3' : undefined}
              />
              {[1, 2].map((w) => (
                <g key={w}>{dot(x(w), y(wellLevels(w)[level]), i ? teal : blue, 4)}</g>
              ))}
            </g>
          ))}
          {label(212, 64, 'Level 2', teal)}
          {label(212, 101, 'Dashed', teal)}
          {label(317, 64, 'Level 1', blue)}
          {label(317, 101, 'Solid', blue)}
          {span(x(2), y(wellLevels(2).second), x(2), y(wellLevels(2).first))}
        </>
      )}
    </Chart>
  );
}

export function Strip({ contacts = false }) {
  const r = stripTransport(10, 1);
  return (
    <>
      {span(66, 44, 334, 44)}
      {label(200, 26, '10 mm')}
      {bar(66, 62, 268, 51, teal, 0.3)}
      {arrow(82, 87, 318, 87, ink)}
      {contacts ? (
        <>
          {bar(43, 54, 23, 67, warm)}
          {bar(334, 54, 23, 67, warm)}
          {label(52, 143, 'Contact', warm)}
          {label(348, 143, 'Contact', warm)}
          {label(200, 143, 'Strip', teal)}
          {repeat(2, (i) => {
            const y = 187 + i * 69,
              val = i ? r.thermalStrip : r.electricalStrip * 1000,
              part = i ? r.thermalContact : r.electricalContact * 1000;
            return (
              <>
                {label(
                  200,
                  y - 11,
                  (i ? 'Heat · ' : 'Charge · ') +
                    part +
                    ' + ' +
                    val.toFixed(0) +
                    ' + ' +
                    part +
                    ' = ' +
                    (val + 2 * part).toFixed(0) +
                    (i ? ' K/W' : ' mΩ'),
                )}
                {bar(32, y, (336 * part) / (val + 2 * part), 21, warm)}
                {bar(32 + (336 * part) / (val + 2 * part), y, (336 * val) / (val + 2 * part), 21, teal)}
                {bar(368 - (336 * part) / (val + 2 * part), y, (336 * part) / (val + 2 * part), 21, warm)}
              </>
            );
          })}
        </>
      ) : (
        <>
          {bar(334, 62, 14, 51, teal)}
          {path('M341 117v27h-38', teal)}
          {label(190, 150, 'Cross-section · 2 mm²', teal)}
          {label(200, 199, 'Strip resistance · 0.010 Ω')}
        </>
      )}
    </>
  );
}

const whole = cubeScaling(100, 1),
  split = cubeScaling(100, 2);
export default {
  'camera-cut': [
    212,
    Camera,
    'Follow the light through a camera window',
    'In this example, 88 of every 100 equal light rays pass through to the sensor. That is 88% transmission. The seal keeps water out around the window.',
  ],
  'seam-leak': [
    221,
    Seam,
    'A short gap can cross the whole seal',
    'The arrows show where rain can enter. Leave 1 mm open along a 100 mm seam and only 1% of its length is missing. That gap can still let water through. Its width is exaggerated here.',
  ],
  'molecule-bonds': [
    226,
    Water,
    'Count a single water molecule',
    'Two hydrogen atoms (H) share electrons with one oxygen atom (O). Two links hold the three atoms together in a bent shape.',
  ],
  'cell-shares': [
    241,
    Cell,
    'Count only the part inside one cube',
    'Circles mark eight corners, each shared by eight cubes. Squares mark six face centres, each shared by two. The shares add up to 8 × ⅛ + 6 × ½ = 4 atoms. The detail shows a face between neighbours.',
  ],
  'grains-defects-and-interfaces': [
    250,
    Grains,
    'Follow a line through a coating',
    'The enlarged strip shows three grains. Rows of atoms point in a different direction in each. The arrow cuts two boundaries between them.',
  ],
  'pore-chain': [
    242,
    Pores,
    'Trace a route from water to metal',
    'Each coating contains three pores. Only the connected set gives water a path through to the solid base. The pores have the same diameter in both sketches. Only their positions change.',
  ],
  'cube-split': [
    250,
    Split,
    'Cut each edge in half',
    'A 100 nm cube splits into ' +
      split.pieces +
      ' pieces. Each edge now measures ' +
      split.edge +
      ' nm. The total solid volume stays at 8 × 50³ = 1,000,000 nm³. The pieces are pulled apart for counting.',
  ],
  'area-scale': [
    269,
    Faces,
    'Lay out all six faces of each cube',
    'The original faces cover ' +
      whole.exposedArea.toLocaleString('en-GB') +
      ' nm². After separation the small faces cover 8 × 6 × 50² = ' +
      split.totalArea.toLocaleString('en-GB') +
      ' nm². Each small face is a quarter as large, but there are eight times as many.',
  ],
  'hidden-faces': [
    329,
    Joint,
    'Close a joint and lose two surfaces',
    'The highlighted edges mark the hidden face on the right cube. Slide the two cubes together. Liquid can no longer reach two faces of 50 × 50 nm each. That removes 5,000 nm² from the exposed area.',
  ],
  'sensor-face': [
    230,
    Border,
    'How many sites touch the outside?',
    'In this flat example 10 × 10 gives 100 sites. Only 8 × 8 = 64 are inside, leaving 36 on the edge. The thinner grid has 40 sites with 16 inside and 24 on the edge. The outside share rises from 36% to 60%. Count each corner once.',
  ],
  'edge-trip': [
    258,
    Trip,
    'Start halfway through the layer',
    'Each arrow runs from the middle to a face on the same scale. A 100 nm layer gives a 50 nm trip. At 10 nm the trip is just 5 nm.',
  ],
  'waves-and-energy-levels': [
    280,
    Patterns,
    'Fit half waves between two fixed ends',
    'Imagine a tiny span of 2 nm. One arch is half a wavelength, so the full wavelength is 4 nm. Two arches fit one 2 nm wavelength. Dots mark nodes, including the new one at the centre.',
  ],
  'level-rungs': [
    238,
    Rungs,
    'The second level is four times as high',
    'Measure energy in units of the lowest electron energy. Squaring the pattern numbers gives 1 and 4, a gap of 3 units. This square rule belongs to the particle in the well.',
  ],
  'well-shapes': [
    280,
    () => <Patterns density />,
    'A negative wave can still have a large probability',
    'Between 0 and 2 nm the solid line shows the wave at one instant. The shading shows its squared magnitude relative to its peak. Both halves of the second pattern are likely regions, separated by one internal zero.',
  ],
  'well-spacing': [
    242,
    Levels,
    'Read the distance between energy levels',
    'At width 2 nm the levels are 0.094 and 0.376 eV. Their difference is 0.282 eV. At 1 nm the gap is 1.128 eV. Both axes are linear here.',
  ],
  'strip-path': [
    221,
    Strip,
    'Current crosses a narrow section',
    'For this example, multiply resistivity 2 × 10⁻⁶ Ω·m by length 0.010 m and divide by area 2 × 10⁻⁶ m². Doubling the length would double the strip resistance to 0.020 Ω.',
  ],
  'heat-and-charge-paths': [
    298,
    () => <Strip contacts />,
    'Count both ends of the strip',
    'Each bar shows shares of its own total. The contacts supply 10 of 20 milliohms (mΩ) of electrical resistance but only 100 of 600 kelvin per watt (K/W) of thermal resistance.',
  ],
};
