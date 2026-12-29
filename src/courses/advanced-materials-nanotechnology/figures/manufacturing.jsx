import React from 'react';
import { blue, teal, warm, ink, label, path, arrow, bar, span, dot, guide, repeat, Compare, Chart } from './parts.jsx';
import { filterTest } from '../labs/models.js';

function rays(x, y, tilt, internal = false) {
  const dx = tilt ? 57 / Math.sqrt(3) : 0;
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      {internal
        ? repeat(5, (j) => bar(-76, j * 11.4, 152, 11.4, j % 2 ? blue : teal, j % 2 ? 0.5 : 0.2))
        : bar(-76, 0, 152, 12, teal, 0.5)}
      {guide('M0 -62V74')}
      {arrow(-dx, -57, 0, 0, blue)}
      {internal ? path('M0 0L' + dx + ' 57', warm, 4) : arrow(0, 12, dx, 69, blue)}
      {tilt && path('M0 -37A37 37 0 0 0 -18.5 -32.043', ink, 2)}
      {label(40, -30, tilt ? '30°' : '0°')}
    </g>
  );
}

function Window() {
  return repeat(2, (i) => (
    <>
      {rays(103 + 194 * i, 92, i)}
      {label(103 + i * 194, 197, filterTest(i * 30).desired + ' of 100', blue)}
    </>
  ));
}

function Latch({ start = 0 }) {
  return (
    <>
      {repeat(2, (i) => (
        <g transform={'translate(0 ' + i * 91 + ')'}>
          {label(53, 61, i ? 'Warm' : 'Cold', i ? warm : blue)}
          {bar(102, 39, 228, 34, ink, 0.12)}
          {bar(102, 44, 44 + 100 * i, 24, i ? warm : blue)}
          {bar(142 + 100 * i, 30, 8, 52, i ? warm : blue)}
          {bar(330, 28, 9, 58, ink)}
          {label(146 + 100 * i, 20, start + 2 * i + ' mm', i ? warm : blue)}
        </g>
      ))}
      {guide('M146 86V197M246 173V197')}
      {arrow(146, 192, 246, 192)}
      {label(197, 222, '2 mm travel')}
    </>
  );
}
function Layers() {
  return (
    <>
      {rays(100, 107, false, true)}
      {rays(298, 107, true, true)}
      {label(200, 24, 'Angle inside the layers')}
      {label(100, 212, 'Thickness d', warm)}
      {label(298, 212, 'Path 1.155d', warm)}
    </>
  );
}

export function FilterPlot({ angle }) {
  return (
    <>
      {angle !== undefined && (
        <>
          {rays(200, 70, angle === 30)}
          {label(18, 37, 'Incoming', blue, 'start')}
          {label(18, 136, 'Transmitted', blue, 'start')}
        </>
      )}
      <g transform={'translate(0 ' + (angle !== undefined ? 156 : 0) + ')'}>
        {repeat(2, (j) => {
          const y = 51 + 103 * j,
            limit = j ? 80 : 10;
          return (
            <>
              {label(30, y - 29, j ? 'Signal · 550 nm' : 'Glare · 470 nm', ink, 'start')}
              {label(374, y - 29, (j ? 'Minimum ' : 'Maximum ') + limit + '%', warm, 'end')}
              {path('M46 ' + y + 'H354', ink, 2)}
              {path('M' + (46 + 3.08 * limit) + ' ' + (y - 17) + 'v34', warm, 3, '5 3')}
              {repeat(2, (i) => {
                const v = filterTest(30 * i)[j ? 'desired' : 'glare'],
                  selected = angle === undefined || angle === i * 30;
                return (
                  <>
                    {dot(
                      46 + 3.08 * v,
                      y,
                      i ? teal : blue,
                      selected ? 4 : 3.5,
                      selected ? (i ? teal : blue) : 'var(--plot)',
                    )}
                    {label(93 + 213 * i, y + 35, (i ? '30° · ' : '0° · ') + v + '%', i ? teal : blue)}
                  </>
                );
              })}
              {label(24, y + 6, 0)}
              {label(377, y + 6, 100)}
            </>
          );
        })}
        {label(200, 217, 'Transmission (%)')}
      </g>
    </>
  );
}
function Repair() {
  return (
    <>
      {bar(42, 25, 127, 48, teal, 0.3)}
      {path('M117 25l-11 18 13 8 -23 22', ink, 4)}
      {arrow(180, 49, 216, 49, ink)}
      {bar(230, 25, 127, 48, teal, 0.3)}
      {path('M305 25l-11 18 13 8 -23 22', teal, 2, '4 4')}
      {label(105, 98, 'Open crack')}
      {label(294, 98, 'Closed crack')}
      <g transform="translate(0 107)">
        <Compare
          rows={[
            ['Original', 1.6],
            ['Repaired', 1, teal, '1.0'],
          ]}
          max={1.6}
          unit="Test units"
          limit={1.2}
          limitName="Minimum"
        />
      </g>
    </>
  );
}

function Peel() {
  return repeat(2, (i) => (
    <g transform={'translate(' + (17 + 193 * i) + ' 0)'}>
      {bar(0, 122, 173, 43, ink, 0.25)}
      {bar(0, 95, 72, 27, teal, 0.6)}
      {i === 1 && bar(72, 109, 101, 13, teal, 0.6)}
      {path(
        'M72 95Q126 92 153 32l14 9Q139 ' + (i ? 105 : 120) + ' 72 ' + (i ? 109 : 122) + 'Z',
        teal,
        2,
        undefined,
        teal,
        0.6,
      )}
      {path('M72 ' + (i ? 109 : 122) + 'h101', warm, 3, '6 3')}
      {label(85, 193, i ? 'Inside coating' : 'Along joint', warm)}
    </g>
  ));
}

function Clean() {
  return (
    <Chart
      xLabel="Cleaning cycles"
      yLabel="Transmission (%)"
      xTicks={[0, 50]}
      yDomain={[70, 100]}
      yTicks={[70, 80, 85, 90, 100]}
    >
      {(x, y) => (
        <>
          {path('M54 ' + y(85) + 'H370', warm, 2, '6 4')}
          {label(173, y(85) + 23, '85% minimum', warm)}
          {[
            [94, 76, blue],
            [90, 88, teal],
          ].map(([a, b, color], i) => (
            <g key={a}>
              {path('M54 ' + y(a) + 'L370 ' + y(b), color, 3)}
              {dot(54, y(a), color)}
              {dot(370, y(b), color)}
              {label(i ? 306 : 122, y(i ? 95 : 98), i ? 'B · 90 to 88' : 'A · 94 to 76', color)}
            </g>
          ))}
        </>
      )}
    </Chart>
  );
}

function Tracks() {
  return (
    <>
      {repeat(3, (i) => (
        <g transform={'translate(0 ' + 61 * i + ')'}>
          {bar(34, 28, 332, 39, ink, 0.1)}
          {path('M45 48H' + (i === 1 ? 161 : 355), teal, 8)}
          {i === 1 && (
            <>
              {path('M201 48H355', teal, 8)}
              {path('M169 27l17 11 -12 16 12 12', warm, 3)}
            </>
          )}
          {dot(45, 48, ink, 7)}
          {dot(355, 48, ink, 7)}
        </g>
      ))}
      {label(200, 222, '2 of 3 tracks continuous')}
    </>
  );
}

function Process() {
  return (
    <>
      {label(200, 27, 'Final support temperature (°C)')}
      {bar(35, 103, 198, 22, teal, 0.22)}
      {arrow(200, 114, 36, 114, teal)}
      {label(98, 79, 'Transfer < 100', teal)}
      {path('M35 125H365')}
      {[0, 100, 120, 180].map((t) => (
        <g key={t}>
          {path('M' + (35 + 1.65 * t) + ' 125v9')}
          {label(35 + 1.65 * t, 155, t)}
        </g>
      ))}
      {path('M233 61V125', warm, 3, '5 3')}
      {label(233, 50, 'Limit', warm)}
      {dot(332, 114, blue, 7)}
      {label(329, 86, 'Direct', blue)}
      {span(233, 182, 332, 182)}
      {label(283, 208, '60 K over')}
    </>
  );
}

function Pattern() {
  return repeat(3, (i) => (
    <g transform={'translate(0 ' + i * 83 + ')'}>
      {label(18, 51, ['Film', 'Mask', 'Etched'][i], ink, 'start')}
      {bar(101, 52, 270, 15, ink, 0.3)}
      {i < 2 && bar(101, 30, 270, 22, teal)}
      {i > 0 && repeat(3, (j) => bar(101 + 96 * j, i === 1 ? 17 : 30, 78, i === 1 ? 13 : 22, i === 1 ? warm : teal))}
      {i === 1 && repeat(2, (j) => arrow(188 + 96 * j, 4, 188 + 96 * j, 28, blue, 2))}
    </g>
  ));
}

function Transfer() {
  return (
    <>
      {label(86, 23, 'Carrier')}
      {path('M26 106H138Q198 106 211 43', ink, 17)}
      {path('M26 117H158Q195 117 226 155H373', teal, 6)}
      {arrow(214, 33, 219, 13, ink, 2)}
      {bar(212, 159, 165, 24, blue, 0.4)}
      {label(93, 149, 'Film', teal)}
      {label(290, 209, 'Final support', blue)}
      {label(290, 232, 'Below 100 °C', blue)}
    </>
  );
}

function Slice() {
  return (
    <>
      {repeat(10, (i) => bar(66, 43 + 16 * i, 224, 14, i % 2 ? teal : blue, 0.63))}
      {arrow(40, 202, 40, 42, ink)}
      {label(182, 25, '10 layers · 0.2 mm each')}
      {span(319, 43, 319, 201)}
      {label(358, 127, '2 mm')}
      {label(168, 231, 'Build upwards')}
    </>
  );
}

function Axes() {
  return repeat(2, (i) => (
    <g transform={'translate(' + (104 + i * 192) + ' 115)'}>
      {repeat(8, (j) => bar(-52, -54 + 14 * j, 104, 12, j % 2 ? teal : blue, 0.45))}
      {i ? (
        <>
          {arrow(0, -54, 0, -102)}
          {arrow(0, 56, 0, 104)}
        </>
      ) : (
        <>
          {arrow(-52, 0, -91, 0)}
          {arrow(52, 0, 91, 0)}
        </>
      )}
      {label(0, 134, i ? 'Across layers' : 'Along layers')}
      {label(0, 159, i ? '38 GPa' : '55 GPa', i ? warm : teal)}
    </g>
  ));
}

function Flakes() {
  return repeat(2, (i) => (
    <g transform={'translate(' + (14 + 194 * i) + ' 0)'}>
      {bar(0, 45, 178, 134, ink, 0.08)}
      {repeat(12, (j) => {
        const x = i ? 32 + 55 * Math.floor(j / 4) + 6 * (j % 4) : 26 + 42 * (j % 4),
          y = i ? 70 + (j % 4) * 12 + 32 * (Math.floor(j / 4) % 2) : 71 + 41 * Math.floor(j / 4);
        return (
          <g transform={'translate(' + x + ' ' + y + ') rotate(' + ((j % 3) * 24 - 24) + ')'}>
            {bar(-15, -4, 30, 8, teal)}
          </g>
        );
      })}
      {label(89, 25, i ? '3 clumps of 4' : '12 spread out')}
      {bar(0, 45, 5, 134, warm)}
      {bar(173, 45, 5, 134, warm)}
    </g>
  ));
}

function Spread() {
  return (
    <>
      {label(200, 27, 'Resistance (Ω)')}
      {path('M31 124H369')}
      {[0, 250, 500, 750, 1000].map((v) => (
        <g key={v}>
          {path('M' + (31 + 0.338 * v) + ' 124v9')}
          {label(31 + 0.338 * v, 155, v)}
        </g>
      ))}
      {path('M115.5 68V124', warm, 2, '5 4')}
      {label(148, 56, '250 Ω limit', warm)}
      {[120, 180, 900].map((v, i) => (
        <g key={v}>
          {dot(31 + 0.338 * v, 124, i === 2 ? warm : blue, 6)}
          {label([55, 94, 335][i], [101, 77, 101][i], v, i === 2 ? warm : blue)}
        </g>
      ))}
      {span(71.56, 179, 335.2, 179)}
      {label(203, 205, 'Range · 780 Ω')}
    </>
  );
}

export default {
  'window-angle': [
    222,
    Window,
    'Tilt the window to the incoming light',
    'The dashed normal is perpendicular to the surface. In this example at 550 nm, 90 of 100 equal rays pass at normal incidence and 82 at an external angle of 30°. The arrows show direction outside the window.',
  ],
  'response-latch': [
    240,
    Latch,
    'Measure the change in position',
    'The indicator moves from 0 to 2 mm for a 20 K rise in this example. That averages 2 ÷ 20 = 0.1 mm per kelvin over this interval.',
  ],
  'photonic-and-metamaterials': [
    238,
    Layers,
    'Follow a ray through the same thickness',
    'The highlighted path through thickness d at a 30° internal angle measures d ÷ cos 30° ≈ 1.155d in this simplified geometry. That changes how reflected waves line up. The diagram uses one internal angle throughout and omits bending between layers.',
  ],
  'filter-points': [
    236,
    FilterPlot,
    'Test glare separately from useful light',
    'At 550 nm both readings exceed 80%. At 470 nm the unwanted share rises from 8% to 23%, missing the 10% maximum by 13 percentage points. The ticks mark the two separate requirements.',
  ],
  'latch-motion': [
    244,
    () => <Latch start={1} />,
    'Compare the two latch positions',
    'In this second example the marker starts at 1 mm and ends at 3 mm. The latch moves 2 mm towards the stop on the right. Its position after cooling also matters.',
  ],
  'repair-load': [
    290,
    Repair,
    'Check the property after the crack closes',
    'The repaired sample reaches 1.0 ÷ 1.6 = 62.5% of the original result. The example requires 75%, or 1.2 test units. A closed crack alone cannot establish that recovery.',
  ],
  'coating-peel': [
    215,
    Peel,
    'Look at both faces of a peeled joint',
    'The dashed paths show two possible breaks. A break along the interface exposes the support. A break within the coating leaves material on both sides.',
  ],
  'clean-pairs': [
    242,
    Clean,
    'Test again after 50 cleaning cycles',
    'Coating A loses 18 percentage points and falls below 85%. Coating B loses two points and stays above it. Lines connect paired observations. No intermediate results were supplied.',
  ],
  'transfer-tear': [
    241,
    Tracks,
    'Trace each track between terminals',
    'One tear leaves only the two outer tracks continuous. A photograph suggests where to look. Test each path electrically to check the connection.',
  ],
  'process-window': [
    230,
    Process,
    'Screen the final support for heat damage',
    'The support must stay below 120 °C. Direct deposition at 180 °C is 60 K too hot. Transfer below 100 °C leaves more than 20 K of headroom in this example.',
  ],
  'pattern-cut': [
    252,
    Pattern,
    'Remove material between protected stripes',
    'Read downwards. Start with a continuous film, cover three stripes with a protective mask, then remove the film in the two exposed gaps. Take off the mask to uncover the three tracks.',
  ],
  'growth-patterning-and-films': [
    252,
    Transfer,
    'Separate the growth surface from the final part',
    'Peel the carrier away as the film moves onto the cooler support. A temperature below 100 °C clears the 120 °C limit. Inspect the transferred film for tears and residue.',
  ],
  'print-slice': [
    251,
    Slice,
    'Measure the build height',
    'Ten layers of 0.2 mm make 2 mm. An outside measurement can confirm that height while missing weak bonds between layers.',
  ],
  'print-axes': [
    292,
    Axes,
    'Change the loading direction relative to the layers',
    'The two example coupons differ by 55 − 38 = 17 GPa. The service direction gives 38 ÷ 55 ≈ 69% of the other value. It misses the required 45 GPa by 7 GPa.',
  ],
  'fill-cluster': [
    199,
    Flakes,
    'Keep the same twelve flakes',
    'Three groups of four leave gaps elsewhere in the film. Count alone cannot establish whether a path reaches the contacts at both ends.',
  ],
  'film-spread': [
    226,
    Spread,
    'Keep all three samples in view',
    'The middle reading is 180 Ω. The range is 900 − 120 = 780 Ω. The 900 Ω sample exceeds the 250 Ω maximum even though the median clears it.',
  ],
};
