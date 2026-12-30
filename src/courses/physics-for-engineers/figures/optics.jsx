import React from 'react';
import {
  blue,
  teal,
  warm,
  ink,
  label,
  path,
  guide,
  dot,
  arrow,
  span,
  bar,
  repeat,
  samples,
  linePath,
} from './parts.jsx';

function Paths() {
  // 180 and 270 drawing units correspond to one and one and a half wavelengths.
  return (
    <>
      {[
        [60, 85, 0],
        [186, 193, -36.87],
      ].map(([x, y, angle]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${angle})`}>
          {path('M0 -15L-13 -6H-22V6H-13L0 15Z', ink, 2, undefined, ink)}
          {path('M5 -7Q11 0 5 7', blue)}
        </g>
      ))}
      {span(60, 48, 150, 48)}
      {label(105, 29, 'Extra 0.34 m', warm)}
      {guide('M60 51V65M150 51V96')}
      {path('M70 85H150', warm, 4)}
      {arrow(150, 85, 330, 85, blue)}
      {arrow(186, 193, 330, 85, blue)}
      {label(225, 71, '1.02 m', blue)}
      {label(296, 166, '0.68 m', blue)}
      {path('M333 86V78Q333 67 348 67Q363 67 363 78V105Q363 117 348 117Q333 117 333 105Z', ink, 2, undefined, teal)}
      {path('M348 117V135M333 135H363', ink)}
      {label(343, 47, 'Mic')}
      {label(19, 120, 'In phase', ink, 'start')}
      {guide('M47 128L147 202')}
      {label(200, 237, '½ cycle apart · sum 0 Pa', teal)}
    </>
  );
}
function Slits() {
  return (
    <>
      {[4, 2].map((n, i) => {
        const half = n * 11,
          angle = Math.asin(1 / n),
          rise = 210 * Math.tan(angle);
        return (
          <g key={n} transform={`translate(0 ${i * 215})`}>
            {label(18, 22, i ? 'Narrow · a = 2λ' : 'Wide · a = 4λ', ink, 'start')}
            {repeat(3, (j) => path(`M${21 + 22 * j} 45V202`, blue, 1.6))}
            {path(`M105 38V${147 - half}M105 ${147 + half}V207`, ink, 8)}
            {span(84, 147 - half, 84, 147 + half)}
            {label(51, 152, 'a')}
            {path(`M105 147L315 ${147 - rise}V147Z`, blue, 0, undefined, blue, 0.1)}
            {guide('M105 147H380')}
            {path(`M105 147L315 ${147 - rise}`, warm, 2.4)}
            {path(`M187 147A82 82 0 0 0 ${105 + 82 * Math.cos(angle)} ${147 - 82 * Math.sin(angle)}`, teal, 2)}
            {label(260, 147 - 150 * Math.tan(angle / 2) + 4, i ? 'θ = 30°' : 'θ ≈ 14.5°', teal)}
            {label(307, 130 - rise, 'First dark', warm)}
            {label(295, 174, 'Straight ahead')}
          </g>
        );
      })}
    </>
  );
}
function Light() {
  return (
    <>
      {label(20, 22, 'Electric field E', blue, 'start')}
      {label(378, 22, 'Magnetic field B', teal, 'end')}
      {repeat(2, (i) => {
        const wavelength = i ? 96 : 144;
        const wave = (dx, dy) =>
          linePath(
            samples((t) => Math.sin(t * 2 * Math.PI), 0, i ? 3 : 2, 180).map(([n, a]) => [
              44 + n * wavelength + dx * a,
              dy * a,
            ]),
            (x) => x,
            (y) => y,
          );
        return (
          <g transform={`translate(0 ${124 + i * 194})`}>
            {label(22, -67, i ? 'Glass · index 1.50' : 'Vacuum', ink, 'start')}
            {span(44, -51, 44 + wavelength, -51)}
            {label(52 + wavelength, -45, i ? '⅔ length' : '1 wavelength', ink, 'start')}
            {arrow(24, 0, 383, 0, ink, 2)}
            {path(wave(-11, 20), teal, 2.6)}
            {path(wave(0, -36), blue, 2.6)}
            {arrow(44 + wavelength / 4, 0, 44 + wavelength / 4, -36, blue, 2)}
            {arrow(44 + wavelength / 4, 0, 44 + wavelength / 4 - 11, 20, teal, 2)}
            {label(337, 62, 'Travel →')}
          </g>
        );
      })}
    </>
  );
}
function Bands() {
  return (
    <>
      {bar(23, 43, 354, 47, teal, 0.18)}
      {bar(23, 225, 354, 39, blue, 0.18)}
      {label(193, 28, 'Upper band', teal)}
      {label(193, 251, 'Lower band', blue)}
      {span(43, 90, 43, 225)}
      {label(89, 145, 'Gap')}
      {label(89, 168, '1.5 eV')}
      {[1.91, 1.24].map((energy, i) => {
        const x = 143 + i * 124;
        return (
          <g key={x}>
            {arrow(x, 225, x, 225 - 90 * energy, i ? warm : teal, 4)}
            {label(x + 12, i ? 138 : 79, energy + ' eV', i ? warm : teal, 'start')}
            {label(x, 288, i ? '1,000 nm' : '650 nm')}
          </g>
        );
      })}
    </>
  );
}
export default {
  'path-difference': [
    256,
    Paths,
    'One wave travels half a wavelength further',
    'Both 500 Hz sources start together. At 340 m/s one wavelength is 0.68 m. The extra 0.34 m puts equal pressure swings half a cycle apart at the microphone. They cancel.',
  ],
  'slit-spread': [
    436,
    Slits,
    'A narrower slit spreads the bright region',
    'The spacing of incoming wavefronts is one wavelength λ. Measure θ from straight ahead to the first dark direction on one side. Halving slit width a doubles λ/a from ¼ to ½. The shading shows half the bright region. The other half mirrors it below the dashed line.',
  ],
  'light-wave': [
    400,
    Light,
    'Light keeps its frequency in glass',
    'The electric field swings up and down. The magnetic field swings at right angles, towards and away from you in this perspective view. Both are across the travel direction. Over the same distance two cycles in vacuum become three in glass. Field heights are schematic.',
  ],
  'band-gap': [
    304,
    Bands,
    'Can one photon cross the gap?',
    'Each arrow starts at the top of the lower band and shows the available energy. A 650 nm photon clears the 1.5 eV gap. At 1,000 nm the photon falls short. In this single-photon model two weak photons cannot combine to bridge it.',
  ],
};
