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
import { mountRelease, gravityAtHeight, cartCollision, oscillatorGain, tieForces, liftPower } from '../labs/models.js';

function Lift() {
  return (
    <>
      {path('M34 18H367', ink, 4)}
      {repeat(2, (i) => (
        <g transform={`translate(${i ? 286 : 91} ${i ? 105 : 201})`}>
          {path('M0 -24V' + (i ? -87 : -183), ink)}
          {path('M-35 0L-25 40H25L35 0ZM-35 0Q0 -48 35 0', blue, 2, undefined, blue)}
          {label(0, 26, '15 kg')}
          {label(0, i ? 158 : 62, i ? 'Finish' : 'Start')}
        </g>
      ))}
      {guide('M132 201H207M193 105H245')}
      {span(200, 105, 200, 201)}
      {label(211, 159, '2 m', ink, 'start')}
      {arrow(286, 81, 286, 29, teal, 4)}
      {arrow(286, 145, 286, 197, warm, 4)}
      {label(302, 54, '147 N', teal, 'start')}
      {label(302, 185, '147 N', warm, 'start')}
    </>
  );
}
function Rates() {
  return (
    <>
      {label(24, 22, 'Power (W)', ink, 'start')}
      {[4, 2].map((t, i) => {
        const power = liftPower(t, 100).useful;
        return (
          <g key={t} transform={`translate(${24 + 190 * i} 0)`}>
            {path('M0 38V208H160')}
            {bar(0, 208 - power, 40 * t, power, i ? teal : blue, 0.35)}
            {label(t * 20, 198 - power, power + ' W')}
            {label(t * 20, 177, '294 J')}
            {label(0, 230, '0')}
            {label(t * 40, 230, t)}
            {label(80, 255, 'Time (s)')}
          </g>
        );
      })}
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
          {label(x + 10, 122 - tension * 0.275, 'Tie · ' + tension.toFixed(1) + ' N', blue, 'start')}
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
function turn(rate) {
  // Both rotors turn for half a second. The arrowhead follows the tangent.
  const half = rate * 0.25,
    x = 64 * Math.sin(half),
    y = -64 * Math.cos(half);
  return (
    <>
      {path(`M${x} ${y}A64 64 0 0 0 ${-x} ${y}`, teal, 3)}
      {arrow(-x + 18 * Math.cos(half), y - 18 * Math.sin(half), -x, y, teal)}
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
          {turn(i ? 5 : 4)}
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
function Gravity() {
  return (
    <>
      <Chart
        xTicks={[0, 0.1, 0.2]}
        yTicks={[0.6, 0.7, 0.8, 0.9, 1]}
        yDomain={[0.6, 1]}
        yLabel="Gravity ÷ surface gravity"
        xLabel="Height ÷ Earth radius"
      >
        {(x, y) => (
          <>
            <Curve points={samples((h) => gravityAtHeight(h).exact, 0, 0.2)} px={x} py={y} />
            {path('M54 40L370 188', warm, 2, '7 4')}
            {[0.01, 0.1].map((h) => (
              <g key={h}>
                {dot(x(h), y(gravityAtHeight(h).exact), blue, 4)}
                {dot(x(h), y(gravityAtHeight(h).estimate), warm, 3, 'none')}
              </g>
            ))}
            {label(291, 68, 'Exact', blue)}
            {label(131, 157, 'Straight line', warm)}
          </>
        )}
      </Chart>
      {label(74, 255, 'Height ratio')}
      {label(203, 255, 'Exact', blue)}
      {label(321, 255, 'Estimate', warm)}
      {[0.01, 0.1].map((h, i) => (
        <g key={h} transform={`translate(0 ${281 + i * 25})`}>
          {label(74, 0, h)}
          {label(203, 0, gravityAtHeight(h).exact.toFixed(4), blue)}
          {label(321, 0, gravityAtHeight(h).estimate.toFixed(4), warm)}
        </g>
      ))}
    </>
  );
}
function Release() {
  return (
    <>
      <Chart
        xTicks={[0, 0.1, 0.2, 0.3, 0.4]}
        yTicks={[-1, -0.5, 0, 0.5, 1]}
        yDomain={[-1, 1]}
        xLabel="Time since release (s)"
        yLabel="Displacement (mm)"
      >
        {(x, y) => (
          <>
            {path('M54 114H370', ink, 1)}
            <Curve
              points={samples((t) => Math.exp(-0.1 * Math.sqrt(1000) * t) / Math.sqrt(0.99), 0, 0.4)}
              px={x}
              py={y}
              tone={ink}
              dash="4 5"
              width={1.5}
            />
            {[0.1, 0.5, 1].map((ratio, i) => (
              <Curve
                key={ratio}
                points={samples((t) => mountRelease(ratio, t), 0, 0.4, 160)}
                px={x}
                py={y}
                tone={[blue, teal, warm][i]}
                dash={i === 1 ? '8 3' : undefined}
              />
            ))}
            {label(297, 49, 'Envelope')}
            {label(336, 173, 'Rest · 0')}
          </>
        )}
      </Chart>
      {['0.10 · repeated swings', '0.50 · smaller overshoot', '1.00 · critical damping'].map((text, i) => (
        <g key={text} transform={`translate(0 ${254 + i * 25})`}>
          {path('M52 0H104', [blue, teal, warm][i], 3, i === 1 ? '8 3' : undefined)}
          {label(116, 5, text, ink, 'start')}
        </g>
      ))}
    </>
  );
}
export default {
  'gravity-height': [
    322,
    Gravity,
    'Gravity weakens more slowly than the straight line predicts',
    'At one hundredth of Earth’s radius above the surface the two marks almost coincide. At a tenth, the estimate is more than 3% low.',
  ],
  'damped-release': [
    324,
    Release,
    'Release the same mount from 1 mm',
    'The 2 kg mass on a 2,000 N/m spring starts at rest. Each number is a damping ratio. The dotted envelope touches the upper crests at 0.10. Only the critically damped curve here stays above zero throughout.',
  ],
  'lift-height': [
    278,
    Lift,
    'The bucket gains height',
    'At steady speed the rope pulls up with 15 × 9.8 = 147 N. Over 2 m the rope does +294 joules (J) of work. The 147 N weight does −294 J. The bucket gains height at unchanged speed.',
  ],
  'lift-rate': [
    268,
    Rates,
    'Equal energy in half the time',
    'Each shaded area gives power times time. Both are 294 J. Halving the width from 4 s to 2 s doubles the height from 73.5 W to 147 W.',
  ],
  'impulse-and-collisions': [
    240,
    Carts,
    'Two equal carts exchange velocities',
    'No kinetic energy is lost here. This is called an elastic collision. The first cart stops. Its 2 × 3 = 6 kg·m/s of momentum passes to the other cart. A dot without an arrow means zero velocity.',
  ],
  'unequal-carts': [
    240,
    () => <Carts mass={4} />,
    'Half the kinetic energy leaves the motion',
    'This pair has a heavier target and a less springy bumper than the last pair. With restitution 0.5 the 4 kg target carries all 6 kg·m/s at 1.5 m/s. Its kinetic energy is ½ × 4 × 1.5² = 4.5 J, half the starting energy.',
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
    'In half a second the rotors turn anticlockwise through 2 and 2.5 radians. The radii are schematic. With no outside torque, both arrangements carry 0.50 × 4 = 0.40 × 5 = 2 kg·m²/s of angular momentum.',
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
