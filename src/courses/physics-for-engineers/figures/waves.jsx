import React from 'react';
import {
  blue,
  teal,
  warm,
  ink,
  repeat,
  label,
  path,
  dot,
  arrow,
  span,
  guide,
  bar,
  Chart,
  Curve,
  samples,
  linePath,
} from './parts.jsx';
import { pipeModes } from '../labs/models.js';

function Wave() {
  const seconds = 1,
    shift = 120;
  return (
    <>
      {repeat(2, (i) => {
        const crest = 100 + i * shift,
          level = (x) => 88 - 27 * Math.cos(((x - crest) * Math.PI) / 120);
        return (
          <g transform={`translate(0 ${i * 128})`}>
            {label(30, 26, i * seconds + ' s')}
            {guide('M100 47V120')}
            {path(
              linePath(
                samples(level, 18, 382),
                (x) => x,
                (y) => y,
              ),
              blue,
              3,
            )}
            {dot(100, level(100), warm, 7)}
            {dot(crest, 61, teal, 11, 'none')}
            {label(crest, 40, 'Crest', teal)}
            {i === 1 && (
              <>
                {span(100, 14, crest, 14)}
                {label(crest + 18, 20, (0.6 * seconds).toFixed(2) + ' m', ink, 'start')}
              </>
            )}
            {label(36, 53, 'Cork', warm)}
          </g>
        );
      })}
    </>
  );
}
function Probes() {
  return (
    <>
      {repeat(2, (i) => {
        const crest = 128 + i * 72;
        const y = (x) => 98 - 30 * Math.cos(((x - crest) * Math.PI) / 144);
        return (
          <g transform={`translate(0 ${i * 158})`}>
            {label(14, 24, i ? '0.5 s' : '0 s', ink, 'start')}
            {label(124, 24, 'Probe 1', warm)}
            {label(206, 24, 'Probe 2', warm)}
            {guide(i ? 'M128 33V132M200 54V132' : 'M128 54V132M200 33V132')}
            {path(
              linePath(
                samples(y, 16, 382),
                (x) => x,
                (v) => v,
              ),
              blue,
              3,
            )}
            {dot(128, y(128), warm, 5)}
            {dot(200, y(200), warm, 5)}
            {dot(crest, y(crest), teal, 10, 'none')}
            {label(crest, 48, 'Crest', teal)}
            {span(128, 142, 200, 142)}
            {label(216, 147, '0.30 m · ¼ cycle', ink, 'start')}
          </g>
        );
      })}
    </>
  );
}
function Pulse() {
  return (
    <>
      {[2, -1, 1].map((v, i) => (
        <g key={v} transform={`translate(0 ${65 * i + 59})`}>
          {guide('M136 0H376')}
          {path(`M136 0H194L256 ${-22 * v}L318 0H376`, [blue, warm, teal][i], 3)}
          {label(68, 4, ['Rise +2 cm', 'Dip −1 cm', 'Sum +1 cm'][i])}
        </g>
      ))}
    </>
  );
}
function Scales() {
  return (
    <>
      {repeat(2, (i) => (
        <g transform={`translate(0 ${122 * i})`}>
          {label(16, 23, i ? 'One probe' : 'One instant', ink, 'start')}
          {span(69, 41, 331, 41)}
          {label(200, 26, i ? '2 s' : '1.2 m')}
          {path(
            linePath(
              samples((t) => Math.cos(t * 2 * Math.PI), -0.18, 1.18),
              (x) => 69 + 262 * x,
              (y) => 86 - 25 * y,
            ),
            i ? teal : blue,
            3,
          )}
          {dot(69, 61, ink, 3)}
          {dot(331, 61, ink, 3)}
        </g>
      ))}
    </>
  );
}
function Sum() {
  return (
    <>
      {repeat(2, (i) => (
        <g transform={`translate(0 ${116 * i})`}>
          {label(18, 25, i ? '180° apart' : 'In phase', ink, 'start')}
          {label(380, 25, i ? 'Sum · 0 Pa' : 'Sum · 4 Pa', teal, 'end')}
          {[1, i ? -1 : 1, i ? 0 : 2].map((a, j) => (
            <g key={j}>
              {path(
                linePath(
                  samples((t) => a * Math.sin(2 * Math.PI * t), 0, 1),
                  (x) => 20 + 360 * x,
                  (y) => 70 - 18 * y,
                ),
                [blue, warm, teal][j],
                j === 2 ? 3 : 2.5,
                j === 1 ? '7 6' : undefined,
              )}
            </g>
          ))}
        </g>
      ))}
    </>
  );
}
export function Modes({ length = 0.85, closed = false }) {
  const width = (350 * length) / 1.7;
  return (
    <>
      {pipeModes(length, closed).map(({ frequency, nodes, amplitude }, i) => (
        <g key={i} transform={`translate(24 ${i * 115})`}>
          {label(0, 25, 'Mode ' + (i + 1), ink, 'start')}
          {label(350, 25, Number(frequency.toFixed(2)) + ' Hz', blue, 'end')}
          {path(`M0 39H${width}M0 108H${width}`, ink, 3)}
          {closed && path(`M${width} 39V108`, ink, 6)}
          {guide(`M0 74H${width}`)}
          {path(
            linePath(
              samples(amplitude, 0, 1),
              (x) => width * x,
              (y) => 74 - 28 * y,
            ),
            blue,
            3,
          )}
          {nodes.map((n) => (
            <g key={n}>{dot(width * n, 74, warm, 4)}</g>
          ))}
        </g>
      ))}
      {label(24, 258, 'Open', ink, 'start')}
      {label(Math.min(368, 24 + width), 258, closed ? 'Closed' : 'Open')}
      {label(200, 288, 'Dots · pressure nodes', warm)}
    </>
  );
}
function Shell() {
  return (
    <>
      {dot(147, 115, blue, 92, 'none')}
      {dot(147, 115, teal, 46, 'none')}
      {dot(147, 115, warm, 7)}
      {arrow(147, 115, 147, 69, teal, 1.8, true)}
      {label(110, 69, '4 m', teal)}
      {arrow(147, 115, 239, 115, blue, 1.8, true)}
      {label(261, 120, '8 m', blue, 'start')}
      {label(261, 148, '4 × area', blue, 'start')}
      {label(261, 176, '¼ intensity', blue, 'start')}
      {label(147, 144, 'Source')}
    </>
  );
}
function Gap() {
  return (
    <>
      {repeat(2, (i) => (
        <g transform={`translate(0 ${110 * i})`}>
          {label(20, 25, i ? 'Approaching · 20 m/s' : 'Stationary source', ink, 'start')}
          {dot(40, 70, warm, 8)}
          {i === 1 && arrow(50, 70, 80, 70, warm)}
          {repeat(4, (j) => path(`M${104 + j * (85 - 5 * i)} 39q11 30 0 60`, i ? teal : blue, 2.5))}
          {span(109, 70, 194 - 5 * i, 70)}
          {label(151, 54, i ? '0.64 m' : '0.68 m')}
        </g>
      ))}
    </>
  );
}
function Field() {
  return (
    <>
      {repeat(2, (i) => (
        <g transform={`translate(0 ${105 * i})`}>
          {arrow(70, 33, 332, 33, teal)}
          {label(201, 23, 'Field · 3 N/C', teal)}
          {arrow(200, 76, i ? 94 : 306, 76, blue, 4)}
          {dot(200, 76, warm, 9)}
          {label(i ? 280 : 120, 81, i ? '−2 μC' : '+2 μC')}
          {label(i ? 60 : 340, 81, '6 μN', blue)}
        </g>
      ))}
    </>
  );
}
function Glass() {
  const a = 158,
    b = a + 90 * Math.tan(Math.asin(Math.SQRT1_2 / 1.5));
  return (
    <>
      {bar(12, 86, 376, 90, teal, 0.19)}
      {path('M12 86H388M12 176H388', teal)}
      {guide(`M158 8V181M${b} 94V253M158 86L317 245`)}
      {arrow(87, 15, a, 86)}
      {arrow(a, 86, b, 176)}
      {arrow(b, 176, b + 70, 246)}
      {path(
        `M158 51A35 35 0 0 0 133.25 61.25M158 132A46 46 0 0 0 179.68 126.57M${b} 211a35 35 0 0 0 24.75 -10.25`,
        warm,
      )}
      {label(133, 35, '45°')}
      {label(123, 143, '28.1°')}
      {label(230, 242, '45°')}
      {label(176, 20, 'Normal', ink, 'start')}
      {label(332, 59, 'Air')}
      {label(332, 139, 'Glass')}
      {label(354, 218, 'Air')}
    </>
  );
}
function Lens() {
  return (
    <>
      {guide('M12 108H389')}
      {path('M263 21Q240 108 263 195Q286 108 263 21Z', teal, 2, undefined, teal)}
      {arrow(53, 108, 53, 56, ink, 4)}
      {arrow(368, 108, 368, 134, ink, 4)}
      {path('M53 56H263L368 134', blue, 3)}
      {path('M53 56L368 134', warm, 2, '6 3')}
      {dot(333, 108, blue, 4)}
      {label(352, 90, 'Focus')}
      {label(53, 40, 'Object')}
      {label(352, 161, 'Image')}
      {span(53, 178, 262, 178)}
      {label(143, 166, '30 cm')}
      {span(263, 201, 368, 201)}
      {label(325, 191, '15 cm')}
    </>
  );
}
function Packet() {
  return (
    <>
      {repeat(2, (i) => (
        <g transform={`translate(0 ${95 * i})`}>
          {repeat(i + 1, (j) =>
            path(
              linePath(
                samples((x) => Math.sin(2 * Math.PI * x), 0, 1),
                (x) => 22 + 104 * j + 94 * x,
                (y) => 69 - 22 * y,
              ),
              warm,
              3,
            ),
          )}
          {label(307, 75, i ? '2 photons · 3.81 eV' : '1 photon · 1.91 eV')}
        </g>
      ))}
      {span(22, 34, 116, 34)}
      {label(69, 23, '650 nm')}
      {label(200, 217, 'Equal energy per photon')}
    </>
  );
}
function Clock() {
  return (
    <Chart
      xTicks={[0, 0.2, 0.4, 0.6, 0.8]}
      yDomain={[1, 1.75]}
      yTicks={[1, 1.25, 1.5, 1.75]}
      xLabel="Speed / speed of light"
      yLabel="Observer time / clock time"
    >
      {(x, y) => (
        <>
          <Curve px={x} py={y} points={samples((v) => 1 / Math.sqrt(1 - v * v), 0, 0.8)} />
          {dot(x(0.6), y(1.25))}
          {path('M269 112L286 132', blue, 1.5)}
          {dot(x(0), y(1))}
          {label(251, 108, '1.25', blue)}
        </>
      )}
    </Chart>
  );
}
export default {
  'cork-track': [
    264,
    Wave,
    'Follow the ring and the cork',
    'In one second the ring follows the crest 0.60 m to the right. The solid cork moves down at the same horizontal position. This sketch leaves out sideways water motion.',
  ],
  'pulse-meet': [
    222,
    Pulse,
    'Add the heights at one place',
    'A 2 cm rise meets a 1 cm dip. In this linear example the combined height at the centre is 2 − 1 = 1 cm above rest.',
  ],
  'wave-scales': [
    248,
    Scales,
    'Measure one repeat in space and time',
    'A snapshot gives 1.2 m between crests. A fixed probe sees one crest every 1/0.5 = 2 s. The pattern moves 1.2/2 = 0.6 m/s. Vertical scale shows relative height.',
  ],
  'waves-and-phase': [
    320,
    Probes,
    'Follow a crest to the next probe position',
    'The crest moves 0.6 × 0.5 = 0.30 m in half a second. Two probes this far apart sample 0.30/1.2 = ¼ of a turn, or 90°, apart.',
  ],
  'signed-sum': [
    238,
    Sum,
    'Two 2 Pa waves, two different sums',
    'The solid and dashed inputs coincide in the upper trace, giving a 4 Pa peak. Half a turn apart, their sum stays on the zero line. Each row spans one cycle.',
  ],
  'interference-and-modes': [
    302,
    Modes,
    'Two ways for pressure to vary along a 0.85 m pipe',
    'At 340 m/s the first mode fits half a wavelength and gives 340/1.70 = 200 Hz. The next fits a full wave at 400 Hz and adds a pressure node in the middle.',
  ],
  'sound-shell': [
    230,
    Shell,
    'Power spreads over a sphere',
    'These circles cut through spherical fronts. Doubling the radius quadruples the area. The intensity ratio is ¼, a change of 10 log₁₀(¼) = −6.02 dB before absorption.',
  ],
  'crest-gap': [
    223,
    Gap,
    'Motion shortens the gap ahead',
    'At 500 Hz the fronts normally travel 340/500 = 0.68 m between emissions. A source moving at 20 m/s advances 0.04 m each time. The gap ahead falls to 0.64 m.',
  ],
  'field-pull': [
    212,
    Field,
    'Change the sign of the charge',
    'In the same electric field, 2 microcoulombs times 3 newtons per coulomb gives 6 micronewtons. The negative charge feels a force against the field.',
  ],
  'fields-light-and-optics': [
    264,
    Glass,
    'A parallel window shifts the ray sideways',
    'Measure from the vertical dashed normals. The ray bends from 45° to 28.1° inside the glass and back to 45° in air. The diagonal guide shows the path without glass.',
  ],
  'lens-cross': [
    224,
    Lens,
    'The image tip is below the axis',
    'For a thin lens of focal length 10 cm, the parallel ray turns through the focus. It meets the straight central ray at 1/(1/10 − 1/30) = 15 cm beyond the lens.',
  ],
  'red-packet': [
    236,
    Packet,
    'Count equal packets at the same wavelength',
    'Each 650 nm photon carries about 3.06 × 10⁻¹⁹ J, or 1.91 electronvolts (eV). Double the unrounded energy (about 1.90745 eV) to get 3.81 eV for two photons. The waves indicate wavelength only.',
  ],
  'clock-ratio': [
    240,
    Clock,
    'Compare elapsed times',
    'At rest the two times agree. At 60% of light speed the observer measures 1/√(1 − 0.6²) = 1.25 s for every second on the moving clock.',
  ],
};
