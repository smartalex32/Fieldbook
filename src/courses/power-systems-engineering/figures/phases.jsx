import React from 'react';
import { phasePowers } from '../labs/steady-state.js';
import { Arrow, Busbar, c, Curve, FigurePlot, House, Label, Mark, Note, Phasor, phases, Pole, samples, Tag, tone, TransformerSymbol, Wire, Workshop } from './parts.jsx';

const angles = [0, -120, 120];

function ThreeWaves() {
  const wave = k => d => Math.cos((d + angles[k]) * Math.PI / 180);
  return <>
    <FigurePlot x={36} y={36} w={212} h={112} xDomain={[0, 360]} yDomain={[-1, 1]} xTicks={[[0, '0°'], [120, '120°'], [240, '240°'], [360, '360°']]} yTicks={[-1, 0, 1]} yLabel="Current (of peak)" xLabel="Part of a cycle">{(px, py) => <>
      {phases.map((phase, k) => <Curve key={k} points={samples(wave(k), 0, 360, 90)} px={px} py={py} tone={phase.color} dash={phase.dash} width={2.8} />)}
      {phases.map((phase, k) => <Mark key={k} x={px([10, 120, 240][k]) + (k ? 0 : 4)} y={py(1) - 0 + 18} color={phase.color}>{phase.name}</Mark>)}
    </>}</FigurePlot>
    {phases.map((phase, k) => <Phasor key={k} cx={326} cy={92} r={44} deg={angles[k]} color={phase.color} dash={phase.dash} label={phase.name} gap={11} />)}
    <Note x={326} y={168}>120° apart,</Note><Note x={326} y={184}>sum is zero</Note>
  </>;
}

function LineFromPhases() {
  const [cx, cy, r] = [132, 122, 82];
  const at = deg => [cx + r * Math.cos(deg * Math.PI / 180), cy - r * Math.sin(deg * Math.PI / 180)];
  const [a, b] = [at(0), at(-120)];
  return <>
    {phases.map((phase, k) => <Phasor key={k} cx={cx} cy={cy} r={r} deg={angles[k]} color={phase.color} dash={phase.dash} width={3.2} />)}
    <Arrow x1={b[0]} y1={b[1]} x2={a[0]} y2={a[1]} color={c.ink} width={3.2} />
    <circle cx={cx} cy={cy} r="5" fill={c.ink} /><Mark x={cx - 12} y={cy - 6} anchor="end">neutral</Mark>
    <Mark x={a[0] + 10} y={a[1] + 5} anchor="start" color={phases[0].color}>a</Mark><Mark x={b[0] - 8} y={b[1] + 14} anchor="end" color={phases[1].color}>b</Mark><Mark x={at(120)[0] - 8} y={at(120)[1]} anchor="end" color={phases[2].color}>c</Mark>
    <Mark x={176} y={114} color={phases[0].color}>231 V</Mark><Mark x={162} y={180} anchor="start" color={c.ink}>a to b: 400 V</Mark>
    <Note x={250} y={52} anchor="start">from neutral</Note><Note x={250} y={69} anchor="start">to a line: 231 V</Note>
    <Mark x={250} y={142} anchor="start">231 × √3 = 400</Mark><Note x={286} y={180} anchor="start">leads a by 30°</Note>
  </>;
}

function WyeDelta() {
  const node = (x, y, name, k, dx, dy) => <g><circle cx={x} cy={y} r="4.5" fill={phases[k].color} /><Label x={x + dx} y={y + dy} tone={phases[k].color}>{name}</Label></g>;
  const coil = (x1, y1, x2, y2, color) => <g><Wire d={`M${x1} ${y1}L${x2} ${y2}`} tone={color} width={2.4} /><rect x={(x1 + x2) / 2 - 16} y={(y1 + y2) / 2 - 7} width="32" height="14" rx="3" transform={`rotate(${Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI} ${(x1 + x2) / 2} ${(y1 + y2) / 2})`} fill={c.plot} stroke={color} strokeWidth="2.4" /></g>;
  return <>
    <Tag x={96} y={18} anchor="middle">WYE</Tag><Tag x={302} y={18} anchor="middle">DELTA</Tag>
    {coil(96, 46, 96, 114, c.ink)}{coil(96, 114, 36, 160, c.ink)}{coil(96, 114, 156, 160, c.ink)}
    {coil(302, 46, 236, 160, c.ink)}{coil(302, 46, 368, 160, c.ink)}{coil(236, 160, 368, 160, c.ink)}
    {node(96, 46, 'a', 0, 0, -9)}{node(36, 160, 'b', 1, -14, 6)}{node(156, 160, 'c', 2, 14, 6)}
    {node(302, 46, 'a', 0, 0, -9)}{node(236, 160, 'b', 1, -14, 6)}{node(368, 160, 'c', 2, 14, 6)}
    <circle cx="96" cy="114" r="5" fill={c.ink} /><Mark x={108} y={111} anchor="start">neutral</Mark>
    <Mark x={120} y={84} anchor="start" color={tone.voltage}>231 V</Mark><Mark x={302} y={112} color={tone.voltage}>400 V</Mark><Note x={302} y={129}>across each</Note>
    <Note x={96} y={194}>line current = branch current</Note><Note x={302} y={194}>line current = √3 × branch</Note>
  </>;
}

function SteadyTotal() {
  const T = 1000 / 60;
  const power = t => phasePowers({ activeKw: 80, reactiveKvar: 60, milliseconds: t });
  return <FigurePlot x={52} y={34} w={330} h={132} xDomain={[0, T]} yDomain={[-10, 95]} xTicks={[0, 5, 10, 15]} yTicks={[0, 40, 80]} xLabel="Time (ms)" yLabel="Power into the motor (kW)">{(px, py) => <>
    {phases.map((phase, k) => <Curve key={k} points={samples(t => power(t).each[k], 0, T, 120)} px={px} py={py} tone={phase.color} dash={phase.dash} width={2.6} />)}
    <Curve points={samples(t => power(t).total, 0, T, 4)} px={px} py={py} tone={c.ink} width={4} /><Mark x={px(T / 2)} y={py(85)}>all three together: always 80</Mark>
    {phases.map((phase, k) => <Mark key={k} x={px((0.1024 + [0, 2, 1][k] / 3) * T / 2 + T / 2)} y={py(60) - 6} color={phase.color}>{phase.name}</Mark>)}
  </>}</FigurePlot>;
}

function NeutralReturn() {
  const rows = [['10 A', 10], ['10 A', 10], ['0 A', 0]];
  return <>
    {rows.map(([text, amps], k) => { const y = 36 + k * 34; return <g key={k}>
      <Wire d={`M64 ${y}H236`} tone={phases[k].color} width={2.8} dash={phases[k].dash} />{amps > 0 && <Arrow x1={130} y1={y - 10} x2={176} y2={y - 10} color={tone.current} width={2.4} />}
      <Label x={48} y={y + 5} tone={phases[k].color}>{phases[k].name}</Label><Mark x={196} y={y - 6}>{text}</Mark>
      {amps > 0 ? <House x={254} y={y + 11} w={24} /> : <Mark x={244} y={y + 5} anchor="start" color={c.muted}>off</Mark>}
    </g>; })}
    <Wire d="M64 140H290V36M266 36H290M266 70H290" tone={c.ink} width={2.4} /><Arrow x1={190} y1={152} x2={130} y2={152} color={tone.current} width={2.4} />
    <Label x={48} y={145}>n</Label><Mark x={212} y={157} anchor="start">10 A back</Mark>
    <Phasor cx={334} cy={70} r={40} deg={0} color={phases[0].color} /><Phasor cx={334} cy={70} r={40} deg={-120} color={phases[1].color} dash="6 3" /><Phasor cx={334} cy={70} r={40} deg={-60} color={c.ink} label="sum" gap={14} />
    <Mark x={362} y={60} color={phases[0].color}>a</Mark><Mark x={304} y={104} color={phases[1].color}>b</Mark>
    <Note x={200} y={182}>two arrows 120° apart add up to one of equal length</Note>
  </>;
}

function DivideByBase() {
  const row = (y, title, actual, base) => <g>
    <Tag y={y - 24}>{title}</Tag><rect x="14" y={y - 14} width="372" height="22" rx="3" fill={tone.voltage} fillOpacity=".1" stroke={tone.world} strokeWidth="1.4" />
    <rect x="14" y={y - 14} width="37.2" height="22" rx="3" fill={tone.current} fillOpacity=".6" />
    <Mark x={60} y={y + 2} anchor="start">{actual}</Mark><Mark x={380} y={y + 2} anchor="end" color={c.muted}>{base}</Mark>
  </g>;
  return <>
    {row(46, 'AT 10 kV', '5.77 A flows', 'reference 57.7 A')}
    {row(112, 'AT 400 V', '144 A flows', 'reference 1,443 A')}
    <Mark x={200} y={150}>both are 0.10 of their own reference</Mark>
  </>;
}

function TwoZones() {
  return <>
    <rect x="10" y="38" width="166" height="122" rx="8" fill={tone.voltage} fillOpacity=".08" stroke={tone.voltage} strokeWidth="1.4" /><rect x="224" y="38" width="166" height="122" rx="8" fill={tone.active} fillOpacity=".1" stroke={tone.active} strokeWidth="1.4" />
    <Wire d="M22 66H378" tone={c.ink} width={2.6} /><rect x="178" y="48" width="44" height="36" fill={c.plot} /><TransformerSymbol x={200} y={66} /><Wire d="M176 66H179M221 66H224" tone={c.ink} width={2.6} />
    <Mark x={93} y={56} color={tone.voltage}>10 kV zone</Mark><Mark x={307} y={56}>400 V zone</Mark><Mark x={200} y={104}>25 : 1</Mark>
    <Note x={93} y={92}>current base 57.7 A</Note><Note x={93} y={112}>impedance base 100 Ω</Note><Note x={307} y={92}>current base 1,443 A</Note><Note x={307} y={112}>impedance base 0.16 Ω</Note>
    <Mark x={93} y={144}>voltage 1.0</Mark><Mark x={307} y={144}>voltage 1.0</Mark>
    <Mark x={200} y={24}>one power base for both: 1 MVA</Mark>
  </>;
}

function SameOhms() {
  const bar = (y, base, scale, text) => <g>
    <Tag y={y - 22}>{base}</Tag><rect x="14" y={y - 12} width={scale} height="20" fill={tone.world} fillOpacity=".15" stroke={tone.world} strokeWidth="1.4" /><rect x="14" y={y - 12} width="24" height="20" fill={tone.voltage} fillOpacity=".65" />
    <Mark x={14 + scale + 8} y={y + 3} anchor="start">{text}</Mark>
  </g>;
  return <>
    {bar(44, 'BASE 2 MVA: 0.08 Ω', 133, '0.0048 ÷ 0.08 = 0.06')}{bar(110, 'BASE 1 MVA: 0.16 Ω', 222, '0.0048 ÷ 0.16 = 0.03')}
    <rect x="14" y="138" width="24" height="14" fill={tone.voltage} fillOpacity=".65" /><Note x={46} y={150} anchor="start">the same transformer, 0.0048 Ω at 400 V</Note>
  </>;
}

export default {
  'three-waves': [196, ThreeWaves], 'line-from-phases': [210, LineFromPhases], 'three-phase': [204, WyeDelta], 'neutral-return': [192, NeutralReturn], 'steady-total': [214, SteadyTotal],
  'divide-by-base': [162, DivideByBase], 'per-unit': [170, TwoZones], 'same-ohms': [162, SameOhms],
};
