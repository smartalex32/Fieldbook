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
import { gasExpansion, cooler, enclosureHeating } from '../labs/models.js';

function Flask() {
  return (
    <>
      {path('M164 40V80Q120 100 120 126V199H280V126Q280 100 236 80V40Z', ink, 3, undefined, teal)}
      {bar(150, 25, 100, 22, ink)}
      {label(200, 20, 'Seal')}
      {path('M175 56V88Q132 106 132 126V188H268V126Q268 106 225 88V56Z', teal, 2, '6 4')}
      {arrow(26, 138, 167, 138, warm, 6)}
      {label(72, 116, 'Heat · 50 J', warm)}
      {label(208, 145, 'Gas')}
      {label(200, 223, 'Mass across seal · 0 kg')}
    </>
  );
}
function Engine() {
  return (
    <>
      {dot(183, 104, ink, 47, 'none')}
      {label(183, 110, 'Engine')}
      {arrow(17, 104, 135, 104, warm, 10)}
      {label(75, 80, 'Heat · 50 J', warm)}
      {arrow(230, 104, 380, 104, blue, 4)}
      {label(305, 80, 'Work · 20 J', blue)}
      {arrow(183, 151, 183, 204, teal, 6)}
      {label(199, 191, 'Heat out · 30 J', teal, 'start')}
    </>
  );
}
function Kelvin() {
  return (
    <>
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(0 ${68 + i * 82})`}>
          {path('M41 0H359', ink, 3)}
          {repeat(7, (j) => path(`M${41 + 53 * j} -6v12`, ink))}
          {[20, 40].map((v, j) => (
            <g key={v}>
              {dot(41 + 2 * (j + 1) * 53, 0, j ? warm : blue)}
              {label(41 + 2 * (j + 1) * 53, -19, i ? v + 273.15 + ' K' : v + ' °C')}
            </g>
          ))}
          {label(41, -19, i ? '273.15 K' : '0 °C')}
        </g>
      ))}
      {guide('M147 77V108M253 77V108')}
    </>
  );
}
function Sealed() {
  return (
    <>
      {path('M40 36H202V191H40Z', ink, 3, undefined, warm)}
      {path('M202 36V191', ink, 8)}
      {label(120, 72, '313.15 K')}
      {label(120, 101, '106.82 kPa', warm)}
      {label(259, 145, '100 kPa', blue)}
      {arrow(202 - 106.82, 122, 202, 122, warm, 4)}
      {arrow(302, 165, 202, 165, blue, 4)}
      {label(200, 220, 'Net push out · 6.82 kPa')}
    </>
  );
}
function Work() {
  return (
    <Chart
      xDomain={[1, 2]}
      xTicks={[1, 1.5, 2]}
      yTicks={[0, 25, 50, 75, 100]}
      xLabel="Volume (L)"
      yLabel="Pressure (kPa)"
    >
      {(x, y) => (
        <>
          {path(
            linePath(
              samples((v) => gasExpansion(1e5, v, 'isothermal').pressure / 1000, 1, 2),
              x,
              y,
            ) + 'V188H54Z',
            blue,
            2,
            undefined,
            blue,
          )}
          {label(144, 137, '69.31 J', blue)}
          {label(291, 63, 'Constant 293.15 K')}
        </>
      )}
    </Chart>
  );
}
function Pistons() {
  return (
    <>
      {['isothermal', 'adiabatic'].map((process, i) => {
        const state = gasExpansion(1e5, 2, process);
        return (
          <g key={i} transform={`translate(${24 + i * 194} 0)`}>
            {path('M0 43V170H154V43', ink, i ? 6 : 2)}
            {bar(2, 66, 150, 102, i ? teal : warm, 0.22)}
            {bar(0, 57, 154, 10, ink)}
            {path('M77 57V41', ink, 6)}
            {label(77, 25, i ? 'Insulated' : 'Heat enters')}
            {label(77, 106, '2 L')}
            {label(77, 137, (state.pressure / 1000).toFixed(2) + ' kPa')}
            {label(77, 199, state.temperature.toFixed(2) + ' K')}
          </g>
        );
      })}
    </>
  );
}
export function Fridge({ hot = 310, passive = false }) {
  const { work, rejected } = cooler(hot);
  return (
    <>
      {bar(18, 47, 68, 117, teal, 0.24)}
      {bar(314, 47, 68, 117, warm, 0.24)}
      {label(52, 32, 'Cold')}
      {label(348, 32, 'Hot')}
      {label(52, 111, '290 K')}
      {label(348, 111, hot + ' K')}
      {passive ? (
        <>
          {arrow(314, 108, 86, 108, warm, 6)}
          {label(200, 86, '58 J')}
          {label(52, 196, '+0.200 J/K', teal)}
          {label(345, 196, '−0.187 J/K', warm)}
        </>
      ) : (
        <>
          {dot(200, 108, ink, 27, 'none')}
          {path('M184 120V96L219 108Z', ink)}
          {arrow(86, 108, 173, 108, teal, 5)}
          {arrow(227, 108, 314, 108, warm, 5)}
          {label(126, 84, '58 W', teal)}
          {label(271, 84, Number(rejected.toFixed(1)) + ' W', warm)}
          {arrow(200, 135 + work * 10, 200, 135, blue, 4)}
          {label(218, 140 + work * 5, 'Work · ' + Number(work.toFixed(1)) + ' W', blue, 'start')}
        </>
      )}
    </>
  );
}
function Lid() {
  return (
    <>
      {path('M38 112H330Q355 112 368 140H18Z', ink, 2, undefined, ink)}
      {path('M169 112V60H231V112', ink, 16)}
      {bar(28, 141, 330, 47, warm, 0.14)}
      {label(200, 175, 'Hot vapour · 10 W')}
      {arrow(92, 139, 92, 64, warm, 8)}
      {label(90, 46, 'Lid · 8 W', warm)}
      {arrow(169, 142, 169, 31, teal, 2)}
      {label(186, 33, 'Handle · 2 W', teal, 'start')}
    </>
  );
}
function Rise({ short = false }) {
  const rate = (t) => (short ? 20 * (1 - 2 ** -t) : 20 + enclosureHeating(10, 2, 300, t).rise);
  return (
    <Chart
      xTicks={short ? [0, 1, 2, 3, 4] : [0, 600, 1200, 1800, 2400]}
      yTicks={short ? [0, 5, 10, 15, 20] : [20, 25, 30, 35, 40]}
      yDomain={short ? [0, 20] : [20, 40]}
      xLabel={short ? 'Equal time intervals' : 'Time (s)'}
      yLabel={short ? 'Rise (K)' : 'Temperature (°C)'}
    >
      {(x, y) => (
        <>
          {path('M54 40H370', warm, 2, '6 4')}
          {!short && path('M54 188L133 40', teal, 2, '5 4')}
          <Curve points={samples(rate, 0, short ? 4 : 2400)} px={x} py={y} />
          {(short ? [0, 1, 2] : [600]).map((t) => (
            <g key={t}>{dot(x(t), y(rate(t)))}</g>
          ))}
          {!short && label(173, 136, '32.64 °C', blue)}
        </>
      )}
    </Chart>
  );
}
function Foam() {
  return (
    <>
      {bar(84, 62, 156, 138, teal, 0.18)}
      {path('M84 62L144 24H300V162L240 200H84ZM84 62H240L300 24M240 62V200', ink, 2)}
      {repeat(6, (i) => path(`M${246 + i * 9} ${64 - i * 5.7}v128`, teal))}
      {label(162, 86, '0.5 m²')}
      {label(112, 139, 'Warm', warm)}
      {label(350, 105, 'Cool face', teal)}
      {label(350, 126, 'behind', teal)}
      {arrow(84, 213, 144, 175, warm, 4)}
      {path('M144 175L204 137', warm, 2, '5 4')}
      {path('M204 137L300 76.2', teal, 2, '5 4')}
      {arrow(300, 76.2, 360, 38.2, teal, 4)}
      {label(47, 206, '10 W', warm)}
      {label(360, 71, '10 W', teal)}
      {span(246, 52, 306, 14)}
      {label(350, 23, '20 mm')}
    </>
  );
}
function Network() {
  return (
    <>
      {path('M40 32V196M360 32V196', ink, 5)}
      {bar(90, 52, 138, 56, warm, 0.2)}
      {bar(228, 52, 83, 56, teal, 0.2)}
      {label(155, 40, 'Wall · 1 K/W')}
      {label(290, 40, 'Air · 0.2 K/W')}
      {arrow(40, 80, 360, 80, warm, 5)}
      {label(200, 101, '10 W')}
      {path('M40 156H360', ink, 11)}
      {arrow(40, 156, 360, 156, teal, 3)}
      {label(200, 141, 'Bolt · 6 K/W')}
      {label(200, 182, '2 W')}
      {label(200, 218, '12 K across both paths')}
    </>
  );
}
function Store() {
  return (
    <>
      {path('M125 33H286V178H125Z', ink, 3, undefined, warm)}
      {arrow(22, 107, 158, 107, warm, 5)}
      {label(67, 88, '10 W in', warm)}
      {label(218, 84, '300 J/K')}
      {label(218, 129, '20 °C')}
      {label(338, 106, '0 W out')}
      {label(200, 208, 'Room · 20 °C')}
    </>
  );
}
function Exchanger() {
  return (
    <>
      {bar(18, 43, 364, 55, warm, 0.18)}
      {bar(18, 102, 364, 55, teal, 0.18)}
      {path('M18 100H382', ink, 4)}
      {arrow(55, 67, 345, 67, warm, 5)}
      {arrow(345, 134, 55, 134, teal, 5)}
      {label(61, 30, '40 °C')}
      {label(337, 30, '25 °C')}
      {label(61, 183, '22.5 °C')}
      {label(337, 183, '15 °C')}
      {repeat(3, (i) => arrow(140 + i * 60, 77, 140 + i * 60, 124, blue))}
      {label(200, 212, '600 W transferred', blue)}
    </>
  );
}
function Duty() {
  return (
    <>
      {label(140, 51, 'Actual · 600 W', blue)}
      {bar(36, 67, 324, 48, ink, 0.12)}
      {bar(36, 67, 324 * 0.6, 48)}
      {path('M360 41V132', warm, 3, '6 3')}
      {label(360, 158, 'Ceiling · 1,000 W', warm, 'end')}
      {label(36, 156, '0 W')}
    </>
  );
}
function Radiation() {
  return (
    <>
      {bar(56, 46, 120, 140, warm, 0.14)}
      {path('M56 46V186M176 46V186', ink, 3)}
      {label(116, 30, 'Foam · 1 K/W')}
      {label(114, 89, '10.6 W', warm)}
      {arrow(56, 115, 176, 115, warm, 5)}
      {dot(176, 115, ink)}
      {path('M176 115L220 67H248', blue, 3)}
      {arrow(248, 67, 376, 67, blue)}
      {label(296, 48, 'Air · 7.0 W', blue)}
      {path('M176 115L220 163H248', teal, 3)}
      {arrow(248, 163, 376, 163, teal)}
      {label(301, 146, 'Radiation · 3.6 W', teal)}
      {label(54, 213, '305 K')}
      {label(176, 213, '294.4 K')}
      {label(342, 213, '293 K')}
    </>
  );
}
function Counterflow() {
  return (
    <Chart
      xTicks={[
        [0, 'Left'],
        [1, 'Right'],
      ]}
      xDomain={[0, 1]}
      yTicks={[15, 20, 25, 30, 35, 40]}
      yDomain={[15, 45]}
      xLabel="Position along exchanger"
      yLabel="Stream temperature (°C)"
    >
      {(x, y) => (
        <>
          {arrow(x(0), y(40), x(1), y(25), warm, 3)}
          {arrow(x(1), y(15), x(0), y(30), blue, 3)}
          {span(x(0.5), y(32.5), x(0.5), y(22.5))}
          {label(246, 131, '10 K')}
          {label(x(0) + 9, y(40) - 10, 'Hot in · 40', warm, 'start')}
          {label(333, 105, 'Out · 25', warm)}
          {label(102, 157, 'Out · 30', blue)}
          {label(311, 155, 'Cold in · 15', blue)}
        </>
      )}
    </Chart>
  );
}
export default {
  'outside-radiation': [
    232,
    Radiation,
    'Heat splits at the outer face',
    'The air and surroundings are both at 293 K. At an outer face near 294.4 K, air carries about 7 W and radiation carries 3.6 W. Both draw heat through the same foam.',
  ],
  'counterflow-profile': [
    242,
    Counterflow,
    'The two outlets are at opposite ends',
    'With equal capacity rates and effectiveness 0.60, the cold outlet at 30 °C is warmer than the hot outlet at 25 °C. At every position the hot stream is still 10 K warmer. Arrows follow the flow.',
  ],
  'flask-cut': [
    239,
    Flask,
    'The gas stays inside the seal',
    'The dashed line marks the gas boundary. Heating at 10 W for 5 s brings 50 J across it even though no matter enters or leaves.',
  ],
  'energy-split': [
    222,
    Engine,
    'Follow one engine cycle',
    'The engine returns to its starting state. Of the 50 J entering as heat, 20 J leaves as work and 50 − 20 = 30 J leaves as heat. Arrow widths show energy.',
  ],
  'kelvin-ruler': [
    172,
    Kelvin,
    'The same interval on two scales',
    'Both scales advance by 20 degrees. The absolute temperature ratio is 313.15/293.15 = 1.068. The gas pressure in a sealed rigid box rises by about 6.8%.',
  ],
  'sealed-load': [
    240,
    Sealed,
    'The air outside pushes back',
    'Arrows show forces on equal wall areas. Warming from 293.15 to 313.15 K raises the inside pressure from 100 to 106.82 kPa. Subtract 100 kPa outside to find the outward load per area.',
  ],
  'first-law-and-processes': [
    240,
    Work,
    'The area records the work',
    'Pressure in kilopascals equals 100 divided by volume in litres along this path. Each kPa·L equals one joule. The shaded area is 100 × ln(2) = 69.31 J.',
  ],
  'cold-piston': [
    220,
    Pistons,
    'Equal volumes need not mean equal pressures',
    'Both gases start at 100 kPa and 1 L. At twice the volume the heated gas retains 50 kPa. Reversible insulated expansion gives 100/2^(5/3) = 31.50 kPa.',
  ],
  'entropy-pair': [
    219,
    () => <Fridge passive />,
    'The colder side gains more entropy',
    'Transferring 58 J spontaneously adds 58/290 J/K on the cold side and removes 58/310 J/K on the hot side. The total rises by 0.0129 J/K.',
  ],
  'fridge-work': [
    234,
    Fridge,
    'Reversing the transfer takes work',
    'Removing 58 W from the cold space needs at least 58 × 20/290 = 4 W of work. Even this ideal cooler delivers 62 W to the room.',
  ],
  'lid-fork': [
    211,
    Lid,
    'Heat escapes through two routes',
    'For these example rates, 8 W through exposed metal and 2 W through the handle carry away 10 W in total. The arrows show separate routes to the air.',
  ],
  'warm-delay': [
    240,
    () => <Rise short />,
    'Watch the gap to the target',
    'Here the remaining gap halves in each interval. The rise goes from 0 to 10 to 15 K as it approaches the dashed 20 K target.',
  ],
  'wall-section': [
    221,
    Foam,
    'Heat crosses the thickness of the foam',
    'The perspective view enlarges the thickness. For conductivity 0.04 W/(m·K), resistance is 0.020/(0.04 × 0.5) = 1 K/W. A 10 K drop across the foam sends 10 W through it from warm to cool.',
  ],
  'heat-paths-and-resistance': [
    234,
    Network,
    'A bolt bypasses the insulation',
    'The wall and air in series carry 12/(1 + 0.2) = 10 W. The parallel bolt adds 12/6 = 2 W, bringing the total to 12 W.',
  ],
  'heat-store': [
    225,
    Store,
    'At switch-on all the input goes into storage',
    'At room temperature the instrument loses no heat. Initially it warms at 10/300 = 0.0333 K/s. Heat starts escaping as soon as the temperature rises.',
  ],
  'rise-clock': [
    240,
    Rise,
    'The initial slope points to the time constant',
    'The straight dashed tangent reaches 40 °C after 600 s. By then the actual rise is only 63.2% of the 20 K gap, so the sensor reads 32.64 °C.',
  ],
  'heat-exchangers': [
    228,
    Exchanger,
    'Read the two streams in opposite directions',
    'The upper stream loses 40 × (40 − 25) = 600 W. The lower one gains 80 × (22.5 − 15) = 600 W across the separating wall.',
  ],
  'duty-ceiling': [
    181,
    Duty,
    'The smaller capacity rate limits transfer',
    'At most the 40 W/K stream can cool through the 25 K inlet difference. The actual 600 W uses 600/1,000 = 60% of that ceiling.',
  ],
};
