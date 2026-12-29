import React from 'react';
import { c, Hatch, Label, Line } from './parts.jsx';
import { Bars, Box, Dot, Key, Plot } from './plots.jsx';
import { coupledTrade } from '../labs/models.js';

const design = (imagingMinPerOrbit, contactMinPerDay = 32) =>
  coupledTrade({
    imagingMinPerOrbit,
    contactMinPerDay,
    arrayAreaM2: 0.45,
    batteryWh: 120,
    radiatorAreaM2: 0.05,
  });
const initial = design(6);
const longer = design(10);
const extra = design(10, 40);

function Additional({ contact = false }) {
  const from = contact ? 32 : 6,
    to = contact ? 40 : 10;
  const split = 16 + (368 * from) / to;
  return (
    <>
      <Box x={16} y={49} w={split - 16} h={45} color={c.primary}>
        {from} min
      </Box>
      <Hatch x={split} y={49} width={384 - split} height={45} color={c.accent} />
      <Label x={(split + 384) / 2} y={31}>
        +{to - from} min
      </Label>
      <Line d={`M${(split + 384) / 2} 99V125H92v17M302 125v17`} />
      <Label x={92} y={170}>
        {contact ? 'More capacity' : 'More data'}
      </Label>
      <Label x={302} y={170}>
        More energy
      </Label>
      <Label x={92} y={204} fill={c.primary}>
        +{contact ? '43.2' : '4.8'} Gbit
      </Label>
      <Label x={302} y={204} fill={c.accent}>
        +{contact ? 4 : 2.8} Wh
      </Label>
    </>
  );
}

function Daily() {
  return (
    <>
      <Bars
        max={190}
        limit={initial.data.downlinkGbit}
        rows={[initial, longer].map(({ data }, i) => [
          (i ? 10 : 6) + ' min per orbit',
          data.generatedGbit,
          data.generatedGbit.toFixed(1) + ' Gbit',
        ])}
      />
      <Key y={148} color={c.ink} dash="4 2">
        Daily capacity · 172.8 Gbit
      </Key>
    </>
  );
}

function Matrix() {
  const names = ['Radio', 'Power', 'Thermal'];
  return (
    <>
      <Label x={243} y={26}>
        Receiver
      </Label>
      <Label x={14} y={67} anchor="start">
        Source
      </Label>
      {names.map((name, i) => (
        <g key={name}>
          <Label x={148 + i * 94} y={67}>
            {name}
          </Label>
          <Label x={14} y={115 + i * 57} anchor="start">
            {name}
          </Label>
          {names.map((receiver, j) => (
            <Box
              key={receiver}
              x={103 + j * 94}
              y={84 + i * 57}
              w={90}
              h={52}
              color={i === j || !j ? c.axis : j === 1 ? c.accent : c.secondary}
            >
              {i === j ? '·' : j === 2 ? 'Heat' : j === 1 ? (i === 0 ? 'Draw' : 'Heater') : ''}
            </Box>
          ))}
        </g>
      ))}
      <Line d="M291 141h90v52h-90Z M197 198h90v52h-90Z" width={3} color={c.ink} />
    </>
  );
}

function Generation() {
  const rate = longer.data.generatedGbit / 10;
  const limit = initial.data.downlinkGbit;
  return (
    <>
      <Plot
        xt={[0, 2, 4, 6, 8, 10, 12]}
        yt={[0, 60, 120, 180, 240]}
        xTitle="Imaging per orbit (min)"
        yTitle="Daily data (Gbit)"
        lines={[
          [
            [
              [0, 0],
              [12, 12 * rate],
            ],
          ],
          [
            [
              [0, limit],
              [12, limit],
            ],
            c.ink,
            '6 4',
          ],
        ]}
      >
        {(x, y) => <Dot x={x(limit / rate)} y={y(limit)} />}
      </Plot>
      <Key y={275}>Images</Key>
      <Key x={159} y={275} color={c.ink} dash="6 4">
        172.8 Gbit capacity
      </Key>
    </>
  );
}

function Margins() {
  const x = (v) => 162 + 340 * v;
  return (
    <>
      <Key y={28}>6 min</Key>
      <Key x={206} y={28} color={c.accent}>
        10 min
      </Key>
      {['Mass', 'Array', 'Battery', 'Temperature', 'Data'].map((title, i) => (
        <g key={title} transform={`translate(0 ${54 + 52 * i})`}>
          <Label x={12} y={23} anchor="start">
            {title}
          </Label>
          {[initial, longer].map(({ checks }, j) => {
            const { margin } = checks[i];
            return (
              <rect
                key={j}
                x={x(Math.min(0, margin))}
                y={j * 17}
                height={12}
                width={340 * Math.abs(margin)}
                fill={j ? c.accent : c.primary}
              />
            );
          })}
        </g>
      ))}
      <Label x={148} y={372} anchor="end">
        Short
      </Label>
      <Label x={176} y={372} anchor="start">
        Spare
      </Label>
      {[0, 0.2, 0.4, 0.6].map((m) => (
        <g key={m}>
          <Line
            d={m === 0.2 ? `M${x(m)} 41V152m0 24V274m0 24V309` : `M${x(m)} 41V309`}
            color={m ? c.axis : c.ink}
            dash={m ? '3 4' : undefined}
          />
          <Label x={x(m)} y={335}>
            {100 * m}%
          </Label>
        </g>
      ))}
      <Label x={216} y={170} anchor="start" halo={c.plot}>
        {(100 * initial.checks[2].margin).toFixed(2)}%
      </Label>
      <Label x={176} y={291} anchor="start" halo={c.plot}>
        −{(-100 * longer.checks[4].margin).toFixed(2)}%
      </Label>
    </>
  );
}

function Paths() {
  return (
    <>
      <Label x={18} y={29} anchor="start">
        Direct to loads
      </Label>
      <Box x={18} y={46} w={364} h={31} />
      <rect x="18" y="46" width={364 * 0.85} height="31" fill={c.accent} opacity=".76" />
      <Label x={382} y={29} anchor="end">
        85%
      </Label>
      <Label x={18} y={125} anchor="start">
        Via battery
      </Label>
      <Label x={382} y={125} anchor="end">
        65.025%
      </Label>
      {[0.85, 0.85 * 0.85, 0.85 * 0.85 * 0.9].map((fraction, i) => (
        <g key={i} transform={`translate(0 ${143 + 50 * i})`}>
          <rect x={18} width={364 * fraction} height={31} fill={c.accent} opacity=".22" />
          <Line d={`M18 31h${364 * fraction}V0`} color={c.accent} />
          <Label x={30} y={22} anchor="start">
            {['Direct route × 0.85', 'Charge × 0.85', 'Discharge × 0.90'][i]}
          </Label>
        </g>
      ))}
    </>
  );
}

function Review() {
  const usable = longer.data.downlinkGbit / 1.2;
  return (
    <>
      <Bars
        max={160}
        rows={[initial, longer].map(({ scienceMinPerDay: t }, i) => [(i ? 10 : 6) + ' min per orbit', t, t.toFixed(2) + ' min/day'])}
      />
      <Hatch x={16 + (368 * usable) / 160} y={89} width={(368 * (longer.scienceMinPerDay - usable)) / 160} height={16} color={c.danger} />
      <Line d="M355 108v37H309" color={c.danger} />
      <Label x={299} y={151} anchor="end">
        6.55 min beyond link capacity
      </Label>
    </>
  );
}

function Conditional() {
  return (
    <>
      <Bars
        max={220}
        limit={longer.data.generatedGbit}
        rows={[longer, extra].map(({ data }, i) => [(i ? 40 : 32) + ' min contact', data.downlinkGbit, data.downlinkGbit + ' Gbit'])}
      />
      <Key y={152} color={c.ink} dash="4 2">
        Daily demand · 180.66 Gbit
      </Key>
    </>
  );
}

export default {
  'extra-images': [225, Additional],
  'whole-limit': [170, Daily],
  'tracing-subsystem-coupling': [271, Matrix],
  'longer-contact': [225, () => <Additional contact />],
  'science-load': [295, Generation],
  'binding-bars': [390, Margins],
  'energy-path': [294, Paths],
  'review-pair': [174, Review],
  'conditional-link': [174, Conditional],
};
