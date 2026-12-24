import React from 'react';
import { Arrow, Busbar, c, Curve, Earth, FigurePlot, House, Label, Machine, Mark, Note, Phasor, phases, samples, sequenceTone, Tag, tone, Wire, Workshop } from './parts.jsx';
import { voltageRoots } from '../labs/power-flow.js';
import { swing } from '../labs/studies.js';

function LoadTypes() {
  return <FigurePlot x={52} y={36} w={330} h={124} xDomain={[0.6, 1]} yDomain={[0.4, 1.8]} xTicks={[0.6, 0.7, 0.8, 0.9, 1].map(v => [v, v.toFixed(1)])} yTicks={[0.5, 1, 1.5]} yLabel="Current drawn (p.u.)" xLabel="Voltage at the load (p.u.)">{(px, py) => <>
    <Curve points={samples(v => 1 / v, 0.6, 1)} px={px} py={py} tone={tone.fault} width={3.2} /><Curve points={[[0.6, 0.6], [1, 1]]} px={px} py={py} tone={tone.voltage} width={3.2} dash="7 4" />
    <Mark x={px(0.72)} y={py(1.7)} anchor="start" color={tone.fault}>motor drive: same power,</Mark><Mark x={px(0.72)} y={py(1.7) + 17} anchor="start" color={tone.fault}>so more current</Mark><Mark x={px(0.76)} y={py(0.58)} anchor="start" color={tone.voltage}>heater: less current</Mark>
  </>}</FigurePlot>;
}

function NoseCurve() {
  const fold = 1.20126;
  const branch = key => samples(m => voltageRoots(Math.min(m, fold), 0.5)[key], 0, fold, 120);
  return <FigurePlot x={52} y={36} w={330} h={148} xDomain={[0, 1.6]} yDomain={[0, 1.05]} xTicks={[[0, '0'], [0.5, '50%'], [1, '100%'], [1.5, '150%']]} yTicks={[0, 0.5, [0.9, '0.9']]} yLabel="Voltage at the load (p.u.)" xLabel="Load">{(px, py) => <>
    <Curve points={[[0, 0.9], [1.6, 0.9]]} px={px} py={py} tone={tone.limit} dash="6 4" width={2.2} /><Curve points={branch('highPu')} px={px} py={py} tone={tone.voltage} width={3.6} /><Curve points={branch('lowPu')} px={px} py={py} tone={tone.world} width={2} dash="4 4" />
    <circle cx={px(1)} cy={py(0.803)} r="6" fill={tone.fault} /><circle cx={px(fold)} cy={py(0.616)} r="6" fill={c.plot} stroke={c.ink} strokeWidth="2.6" />
    <Mark x={px(1.05)} y={py(0.803) + 3} anchor="start">0.80: too low</Mark><Mark x={px(fold) + 12} y={py(0.58)} anchor="start">fold, 120%</Mark><Mark x={px(1.58)} y={py(0.94)} anchor="end" color={tone.limit}>lowest allowed</Mark><Note x={px(0.06)} y={py(0.36)} anchor="start">not used in practice</Note><Note x={px(1.24)} y={py(0.2)} anchor="start">no solution</Note>
  </>}</FigurePlot>;
}

function TwoQuestions() {
  const row = (y, load, volts, first, second) => <g>
    <Mark x={14} y={y} anchor="start">{load}</Mark><Mark x={110} y={y}>{volts}</Mark>
    {[[214, first], [334, second]].map(([x, yes]) => <g key={x}><rect x={x - 50} y={y - 17} width="100" height="25" rx="5" fill={yes ? tone.active : tone.fault} fillOpacity=".18" stroke={yes ? tone.active : tone.fault} strokeWidth="1.6" /><Mark x={x} y={y}>{yes ? 'yes' : 'no'}</Mark></g>)}
  </g>;
  return <>
    <Mark x={14} y={24} anchor="start">load</Mark><Mark x={110} y={24}>voltage</Mark><Mark x={214} y={24}>solution?</Mark><Mark x={334} y={24}>above 0.90?</Mark>
    {row(58, '50%', '0.933', true, true)}{row(94, '100%', '0.803', true, false)}{row(130, '125%', 'none', false, false)}
    <Note x={200} y={166}>a solution is not yet a good voltage</Note>
  </>;
}

const sine = angle => Math.sin(angle * Math.PI / 180);

function PowerAngle() {
  return <FigurePlot x={52} y={36} w={330} h={132} xDomain={[0, 180]} yDomain={[0, 1.1]} xTicks={[0, 37, 90, 143, 180].map(v => [v, v + '°'])} yTicks={[0, [0.6, '0.6'], 1]} yLabel="Power (p.u.)" xLabel="Rotor angle ahead of the grid">{(px, py) => <>
    <Curve points={samples(sine, 0, 180)} px={px} py={py} tone={tone.voltage} width={3.2} /><Curve points={[[0, 0.6], [180, 0.6]]} px={px} py={py} tone={tone.active} width={2.6} dash="7 4" />
    <circle cx={px(36.9)} cy={py(0.6)} r="7" fill={tone.active} /><circle cx={px(143.1)} cy={py(0.6)} r="7" fill={c.plot} stroke={tone.fault} strokeWidth="3" />
    <Arrow x1={px(18)} y1={py(0.36)} x2={px(33)} y2={py(0.36)} color={c.ink} width={2} /><Arrow x1={px(58)} y1={py(0.36)} x2={px(43)} y2={py(0.36)} color={c.ink} width={2} /><Arrow x1={px(137)} y1={py(0.36)} x2={px(122)} y2={py(0.36)} color={tone.fault} width={2} /><Arrow x1={px(147)} y1={py(0.36)} x2={px(156)} y2={py(0.36)} color={tone.fault} width={2} />
    <Mark x={px(48)} y={py(0.22)}>a push here</Mark><Mark x={px(48)} y={py(0.22) + 17}>comes back</Mark><Mark x={px(132)} y={py(0.22)} color={tone.fault}>a push here</Mark><Mark x={px(132)} y={py(0.22) + 17} color={tone.fault}>runs away</Mark><Mark x={px(90)} y={py(0.66)}>turbine power</Mark>
  </>}</FigurePlot>;
}

function EqualArea() {
  // The lab opens with this event, 0.20 s long.
  const { startDegrees: start, clearedDegrees: clear, largestDegrees: reach } = swing({ clearSeconds: 0.2 });
  const during = angle => 0.2 * sine(angle);
  const area = (from, to, curve, px, py) => `M${px(from)} ${py(0.6)}` + samples(curve, from, to, 30).map(([x, y]) => `L${px(x)} ${py(y)}`).join('') + `L${px(to)} ${py(0.6)}Z`;
  return <FigurePlot x={52} y={36} w={330} h={140} xDomain={[0, 180]} yDomain={[0, 1.1]} xTicks={[37, 57, 85, 180].map(v => [v, v + '°'])} yTicks={[0, [0.6, '0.6'], 1]} yLabel="Power (p.u.)" xLabel="Rotor angle">{(px, py) => <>
    <path d={area(start, clear, during, px, py)} fill={tone.fault} fillOpacity=".3" /><path d={area(clear, reach, sine, px, py)} fill={tone.active} fillOpacity=".35" />
    <Curve points={samples(sine, 0, 180)} px={px} py={py} tone={tone.voltage} width={3} /><Curve points={samples(during, 0, 180)} px={px} py={py} tone={tone.fault} width={2.6} dash="4 4" /><Curve points={[[0, 0.6], [180, 0.6]]} px={px} py={py} tone={tone.active} width={2.4} dash="7 4" />
    <Mark x={px(47)} y={py(0.36)}>gains</Mark><Mark x={px(73)} y={py(0.72)}>gives back</Mark><Mark x={px(100)} y={py(0.27)} color={tone.fault} anchor="start">during event</Mark><Mark x={px(138)} y={py(0.94)} anchor="start" color={tone.voltage}>normal</Mark>
  </>}</FigurePlot>;
}

function RingDown() {
  const wave = sigma => t => Math.exp(sigma * t) * Math.cos(4 * t);
  return <>
    <FigurePlot x={36} y={52} w={160} h={104} xDomain={[0, 6]} yDomain={[-1.2, 1.2]} xTicks={[0, 3, 6]} yTicks={[0]} xLabel="Time (s)">{(px, py) => <>
      <Curve points={samples(t => Math.exp(-0.4 * t), 0, 6)} px={px} py={py} tone={tone.world} width={1.8} dash="4 4" /><Curve points={samples(wave(-0.4), 0, 6, 140)} px={px} py={py} tone={tone.active} width={2.8} />
    </>}</FigurePlot>
    <FigurePlot x={232} y={52} w={156} h={104} xDomain={[0, 6]} yDomain={[-1.2, 1.2]} xTicks={[0, 3, 6]} yTicks={[0]} xLabel="Time (s)">{(px, py) => <>
      <Curve points={samples(t => 0.6 * Math.exp(0.1 * t), 0, 6)} px={px} py={py} tone={tone.world} width={1.8} dash="4 4" /><Curve points={samples(t => 0.6 * wave(0.1)(t), 0, 6, 140)} px={px} py={py} tone={tone.fault} width={2.8} />
    </>}</FigurePlot>
    <Mark x={116} y={24} color={tone.active}>real part −0.4: dies away</Mark><Mark x={310} y={24} color={tone.fault}>real part +0.1: grows</Mark><Note x={116} y={42}>one swing in 1.6 s</Note><Note x={310} y={42}>one swing in 1.6 s</Note>
  </>;
}

function ThreePatterns() {
  const dial = (cx, title, angles, note) => <g>
    <circle cx={cx} cy="82" r="48" fill="none" stroke={tone.world} strokeWidth="1.2" strokeDasharray="4 4" />
    {angles.map((deg, k) => <Phasor key={k} cx={cx} cy={82} r={38} deg={deg} color={phases[k].color} dash={phases[k].dash} label={phases[k].name} gap={10} />)}
    <Mark x={cx} y={22}>{title}</Mark><Note x={cx} y={150}>{note}</Note>
  </g>;
  return <>
    {dial(68, 'positive', [0, -120, 120], 'order a, b, c')}{dial(200, 'negative', [0, 120, -120], 'order a, c, b')}
    <Mark x={332} y={22}>zero</Mark><circle cx="332" cy="82" r="48" fill="none" stroke={tone.world} strokeWidth="1.2" strokeDasharray="4 4" />
    {phases.map((phase, k) => <g key={k}><Arrow x1={312} y1={62 + k * 20} x2={352} y2={62 + k * 20} color={phase.color} width={3} dashed={phase.dash} /><Mark x={362} y={67 + k * 20} color={phase.color}>{phase.name}</Mark></g>)}<Note x={332} y={150}>all together</Note>
  </>;
}

function PatternsAdd() {
  const row = (y, name, k, angles, total) => <g>
    <Label x={24} y={y + 5} tone={phases[k].color}>{name}</Label>
    {angles.map((deg, j) => <g key={j}><circle cx={78 + j * 76} cy={y} r="22" fill="none" stroke={c.grid} strokeWidth="1.4" /><Phasor cx={78 + j * 76} cy={y} r={21} deg={deg} color={[sequenceTone.zero, sequenceTone.positive, sequenceTone.negative][j]} width={2.8} />{j < 2 && <Label x={116 + j * 76} y={y + 5}>+</Label>}</g>)}
    <Label x={272} y={y + 5}>=</Label>{total ? <Arrow x1={294} y1={y} x2={357} y2={y} color={phases[k].color} width={3.4} /> : <circle cx="300" cy={y} r="4" fill={phases[k].color} />}<Mark x={total ? 392 : 312} y={y + (total ? -10 : 5)} anchor={total ? 'end' : 'start'}>{total ? '30 A' : 'nothing'}</Mark>
  </g>;
  return <>
    <Mark x={78} y={20}>zero</Mark><Mark x={154} y={20}>positive</Mark><Mark x={230} y={20}>negative</Mark><Mark x={330} y={20}>phase current</Mark>
    {row(54, 'a', 0, [0, 0, 0], true)}{row(108, 'b', 1, [0, -120, 120], false)}{row(162, 'c', 2, [0, 120, -120], false)}
    <Note x={200} y={204}>each small arrow is 10 A</Note>
  </>;
}

function ZeroReturn() {
  return <>
    {phases.map((phase, k) => <g key={k}><Wire d={`M60 ${40 + k * 26}H270`} tone={phase.color} width={2.8} dash={phase.dash} /><Arrow x1={110} y1={32 + k * 26} x2={156} y2={32 + k * 26} color={tone.current} width={2.2} /><Mark x={44} y={45 + k * 26} color={phase.color}>{phase.name}</Mark><Mark x={196} y={35 + k * 26}>10 A</Mark></g>)}
    <Wire d="M270 40V146M270 146H60" tone={c.ink} width={2.6} /><Arrow x1={176} y1={136} x2={110} y2={136} color={tone.current} width={5} /><Mark x={210} y={140}>30 A</Mark><Mark x={44} y={151}>n</Mark>
    <Mark x={286} y={64} anchor="start">equal and in step:</Mark><Mark x={286} y={81} anchor="start">they cannot</Mark><Mark x={286} y={98} anchor="start">cancel</Mark><Earth x={64} y={156} /><Note x={286} y={140} anchor="start">without this path,</Note><Note x={286} y={157} anchor="start">none can flow</Note>
  </>;
}

export default {
  'load-types': [206, LoadTypes], 'nose-curve': [230, NoseCurve], 'two-questions': [176, TwoQuestions],
  'angle-stability': [214, PowerAngle], 'equal-area': [222, EqualArea], 'ring-down': [202, RingDown],
  'three-patterns': [160, ThreePatterns], 'patterns-add': [214, PatternsAdd], 'zero-return': [176, ZeroReturn],
};
