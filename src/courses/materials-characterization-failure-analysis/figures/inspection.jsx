import React from 'react';
import {
  c,
  blue,
  teal,
  grey,
  ink,
  warm,
  line,
  arrow,
  plate,
  dot,
  repeat,
  plot,
  pair,
  label,
  drawing,
} from './parts.jsx';
import { projection, echoDepth, echoDelays } from '../labs/models.js';
import { compositeEcho, baselineAreaMm2, postLoadAreaMm2 } from '../content/composite-case.js';

// Six drawing units per mm. The specimen stays fixed in the page. Its shadows move on the detector.
export function projectionView(degrees, cx, cy, scale) {
  const { along, spacing } = projection(degrees);
  return (
    <g transform={'translate(' + cx + ' ' + cy + ') scale(' + scale + ')'}>
      {plate(-54, -38, 108, 76, grey, 0.07)}
      <g transform={'rotate(' + degrees + ')'}>
        {plate(94, -70, 10, 140, grey, 0.42)}
        {repeat(2, (i) => {
          const sign = i ? 1 : -1,
            y = sign * 3 * spacing,
            x = -sign * 3 * along;
          const color = i ? teal : blue;
          return (
            <>
              {line('M-105 ' + y + 'H95', color, i ? 2 : 3, i ? '6 5' : null)}
              {arrow(-94, y, -74, y, color, 2)}
              <rect className="detector-band" x={92} y={y - 3} width={14} height={6} fill={color} />
              {i ? dot(x, y, 6, color, c.plot) : plate(x - 5, y - 5, 10, 10, color, 0.8)}
            </>
          );
        })}
      </g>
    </g>
  );
}
export function coverage() {
  return (
    <>
      {label(200, 24, 'C-17 · As-made scan')}
      {repeat(10, (i) => plate(30 + 34 * i, 49, 34, 103, i === 8 ? grey : teal, i === 8 ? 0.02 : 0.22))}
      {repeat(8, (i) => line('M302 ' + (62 + i * 12) + 'l34 -12', grey, 1.6))}
      {dot(319, 100, 12, warm, c.plot)}
      {dot(319, 100, 4, warm)}
      {line('M319 116V170', warm, 2)}
      {label(319, 193, 'Insert', warm)}
      {label(150, 194, '9 of 10 strips reached')}
    </>
  );
}
const wall = (2 * compositeEcho.thickness) / compositeEcho.speed;
const depth = echoDepth(echoDelays.available).depth;
function plateView(mode) {
  return (
    <>
      {plate(50, 56, 300, 125, blue, 0.09)}
      {repeat(4, (j) => line('M50 ' + (81 + 25 * j) + 'H350', c.grid, 1.4))}
      {plate(114, 32, 72, 24, grey, 0.28)}
      {label(150, 23, 'Probe')}
      {label(69, 45, 'A')}
      {label(69, 207, 'B')}
      {line('M50 181H350', teal, 3)}
      {line('M94 131H288', warm, 4)}
      {arrow(132, 59, 132, 126, warm)}
      {arrow(165, 126, 165, 59, warm)}
      {label(214, 98, depth + ' mm', warm)}
      {mode === 'opposite' ? (
        <>
          {plate(227, 181, 70, 23, grey, 0.28)}
          {arrow(248, 179, 248, 135, blue)}
          {arrow(276, 135, 276, 179, blue)}
          {label(196, 150, '10 mm', blue)}
          {label(264, 228, 'Probe on B')}
        </>
      ) : (
        <>
          {line('M361 56H373M367 56V181M361 181H373')}
          {label(312, 150, '25 mm')}
          {label(200, 212, '3 mm/µs')}
        </>
      )}
    </>
  );
}
export function mappedArea(area, cut = false) {
  const rx = Math.sqrt((area * 1.45) / Math.PI) * 10;
  return (
    <>
      {plate(-80, 42, 160, 127, grey, 0.08)}
      {line('M-78 105H78M0 44V168', grey, 1.4, '4 6')}
      {area == null ? (
        repeat(12, (i) => line('M-76 ' + (56 + i * 10) + 'l152 -12', grey, 1.5))
      ) : (
        <ellipse
          cx={9}
          cy={105}
          rx={rx}
          ry={rx / 1.45}
          stroke={teal}
          fill={teal}
          fillOpacity=".25"
          strokeWidth={3}
        />
      )}
      {dot(-24, 105, 10, ink, c.plot)}
      {dot(-24, 105, 3, ink)}
      {cut && line('M14 33V178', warm, 3, '8 4')}
      {label(0, 201, area == null ? 'Area unknown' : area + ' mm²', area == null ? grey : teal)}
    </>
  );
}
export default {
  'coverage-gap': drawing(
    'Mark the part the scan missed',
    'Illustrative coverage on plate C-17. Nine equal strips were examined. The hatched strip around the insert is the missing tenth, or 10% of the area. The original scan cannot tell us what was there.',
    216,
    coverage,
  ),
  'round-trip': drawing(
    'Count both legs of the journey',
    'Schematic section of C-17 from face A to face B. The pulse travels 15 mm down and 15 mm back. At 3 mm per microsecond the 30 mm trip takes 10 µs.',
    230,
    () => plateView('one'),
  ),
  'echo-wall': drawing(
    'Compare the surface pulse and two echoes',
    'C-17 schematic. The return from 15 mm arrives at 10 µs. The wall at 25 mm gives 2 × 25 ÷ 3 = 16.67 µs. Part of the beam passes beside the reflector to reach the wall. The surface pulse can hide early echoes. Its shaded interval and the peak heights are illustrative.',
    339,
    () => (
      <>
        {plate(51, 52, 305, 116, grey)}
        {plate(119, 32, 155, 20, teal)}
        {arrow(140, 54, 140, 119, warm)}
        {arrow(161, 119, 161, 54, warm)}
        {line('M88 121.6H185', warm, 4)}
        {arrow(226, 55, 226, 165, teal)}
        {arrow(249, 165, 249, 55, teal)}
        {label(202, 23, 'Face A · Probe')}
        {label(93, 109, '15 mm', warm)}
        {label(302, 155, '25 mm', teal)}
        {line('M51 168H356', teal, 3)}
        {plate(49, 243, 43, 37, grey, 0.16)}
        {line('M49 211V280H369')}
        {line('M49 280V229L63 280', blue, 3)}
        {label(92, 222, 'Surface', blue)}
        {label(140, 259, 'Hard to see', grey, 'middle', 14)}
        {line('M103 262L75 270', grey, 1.5)}
        {label(116, 196, 'Relative signal')}
        {repeat(2, (i) => {
          const x = 49 + 16 * (i ? wall : echoDelays.available);
          return (
            <>
              {line('M' + (x - 13) + ' 280l13 -45 13 45', i ? teal : warm, 3)}
              {label(x, 222, i ? 'Wall' : 'Echo', i ? teal : warm)}
              {label(x, 303, i ? '16.67' : '10')}
            </>
          );
        })}
        {label(49, 303, '0')}
        {label(200, 330, 'Corrected time (µs)')}
      </>
    ),
  ),
  'face-datum': drawing(
    'Change the starting face',
    'Schematic of one plane in C-17. From A, 3 × 10 ÷ 2 gives 15 mm. From B, 25 − 15 gives 10 mm. The corresponding round trip from B takes 6⅔ µs.',
    246,
    () => plateView('opposite'),
  ),
  'echo-map': drawing(
    'A depth sample and a mapped area',
    'Schematic C-17-U1 map. The open ring fixes the insert location. The dot is one measurement at 15 mm depth. Only a scan over many positions supplies the 24 mm² outline.',
    223,
    () => (
      <>
        <g transform="translate(110 0)">
          {mappedArea(baselineAreaMm2)}
          {dot(15, 113, 5, warm)}
          {label(0, 26, 'C-17-U1')}
        </g>
        {line('M132 113H247', warm, 2)}
        {label(305, 98, 'One point')}
        {label(305, 134, '15 mm deep', warm)}
      </>
    ),
  ),
  'path-loss': drawing(
    'Two ways to lose the same path length',
    'Two schematic 20 mm sections. A 2 mm surface recess and a 2 mm internal gap each leave 18 mm of the same material along the ray. Ignore scattering and absorption in the gaps.',
    231,
    () =>
      pair((i) => (
        <>
          {label(0, 24, i ? 'Buried gap' : 'Surface recess')}
          {plate(-70, 55, 140, 120, teal)}
          {plate(-21, i ? 113 : 55, 42, 12, grey, 0)}
          <rect x="-20" y={i ? 114 : 55} width="40" height="10" fill={c.plot} />
          {arrow(0, 36, 0, 189, blue, 2.5)}
          {label(0, 214, '18 mm of solid')}
        </>
      )),
  ),
  'radiographic-inspection': drawing(
    'One projection combines two possible paths',
    'Each long strip is a detector. Two points 10 mm apart lie on a single ray at 0°. Turn the view by 30°. Their separation along the detector becomes 10 × sin 30° = 5 mm. The specimen stays fixed.',
    233,
    () => (
      <>
        {label(100, 24, 'View 1 · Same band', ink, 'middle', 15)}
        {label(300, 24, 'View 2 · Separate bands', ink, 'middle', 15)}
        {projectionView(0, 100, 113, 0.77)}
        {projectionView(30, 294, 113, 0.77)}
        {label(100, 213, '0° · 0 mm')}
        {label(262, 213, '30° · 5 mm')}
      </>
    ),
  ),
  'wire-image': drawing(
    'Which wire disappears?',
    'Teaching example on a 10 mm plate. The wire diameters are enlarged. The 0.2 mm wire is just visible in the image. The 0.1 mm wire is lost. This check alone cannot predict crack visibility.',
    250,
    () => (
      <>
        {pair((i) => (
          <>
            {label(0, 24, i ? 'Image' : 'Wires on part')}
            {plate(-80, 40, 160, 143, grey, 0.14)}
            {[0.4, 0.3, 0.2, 0.1].map((v, j) => (
              <g key={j}>
                {(!i || j !== 3) && (
                  <line
                    x1={-57 + 38 * j}
                    x2={-57 + 38 * j}
                    y1="56"
                    y2="167"
                    stroke={i ? ink : blue}
                    strokeWidth={v * 24}
                    opacity={i ? 0.9 - j * 0.29 : 1}
                  />
                )}
                {label(-57 + 38 * j, 204, v, i && j === 3 ? warm : ink)}
              </g>
            ))}
          </>
        ))}
        {label(200, 235, 'Wire diameter (mm)')}
      </>
    ),
  ),
  'ply-gaps': drawing(
    'Where does the material change?',
    'Four schematic sections through the same laminate design. Look for a split along a ply boundary, a gap at the insert, many small voids or a trapped foreign piece. A single echo cannot identify which is present.',
    330,
    () =>
      repeat(4, (i) => (
        <g transform={`translate(${102 + 196 * (i % 2)} ${Math.floor(i / 2) * 164})`}>
          {label(0, 24, ['Delamination', 'Disbond', 'Porosity', 'Inclusion'][i])}
          {repeat(4, (j) => plate(-81, 42 + j * 20, 162, 20, j % 2 ? blue : teal))}
          {plate(38, 42, 36, 80, grey, 0.66)}
          {i === 0 && line('M-70 82Q-32 66 25 82Q-32 96 -70 82Z', warm, 2, null, c.plot)}
          {i === 1 && line('M38 44Q21 82 38 119Z', warm, 2, null, c.plot)}
          {i === 2 &&
            [
              [-40, 55],
              [2, 72],
              [-14, 89],
              [-46, 105],
              [19, 110],
              [-64, 80],
            ].map(([x, y]) => <g key={x}>{dot(x, y, 5, warm, c.plot)}</g>)}
          {i === 3 && line('M-60 67L-22 56L9 79L-17 93L-48 86Z', warm, 2, null, warm)}
          {label(0, 148, ['Between plies', 'At the insert', 'Small voids', 'Foreign piece'][i])}
        </g>
      )),
  ),
  'compare-delamination-evidence': drawing(
    'Register the same region before and after load',
    'Schematic C-17 maps aligned on the insert ring. U1 precedes compression and U2 follows it. At one threshold the indicated area rises by 60 − 24 = 36 mm². The change in actual crack area is unknown.',
    221,
    () =>
      pair((i) => (
        <>
          {label(0, 24, i ? 'U2 · After' : 'U1 · Before')}
          {mappedArea(i ? postLoadAreaMm2 : baselineAreaMm2)}
        </>
      )),
  ),
  'section-link': drawing(
    'Put the cut back on the map',
    'Schematic of C-17. The dashed section line crosses one part of the 60 mm² indication. Section S1 confirms local separation there. The cut does not show the entire outline or when the layers came apart.',
    218,
    () => (
      <>
        <g transform="translate(100 0)">
          {label(0, 22, 'U2 · Map')}
          {mappedArea(postLoadAreaMm2, true)}
        </g>
        {label(299, 22, 'S1 · Section')}
        {repeat(4, (j) => plate(216, 52 + j * 27, 162, 27, j % 2 ? blue : teal))}
        {line('M259 106Q293 90 336 106Q293 116 259 106Z', warm, 3, null, c.plot)}
        {label(299, 201, 'Local gap', warm)}
      </>
    ),
  ),
};
