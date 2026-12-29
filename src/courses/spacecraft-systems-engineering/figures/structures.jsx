import React from 'react';
import { Arrow, c, Label, Line, LoadArrow, Hatch, Panels } from './parts.jsx';
import { Bars, Box, Dot, Key, Plot } from './plots.jsx';
import { MATERIALS, specificStiffness, springFrequency } from '../labs/models.js';
import { extensionMicrons } from '../labs/experiments.js';

function Mount() {
  return (
    <>
      <Hatch x={79} y={187} width={240} height={16} color={c.axis} />
      <Line d="M100 184h32V92H113V76H257V92H238V184H270" width={6} color={c.ink} />
      <path d="M121 41Q185 101 249 41" fill="none" stroke={c.primary} strokeWidth="7" />
      {[132, 238].map((x) => (
        <Arrow key={x} x1={x} y1={92} x2={x} y2={186} head={12} width={3} color={c.primary} />
      ))}
      <LoadArrow x={185} y={71} dx={0} dy={86} />
      <LoadArrow x={185} y={71} dx={135} dy={0} />
      <Label x={185} y={28}>
        Mirror
      </Label>
      <Line d="M188 137H273" dash="3 4" color={c.accent} />
      <Label x={281} y={142} anchor="start">
        Load 6 g
      </Label>
      <Label x={336} y={60}>
        2 g
      </Label>
      <Label x={18} y={121} anchor="start">
        Bracket
      </Label>
      <Line d="M92 116H130" />
      <Label x={200} y={230}>
        Mounting base
      </Label>
    </>
  );
}

function Support() {
  return (
    <>
      <g transform="translate(156 117)">
        <Panels />
        <rect x="-45" y="-66" width="90" height="132" fill={c.plot} stroke={c.ink} strokeWidth="3" />
        <Label x={0} y={5}>
          95 kg
        </Label>
      </g>
      <Hatch x={60} y={183} width={192} height={16} color={c.axis} />
      <LoadArrow x={311} y={179} dx={0} dy={-121} />
      <Label x={302} y={31}>
        Acceleration 6 g
      </Label>
      {[122, 190].map((x) => (
        <LoadArrow key={x} x={x} y={257} dx={0} dy={-57} color={c.primary} />
      ))}
      <Label x={200} y={289}>
        Support force · 5.59 kN
      </Label>
    </>
  );
}

const samples = (count, fn) => Array.from({ length: count + 1 }, (_, i) => [i, fn(i)]);

function BracketMotion() {
  const traces = [
    ['Steady push', (t) => Math.min(1, t / 15)],
    ['Rough road', (t) => Math.sin((t * Math.PI) / 14)],
    ['One bump', (t) => Math.sin((t * Math.PI) / 12) * Math.exp(-t / 32)],
  ];
  return (
    <>
      <Label x={176} y={24} anchor="start">
        Tip displacement
      </Label>
      {traces.map(([name, wave], i) => (
        <g key={name} transform={`translate(0 ${81 + i * 112})`}>
          <Label x={78} y={-35}>
            {name}
          </Label>
          <Line d="M36 33H120M78 33V-21" dash="4 3" />
          <Line d="M78 33Q78 5 100 -21" width={5} color={c.primary} />
          {i > 0 && <Line d="M78 33Q78 5 56 -21" dash="5 3" color={c.primary} />}
          <Dot x={100} y={-21} />
          <Line d="M158 -34V34M158 0H382" dash="4 3" />
          <Line
            d={
              'M' +
              samples(120, wave)
                .map(([t, v]) => [158 + t * 1.85, -31 * v].join(' '))
                .join('L')
            }
            width={3}
            color={c.primary}
          />
        </g>
      ))}
      <Arrow x1={158} y1={358} x2={380} y2={358} />
      <Label x={266} y={384}>
        Time
      </Label>
    </>
  );
}

function Inputs() {
  const waves = [
    () => 0.65,
    (i) => Math.sin((i * Math.PI) / 20),
    (i) => 0.45 * Math.cos(i * 0.52) + 0.25 * Math.sin(i * 1.6) + 0.23 * Math.sin(i * 0.19),
    (i) => 0.4 * Math.sin(i * 1.8) + 0.48 * Math.cos(i * 0.64),
    (i) => (i < 32 ? 0 : Math.cos((i - 32) * 0.8) * Math.exp(-(i - 32) / 8)),
  ];
  return (
    <>
      {['Steady', 'Sine vibration', 'Random vibration', 'Sound', 'Shock'].map((name, i) => (
        <g key={name} transform={`translate(0 ${43 + i * 62})`}>
          <Label x={16} y={5} anchor="start">
            {name}
          </Label>
          <Line d="M166 0H382" dash="3 4" />
          <Line
            d={
              'M' +
              samples(120, waves[i])
                .map(([t, v]) => [166 + t * 1.8, -22 * v].join(' '))
                .join('L')
            }
            width={2.4}
            color={c.primary}
          />
        </g>
      ))}
      <Line d="M184 79V71H256V79" color={c.ink} />
      <Label x={267} y={79} anchor="start">
        40 ms
      </Label>
      <Arrow x1={166} y1={330} x2={382} y2={330} />
      <Label x={274} y={355}>
        Time
      </Label>
    </>
  );
}

function Oscillation() {
  return (
    <>
      <Plot
        xt={[0, 22.3, 44.6, 66.9, 89.2]}
        yt={[-1, 0, 1]}
        yTitle="Tip movement (mm)"
        xTitle="Time (ms)"
        lines={[[samples(160, (i) => Math.cos((Math.PI * i) / 40)).map(([i, v]) => [(i * 89.2) / 160, v])]]}
      />
      <Arrow x1={62} x2={214} y1={59} y2={59} doubleEnded color={c.ink} />
      <Label x={138} y={89}>
        44.6 ms
      </Label>
      {[98, 286].map((x, i) => (
        <g key={x}>
          <Line d={`M${x - 38} 332h76M${x} 332v-56`} dash="4 3" />
          <Line d={`M${x} 332q0 -32 ${i ? -28 : 28} -56`} width={5} color={c.primary} />
          <Box x={x + (i ? -47 : 9)} y={253} w={38} h={23} color={c.primary} />
          <Label x={x} y={357}>
            {i ? '22.3 ms' : '0 ms'}
          </Label>
        </g>
      ))}
    </>
  );
}

function Frequency() {
  const f = (k) => springFrequency({ massKg: 100, stiffnessN_M: k * 1e6 });
  return (
    <>
      <Plot
        xt={[0, 1, 2, 3, 4]}
        yt={[0, 10, 25, 35]}
        yTitle="Frequency (Hz)"
        xTitle="Stiffness (million N/m)"
        lines={[
          [samples(100, (i) => f(i / 25)).map(([i, v]) => [i / 25, v])],
          [
            [
              [0, 25],
              [4, 25],
            ],
            c.ink,
            '6 4',
          ],
        ]}
      >
        {(x, y) => <Dot x={x(1.98)} y={y(f(1.98))} />}
      </Plot>
      <Key y={270}>100 kg mass</Key>
      <Key x={189} y={270} dash="6 4" color={c.ink}>
        25 Hz minimum
      </Key>
    </>
  );
}

function Failures() {
  return (
    <>
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${93 + i * 192} 0)`}>
          <LoadArrow x={0} y={18} dx={0} dy={72} />
          <Label x={15} y={55} anchor="start">
            6 g
          </Label>
          <LoadArrow x={-56} y={100} dx={24} dy={0} />
          <Label x={-42} y={82}>
            2 g
          </Label>
          <Line d={i ? 'M-24 94h48Q-6 151-6 219h-48Q-54 151-24 94Z' : 'M-24 94h48v39l-21 15 21 14v57h-48Z'} color={c.primary} width={4} />
          <Hatch x={-67} y={222} width={130} height={13} color={c.axis} />
          <Label x={0} y={262}>
            {i ? 'Lasting bend' : 'Local buckle'}
          </Label>
        </g>
      ))}
    </>
  );
}

function Stress() {
  return (
    <>
      <Bars
        max={503}
        rows={[
          ['Applied stress', 39.54, '39.54 MPa'],
          ['With factor of 1.25', 49.43, '49.43 MPa', c.accent],
          ['Yield strength', 503, '503 MPa', c.secondary],
        ]}
      />
      <Label x={200} y={202}>
        503 ÷ 49.43 − 1 ≈ 9.18
      </Label>
    </>
  );
}

const metals = [MATERIALS.aluminium, MATERIALS.titanium];
const names = ['Aluminium', 'Titanium'];
function Specific() {
  return (
    <>
      <Label x={200} y={27}>
        Elastic modulus
      </Label>
      <Bars y={43} max={120} rows={metals.map((m, i) => [names[i], m.modulusPa / 1e9, m.modulusPa / 1e9 + ' GPa'])} />
      <Label x={200} y={191}>
        Modulus divided by density
      </Label>
      <Bars
        y={207}
        max={27}
        rows={metals.map((m, i) => [
          names[i],
          specificStiffness(m) / 1e6,
          (specificStiffness(m) / 1e6).toFixed(2) + ' million m²/s²',
          c.secondary,
        ])}
      />
    </>
  );
}

export function Joint({ delta = 25 }) {
  return (
    <>
      <Label x={220} y={24}>
        Original tips
      </Label>
      <Line d="M220 33V218" color={c.ink} dash="5 4" />
      {metals.map((m, i) => {
        const extension = extensionMicrons(m, delta);
        const end = 220 + extension * 0.42;
        return (
          <g key={i} transform={`translate(0 ${68 + 92 * i})`}>
            <Label x={18} y={0} anchor="start">
              {names[i]}
            </Label>
            <Label x={382} y={0} anchor="end">
              {+extension.toFixed(1)} µm
            </Label>
            <Hatch x={15} y={12} width={14} height={42} color={c.axis} />
            <Box x={29} y={19} w={end - 29} h={28} color={i ? c.secondary : c.primary} />
            <Line d={`M${end} 13v40`} width={4} color={i ? c.secondary : c.primary} />
          </g>
        );
      })}
      <Label x={200} y={246}>
        Tip movement enlarged
      </Label>
    </>
  );
}

export default {
  'bracket-load': [248, Mount],
  'bracket-bend': [400, BracketMotion],
  'base-force': [311, Support],
  'launch-loads': [372, Inputs],
  'spring-wave': [375, Oscillation],
  'height-frequency': [288, Frequency],
  'tube-fail': [281, Failures],
  'stress-margin': [222, Stress],
  'specific-bars': [331, Specific],
  'warm-joint': [265, Joint],
};
