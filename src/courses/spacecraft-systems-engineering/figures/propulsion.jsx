import React from 'react';
import { Arrow, c, Hatch, Label, Line, Satellite } from './parts.jsx';
import { Bars, Box, curve, Dot, Key, Plot } from './plots.jsx';
import { exhaustVelocity, propellantMass } from '../labs/models.js';

function Decay() {
  return (
    <>
      <path d="M10 239Q200 133 390 239V259H10Z" fill={c.primary} opacity=".2" />
      <Line d="M10 112Q200 -8 390 112" color={c.primary} width={3} />
      <Line d="M10 166Q200 46 390 166" color={c.accent} width={3} dash="6 4" />
      <Satellite x={200} y={52} scale={0.55} />
      <Arrow x1={138} y1={52} x2={31} y2={52} color={c.accent} head={13} width={3} />
      <Arrow x1={262} y1={52} x2={369} y2={52} head={13} width={3} />
      <Label x={81} y={34}>
        Drag
      </Label>
      <Label x={320} y={34}>
        Travel
      </Label>
      <Line d="M279 66h14M286 66v54M279 120h14" color={c.ink} />
      <Label x={287} y={162}>
        1 km lower
      </Label>
      <Label x={200} y={233}>
        Earth
      </Label>
      <Key y={292}>550 km</Key>
      <Key x={211} y={292} color={c.accent} dash="6 4">
        549 km
      </Key>
    </>
  );
}

function Budget() {
  return (
    <>
      <Box x={18} y={60} w={145.6} h={51} color={c.primary}>
        20 m/s
      </Box>
      <Hatch x={163.6} y={60} width={218.4} height={51} />
      <Label x={272} y={91} halo={c.plot}>
        30 m/s
      </Label>
      <Label x={91} y={39}>
        First change
      </Label>
      <Label x={272} y={39}>
        Second change
      </Label>
      <Line d="M18 125v9H382v-9" />
      <Label x={200} y={165}>
        Total budget · 50 m/s
      </Label>
    </>
  );
}

function Exhaust() {
  return (
    <>
      <Box x={173} y={77} w={63} h={66} />
      <Label x={146} y={166}>
        Nozzle
      </Label>
      <Line d="M146 146V128" />
      <path d="M173 104l-42 -15v42l42 -15Z" fill={c.accent} opacity=".3" stroke={c.accent} strokeWidth="2" />
      <Arrow x1={129} x2={22} y1={110} y2={110} color={c.accent} head={14} width={4} />
      <Arrow x1={238} x2={378} y1={110} y2={110} head={14} width={4} />
      <Label x={76} y={71}>
        Exhaust
      </Label>
      <Label x={315} y={71}>
        Thrust
      </Label>
      <Label x={200} y={225}>
        Effective exhaust speed · 2,157 m/s
      </Label>
    </>
  );
}

function Flow() {
  return (
    <>
      <Label x={200} y={27}>
        Mass leaving at 1 N thrust
      </Label>
      <Bars
        y={44}
        max={0.5}
        rows={[220, 1500].map((t) => [
          'Specific impulse ' + (t === 1500 ? '1,500' : '220') + ' s',
          1000 / exhaustVelocity(t),
          (1000 / exhaustVelocity(t)).toFixed(3) + ' g/s',
        ])}
      />
    </>
  );
}

function Pulses() {
  return (
    <>
      <Plot
        xt={[0, 5, 10, 15, 20]}
        yt={[0, 1, 2]}
        xTitle="Time (s)"
        yTitle="Thrust (N)"
        lines={[
          [
            [
              [0, 1],
              [10, 1],
              [10, 0],
            ],
          ],
          [
            [
              [15, 0],
              [15, 2],
              [20, 2],
              [20, 0],
            ],
            c.accent,
          ],
        ]}
      >
        {(x, y) => (
          <>
            <Box x={62} y={y(1)} w={152} h={67.5} color={c.primary}>
              10 N·s
            </Box>
            <Box x={x(15)} y={y(2)} w={76} h={135} color={c.accent}>
              10 N·s
            </Box>
          </>
        )}
      </Plot>
    </>
  );
}

const mass = (specificImpulseS, deltaV = 50) => propellantMass({ initialMassKg: 95, specificImpulseS, deltaV });

function Wet() {
  return (
    <>
      <Label x={18} y={29} anchor="start">
        At launch · 95 kg
      </Label>
      <Box x={18} y={47} w={364} h={42} color={c.primary} />
      <Hatch x={373.65} y={47} width={8.35} height={42} />
      <Line d="M378 92v30H261" color={c.accent} />
      <Label x={251} y={128} anchor="end">
        2.18 kg expelled
      </Label>
      <Box x={18} y={154} w={355.65} h={42} color={c.primary}>
        92.82 kg still aboard
      </Box>
    </>
  );
}

function Rocket() {
  return (
    <>
      <Plot
        xt={[0, 25, 50, 75, 100]}
        yt={[0, 1, 2, 3, 4, 5]}
        xTitle="Velocity change (m/s)"
        yTitle="Propellant (kg)"
        lines={[
          [curve(0, 100, (v) => mass(220, v))],
          [
            [
              [0, 3],
              [100, 3],
            ],
            c.ink,
            '6 4',
          ],
        ]}
      >
        {(x, y) => <Dot x={x(50)} y={y(mass(220))} />}
      </Plot>
      <Key y={274}>220 s engine</Key>
      <Key x={202} y={274} color={c.ink} dash="6 4">
        3 kg allowance
      </Key>
    </>
  );
}

function Classes() {
  return (
    <Bars
      max={8}
      rows={[60, 220, 1500].map((t, i) => [
        ['Cold gas', 'Monopropellant', 'Electric'][i] + ' · ' + t + ' s',
        mass(t),
        mass(t).toFixed(i === 2 ? 3 : 2) + ' kg',
      ])}
    />
  );
}

function Slot() {
  return (
    <Bars
      max={3}
      limit={2}
      rows={[
        ['Available time', 2, '2 hours', c.secondary],
        ['Time needed', 3, '3 hours', c.accent],
      ]}
    />
  );
}

export default {
  'drag-orbit': [313, Decay],
  'supplied-budget': [184, Budget],
  'exhaust-vectors': [245, Exhaust],
  'flow-scale': [168, Flow],
  'force-duration': [254, Pulses],
  'wet-dry': [218, Wet],
  'rocket-curve': [294, Rocket],
  'propulsion-technology-comparison': [183, Classes],
  'time-slot': [125, Slot],
};
