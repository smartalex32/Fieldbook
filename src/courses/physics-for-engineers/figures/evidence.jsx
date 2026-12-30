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
import { coolingSteps, exactCooling } from '../labs/models.js';
import { stationScreen } from '../labs/screen.js';

function Tank({ two = false }) {
  return (
    <>
      {path('M104 55V211H296V55', ink, 3)}
      {bar(106, 110, 188, 100, blue, 0.2)}
      {bar(106, 80, 188, 30, teal, 0.34)}
      {guide('M105 110H295')}
      {arrow(35, 63, 141, 63, blue, 4)}
      {two && arrow(35, 135, 141, 135, blue, 3)}
      {label(61, 46, two ? '0.12 kg/s' : '2 L/s')}
      {two && label(61, 120, '0.08 kg/s')}
      {arrow(273, 182, 382, 182, warm, 4)}
      {label(344, 164, two ? '0.15 kg/s' : '1.5 L/s')}
      {label(200, 100, two ? '+0.05 kg/s' : '+5 L in 10 s')}
      {arrow(203, 162, 203, 119, teal)}
    </>
  );
}
function Collection() {
  return (
    <>
      {path('M93 24L115 205H255L277 24', ink, 3)}
      {path('M96 51H274L255 205H115Z', blue, 2, undefined, blue)}
      {path('M95 40H306', warm, 3, '6 4')}
      {label(319, 45, '15 L', warm, 'start')}
      {path('M274 51L312 82', blue)}
      {label(320, 88, '14 L', blue, 'start')}
      {repeat(7, (i) => path(`M${96 + 2.7 * i} ${51 + 22 * i}h18`, ink))}
      {label(181, 136, 'Collected')}
    </>
  );
}
function Starts() {
  return (
    <Chart xTicks={[0, 30, 60]} yTicks={[0, 2, 5, 8]} xLabel="Time (s)" yLabel="Volume (L)">
      {(x, y) => (
        <>
          {[2, 5].map((v, i) => (
            <g key={v}>
              <Curve
                px={x}
                py={y}
                points={[
                  [0, v],
                  [60, v + 3],
                ]}
                tone={i ? blue : teal}
                dash={i ? undefined : '6 4'}
              />
              {dot(x(60), y(v + 3), i ? blue : teal)}
            </g>
          ))}
          {label(135, 55, 'Start 5 L', blue)}
          {label(128, 176, 'Start 2 L', teal)}
        </>
      )}
    </Chart>
  );
}
export function Cooling({ count = 2, compare = false }) {
  return (
    <Chart
      xTicks={[0, 150, 300, 450, 600]}
      yTicks={[0, 2.5, 5, 7.5, 10]}
      xLabel="Time (s)"
      yLabel="Excess above room (K)"
    >
      {(x, y) => (
        <>
          <Curve px={x} py={y} points={samples(exactCooling, 0, 600)} />
          {compare && (
            <>
              <Curve px={x} py={y} points={coolingSteps(1)} tone={teal} dash="2 5" />
              {dot(x(600), y(0), teal)}
              {label(251, 176, 'One step', teal)}
            </>
          )}
          <Curve px={x} py={y} points={coolingSteps(count)} tone={warm} dash="7 4" />
          {coolingSteps(count).map(([t, v]) => (
            <g key={t}>{dot(x(t), y(v), warm, 4)}</g>
          ))}
          {dot(x(600), y(exactCooling(600)), blue, 5)}
          {label(330, 65, 'Exact', blue)}
          {label(95, 135, count === 1 ? 'One step' : count + ' steps', warm)}
        </>
      )}
    </Chart>
  );
}
function Spread() {
  return (
    <>
      {path('M95 201H295V51', teal, 3)}
      {path('M95 201L295 51', blue, 4)}
      {path('M278 201V184H295')}
      {label(195, 225, '0.4 K', teal)}
      {label(336, 131, '0.3 K', teal)}
      {label(152, 115, '0.5 K', blue)}
    </>
  );
}
const options = ['A', 'B'].map(stationScreen);
function Outlet() {
  return (
    <Chart xTicks={[0, 0.5, 1, 1.5]} yTicks={[0, 0.1, 0.2, 0.3]} xLabel="Water depth (m)" yLabel="Mass flow (kg/s)">
      {(x, y) => (
        <>
          {path(`M54 ${y(0.2)}H370`, teal, 2.5, '6 3')}
          <Curve points={samples((h) => 0.2 * Math.sqrt(h), 0, 1.5, 160)} px={x} py={y} />
          {guide(`M${x(1)} ${y(0.2)}V188`)}
          {dot(x(1), y(0.2), warm)}
          {label(105, 71, 'Inflow · 0.20', teal)}
          {label(208, 163, 'Outflow', blue)}
          {label(x(1) + 9, 132, 'Level holds', warm, 'start')}
          {label(x(1) + 9, 157, 'at 1 m', warm, 'start')}
        </>
      )}
    </Chart>
  );
}
function Interval() {
  const x = (v) => 40 + (v - 10.3) * 400;
  return (
    <>
      {label(200, 24, 'Mean · 10.70 kPa', blue)}
      {path('M200 32V55M200 88V115', blue, 1.6, '4 4')}
      {bar(x(10.32), 92, x(11.08) - x(10.32), 46, blue, 0.16)}
      {path('M40 115H360')}
      {[10.5, 10.7, 10.9].map((v) => (
        <g key={v}>
          {dot(x(v), 115, blue)}
          {label(x(v), 77, v, blue)}
        </g>
      ))}
      {span(x(10.32), 154, x(11.08), 154)}
      {label(x(10.32), 178, '10.32')}
      {label(x(11.08), 178, '11.08')}
      {path('M192 206V163M192 144V116', teal, 2)}
      {dot(x(10.68), 134, teal, 6, 'var(--plot)')}
      {label(192, 227, 'Calculated · 10.68 kPa', teal)}
      {label(200, 255, 'Pressure drop (kPa)')}
    </>
  );
}
function Masts() {
  return (
    <>
      {options.map(({ drag, moment }, i) => (
        <g key={i} transform={`translate(${100 + i * 200} 0)`}>
          {path('M0 72V172M-46 172H46', ink, 6)}
          {bar(-24, 38, i ? 72 : 96, 68, i ? teal : blue, 0.42)}
          {arrow(-24 - drag * 0.96, 72, -24, 72, warm, 4)}
          {label(-54, 59, drag.toFixed(2) + ' N', warm)}
          {path('M-24 72H25', ink, 1.6, '4 4')}
          {span(22, 72, 22, 172)}
          {label(0, 24, i ? 'B · 0.18 m²' : 'A · 0.24 m²')}
          {label(32, 134, '1 m', ink, 'start')}
          {label(0, 202, moment.toFixed(2) + ' N·m')}
        </g>
      ))}
      {label(200, 232, 'Limit · 60 N·m', warm)}
    </>
  );
}
function Cases() {
  return (
    <Chart
      xTicks={[0, 10, 20, 30, 40]}
      yTicks={[30, 35, 40, 45, 50]}
      yDomain={[30, 50]}
      xLabel="Time (min)"
      yLabel="Temperature (°C)"
    >
      {(x, y) => (
        <>
          {path(`M54 ${y(43)}H370`, warm, 2, '4 5')}
          {options.map(({ temperature, steadyC, finalC }, i) => (
            <g key={i}>
              <Curve
                px={x}
                py={y}
                points={samples(temperature, 0, 40)}
                tone={i ? teal : blue}
                dash={i ? '6 4' : undefined}
              />
              {dot(x(20), y(finalC), i ? teal : blue)}
              {label(i ? 330 : 307, i ? 138 : 29, (i ? 'B → ' : 'A → ') + steadyC + ' °C', i ? teal : blue)}
            </g>
          ))}
          {label(88, 66, '43 °C', warm)}
        </>
      )}
    </Chart>
  );
}
function vapour(x, y, height) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {bar(0, 0, 23, height, ink, 0.16)}
      {repeat(4, (i) => path(`M${3 + i * 5} 0v${height}`, ink, 1.5))}
    </g>
  );
}
function Margins() {
  return (
    <>
      {options.map(({ margin, speed }, i) => (
        <g key={i} transform={`translate(0 ${94 * i})`}>
          {label(24, 33, (i ? 'B' : 'A') + ' · ' + speed + ' m/s', ink, 'start')}
          {label(377, 33, margin.toFixed(2) + ' kPa left', ink, 'end')}
          {bar(24, 48, margin * 10, 31, blue)}
          {bar(24 + margin * 10, 48, 0.5 * (speed ** 2 - 1) * 10, 31, warm)}
          {bar(272, 48, 30, 31, ink)}
          {bar(302, 48, 49, 31, teal)}
          {vapour(351, 48, 31)}
        </g>
      ))}
      {path('M224 36V192', ink, 2, '6 3')}
      {label(224, 215, 'Minimum · 20 kPa')}
      {bar(20, 238, 23, 15, blue)}
      {label(52, 252, 'Margin left', ink, 'start')}
      {bar(20, 266, 23, 15, warm)}
      {label(52, 280, 'Speed · A 7.50 / B 2.78 kPa', ink, 'start')}
      {bar(20, 294, 23, 15, ink)}
      {label(52, 308, 'Loss · 3.0 kPa', ink, 'start')}
      {bar(20, 322, 23, 15, teal)}
      {label(52, 336, 'Rise · 4.9 kPa', ink, 'start')}
      {vapour(20, 350, 15)}
      {label(52, 364, 'Vapour · 2.3 kPa', ink, 'start')}
    </>
  );
}
export function Limits({ checks }) {
  return (
    <>
      {checks.map(({ label: title, value, unit, limit, minimum, pass }, i) => (
        <g key={title} transform={`translate(0 ${i * 94})`}>
          {label(18, 24, title, ink, 'start')}
          {label(382, 24, value.toFixed(2) + ' ' + unit, ink, 'end')}
          {bar(18, 42, 364, 18, ink, 0.1)}
          {bar(minimum ? 278 : 18, 42, minimum ? 104 : 260, 18, teal, 0.22)}
          {path('M278 33V68', ink, 2, '4 3')}
          {dot(18 + (260 * value) / limit, 51, pass ? teal : warm, 7)}
          {label(18, 82, pass ? 'Within limit' : 'Outside limit', pass ? teal : warm, 'start')}
          {label(382, 82, (minimum ? 'At least ' : 'At most ') + limit + ' ' + unit, ink, 'end')}
        </g>
      ))}
    </>
  );
}
export default {
  'outlet-rule': [
    242,
    Outlet,
    'A deeper tank drains faster',
    'The two feeds deliver 0.20 kg/s together. At 1 m the outlet passes exactly that much. Below the crossing the tank fills. Above it the level falls.',
  ],
  'measured-interval': [
    272,
    Interval,
    'Compare like with like',
    'The three dots are repeated pressure drops. The shaded interval spans the mean plus or minus 0.38 kPa. The ring marks the slightly smaller prediction for option B, inside that interval.',
  ],
  'tank-timed': [
    231,
    Tank,
    'Check both rates over ten seconds',
    'The inlet brings 20 L while 15 L leaves. The band above the old surface shows the 5 L gain.',
  ],
  'bucket-check': [
    222,
    Collection,
    'Measure what actually came out',
    'At 1.5 L/s, the drain should give 1.5 L/s × 10 s = 15 L, shown by the dashed mark. Collecting only 14 L leaves a 1 L gap. Check timing, spillage and the meter before assigning a cause.',
  ],
  'balance-and-closure': [
    234,
    () => <Tank two />,
    'Two feeds and a single drain',
    'The tank gains 0.12 + 0.08 − 0.15 = 0.05 kg/s. Every second the water level rises a little while these rates hold.',
  ],
  'start-level': [
    240,
    Starts,
    'Equal slopes leave a fixed gap',
    'At 0.05 L/s both tanks add 3 L in a minute. The one starting at 2 L ends at 5 L. The other starts at 5 L and ends at 8 L.',
  ],
  'step-chords': [
    240,
    () => <Cooling compare />,
    'A stable step can still miss the temperature',
    'After 600 s a single step predicts zero excess. Two steps give 10 × 0.5² = 2.50 K. The exact result is 10 × e⁻¹ = 10/2.718 ≈ 3.68 K.',
  ],
  'spread-bars': [
    242,
    Spread,
    'Combine independent contributions',
    'The perpendicular sides represent independent standard uncertainties, already expressed in kelvin. The diagonal gives √(0.4² + 0.3²) = 0.5 K. Shared errors can change that result.',
  ],
  'mast-pair': [
    249,
    Masts,
    'The smaller exposed area reduces torque',
    'Air density is 1.2 kg/m³. At 20 m/s, wind pressure is ½ × 1.2 × 20² = 240 Pa. Multiply by the drag coefficient 1.2 and the exposed area for the force, then by the 1 m arm for the moment. A exceeds 60 N·m while B stays below it.',
  ],
  'case-temperature': [
    240,
    Cases,
    'Check the temperature after twenty minutes',
    'The dots mark A at 47.29 °C and B at 41.57 °C. Their steady targets are 50 and 42 °C. Only B stays below the 43 °C limit.',
  ],
  'vapour-gap': [
    382,
    Margins,
    'Count back from 35 kPa',
    'From right to left subtract vapour pressure (2.3 for water near 20 °C), rise (4.9), losses (3.0) and speed cost (7.50 or 2.78), all in kPa. The remaining margin passes 20 kPa only for B.',
  ],
};
