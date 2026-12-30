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
      {label(289, 62, 'After 3 s')}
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
      {label(135, 225, 'Probe')}
      {depth > 0 && span(44, y, 44, 190)}
      {label(89, depth < 0.35 ? y - 10 : (y + 190) / 2 + 5, Number(depth.toFixed(3)) + ' m')}
      {[absolute, excess].map((v, i) => (
        <g key={i} transform={`translate(286 ${i * 127})`}>
          {label(0, 21, i ? 'Above air' : 'Absolute')}
          {path('M-60 91A60 60 0 0 1 60 91M-65 91h10M55 91h10', ink, 2)}
          {label(-70, 96, '0', ink, 'end')}
          {label(70, 96, '130', ink, 'start')}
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
      {label(56, 148, '2 L')}
      {path('M79 141H151', teal, 1.4, '3 4')}
      {repeat(4, (i) => (
        <>
          {arrow(146 - (i + 1) * 8, 114 + i * 16, 146, 114 + i * 16, blue, 1.6)}
          {arrow(254 + (i + 1) * 8, 114 + i * 16, 254, 114 + i * 16, blue, 1.6)}
        </>
      ))}
      {[154, 174, 226, 246].map((x) => (
        <g key={x}>{arrow(x, 209, x, 172, blue, 1.6)}</g>
      ))}
      {arrow(200, 135, 200, 42, teal)}
      {arrow(200, 136, 200, 229, warm)}
      {label(246, 29, 'Buoyant force', teal, 'start')}
      {label(273, 54, '19.6 N', teal, 'start')}
      {label(185, 230, 'Weight · 19.6 N', warm, 'end')}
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
          {bar(50, 40, 8, 148, ink, 0.3)}
          {label(86, 56, 'Wall')}
          {label(129, 80, 'Steepest here', blue)}
          {path('M105 87L81 164', blue, 1.4)}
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
          {label(311, 66, '0.10 m/s')}
          {arrow(274, 78, 356, 78, teal)}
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
          {path(`M0 ${i ? 44 : 26}V62h${300 / (i + 1)}V${i ? 44 : 26}`, ink, 2)}
          {bar(0, i ? 48 : 34, 300 / (i + 1), 28 / (i + 1), blue, 0.25)}
          {label(150 / (i + 1), i ? 37 : 19, i ? '0.50 m' : '1 m')}
          {arrow(24, i ? 55 : 48, i ? 136 : 80, i ? 55 : 48)}
          {i === 1 && arrow(24, 79, 24 + 56 * Math.sqrt(0.5), 79, teal)}
          {label(i ? 168 : 96, i ? 60 : 53, i ? 'Reynolds ×2' : 'Full speed', blue, 'start')}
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
  const crossesLabel = fraction >= 0.3 && fraction <= 0.45;
  return (
    <Chart
      xDomain={[0.21, 1]}
      xTicks={[0.25, 0.5, 0.75, 1]}
      yTicks={[0, 1, 2, 3, 4]}
      yLabel="Speed / full speed"
      xLabel="Length / full length"
    >
      {(x, y) => (
        <>
          {guide(
            `M${x(fraction)} ${y(reynolds)}` +
              (crossesLabel ? `V120M${x(fraction)} 145` : '') +
              `V${y(froude)}`,
          )}
          <Curve px={x} py={y} points={samples((s) => modelSpeeds(s).reynolds, 0.25, 1)} />
          <Curve px={x} py={y} points={samples((s) => modelSpeeds(s).froude, 0.25, 1)} tone={teal} dash="6 4" />
          {label(218, 64, 'Reynolds', blue)}
          {label(116, 139, 'Froude', teal)}
          {dot(x(fraction), y(reynolds), blue, 7, 'none')}
          {dot(x(fraction), y(froude), teal, 4)}
        </>
      )}
    </Chart>
  );
}
function Regimes() {
  return (
    <>
      {repeat(2, (i) => (
        <g transform={`translate(0 ${i * 125})`}>
          {label(20, 23, i ? 'Turbulent · above about 4,000' : 'Laminar · Re = 400', ink, 'start')}
          {path('M18 40H382M18 112H382', ink, 4)}
          {bar(18, 42, 364, 68, blue, 0.08)}
          {repeat(4, (j) => (
            <g transform={`translate(0 ${52 + j * 16})`}>
              {i
                ? path(
                    `M26 0c52 ${j % 2 ? 6 : -4} 60 ${j % 2 ? -25 : 40} 96 3c44 ${j % 2 ? -16 : 25} 75 ${j % 2 ? 4 : -7} 117 -3c40 ${j % 2 ? 7 : -7} 76 ${j % 2 ? -24 : 25} 111 0`,
                    j % 2 ? teal : blue,
                    2,
                  )
                : path('M26 0H350', blue)}
              {arrow(350, 0, 374, 0, i && j % 2 ? teal : blue, 2)}
            </g>
          ))}
        </g>
      ))}
    </>
  );
}
function Wake() {
  const upperFlow = 'M190 141C236 158 260 88 382 100';
  return (
    <>
      {path(upperFlow + 'V213Q305 221 247 193L254 169L190 145Z', teal, 0, undefined, teal, 0.14)}
      {path('M16 83H62Q79 83 99 90L196 126C242 143 260 72 382 84', blue)}
      {path('M16 103Q65 94 94 105L190 141', blue)}
      {path(upperFlow, blue)}
      {path('M16 133Q58 122 88 133L247 193Q305 221 382 213', blue)}
      {path('M16 163Q61 152 96 165L234 217Q300 245 382 237', blue)}
      {path('M94 109L254 169L248 185L88 125Z', ink, 2, undefined, ink)}
      {dot(190, 145, warm, 4)}
      {path('M202 146C248 146 287 110 338 114C385 118 366 155 319 149Q280 142 310 131', teal, 2)}
      {arrow(310, 131, 328, 128, teal, 2)}
      {label(302, 198, 'Wake', teal)}
      {arrow(18, 43, 82, 43)}
      {label(50, 27, 'Wind', blue)}
      {label(70, 68, 'Attached flow', blue)}
      {path('M95 75L120 115', blue, 1.4)}
      {dot(120, 114.75, blue, 2.5)}
      {label(257, 62, 'Separation', warm)}
      {path('M238 70L190 145', warm, 1.5)}
      {arrow(150, 138, 150, 26, warm, 4)}
      {label(163, 38, 'Lift', warm, 'start')}
      {arrow(230, 170, 312, 170, warm, 4)}
      {label(320, 176, 'Drag', warm, 'start')}
    </>
  );
}
export default {
  'pipe-regimes': [
    252,
    Regimes,
    'Smooth layers or mixing in a round pipe?',
    'The sample tube at Reynolds number 400 is well below 2,300. The lower sketch shows fluctuations across layers above about 4,000. Between the two limits the flow can switch.',
  ],
  'cover-wake': [
    270,
    Wake,
    'Wind on a tilted instrument cover',
    'Follow the wind from left to right. Flow follows the upper face, then lifts away partway along it. The disturbed region behind that point forms the wake. Drag acts along the wind and lift across it. The arrows show directions only.',
  ],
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
    256,
    Gauge,
    'Subtract the air reading',
    'The probe reads 107.8 kPa including 100 kPa of air pressure. The water contributes 7.8 kPa. Divide by 9.8 kPa per metre to get 0.796 m. Both dials span 0 to 130 kPa.',
  ],
  'float-volume': [
    241,
    Float,
    'The submerged part displaces water',
    'Thin arrows show pressure above the air reading. It starts at zero at the surface and grows with depth. Side pushes cancel. Pressure underneath supports the bottle. The hatched part displaces 2 L or 0.002 m³ of water. The upward force is 1,000 × 0.002 × 9.8 = 19.6 N, balancing the weight of a 2 kg bottle.',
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
    'Length and depth are both halved. Matching viscous effects needs 1/0.5 = 2 times the speed. Matching gravity waves needs √0.5 = 0.707 times the speed. The arrows share a scale.',
  ],
  'mesh-taps': [
    244,
    Mesh,
    'Refine the grid around a fixed tap',
    'Across a 40 mm section, four equal cells span 10 mm each. Eight cells span 5 mm each. Keep the pressure sampling location fixed when comparing results.',
  ],
};
