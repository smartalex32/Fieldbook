import React from 'react';
import { arrow, bar, blue, c, dot, guide, ink, label, path, repeat, span, teal, warm } from './parts.jsx';

export function Loop() {
  return (
    <>
      {repeat(2, (i) => (
        <g transform={'translate(' + (45 + 175 * i) + ' 15)'}>
          {bar(0, 6, 135, 16, ink, 0.16)}
          {bar(0, 9, 20 + 85 * i, 10, i ? warm : blue)}
          {bar(20 + 85 * i, 0, 6, 30, i ? warm : blue)}
          {label(67, 51, i ? 'Hot · 3 mm' : 'Cold · 1 mm')}
        </g>
      ))}
      {label(14, 101, 'Latch position (mm)', ink, 'start')}
      {path('M50 116V289H369')}
      {label(33, 145, 3)}
      {label(33, 272, 1)}
      {guide('M50 140H363M50 266H363')}
      {path('M50 266H237C276 266 267 140 305 140H363', warm, 4)}
      {path('M363 140H165C121 140 134 266 93 266H50', blue, 4)}
      {arrow(187, 266, 229, 266, warm)}
      {arrow(221, 140, 175, 140, blue)}
      {label(196, 121, 'Cooling', blue)}
      {label(313, 254, 'Heating', warm)}
      {span(133, 200, 267, 200)}
      {label(200, 188, 'Hysteresis')}
      {path('M206 215V291', ink, 2, '4 4')}
      {repeat(5, (i) => (
        <>
          {path('M' + (50 + 78 * i) + ' 289v6')}
          {label(50 + 78 * i, 315, 20 + 10 * i)}
        </>
      ))}
      {label(206, 338, '↑ Enclosure · 40 °C')}
      {label(206, 366, 'Alloy temperature (°C)')}
    </>
  );
}
function Charge() {
  return (
    <>
      {repeat(2, (i) => (
        <g transform={'translate(' + (12 + 194 * i) + ' 0)'}>
          {label(84, 24, i ? 'Held squeeze' : 'Unloaded')}
          {bar(6, 78 + i * 10, 92, 77 - i * 20, teal, 0.19)}
          {repeat(2, (j) => (
            <>
              {bar(4, 70 + i * 10 + j * (85 - i * 20), 96, 8, ink)}
              {path('M100 ' + (74 + i * 10 + j * (85 - i * 20)) + 'H148V117')}
              {i === 1 && repeat(4, (k) => label(17 + 23 * k, 106 + j * 33, j ? '−' : '+', blue))}
            </>
          ))}
          {dot(148, 117, ink, 23, c.plot)}
          {arrow(148, 127, i ? 161 : 135, 107, blue, 2)}
          {label(148, 181, 'Meter')}
          {i === 1 && (
            <>
              {arrow(52, 35, 52, 77, warm)}
              {arrow(52, 199, 52, 155, warm)}
            </>
          )}
        </g>
      ))}
      {label(200, 228, 'Charge leaks through the meter')}
      {path('M40 248V362H367')}
      {label(34, 349, '0', ink, 'end')}
      {path('M40 345H116V258C143 311 194 345 361 345', blue, 4)}
      {label(97, 249, 'Signal')}
      {arrow(121, 278, 346, 278, warm, 2)}
      {label(252, 263, 'Force held', warm)}
      {label(115, 387, 'Squeeze starts')}
      {label(320, 387, 'Time →')}
    </>
  );
}
function Rings() {
  return (
    <>
      {span(32, 34, 368, 34)}
      {label(200, 23, 'One wavelength')}
      {path('M32 93C88 35 144 35 200 93S312 151 368 93', blue, 3)}
      {repeat(20, (i) =>
        path('M' + (55 + 33.6 * (i % 10)) + ' ' + (151 + 34 * Math.floor(i / 10)) + 'a12 12 0 1 0 5 7', teal, 3),
      )}
      {label(200, 228, 'Conducting loops with gaps', teal)}
      {label(22, 262, 'Response', ink, 'start')}
      {path('M38 276V350H363')}
      {path('M39 343C190 343 151 262 200 262S211 343 362 343', warm, 3)}
      {label(303, 275, 'Resonance', warm)}
      {label(200, 376, 'Frequency →')}
    </>
  );
}
function Heat() {
  return (
    <>
      {label(47, 27, 'Hot', warm)}
      {label(352, 27, 'Cold', blue)}
      {bar(25, 42, 16, 246, warm)}
      {bar(359, 42, 16, 246, blue)}
      {path(
        'M42 98L99 78L164 115L211 91L261 110L308 77L358 96M99 78L110 163L62 212L42 212M308 77L289 179L336 231L359 231M62 212L127 272L228 260L336 231',
        teal,
        9,
      )}
      {label(199, 57, 'Along solid struts', teal)}
      {arrow(162, 115, 211, 91, ink, 2)}
      {path('M109 152L158 120L196 253L234 113', blue, 2)}
      {arrow(234, 113, 292, 158, blue, 2)}
      {dot(158, 120, blue)}
      {dot(196, 253, blue)}
      {label(200, 150, 'Gas hits walls', blue)}
      {path('M42 200q10 -19 20 0t20 0' + 'q10 -19 20 0t20 0'.repeat(6), warm, 3)}
      {arrow(322, 200, 358, 200, warm)}
      {label(200, 231, 'Radiation', warm)}
      {label(200, 315, 'Three routes across a pore')}
    </>
  );
}
function Drops() {
  return (
    <>
      {label(98, 30, 'Spreads')}
      {label(300, 30, 'Beads')}
      {bar(17, 174, 366, 12, ink, 0.4)}
      {path('M24 174Q98 130 172 174Z', blue, 3, undefined, blue, 0.22)}
      {path('M250 174A58 58 0 1 1 350 174Z', blue, 3, undefined, blue, 0.22)}
      {path('M24 174L134 109M250 174L209 104', ink, 2, '5 4')}
      {path('M74 174A50 50 0 0 0 67 149M284 174A34 34 0 0 0 233 145', warm, 3)}
      {label(96, 215, 'Small angle', warm)}
      {label(300, 215, 'Large angle', warm)}
      {label(200, 247, 'Measured inside the water')}
    </>
  );
}
export default {
  'piezo-charge': [
    405,
    Charge,
    'Why a steady squeeze fades from view',
    'Metal plates collect opposite charges on the crystal faces. In this example the signal jumps when the force changes. Charge then leaks away through the measuring circuit even though the force stays on.',
  ],
  'loop-array': [
    396,
    Rings,
    'Many loops fit in one wave',
    'Ten example cells span a wavelength. Each is small enough for the wave to respond to the array as a whole. The response peaks near the resonance of the loops.',
  ],
  'heat-routes': [
    334,
    Heat,
    'Follow the heat across an aerogel',
    'Heat can travel along the thin solid network, through collisions in the gas or by radiation across the pore. The zigzag shows gas molecules meeting the pore walls.',
  ],
  'contact-angle': [
    266,
    Drops,
    'Read the angle at the edge of a drop',
    'The dashed line follows the water surface where it meets the glass. Measure from the glass to this line through the liquid. A smaller angle means more spreading.',
  ],
};
