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
} from './parts.jsx';
import { probePressure, modelSpeeds, idealWaterFlow } from '../labs/models.js';

function Bag() {
  return (
    <>
      {path('M93 21Q38 218 132 218H185Q204 218 204 196V21', ink, 3)}
      {path('M86 44H204V196Q204 218 185 218H132Q48 218 86 44Z', blue, 1, undefined, blue)}
      {label(145, 31, 'Surface')}
      {repeat(2, (i) => (
        <>
          {arrow(204, 111 + i * 67, 274 + i * 70, 111 + i * 67)}
          {label(214, 96 + i * 67, i ? '9.8 kPa' : '4.9 kPa', blue, 'start')}
          {label(138, 117 + i * 67, i ? '1 m' : '0.5 m')}
          {guide(`M166 ${111 + i * 67}H204`)}
        </>
      ))}
    </>
  );
}
function Bucket() {
  return (
    <>
      {path('M30 29H197V60', ink, 18)}
      {path('M30 29H197V60', blue, 10)}
      {label(92, 70, '2 L/s', blue)}
      {arrow(197, 60, 197, 133, blue, 6)}
      {path('M106 83L127 206H267L288 83', ink, 3)}
      {path('M115 136H279L267 206H127Z', blue, 2, undefined, blue)}
      {repeat(3, (i) => path(`M129 ${136 + i * 23}h22`, ink))}
      {label(207, 174, '6 L')}
      {label(334, 142, '3 s')}
    </>
  );
}
export function Gauge({ depth = 7.8 / 9.8, air = 100 }) {
  const { absolute, excess } = probePressure(depth, air),
    y = 190 - 60 * depth;
  return (
    <>
      {path('M18 61V203H175V61', ink, 3)}
      {bar(18, y, 157, 203 - y, blue, 0.23)}
      {path(`M18 ${y}H175`, blue, 2)}
      {label(97, 30, 'Air · ' + air + ' kPa')}
      {path('M135 48V190', ink, 2)}
      {dot(135, 190, warm, 6)}
      {dot(135, 48, teal, 5)}
      {label(97, 225, 'Probe')}
      {span(44, y, 44, 190)}
      {label(82, 57, Number(depth.toFixed(3)) + ' m')}
      {[absolute, excess].map((v, i) => (
        <g key={i} transform={`translate(286 ${i * 113})`}>
          {label(0, 21, i ? 'Above air' : 'Absolute')}
          {path('M-60 91A60 60 0 0 1 60 91', ink, 2)}
          {arrow(0, 91, -53 * Math.cos((Math.PI * v) / 130), 91 - 53 * Math.sin((Math.PI * v) / 130), i ? teal : warm)}
          {dot(0, 91, ink, 3)}
          {label(0, 111, Number(v.toFixed(2)) + ' kPa')}
        </g>
      ))}
    </>
  );
}
function Float() {
  return (
    <>
      {bar(16, 98, 368, 115, blue, 0.14)}
      {path('M16 98H384', blue)}
      {path('M146 172V77Q146 60 178 53V27H222V53Q254 60 254 77V172Z', ink, 2)}
      {repeat(9, (i) => path(`M${149 + i * 11} 170l9 -70`, teal, 2))}
      {label(91, 148, '2 L')}
      {path('M111 141H154', teal)}
      {arrow(200, 135, 200, 42, teal)}
      {arrow(200, 136, 200, 229, warm)}
      {label(268, 56, 'Lift · 19.6 N', teal, 'start')}
      {label(184, 204, 'Weight · 19.6 N', warm, 'end')}
    </>
  );
}
function Reducer() {
  const flow = idealWaterFlow(1, 0.5, 0);
  return (
    <>
      {path('M14 60H146L236 85H382V135H236L146 160H14', blue, 2, undefined, blue)}
      {span(35, 60, 35, 160)}
      {span(361, 85, 361, 135)}
      {label(77, 42, '40 mm')}
      {label(313, 69, '20 mm')}
      {arrow(71, 110, 101, 110)}
      {arrow(229, 110, 229 + 30 * flow.outletSpeed, 110)}
      {label(87, 190, '1 m/s', blue)}
      {label(290, 167, '4 m/s', blue)}
    </>
  );
}
function Budget() {
  return (
    <>
      {label(30, 42, 'Speed · 7.5 kPa', blue, 'start')}
      {label(368, 42, 'Rise · 4.9 kPa', teal, 'end')}
      {bar(32, 64, 202.5, 42)}
      {bar(234.5, 64, 132.3, 42, teal)}
      {span(32, 131, 366.8, 131)}
      {label(200, 163, 'Pressure drop · 12.4 kPa')}
    </>
  );
}
function Layer() {
  return (
    <Chart xLabel="Distance from wall (mm)" yLabel="Flow speed (m/s)" xTicks={[0, 0.5, 1]} yTicks={[0, 0.05, 0.1]}>
      {(x, y) => (
        <>
          <Curve points={samples((d) => 0.1 * d * (2 - d), 0, 1)} px={x} py={y} />
          {guide('M54 188L370 40')}
          {label(151, 51, 'Near wall', blue)}
          {label(278, 152, 'Mean slope')}
          {path('M264 137L229 110')}
        </>
      )}
    </Chart>
  );
}
function Loss() {
  return (
    <Chart
      xLabel="Along tube (m)"
      yLabel="Pressure above outlet (Pa)"
      xTicks={[0, 1, 2, 3]}
      yTicks={[0, 200, 400, 600]}
    >
      {(x, y) => (
        <>
          {path('M54 40L370 188', blue, 3)}
          {repeat(4, (i) => dot(x(i), y(600 - 200 * i)))}
          {label(267, 66, 'Flow · 0.10 m/s')}
          {arrow(218, 81, 322, 81, teal)}
        </>
      )}
    </Chart>
  );
}
function Scale() {
  return (
    <>
      {repeat(2, (i) => (
        <g transform={`translate(34 ${95 * i + 13})`}>
          {path(`M0 26v36h${300 / (i + 1)}V26`, ink, 2)}
          {bar(0, 34, 300 / (i + 1), 28, blue, 0.25)}
          {label(150 / (i + 1), 19, i ? '0.50 m' : '1 m')}
          {arrow(24, 48, i ? 136 : 80, 48)}
          {i === 1 && arrow(24, 79, 24 + 56 * Math.sqrt(0.5), 79, teal)}
          {label(i ? 168 : 96, 53, i ? 'Reynolds ×2' : 'Full speed', blue, 'start')}
          {i === 1 && label(168, 84, 'Froude ×0.707', teal, 'start')}
        </g>
      ))}
    </>
  );
}
function Mesh() {
  return (
    <>
      {[4, 8].map((n, i) => (
        <g key={n} transform={`translate(${27 + 196 * i} 63)`}>
          {label(72, -37, n + ' cells across')}
          {label(72, -14, '40 mm')}
          {repeat(n + 1, (j) => path(`M${(144 * j) / n} 0v108M0 ${(108 * j) / n}h144`, blue, 1.3))}
          {dot(72, 0, warm)}
          {label(72, 133, 40 / n + ' mm per cell')}
        </g>
      ))}
      {label(200, 226, 'Dots · same pressure tap', warm)}
    </>
  );
}
export function Speeds({ fraction }) {
  const { reynolds, froude } = modelSpeeds(fraction);
  return (
    <Chart
      xDomain={[0.25, 1]}
      xTicks={[0.25, 0.5, 0.75, 1]}
      yTicks={[0, 1, 2, 3, 4]}
      yLabel="Speed / full speed"
      xLabel="Length / full length"
    >
      {(x, y) => (
        <>
          {guide(`M${x(fraction)} 40V188`)}
          <Curve px={x} py={y} points={samples((s) => modelSpeeds(s).reynolds, 0.25, 1)} />
          <Curve px={x} py={y} points={samples((s) => modelSpeeds(s).froude, 0.25, 1)} tone={teal} dash="6 4" />
          {label(232, 72, 'Reynolds', blue)}
          {label(106, 152, 'Froude', teal)}
          {dot(x(fraction), y(reynolds), blue, 7, 'none')}
          {dot(x(fraction), y(froude), teal, 4)}
        </>
      )}
    </Chart>
  );
}
export default {
  'bag-load': [
    232,
    Bag,
    'Pressure above the air reading',
    'For still water of density 1,000 kg/m³, each metre down adds 9.8 kPa. A patch at 1 m feels twice the outward force of an equal patch at 0.5 m.',
  ],
  'bucket-flow': [
    222,
    Bucket,
    'Collect a steady stream',
    'Two litres (L) enter every second. After 3 seconds an initially empty bucket holds 2 × 3 = 6 L if nothing escapes.',
  ],
  'pressure-and-buoyancy': [
    241,
    Gauge,
    'Subtract the air reading',
    'The probe reads 107.8 kPa including 100 kPa of air pressure. The water contributes 7.8 kPa. Divide by 9.8 kPa per metre to get 0.796 m. Both dials span 0 to 130 kPa.',
  ],
  'float-volume': [
    241,
    Float,
    'The submerged part displaces water',
    'The hatched 2 L displaces 0.002 m³ of water. The upward force is 1,000 × 0.002 × 9.8 = 19.6 N, balancing the weight of a 2 kg bottle.',
  ],
  'continuity-and-bernoulli': [
    215,
    Reducer,
    'The same flow in a narrower pipe',
    'The area falls to (20/40)² = ¼ of its original value. To pass the same volume each second, the speed rises from 1 to 4 m/s.',
  ],
  'head-budget': [
    186,
    Budget,
    'A rise costs pressure too',
    'At the same flow, speeding up costs ½ × (4² − 1²) = 7.5 kPa. Raising the outlet by 0.50 m costs another 9.8 × 0.50 = 4.9 kPa before losses.',
  ],
  'viscous-flow-and-loads': [
    240,
    Layer,
    'The speed changes fastest near the wall',
    'This example profile rises from rest to 0.10 m/s in 1 mm. The dashed line gives the mean change, 0.10/0.001 = 100 per second. The slope at the wall is steeper.',
  ],
  'tube-loss': [
    240,
    Loss,
    'A steady fall along a straight tube',
    'With friction factor 0.16, length divided by diameter 750 and dynamic pressure 5 Pa, the loss is 0.16 × 750 × 5 = 600 Pa. Each metre accounts for 200 Pa.',
  ],
  'scale-fork': [
    213,
    Scale,
    'Two speeds for one small channel',
    'At half length, matching viscous effects needs 1/0.5 = 2 times the speed. Matching gravity waves needs √0.5 = 0.707 times the speed. The arrows share a scale.',
  ],
  'mesh-taps': [
    244,
    Mesh,
    'Refine the grid around a fixed tap',
    'Across a 40 mm section, four equal cells span 10 mm each. Eight cells span 5 mm each. Keep the pressure sampling location fixed when comparing results.',
  ],
};
