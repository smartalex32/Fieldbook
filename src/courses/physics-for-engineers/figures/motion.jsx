import React from 'react';
import { projectile, crateForces } from '../labs/models.js';
import {
  c,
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
  cart,
} from './parts.jsx';

function Bank() {
  return (
    <>
      {path('M12 52H99L159 176H384V204H12Z', teal, 2, undefined, teal)}
      {path('M115 85H384V176H159Z', blue, 2, undefined, blue)}
      {path('M46 42H90V119H169', ink, 9)}
      {path('M46 42H90V119H169', c.plot, 5)}
      {label(48, 27, 'Pump')}
      {label(114, 151, 'Intake')}
      {path('M146 144L169 120')}
      {path('M278 34V170', ink)}
      {dot(278, 176, warm, 7)}
      {label(290, 201, 'Probe · 0 m')}
      {label(200, 74, 'Surface · 0.80 m', blue)}
      {guide('M171 119H372')}
      {span(240, 119, 240, 176)}
      {label(212, 153, '0.50 m', ink, 'end')}
      {span(357, 85, 357, 119)}
      {label(342, 108, '0.30 m', ink, 'end')}
    </>
  );
}
function Rulers() {
  return (
    <>
      {bar(16, 49, 368, 144, blue, 0.13)}
      {path('M16 49H384', blue)}
      {label(200, 32, 'Water surface', blue)}
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${90 + i * 220} 49)`}>
          {path(`M-9 0H9V${144 - i * 36}H-9Z`, ink, 2, undefined, ink)}
          {repeat(9 - i * 2, (k) => path(`M-9 ${18 * k}h${k % 2 ? 9 : 18}`, ink, 1.5))}
          {label(i ? 17 : -17, -8, i ? '0.60 m' : '0.80 m', blue, i ? 'start' : 'end')}
          {label(0, 171 - i * 36, i ? 'Bank zero' : 'Probe zero')}
        </g>
      ))}
      {guide('M103 193H240M154 157H294')}
      {span(195, 157, 195, 193)}
      {label(209, 181, '0.20 m', warm, 'start')}
    </>
  );
}
function Plate() {
  return (
    <>
      {path('M98 38H302V174H98Z', blue, 2, undefined, blue)}
      {repeat(5, (i) => path(`M${132 + 34 * i} 38v136`, blue, 1.4))}
      {repeat(3, (i) => path(`M98 ${72 + 34 * i}h204`, blue, 1.4))}
      {bar(98, 38, 34, 34, warm)}
      {span(98, 190, 302, 190)}
      {label(200, 214, '60 mm')}
      {span(82, 38, 82, 174)}
      {label(70, 111, '40 mm', ink, 'end')}
      {label(115, 24, '10 mm × 10 mm', warm)}
      {label(346, 111, '24 cm²')}
    </>
  );
}
function Pressure() {
  return (
    <>
      {bar(16, 42, 174, 135, blue, 0.1)}
      {path('M190 30H207V189H190Z', ink, 2, undefined, ink)}
      {repeat(5, (i) => arrow(96, 53 + i * 28, 189, 53 + i * 28))}
      {label(100, 27, '12 kPa extra', blue)}
      {arrow(207, 109, 354, 109, warm, 5)}
      {label(285, 92, '28.8 N', warm)}
      {label(200, 213, 'Cover seen edge on')}
    </>
  );
}
function Components() {
  return (
    <>
      {guide('M104 204V15M76 204H322M104 44H224')}
      {arrow(104, 204, 224, 204, teal)}
      {arrow(224, 204, 224, 44, teal)}
      {arrow(104, 204, 224, 44, blue, 4)}
      {path('M149 204A45 45 0 0 0 131 168', warm)}
      {label(175, 184, '53.1°', warm)}
      {label(164, 228, '3 m/s right', teal)}
      {label(241, 114, '4 m/s up', teal, 'start')}
      {label(131, 101, '5 m/s', blue)}
      {dot(104, 204, ink, 3)}
    </>
  );
}
function Slope() {
  return (
    <>
      <Chart xTicks={[0, 1, 2]} yTicks={[0, 0.4, 0.8, 1.2]} xLabel="Time (s)" yLabel="Height above start (m)">
        {(x, y) => (
          <>
            <Curve points={samples((t) => 0.6 * t - 0.1 * t * t, 0, 2)} px={x} py={y} width={3} />
            {path('M54 188L370 40', warm, 2, '8 4')}
            {path('M54 188L370 ' + y(0.8), teal, 2, '3 4')}
            {dot(54, 188)}
            {dot(370, y(0.8))}
            {label(134, 60, 'Start · 0.6 m/s', warm)}
            {label(275, 157, 'Average · 0.4 m/s', teal)}
            {label(95, 110, 'Hoist', blue)}
            {path('M118 111L164 133', blue, 1.5)}
          </>
        )}
      </Chart>
    </>
  );
}
function Hoist() {
  return (
    <Chart xTicks={[0, 1, 2]} yTicks={[0, 0.2, 0.4, 0.6]} xLabel="Time (s)" yLabel="Upward velocity (m/s)">
      {(x, y) => (
        <>
          {bar(x(0), y(0.2), 316, y(0) - y(0.2), teal, 0.24)}
          {path(`M54 40L370 ${y(0.2)}H54Z`, blue, 1.5, undefined, blue, 0.22)}
          {path('M54 40L370 138.67', blue, 3)}
          {label(135, 119, '0.4 m')}
          {label(281, 169, '0.4 m')}
          {label(287, 65, 'Slope −0.2 m/s²', blue)}
        </>
      )}
    </Chart>
  );
}
function Drops() {
  const drop = projectile(0, 0, 1.225),
    shot = projectile(4, 0, 1.225);
  const point = ([x, y]) => [76 + x * 122, 198 - y * 122];
  return (
    <>
      {path('M68 198H380', ink, 3)}
      {path('M76 49V198', teal, 3, '6 5')}
      {path('M76 48.55Q198 48.55 320 198', blue, 3)}
      {label(76, 28, 'Release')}
      {label(303, 45, '4 m/s sideways', blue)}
      {[0, 0.25, 0.5].map((t) => {
        const [x, y] = point(shot.at(t));
        return (
          <g key={t}>
            {t > 0 && guide(`M76 ${y}H${x}`)}
            {dot(...point(drop.at(t)), teal, 6, c.plot)}
            {dot(x, y, blue, 4)}
            {label(62, y + 5, t + ' s', ink, 'end')}
          </g>
        );
      })}
      {label(76, 222, 'Dropped', teal)}
      {label(320, 222, '2.00 m', blue)}
    </>
  );
}
function Impact() {
  return (
    <>
      {path('M14 17Q91 17 141 78', warm, 2.4, '5 4')}
      {path('M12 78H388', ink, 2)}
      {label(86, 106, 'Landing point', warm)}
      {label(86, 128, '2 m from release')}
      {arrow(141, 78, 241, 78, teal)}
      {arrow(241, 78, 241, 200.5, teal)}
      {arrow(141, 78, 241, 200.5, blue, 4)}
      {dot(141, 78, warm)}
      {label(194, 61, '+4 m/s', teal)}
      {label(255, 145, '−4.9 m/s', teal, 'start')}
      {label(139, 188, 'Velocity', blue)}
      {label(139, 209, 'at impact', blue)}
    </>
  );
}
function Trolley() {
  return (
    <>
      {guide('M141 88H259V168H141Z')}
      {cart(200, 154, null)}
      {label(303, 120, '10 kg')}
      {path('M245 115H267')}
      {path('M30 154H370', ink)}
      {repeat(2, (i) => arrow(171 + i * 58, 154, 171 + i * 58, 105, teal))}
      {dot(200, 119, warm, 3)}
      {arrow(200, 119, 200, 217, warm)}
      {label(200, 56, 'Ground · 49 N per wheel', teal)}
      {path('M171 96V68H229V96', teal, 1.6)}
      {label(218, 210, 'Weight · 98 N', warm, 'start')}
    </>
  );
}
function Impulse() {
  return (
    <Chart xTicks={[0, 1, 2, 3]} yTicks={[0, 15, 30, 45]} xLabel="Time (s)" yLabel="Push (N)">
      {(x, y) => (
        <>
          {bar(x(0), y(30), x(2) - x(0), y(0) - y(30), blue, 0.18)}
          {path(`M54 188V${y(30)}H${x(2)}V188H370`, blue, 3)}
          {label(108, 122, '60 N·s', blue)}
        </>
      )}
    </Chart>
  );
}
function Crate() {
  const { normal, friction } = crateForces(10, 30, 0.5);
  return (
    <>
      {path('M18 144H382', ink)}
      {path('M137 72H263V144H137Z', ink, 2, undefined, ink)}
      {arrow(211, 144, 211, 144 - normal, teal)}
      {arrow(200, 108, 200, 108 + normal, warm)}
      {arrow(263, 108, 293, 108)}
      {arrow(137, 144, 137 - friction, 144, warm)}
      {label(211, 29, 'Normal force · 98 N', teal)}
      {label(217, 208, 'Weight · 98 N', warm, 'start')}
      {label(321, 88, 'Pull · 30 N', blue)}
      {label(92, 170, 'Friction · 30 N', warm)}
      {dot(200, 108, ink, 3)}
    </>
  );
}
function Limit() {
  const { breakaway: b } = crateForces(10, 0, 0.5),
    sliding = crateForces(10, 60, 0.5).friction;
  return (
    <Chart
      xTicks={[0, 25, 49, 75]}
      yTicks={[0, 20, 36.75, 49, 60]}
      xLabel="Pull from rest (N)"
      yLabel="Opposing friction (N)"
    >
      {(x, y) => (
        <>
          {guide(`M${x(b)} 40V188`)}
          {path(`M54 188L${x(b)} ${y(b)}`, blue, 3)}
          {dot(x(b), y(b))}
          {path(`M${x(b)} ${y(sliding)}H370`, warm, 3, '6 4')}
          {dot(x(b), y(sliding), warm, 5, c.plot)}
          {label(106, 88, 'At rest', blue)}
          {label(320, 128, 'Sliding', warm)}
        </>
      )}
    </Chart>
  );
}
export default {
  'measure-and-model': [
    218,
    Bank,
    'How much water covers the intake?',
    'Measure both heights from the probe. A surface at 0.80 m leaves 0.80 − 0.50 = 0.30 m of water above the opening.',
  ],
  'gauge-zero': [
    237,
    Rulers,
    'Two readings at one water level',
    'The bank ruler starts 0.20 m higher. Add that offset to its 0.60 m reading to get 0.80 m above the probe.',
  ],
  'plate-grid': [
    230,
    Plate,
    'Count squares across the cover',
    'Six columns of four squares make 24 cm². Each square is 0.01 m by 0.01 m, so the area is 24 × 0.0001 = 0.0024 m².',
  ],
  'plate-thrust': [
    230,
    Pressure,
    'One force for the whole face',
    'The small arrows show an even pressure difference. The single arrow replaces them in a force calculation. It acts square to the cover with 12,000 × 0.0024 = 28.8 N.',
  ],
  'vectors-and-kinematics': [
    244,
    Components,
    'One velocity, two directions',
    'The legs give simultaneous components. The diagonal has length √(3² + 4²) = 5 m/s and points arctan(4/3) = 53.1° above horizontal.',
  ],
  'hoist-slope': [
    240,
    Slope,
    'The slope gives the speed of the rising hoist',
    'The tangent at the start climbs 0.6 m per second. The dotted line joins the two ends of the curved path on this graph. Its slope gives the average velocity, 0.8 m in 2 s or 0.4 m/s.',
  ],
  'hoist-area': [
    240,
    Hoist,
    'The bucket is still rising',
    'The rectangle contributes 0.2 × 2 = 0.4 m. The triangle adds ½ × 2 × 0.4 = 0.4 m. The line slopes down but all 0.8 m of travel is upwards.',
  ],
  'paired-drop': [
    238,
    Drops,
    'Compare heights at each tick',
    'Both markers fall 4.9 times the square of the elapsed seconds. They drop 0.306 m in the first quarter second and 1.225 m in half a second.',
  ],
  'impact-vector': [
    238,
    Impact,
    'Velocity at ground contact',
    'The dashed path ends at the dot. The velocity triangle starts there. Its arrows measure velocity in m/s, not distance. At 0.50 s the forward component still measures 4 m/s. Gravity has added 9.8 × 0.50 = 4.9 m/s downwards. The diagonal combines the two.',
  ],
  'cart-contact': [
    234,
    Trolley,
    'Include the wheels inside the boundary',
    'For a centred load of 10 kg the weight is 10 × 9.8 = 98 N. The two equal ground forces together supply 98 N upwards.',
  ],
  'push-interval': [
    240,
    Impulse,
    'Count how long the push lasts',
    'A 30 N push for 2 s supplies 30 × 2 = 60 newton-seconds (N·s). The shaded area measures the change in momentum if this is the only horizontal force.',
  ],
  'forces-and-friction': [
    230,
    Crate,
    'Four forces on a stationary crate',
    'Weight acts through the centre. The normal force and friction act where the crate touches the deck. Up and down cancel at 98 N each. A 30 N pull needs only 30 N of friction.',
  ],
  breakaway: [
    240,
    Limit,
    'The last pull that can be balanced',
    'The filled dot belongs to the resting branch at 0.50 × 98 = 49 N. Just above it the crate slides. The open circle starts the sliding branch at 0.75 × 49 = 36.75 N.',
  ],
};
