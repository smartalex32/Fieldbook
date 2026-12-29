import React from 'react';
import { Arrow, c, Craft, Dot, Label, Line, Ruler, Span, Station, Sticks } from './parts.jsx';
import { correctionBudget } from '../labs/models.js';
import { phaseReading } from '../labs/observations.js';

export function Pair({ timing = false }) {
  return (
    <>
      <Craft at={[200, 30]} />
      {[75, 325].map((x, i) => (
        <g key={x}>
          <Arrow x1={195 + 10 * i} y1={42} x2={x} y2={156} width={3} head={11} />
          <Station x={x} y={168} />
          <Label x={x} y={212}>
            {(timing ? ['A · +52 ns', 'B · +19 ns'] : ['Base · +6 m', 'Rover · +8 m'])[i]}
          </Label>
        </g>
      ))}
      <Span x1={104} x2={296} y={181} />
      <Label x={200} y={158}>
        {timing ? '33 ns' : '2 m'}
      </Label>
    </>
  );
}

export function Dial({ x, y, fraction, r = 62 }) {
  const angle = (phaseReading(0, fraction).degrees * Math.PI) / 180;
  const p = (a, d) => [x + d * Math.sin(a), y - d * Math.cos(a)];
  const tip = p(angle, r - 6);
  return (
    <>
      <circle cx={x} cy={y} r={r} stroke={c.axis} strokeWidth="2" fill="none" />
      {Array.from({ length: 20 }, (_, i) => (
        <Line
          key={i}
          from={p((i * Math.PI) / 10, r)}
          to={p((i * Math.PI) / 10, r - (i % 5 ? 5 : 12))}
          color={i % 5 ? c.axis : c.ink}
        />
      ))}
      {fraction > 0 && (
        <path
          d={`M${x} ${y}v${-r + 14}A${r - 14} ${r - 14} 0 ${fraction > 0.5 ? 1 : 0} 1 ${p(angle, r - 14)}Z`}
          fill={c.primary}
          fillOpacity=".17"
        />
      )}
      <Arrow x1={x} y1={y} x2={tip[0]} y2={tip[1]} width={4} head={12} />
      <Dot at={[x, y]} />
      <Label x={x} y={y - r - 12}>
        0
      </Label>
    </>
  );
}

function Comparison({ distance = false, step = false }) {
  return [120, step ? 120 : 121].map((whole, i) => {
    const f = step && i ? 0.35 : 0.25;
    const x = i ? 297 : 103;
    return (
      <g key={x}>
        <Dial x={x} y={105} fraction={f} />
        <Label x={x} y={197}>
          {whole + f} turns
        </Label>
        {distance ? (
          <Label x={x} y={229}>
            {phaseReading(whole, f).path.toFixed(4)} m
          </Label>
        ) : (
          <polyline
            points={Array.from({ length: 51 + 40 * i }, (_, j) => [
              x - 70 + j * 1.6,
              232 - 12 * Math.sin((j * Math.PI) / 20),
            ]).join(' ')}
            stroke={c.secondary}
            strokeWidth="3"
            fill="none"
          />
        )}
      </g>
    );
  });
}

function Network() {
  return (
    <>
      <Label x={73} y={33}>
        One base
      </Label>
      <Label x={266} y={33}>
        Regional network
      </Label>
      <path
        d="M155 145Q146 46 260 63T344 172Q265 228 155 145Z"
        fill={c.secondary}
        fillOpacity=".08"
        stroke={c.secondary}
        strokeDasharray="6 4"
        strokeWidth="2"
      />
      <Line from={[70, 88]} to={[70, 168]} dash="5 4" />
      {[
        [70, 80],
        [206, 99],
        [269, 140],
        [311, 90],
      ].map(([x, y]) => (
        <Station key={x} x={x} y={y} />
      ))}
      <Dot at={[70, 168]} r={7} />
      <Dot at={[365, 195]} r={7} />
      <Label x={70} y={198}>
        Rover
      </Label>
      <Label x={370} y={223} anchor="end">
        Rover outside
      </Label>
    </>
  );
}

export function Lanes({ rows, label = 'Elapsed time (min)', ticks = [0, 2, 4, 6, 8, 10] }) {
  const x = (t) => 113 + (260 * t) / ticks.at(-1);
  return (
    <>
      {rows.map(([name, intervals, color = c.primary], i) => {
        const y = 43 + 54 * i;
        return (
          <g key={name}>
            <Label x={101} y={y + 5} anchor="end">
              {name}
            </Label>
            <Line from={[113, y]} to={[373, y]} color={c.axis} dash="4 3" />
            {intervals.map(([a, b]) => (
              <Line key={a} from={[x(a), y]} to={[x(b), y]} color={color} width={16} />
            ))}
          </g>
        );
      })}
      <Ruler x={x} ticks={ticks} label={label} y={28 + 54 * rows.length} />
    </>
  );
}

const base = correctionBudget(6, true);
export default {
  'base-pair': [
    231,
    Pair,
    'One satellite, two receivers',
    'The base measures a 6 m excess. Subtract it from the rover’s 8 m excess and 2 m remains at the rover.',
  ],
  'phase-entry': [
    265,
    Comparison,
    'A full wave leaves the pointer unchanged',
    'The two traces show the final turns. The extra whole wave on the right ends at the same quarter turn.',
  ],
  'reference-bars': [
    238,
    () => (
      <Sticks
        rows={[
          ['Raw', base.rawM],
          ['Estimate', 6],
          ['Applied', base.appliedM, c.accent],
          ['Remaining', base.correctedM, c.secondary],
        ]}
        ticks={[-8, -4, 0, 4, 8]}
        unit="Range effect (m)"
      />
    ),
    'The adjustment has the opposite sign',
    'The base estimates +6 m. Applying −6 m once leaves +2 m at the rover.',
  ],
  'stale-shift': [
    170,
    () => (
      <Sticks
        rows={[6, 12].map((v) => ['Use +' + v + ' m', correctionBudget(v, true).correctedM])}
        ticks={[-4, -2, 0, 2, 4]}
        unit="Remaining error (m)"
      />
    ),
    'An estimate can overshoot',
    'Subtracting 12 m from the same 8 m excess leaves the rover 4 m short.',
  ],
  'regional-net': [
    244,
    Network,
    'Check the service boundary',
    'A single nearby base can share a local estimate. The three monitors support a region, but the second rover is outside the dashed service boundary.',
  ],
  'phase-dial': [
    251,
    () => <Comparison distance />,
    'One wavelength between candidates',
    'The pointer gives the same fraction on both paths. The extra whole turn adds 0.19 m.',
  ],
  'fraction-step': [
    251,
    () => <Comparison distance step />,
    'A tenth of a turn more',
    'The pointer advances 36°. With a 0.19 m wavelength, the extra distance is 0.019 m.',
  ],
  'rtk-gap': [
    207,
    () => (
      <Lanes
        rows={[
          ['Rover', [[0, 10]]],
          [
            'Base link',
            [
              [0, 4],
              [6, 10],
            ],
            c.secondary,
          ],
        ]}
      />
    ),
    'Two stretches of usable link',
    'The rover logs ten minutes. The base link covers eight, with a two-minute gap that breaks continuity.',
  ],
  'ppp-span': [
    207,
    () => (
      <Lanes
        rows={[
          ['Station', [[0, 10]]],
          ['Products', [[0, 8]], c.secondary],
        ]}
      />
    ),
    'A recording outlasts its products',
    'Precise orbit and clock data stop at minute eight. The final two minutes lack coverage even if the earlier fit had settled.',
  ],
};
