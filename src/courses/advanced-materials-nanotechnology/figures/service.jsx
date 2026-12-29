import React from 'react';
import {
  blue,
  teal,
  warm,
  ink,
  c,
  label,
  bar,
  path,
  arrow,
  dot,
  span,
  guide,
  repeat,
  Compare,
  Chart,
  Curve,
  samples,
} from './parts.jsx';
import { Camera } from './foundations.jsx';
import { electrodeCapacity, panelEnergy, candidates, screenEnclosures, stiffnessIndex } from '../labs/models.js';

function Season({ drift = false }) {
  return (
    <Chart
      xTicks={[
        [0, 'Dry'],
        [1, 'Damp'],
      ]}
      xDomain={[-0.16, 1.16]}
      yDomain={[160, 240]}
      yTicks={[160, 180, 200, 220, 240]}
      yLabel="Resistance (Ω)"
      xLabel="Condition"
    >
      {(x, y) => (
        <>
          {path('M' + x(0) + ' ' + y(180) + 'L' + x(1) + ' ' + y(225), blue, 3)}
          {dot(x(0), y(180), blue)}
          {dot(x(1), y(225), blue)}
          {label(x(0), y(180) - 14, '180', blue)}
          {label(x(1), y(225) - 14, '225', blue)}
          {drift ? (
            <>
              {path('M54 ' + y(216) + 'H370', warm, 2, '5 4')}
              {label(128, y(216) - 10, 'Limit 216', warm)}
              {label(279, y(178), '+25%', blue)}
            </>
          ) : (
            <>
              {arrow(124, 162, 302, 162, teal, 2)}
              {label(218, 151, 'Damp exposure', teal)}
              {label(189, 66, 'Rise 45 Ω', blue)}
            </>
          )}
        </>
      )}
    </Chart>
  );
}

function Particles() {
  return repeat(2, (i) => {
    const r = 68 / (i + 1),
      x = 104 + 194 * i;
    return (
      <>
        {dot(x, 109, teal, r, 'var(--plot)')}
        {dot(x, 109, blue, 3)}
        {arrow(x, 109, x + r, 109, blue)}
        {label(x, 22, i ? '0.5 µm radius' : '1 µm radius', blue)}
        {label(x, 204, i ? '6 µm⁻¹' : '3 µm⁻¹', teal)}
        {label(x, 229, 'Area ÷ volume', teal)}
      </>
    );
  });
}

export function Mass({ extra = 0.4, curve = false }) {
  const r = electrodeCapacity(extra);
  return (
    <>
      {label(20, 24, 'Active · 0.8 g', teal, 'start')}
      {label(380, 24, 'Other · ' + extra.toFixed(2) + ' g', warm, 'end')}
      {bar(24, 42, 352, 32, ink, 0.12)}
      {bar(24, 42, 176, 32, teal)}
      {bar(200, 42, 220 * extra, 32, warm)}
      {label(24, 96, 0)}
      {label(200, 96, '0.8 g')}
      {label(372, 96, '1.6 g')}
      {curve ? (
        <g transform="translate(0 118)">
          <Chart
            xLabel="Other mass (g)"
            yLabel="Capacity per gram (mAh/g)"
            xTicks={[0, 0.2, 0.4, 0.6, 0.8]}
            yDomain={[120, 300]}
            yTicks={[150, 200, 250, 300]}
          >
            {(x, y) => (
              <>
                <Curve points={samples((v) => electrodeCapacity(v).perGram, 0, 0.8)} px={x} py={y} />
                {guide('M' + x(extra) + ' 188V' + y(r.perGram))}
                {dot(x(extra), y(r.perGram), blue, 6)}
              </>
            )}
          </Chart>
        </g>
      ) : (
        <>
          {label(200, 142, '0.8 g × 300 mAh/g = 240 mAh', teal)}
          {label(200, 184, '240 mAh ÷ ' + r.total.toFixed(1) + ' g = ' + r.perGram.toFixed(0) + ' mAh/g', blue)}
        </>
      )}
    </>
  );
}

function Contact() {
  return (
    <>
      {label(200, 29, 'What the meter reads · 225 Ω')}
      {path('M54 129V63H346V129', ink, 3)}
      {dot(200, 63, blue, 19, c.plot)}
      {label(200, 69, 'Ω', blue)}
      {bar(44, 109, 35, 41, warm)}
      {bar(321, 109, 35, 41, warm)}
      {bar(79, 122, 242, 28, teal)}
      {bar(26, 150, 348, 22, ink, 0.28)}
      {label(60, 201, '22.5 Ω', warm)}
      {label(200, 201, 'Film · 180 Ω', teal)}
      {label(338, 201, '22.5 Ω', warm)}
      {label(200, 235, 'One possible split')}
    </>
  );
}

export function Years({ repair = 6 }) {
  const r = panelEnergy(repair);
  return (
    <>
      {label(20, 27, 'Replace every two years', ink, 'start')}
      {label(380, 27, r.replacement + ' MJ', blue, 'end')}
      {repeat(3, (i) => (
        <>
          {bar(26 + 116 * i, 45, 114, 36, blue, 0.2)}
          {label(83 + i * 116, 69, '18 MJ', blue)}
        </>
      ))}
      {repeat(4, (i) => (
        <>
          {guide('M' + (26 + i * 116) + ' 84v24')}
          {label(26 + i * 116, 127, 2 * i)}
        </>
      ))}
      {label(200, 150, 'Years of service')}
      {bar(26, 171, 346, 36, teal, 0.22)}
      {label(199, 195, '42 MJ to make + ' + repair + ' MJ to repair', teal)}
      {label(20, 236, 'Keep for six years', ink, 'start')}
      {label(380, 236, r.durable + ' MJ', teal, 'end')}
    </>
  );
}

export function BreakEven({ repair = 12 }) {
  return (
    <Chart
      xLabel="Repairs over six years (MJ)"
      yLabel="Total energy (MJ)"
      xTicks={[0, 6, 12, 15, 20]}
      yTicks={[42, 48, 54, 60]}
      yDomain={[39, 64]}
    >
      {(x, y) => (
        <>
          {path('M54 ' + y(54) + 'H370', blue, 3, '6 4')}
          {label(142, y(54) - 10, 'Replace · 54', blue)}
          {path('M54 ' + y(42) + 'L370 ' + y(62), teal, 3)}
          {label(304, y(43), 'Keep', teal)}
          {guide('M' + x(12) + ' ' + y(54) + 'V188')}
          {dot(x(12), y(54), warm, 5, c.plot)}
          {dot(x(repair), y(panelEnergy(repair).durable), teal, 4)}
        </>
      )}
    </Chart>
  );
}

function Lots() {
  return (
    <Chart
      xLabel="Production lot"
      yLabel="Wet modulus (GPa)"
      xDomain={[0.5, 3.5]}
      xTicks={[1, 2, 3]}
      yDomain={[40, 51]}
      yTicks={[40, 42, 44, 46, 48, 50]}
    >
      {(x, y) => (
        <>
          {[42, 46, 49].map((v, i) => (
            <g key={v}>
              {path(
                'M' + (x(i + 1) - 10) + ' ' + y(v + 1) + 'h20m-10 0v' + (y(v - 1) - y(v + 1)) + 'm-10 0h20',
                i ? teal : blue,
                2,
              )}
              {dot(x(i + 1), y(v), i ? teal : blue)}
              {label(x(i + 1) + 29, y(v) + 6, v)}
            </g>
          ))}
          {path('M54 ' + y(41) + 'H370', warm, 1.8, '5 4')}
          {label(270, y(41) - 9, 'Lower check · 41', warm)}
        </>
      )}
    </Chart>
  );
}

function Coupons() {
  return (
    <>
      {repeat(3, (i) => (
        <g transform={'translate(27 ' + (35 + i * 55) + ')'}>
          {path('M0 0H30L44 8H119L133 0H163V31H133L119 23H44L30 31H0Z', blue, 2, undefined, blue)}
        </g>
      ))}
      {path('M251 41h34v85h77v38H251Z', teal, 3, '6 4')}
      {path('M284 72l45 54h-45Z', teal, 2, '6 4')}
      {dot(268, 62, teal, 6, c.plot)}
      {dot(345, 145, teal, 6, c.plot)}
      {label(110, 212, '3 coupon tests', blue)}
      {label(303, 212, '0 bracket tests', teal)}
    </>
  );
}

const names = ['Laminate', 'Metal', 'Polymer'];
function Lower() {
  return (
    <>
      {label(200, 25, 'Modulus (GPa) · minimum 35')}
      {path('M220 68V202', warm, 2, '6 4')}
      {repeat(3, (i) => {
        const d = candidates[i],
          y = 69 + 53 * i;
        return (
          <>
            {label(98, y + 5, names[i], ink, 'end')}
            {arrow(115 + d.nominal * 3, y, 115 + d.lower * 3, y, blue, 3)}
            {dot(115 + d.nominal * 3, y, blue, 5, c.plot)}
            {dot(115 + d.lower * 3, y, d.lower < 35 ? warm : blue)}
            {label(115 + d.nominal * 3 + (i === 2 ? -3 : 0), y - 13, d.nominal, blue)}
            {label(115 + d.lower * 3, y - 13, d.lower, d.lower < 35 ? warm : ink)}
          </>
        );
      })}
      {path('M115 203H355')}
      {[0, 20, 35, 50, 80].map((v) => (
        <g key={v}>{label(115 + 3 * v, 227, v)}</g>
      ))}
    </>
  );
}

function Wet() {
  return (
    <>
      {label(200, 26, 'Wet stiffness retained (%)')}
      {[85, 90].map((v, i) => (
        <g key={v}>
          {path('M' + (110 + 13 * (v - 80)) + ' 68v140', i ? warm : ink, 2, '5 4')}
          {label(110 + 13 * (v - 80), 57, v + '%', i ? warm : ink)}
        </g>
      ))}
      {screenEnclosures(1.15, 35, 90).map((d, i) => {
        const y = 88 + i * 51,
          x = 110 + 13 * (d.retention - 80);
        return (
          <g key={d.id}>
            {label(98, y + 5, names[i], ink, 'end')}
            {path('M110 ' + y + 'h260', c.axis, 1.5)}
            {dot(x, y, d.failures.length ? warm : teal, 6)}
            {label(i === 0 ? x - 4 : x + 26, y + 24, d.retention + '%')}
          </g>
        );
      })}
      {label(200, 235, 'Polymer still falls short on stiffness', warm)}
    </>
  );
}

function Index() {
  const { density, lower } = candidates[0],
    log = Math.log10;
  const point = [log(density), log(lower)];
  return (
    <Chart
      xLabel="log₁₀ density (Mg/m³)"
      yLabel="log₁₀ modulus (GPa)"
      xDomain={[0, 0.5]}
      xTicks={[0, 0.1, 0.2, 0.3, 0.4, 0.5]}
      yDomain={[1, 2.2]}
      yTicks={[1, 1.4, 1.8, 2.2]}
    >
      {(x, y) => (
        <>
          {['panel', 'tie'].map((kind, i) => {
            const slope = i ? 1 : 3,
              b = slope * log(stiffnessIndex(lower, density, kind)),
              end = Math.min(0.5, (2.2 - b) / slope);
            return (
              <g key={kind}>
                {path(
                  'M' + x(0) + ' ' + y(b) + 'L' + x(end) + ' ' + y(slope * end + b),
                  i ? teal : blue,
                  3,
                  i ? '6 4' : undefined,
                )}
              </g>
            );
          })}
          {dot(x(point[0]), y(point[1]), warm, 6)}
          {label(126, 61, 'Panel · 3', blue)}
          {label(302, 162, 'Tie · 1', teal)}
          {label(214, 144, 'Laminate', warm)}
        </>
      )}
    </Chart>
  );
}

function WindowTest() {
  return (
    <>
      {label(200, 25, 'Assembled windows · percentage')}
      {repeat(2, (j) => (
        <g transform={'translate(0 ' + j * 134 + ')'}>
          {label(15, 60, j ? 'Drift' : 'Transmission', ink, 'start')}
          {label(380, 60, j ? 'Maximum 20%' : 'Minimum 85%', warm, 'end')}
          {repeat(2, (i) => {
            const value = [
                [88, 91],
                [8, 24],
              ][j][i],
              y = 83 + i * 35;
            return (
              <>
                {label(99, y + 6, i ? 'Prototype' : 'Existing', ink, 'end')}
                {bar(109, y - 9, 2.25 * value, 18, i ? teal : blue)}
                {label(375, y + 6, value + '%', i ? teal : blue, 'end')}
              </>
            );
          })}
          {path('M' + (109 + 2.25 * (j ? 20 : 85)) + ' 70v64', warm, 3, '5 4')}
        </g>
      ))}
    </>
  );
}

function Fallback() {
  return (
    <>
      <Compare
        rows={candidates.slice(0, 2).map((v, i) => [v.label, v.mass, i ? teal : blue, v.mass.toFixed(2)])}
        max={1.2}
        unit="kg"
        limit={1.15}
        limitName="Maximum"
      />
      {label(200, 203, 'Wet minimum · 90%')}
      {label(106, 236, 'Laminate · 88%', warm)}
      {label(296, 236, 'Metal · 95%', teal)}
    </>
  );
}

function Energy() {
  return (
    <>
      <Chart
        xLabel="Charge delivered (Ah)"
        yLabel="Mean voltage (V)"
        xTicks={[0, 0.2, 0.4, 0.6]}
        yTicks={[0, 1.6, 3.2, 4]}
      >
        {(x, y) => (
          <>
            {bar(x(0), y(3.2), x(0.6) - x(0), y(0) - y(3.2), teal, 0.32)}
            {path('M54 ' + y(3.2) + 'H370', teal, 3)}
            {label(210, 116, '0.60 Ah × 3.2 V')}
            {label(210, 146, '1.92 Wh', teal)}
          </>
        )}
      </Chart>
      {label(200, 263, 'Required · 1.80 Wh')}
      {label(200, 295, 'New cell energy · unknown', warm)}
    </>
  );
}

export default {
  'season-record': [
    241,
    Season,
    'Compare two readings on the same film',
    'An initial reading of 180 Ω rises to 225 Ω after damp exposure. The change is 45 Ω. The line links the two measurements. How quickly the resistance changed is unknown.',
  ],
  'service-limit': [
    180,
    () => (
      <Compare
        rows={[
          ['Dry', 180],
          ['Damp', 225, teal],
        ]}
        max={250}
        unit="Ω"
        limit={216}
        limitName="Maximum"
      />
    ),
    'Decide when the film fails',
    'Allow a rise of 20% above 180 Ω. That gives a limit of 180 × 1.20 = 216 Ω. The damp reading exceeds it by 9 Ω.',
  ],
  'nanostructured-energy-storage': [
    250,
    Particles,
    'Halve the route to the centre',
    'Each arrow is one radius. For a smooth sphere the area divided by volume is three divided by the radius. Halving the radius from 1 to 0.5 micrometres doubles this ratio from 3 to 6 per micrometre.',
  ],
  'electrode-mass': [
    204,
    Mass,
    'Weigh the parts that carry the active powder',
    'The example powder stores 300 milliampere-hours per gram (mAh/g). Adding 0.4 g of other material keeps total charge at 240 mAh. The complete electrode provides 200 mAh/g.',
  ],
  'damp-contact': [
    256,
    Contact,
    'A meter sees the whole path',
    'Two contacts of 22.5 Ω in series with an unchanged 180 Ω film would also give 225 Ω. This possible explanation needs a separate contact measurement.',
  ],
  'drift-line': [
    241,
    () => <Season drift />,
    'Divide by the initial reading',
    'The increase is 45 ÷ 180 = 25%. This exceeds the 20% limit by five percentage points. The dashed line is the resistance at that limit.',
  ],
  'panel-timeline': [
    257,
    Years,
    'Compare the same six years',
    'Make three panels at 18 MJ each, or make one at 42 MJ and spend 6 MJ on repairs. The second option uses 48 MJ, saving 6 MJ within this partial account.',
  ],
  'break-even': [
    243,
    BreakEven,
    'Find the repair allowance',
    'Both options use 54 MJ when repairs reach 54 − 42 = 12 MJ. Below this crossing the longer-lived panel uses less energy. Above it, replacement uses less.',
  ],
  'job-section': [
    248,
    () => <Camera cell />,
    'Give the window, housing and cell separate tests',
    'The existing cell has 1.92 − 1.80 = 0.12 watt-hours (Wh) to spare. Light entering the sensor and movement of the housing need separate measurements.',
  ],
  'screen-mass': [
    180,
    () => (
      <Compare
        rows={[
          ['Polymer', 24],
          ['Minimum', 35, teal],
        ]}
        max={40}
        unit="GPa"
      />
    ),
    'Screen out a light but flexible part',
    'The 0.82 kg enclosure has a lower stiffness value of 24 GPa. It misses the 35 GPa requirement by 11 GPa. Exclude it before comparing masses.',
  ],
  'evidence-across-production-lots': [
    243,
    Lots,
    'Separate measurement uncertainty from lot differences',
    'Each dot is one wet coupon. Whiskers show the reported ±1 GPa. The simple lower check is 42 − 1 = 41 GPa. The dots span 49 − 42 = 7 GPa. None tells us the spread within its lot.',
  ],
  'coupon-full': [
    235,
    Coupons,
    'Look for missing assembly evidence',
    'Three small specimens have been tested. The dashed bracket has no reported result. A test with its fasteners and actual load direction would address a different question.',
  ],
  'lower-dots': [
    246,
    Lower,
    'Use the supplied lower stiffness values',
    'Arrows lead from the nominal ring to the solid lower point. Laminate drops from 50 to 40 GPa, metal from 70 to 60 and filled polymer from 32 to 24. The polymer misses 35 GPa.',
  ],
  'wet-switch': [
    255,
    Wet,
    'Raise the wet requirement',
    'The 88% laminate clears 85% but falls two points short of 90%. Metal clears both. The polymer reaches 90% exactly, yet its lower modulus remains below 35 GPa.',
  ],
  'index-tilt': [
    245,
    Index,
    'Change what the design can resize',
    'The lines pass through the laminate at 40 GPa and 1.55 Mg/m³. A panel guide has slope 3 and a tie guide slope 1 on these logarithmic axes. The indices are ∛40 ÷ 1.55 ≈ 2.21 for the panel and 40 ÷ 1.55 ≈ 25.81 for the tie. Compare only within one geometry.',
  ],
  'window-trial': [
    288,
    WindowTest,
    'Check transmission and drift together',
    'Both windows clear 85% transmission. Only the existing one also stays within 20% electrical drift. The prototype misses that limit by four percentage points.',
  ],
  'fallback-load': [
    256,
    Fallback,
    'Weigh the fallback under a stricter requirement',
    'At 90% wet retention the laminate fails and the metal clears the new minimum by five points. The switch costs 1.10 − 1.00 = 0.10 kg. Both are under 1.15 kg.',
  ],
  'energy-trial': [
    315,
    Energy,
    'Use delivered energy after cycling',
    'This equivalent rectangle uses mean voltage over the delivered charge. Its area is 1.92 Wh. That is 0.12 ÷ 1.80 ≈ 6.7% above the required energy. The powder test supplies no finished-cell energy.',
  ],
};
