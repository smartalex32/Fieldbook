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
  cart,
  Curve,
  samples,
} from './parts.jsx';
import { cartCollision, oscillatorGain, tieForces, liftPower } from '../labs/models.js';

function Lift() {
  return (
    <>
      {path('M35 24H260M135 24V62', ink, 4)}
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(135 ${62 + 114 * i})`}>
          {path('M-33 0L-24 40H24L33 0ZM-33 0Q0 -48 33 0', blue, 2, i ? '5 3' : undefined, blue)}
          {label(0, 25, i ? 'Start' : '15 kg')}
        </g>
      ))}
      {guide('M170 62H295M170 176H295')}
      {span(282, 62, 282, 176)}
      {label(296, 125, '2 m', ink, 'start')}
      {arrow(59, 178, 59, 74, warm)}
      {label(59, 59, '147 N', warm)}
    </>
  );
}
function Rates() {
  return (
    <>
      {[4, 2].map((t, i) => (
        <g key={t} transform={`translate(${24 + 190 * i} 0)`}>
          {path('M0 24V174H160')}
          {bar(0, 174 - liftPower(t, 100).useful, 40 * t, liftPower(t, 100).useful, i ? teal : blue, 0.35)}
          {label(t * 20, 153, liftPower(t, 100).useful + ' W')}
          {label(t * 20, 198, t + ' s')}
        </g>
      ))}
    </>
  );
}
function Carts({ mass = 2 }) {
  const result = cartCollision(2, mass, 3, mass === 2 ? 1 : 0.5);
  return (
    <>
      {[
        [3, 0],
        [result.incomingAfter, result.targetAfter],
      ].map((row, i) => (
        <g key={i} transform={`translate(0 ${i * 118})`}>
          {label(12, 23, i ? 'After' : 'Before', ink, 'start')}
          {path('M18 107H382')}
          {row.map((v, j) => (
            <g key={j} transform={`translate(${108 + 156 * j} 0)`}>
              {cart(0, 107, j ? mass : 2, j ? teal : blue)}
              {arrow(0, 40, v * 32, 40, j ? teal : blue)}
              {label(32, 25, v + ' m/s')}
              {dot(0, 40, j ? teal : blue, 2)}
            </g>
          ))}
        </g>
      ))}
    </>
  );
}
function Door() {
  return (
    <>
      {repeat(2, (i) => (
        <g transform={`translate(0 ${112 * i})`}>
          {path('M55 79H343V90H55Z', ink, 2, undefined, ink)}
          {dot(55, 84, ink, 7)}
          {arrow(i ? 311 : 87, 79, i ? 311 : 87, 25, blue)}
          {label(i ? 271 : 127, 38, '10 N', blue)}
          {label(53, 109, 'Hinge')}
          {label(214, 68, i ? '0.8 m · 8 N·m' : '0.1 m · 1 N·m')}
        </g>
      ))}
    </>
  );
}
function Decay() {
  const k = Math.log(2) / (2 * Math.PI);
  return (
    <Chart
      xTicks={[0, 1, 2]}
      yTicks={[-8, -4, 0, 4, 8]}
      yDomain={[-8, 8]}
      xLabel="Cycles since release"
      yLabel="Offset (mm)"
    >
      {(x, y) => (
        <>
          {path('M54 114H370', ink, 1)}
          <Curve
            px={x}
            py={y}
            points={samples(
              (t) => 2 ** (3 - t) * (Math.cos(2 * Math.PI * t) + k * Math.sin(2 * Math.PI * t)),
              0,
              2,
              140,
            )}
          />
          {repeat(3, (i) => dot(x(i), y(8 / 2 ** i)))}
        </>
      )}
    </Chart>
  );
}
export function Arm({ distance }) {
  const { tension, pivot } = tieForces(distance || 0.4),
    x = 58 + distance * 224;
  return (
    <>
      {path('M58 134H338', ink, 8)}
      {dot(58, 134, ink, 7, 'var(--plot)')}
      {!distance && guide('M338 50V119')}
      {arrow(338, 134, 338, 134 + 32 * 0.55, warm)}
      {label(338, 177, '32 N', warm)}
      {distance ? (
        <>
          {arrow(x, 134, x, 134 - tension * 0.55, blue)}
          {arrow(58, 134, 58, 134 - pivot * 0.55, teal)}
          {label(20, 25, 'Tie', blue, 'start')}
          {label(20, 48, tension.toFixed(1) + ' N', blue, 'start')}
          {label(70, 207, 'Pin ' + Math.abs(pivot).toFixed(1) + ' N ↓', teal, 'start')}
          {path(`M58 116H${x - 3}M58 110V122`, ink, 1.5)}
          {label(140, 174, 'Tie at ' + distance.toFixed(2) + ' m')}
        </>
      ) : (
        <>
          {span(58, 72, 338, 72)}
          {guide('M58 72V133')}
          {label(198, 56, '1.25 m')}
          {label(62, 170, 'Pivot')}
          {label(220, 207, '40 N·m clockwise', warm)}
        </>
      )}
    </>
  );
}
function Spin() {
  return (
    <>
      {repeat(2, (i) => (
        <g transform={`translate(${100 + i * 200} 98)`}>
          {dot(0, 0, ink, 78, 'none')}
          {path('M-69 0H69', ink, 5)}
          {dot(0, 0, ink)}
          {[-1, 1].map((sign) => (
            <g key={sign}>{dot(sign * (i ? 38 : 62), 0, blue, 12)}</g>
          ))}
          {path('M-56 -30A64 64 0 0 1 56 -30', teal, 3)}
          {arrow(56, -30, 61, -17, teal)}
          {label(0, 42, (i ? 5 : 4) + ' rad/s')}
          {label(0, 104, (i ? '0.40' : '0.50') + ' kg·m²')}
        </g>
      ))}
    </>
  );
}
function Radial() {
  return (
    <>
      {dot(200, 119, ink, 94, 'none')}
      {dot(200, 119, teal, 15)}
      {guide('M106 119H200V25')}
      {arrow(106, 119, 170, 119)}
      {arrow(200, 25, 200, 89)}
      {dot(106, 119, warm, 8)}
      {dot(200, 25, warm, 8)}
      {label(42, 123, 'Body')}
      {label(256, 25, 'Body')}
      {label(136, 105, 'Pull', blue)}
      {label(169, 66, 'Pull', blue)}
      {label(244, 148, 'Centre')}
    </>
  );
}
function Spring() {
  return (
    <>
      {repeat(2, (i) => (
        <g transform={`translate(${96 + i * 208} 0)`}>
          {path('M-70 19H70', ink, 6)}
          <g transform={`scale(1 ${i ? 1.5 : 1}) translate(0 ${i ? -6 : 0})`}>
            {path('M0 19V30L18 36L-18 48L18 60L-18 72L18 84L0 90V100', blue, 3)}
          </g>
          {path(`M-40 ${100 + i * 41}h80v20h-80Z`, ink, 2, undefined, ink)}
          {i === 1 && arrow(0, 161, 0, 197, warm)}
          {label(0, 220, i ? '2 N applied' : 'At rest')}
        </g>
      ))}
      {guide('M138 100H356M188 141H263')}
      {span(189, 100, 189, 141)}
      {label(204, 126, '1 mm', ink, 'start')}
    </>
  );
}
function Bend() {
  const gain = oscillatorGain(5, 0.1, 5);
  return (
    <>
      {repeat(2, (i) => (
        <g transform={`translate(0 ${i * 90})`}>
          {label(36, 38, i ? 'Matched drive · 5 mm peak' : 'Steady push · 1 mm', ink, 'start')}
          {bar(36, 53, 60 * (i ? gain : 1), 24, i ? blue : teal)}
        </g>
      ))}
      {guide('M96 50V95M96 138V184')}
    </>
  );
}
export default {
  'lift-height': [
    235,
    Lift,
    'The bucket gains height',
    'At steady speed the rope pulls up with 15 × 9.8 = 147 N. Moving the bucket up 2 m transfers 147 × 2 = 294 joules (J).',
  ],
  'lift-rate': [
    215,
    Rates,
    'Equal energy in half the time',
    'Each shaded area gives power times time. Both are 294 J. Halving the width from 4 s to 2 s doubles the height from 73.5 W to 147 W.',
  ],
  'impulse-and-collisions': [
    240,
    Carts,
    'Two equal carts exchange velocities',
    'In this elastic collision the first cart stops. Its 2 × 3 = 6 kg·m/s of momentum passes to the other cart. A dot without an arrow means zero velocity.',
  ],
  'unequal-carts': [
    240,
    () => <Carts mass={4} />,
    'A heavier target moves more slowly',
    'With restitution 0.5 the 4 kg target carries all 6 kg·m/s at 1.5 m/s. Its kinetic energy is ½ × 4 × 1.5² = 4.5 J, half the starting energy.',
  ],
  'door-sweep': [
    234,
    Door,
    'Pull at right angles to the door',
    'Seen from above, the same 10 N pull acts eight times as far from the hinge in the second trial. The turning effect rises from 1 to 8 newton-metres (N·m).',
  ],
  'mount-decay': [
    240,
    Decay,
    'Count the peaks on the same side',
    'In this example damping halves each positive peak. The mount starts 8 mm from rest, reaches 4 mm after one cycle and 2 mm after two.',
  ],
  'rigid-body-rotation': [
    225,
    Arm,
    'Measure across to the load line',
    'The vertical load line lies 1.25 m from the pin. The load supplies 32 × 1.25 = 40 N·m clockwise, so its signed torque is −40 N·m.',
  ],
  'tie-balance': [
    240,
    () => <Arm distance={0.4} />,
    'Balance the turns and the forces',
    'The tie pulls up with 40/0.40 = 100 N. The pin pushes down with 100 − 32 = 68 N to keep the arm from rising.',
  ],
  'spin-rig': [
    220,
    Spin,
    'Slide the weights towards the axis',
    'The radii are schematic. With no outside torque, both arrangements carry 0.50 × 4 = 0.40 × 5 = 2 kg·m²/s of angular momentum.',
  ],
  'radial-torque': [
    230,
    Radial,
    'The pull points through the centre',
    'At either position on this circular orbit, the perpendicular distance from the centre to the force line is zero. Gravity bends the path but produces zero torque about the centre.',
  ],
  'spring-sag': [
    235,
    Spring,
    'A steady pull stretches a spring',
    'The spring needs 2,000 N for each metre of stretch. A 2 N force moves the face by 2/2,000 = 0.001 m, or 1 mm. The movement is enlarged.',
  ],
  'resonant-bend': [
    202,
    Bend,
    'Compare the peak with the steady bend',
    'At the natural frequency and damping ratio 0.10, gain is 1/(2 × 0.10) = 5. A repeated force of peak size 2 N gives 5 mm of motion to either side of rest.',
  ],
};
