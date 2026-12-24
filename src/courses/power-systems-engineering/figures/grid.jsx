import React from 'react';
import { phasePowers } from '../labs/steady-state.js';
import {
  Arrow, Blade, Breaker, Busbar, c, Capacitor, Coil, Curve, Earth, Earthline, FigurePlot, FlowBand, House, Label, Machine, Mark, Note, Phasor, Pole, PowerStation, Pylon,
  Resistor, samples, SolarPanel, Span, Tag, tone, TransformerSymbol, TransformerTank, Wire, Workshop,
} from './parts.jsx';

function Journey() {
  return <>
    <Earthline y={118} /><Earthline y={258} />
    <PowerStation x={48} y={118} w={62} /><TransformerTank x={122} y={118} w={34} />
    <Pylon x={200} y={118} h={92} /><Pylon x={330} y={118} h={92} />
    <Wire d="M80 100H106" tone={tone.voltage} /><Span x1={122} y1={84} x2={175} y2={49} sag={3} />
    <Span x1={225} y1={49} x2={305} y2={49} sag={9} /><Span x1={225} y1={67} x2={305} y2={67} sag={9} /><Span x1={355} y1={49} x2={394} y2={58} sag={3} />
    <Mark x={48} y={138}>generation</Mark><Mark x={122} y={34}>step up</Mark><Mark x={265} y={138}>transmission, 66 kV</Mark>
    <TransformerTank x={48} y={258} w={42} /><Pole x={122} y={258} h={60} /><Pole x={196} y={258} h={60} /><Workshop x={290} y={258} w={74} /><SolarPanel x={368} y={222} length={38} ground={258} tone={tone.active} />
    <Span x1={48} y1={214} x2={111} y2={204} sag={4} /><Span x1={133} y1={204} x2={185} y2={204} sag={5} /><Span x1={207} y1={204} x2={262} y2={226} sag={4} /><Span x1={326} y1={236} x2={364} y2={228} sag={4} />
    <Mark x={48} y={278}>step down</Mark><Mark x={158} y={278}>feeder, 10 kV</Mark><Mark x={290} y={278}>workshop</Mark><Mark x={368} y={278}>local</Mark>
    <Note x={12} y={172} anchor="start">the same circuit goes on, nearer the user</Note>
  </>;
}

function OneLine() {
  return <>
    <Wire d="M44 70H232M232 70H366V104M290 70V150" tone={c.ink} />
    <Machine x={40} y={70} /><Busbar x={84} y1={48} y2={92} /><TransformerSymbol x={122} y={70} /><Busbar x={160} y1={48} y2={92} />
    <Breaker x={184} y={70} /><TransformerSymbol x={222} y={70} /><Busbar x={258} y1={48} y2={92} /><Breaker x={290} y={104} />
    <SolarPanel x={290} y={158} length={46} tilt={0} tone={tone.active} /><Workshop x={366} y={132} w={46} />
    <Mark x={40} y={112}>generator</Mark><Mark x={122} y={34}>step up</Mark><Mark x={222} y={34}>step down</Mark>
    <Mark x={160} y={112} color={tone.voltage}>66 kV bus</Mark><Mark x={270} y={34} anchor="start" color={tone.voltage}>10 kV bus</Mark>
    <Mark x={290} y={186}>local unit</Mark><Mark x={366} y={152}>workshop</Mark>
    <Breaker x={24} y={150} /><Note x={38} y={155} anchor="start">closed breaker</Note><Busbar x={24} y1={170} y2={190} /><Note x={38} y={185} anchor="start">bus: one shared voltage</Note>
  </>;
}

function Balance() {
  return <>
    <rect x="150" y="26" width="100" height="126" rx="8" fill={c.plot} stroke={tone.world} strokeWidth="1.6" strokeDasharray="6 4" />
    <FlowBand x1={14} y1={66} x2={148} y2={66} size={42} tone={tone.active} /><FlowBand x1={14} y1={124} x2={148} y2={124} size={20} tone={tone.active} />
    <FlowBand x1={252} y1={78} x2={390} y2={78} size={60} tone={tone.active} /><FlowBand x1={252} y1={134} x2={390} y2={134} size={3} tone={tone.fault} />
    <Mark x={74} y={71}>import 0.63</Mark><Mark x={74} y={129}>local 0.30</Mark><Mark x={312} y={83}>workshop 0.90</Mark><Mark x={312} y={152} color={tone.fault}>heat loss 0.03</Mark>
    <Mark x={200} y={82}>Cedar</Mark><Note x={200} y={100}>boundary</Note>
    <Mark x={200} y={178} mono>0.63 + 0.30 = 0.90 + 0.03 MW</Mark>
  </>;
}

function PowerEnergy() {
  return <FigurePlot x={52} y={34} w={330} h={104} xDomain={[0, 60]} yDomain={[0, 0.9]} xTicks={[0, 15, 30, 45, 60]} yTicks={[0, 0.3, 0.6, 0.9]} xLabel="Time (min)" yLabel="Import (MW)">{(px, py) => <>
    <rect x={px(0)} y={py(0.63)} width={px(30) - px(0)} height={py(0) - py(0.63)} fill={tone.active} fillOpacity=".2" />
    <Curve points={[[0, 0.63], [60, 0.63]]} px={px} py={py} tone={tone.active} width={3} />
    <Mark x={px(15)} y={py(0.3)}>0.63 MW × 0.5 h</Mark><Mark x={px(15)} y={py(0.3) + 18}>= 0.315 MWh</Mark>
    <Note x={px(45)} y={py(0.72)}>height is power</Note><Note x={px(45)} y={py(0.3)}>area is energy</Note>
  </>}</FigurePlot>;
}

const T = 1000 / 60;
const v = t => Math.cos(2 * Math.PI * t / T);
const i = t => Math.cos(2 * Math.PI * t / T - Math.PI / 6);

function OneCycle() {
  return <FigurePlot x={46} y={48} w={336} h={120} xDomain={[0, 25]} yDomain={[-1, 1]} xTicks={[0, 5, 10, 15, 20, 25]} yTicks={[[-1, '−pk'], 0, [1, 'peak']]} xLabel="Time (ms)">{(px, py) => <>
    <Curve points={samples(v, 0, 25, 120)} px={px} py={py} tone={tone.voltage} width={3} /><Curve points={samples(i, 0, 25, 120)} px={px} py={py} tone={tone.current} width={3} dash="7 4" />
    <Wire d={`M${px(0)} ${py(1) - 6}V${py(1) - 22}M${px(T)} ${py(1) - 6}V${py(1) - 22}`} tone={c.muted} width={1.4} /><Arrow x1={px(0)} y1={py(1) - 15} x2={px(T)} y2={py(1) - 15} color={c.muted} doubleEnded />
    <Mark x={px(T / 2)} y={py(1) - 21}>one cycle, 16.7 ms</Mark>
    <Wire d={`M${px(T)} ${py(1)}V${py(0.2)}M${px(T + T / 12)} ${py(1)}V${py(0.2)}`} tone={tone.current} width={1.6} dash="3 3" />
    <Mark x={px(19)} y={py(1) - 8} anchor="start" color={tone.current}>1.4 ms later</Mark>
    <Mark x={px(4.6)} y={py(-0.55)} anchor="end" color={tone.voltage}>voltage</Mark><Mark x={px(6.6)} y={py(0.25)} anchor="start" color={tone.current}>current</Mark>
  </>}</FigurePlot>;
}

function RmsHeating() {
  return <FigurePlot x={52} y={34} w={330} h={122} xDomain={[0, T]} yDomain={[0, 260]} xTicks={[0, 5, 10, 15]} yTicks={[0, 100, 200]} xLabel="Time (ms)" yLabel="Current squared (A²)">{(px, py) => <>
    <path d={`M${px(0)} ${py(0)}` + samples(t => 200 * i(t) ** 2, 0, T, 100).map(([x, y]) => `L${px(x)} ${py(y)}`).join('') + `L${px(T)} ${py(0)}Z`} fill={tone.current} fillOpacity=".16" />
    <Curve points={samples(t => 200 * i(t) ** 2, 0, T, 100)} px={px} py={py} tone={tone.current} width={3} />
    <Curve points={[[0, 100], [T, 100]]} px={px} py={py} tone={tone.active} width={3} dash="7 4" />
    <Mark x={px(T / 2)} y={py(226)}>average 100 A², and √100 = 10 A RMS</Mark>
  </>}</FigurePlot>;
}

function CoilAndCapacitor() {
  const wave = (shift, size) => x => size * Math.cos(2 * Math.PI * (x - shift));
  const panel = (x, w, title, note, shift, symbol) => <g>
    <Mark x={x + w / 2} y={20}>{title}</Mark>{symbol(x + w / 2)}
    <FigurePlot x={x} y={92} w={w} h={92} xDomain={[0, 1]} yDomain={[-1.1, 1.1]} xTicks={[0, 90, 180, 270, 360].map(deg => [deg / 360, `${deg}°`])} xLabel="Part of a cycle">{(px, py) => <>
      <Wire d={`M${px(0)} ${py(0)}H${px(1)}`} tone={tone.world} width={1.2} /><Curve points={samples(wave(0, 1), 0, 1)} px={px} py={py} tone={tone.voltage} width={3} /><Curve points={samples(wave(shift, 0.75), 0, 1)} px={px} py={py} tone={tone.current} width={3} dash="7 4" />
      <Arrow x1={shift > 0 ? px(0) : px(1)} x2={shift > 0 ? px(0.25) : px(0.75)} y1={84} y2={84} color={tone.current} width={2.2} /><Mark x={shift > 0 ? px(0.32) : px(0.68)} y={80} anchor={shift > 0 ? 'start' : 'end'} color={tone.current}>{note}</Mark>
    </>}</FigurePlot>
  </g>;
  return <>
    {panel(20, 164, 'coil: current comes late', 'a quarter later', 0.25, x => <><Wire d={`M${x - 58} 48H${x - 28}M${x + 28} 48H${x + 58}`} tone={c.ink} width={2.4} /><Coil x1={x - 28} x2={x + 28} y={48} /></>)}
    {panel(222, 164, 'capacitor: comes early', 'a quarter earlier', -0.25, x => <Wire d={`M${x - 58} 44H${x - 4}M${x + 4} 44H${x + 58}M${x - 4} 32V56M${x + 4} 32V56`} tone={c.ink} width={2.4} />)}
    <Note x={200} y={244}>solid: voltage. dashed: current</Note>
  </>;
}

function RotatingArrow() {
  const [cx, cy, r] = [78, 92, 54];
  const at = 60;
  return <>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={tone.world} strokeWidth="1.4" strokeDasharray="4 4" />
    <Phasor cx={cx} cy={cy} r={r} deg={at} color={tone.voltage} width={3.4} /><Phasor cx={cx} cy={cy} r={r * 0.75} deg={at - 30} color={tone.current} width={3.2} dash="6 3" />
    <path d={`M${cx - 26} ${cy - 62}A67 67 0 0 0 ${cx - 62} ${cy - 24}`} fill="none" stroke={c.muted} strokeWidth="1.8" /><path d={`M${cx - 66} ${cy - 34}l3 12 10 -7`} fill="none" stroke={c.muted} strokeWidth="1.8" />
    <Note x={cx} y={176}>both turn together</Note><Note x={cx} y={192}>60 times a second</Note>
    {(() => {
      const px = deg => 176 + deg * 0.56;
      const py = value => cy - value * r;
      return <>
        <Wire d={`M170 ${cy}H390`} tone={tone.world} width={1.4} />
        <Curve points={samples(d => Math.sin(d * Math.PI / 180), 0, 375, 80)} px={px} py={py} tone={tone.voltage} width={3} />
        <Curve points={samples(d => 0.75 * Math.sin((d - 30) * Math.PI / 180), 0, 375, 80)} px={px} py={py} tone={tone.current} width={3} dash="7 4" />
        <Wire d={`M${cx + r * 0.5} ${cy - r * 0.866}H${px(60)}`} tone={tone.voltage} width={1.4} dash="3 3" />
        <circle cx={px(60)} cy={py(0.866)} r="5" fill={tone.voltage} />
      </>;
    })()}
    <Mark x={286} y={40} color={tone.voltage}>voltage</Mark><Mark x={316} y={70} color={tone.current} anchor="start">current</Mark>
    <Note x={282} y={176}>the height of each tip</Note><Note x={282} y={192}>draws one wave</Note>
  </>;
}

function PowerInTime() {
  const p = t => phasePowers({ activeKw: 80, reactiveKvar: 60, milliseconds: t }).each[0];
  const pts = samples(p, 0, T, 160);
  const area = (keep, px, py) => pts.map(([x, y]) => `L${px(x)} ${py(keep(y))}`).join('');
  return <FigurePlot x={52} y={34} w={330} h={132} xDomain={[0, T]} yDomain={[-22, 74]} xTicks={[0, 5, 10, 15]} yTicks={[0, 30, 60]} xLabel="Time (ms)" yLabel="Power into one phase (kW)">{(px, py) => <>
    <path d={`M${px(0)} ${py(0)}${area(y => Math.max(0, y), px, py)}L${px(T)} ${py(0)}Z`} fill={tone.active} fillOpacity=".18" />
    <path d={`M${px(0)} ${py(0)}${area(y => Math.min(0, y), px, py)}L${px(T)} ${py(0)}Z`} fill={tone.reactive} fillOpacity=".5" />
    <Curve points={pts} px={px} py={py} tone={c.ink} width={2.4} /><Curve points={[[0, 80 / 3], [T, 80 / 3]]} px={px} py={py} tone={tone.active} width={3} dash="7 4" />
    <Mark x={px(T / 2)} y={py(65)} color={tone.active}>dashed: average 26.7 kW</Mark><Mark x={px(5.05)} y={py(-17)} color={tone.reactive}>flows back</Mark>
  </>}</FigurePlot>;
}

function SameWork() {
  const row = (y, pf, amps, size, note) => <g>
    <Wire d={`M70 ${y}H306`} tone={tone.current} width={size} /><Pole x={48} y={y + 28} h={46} /><Workshop x={340} y={y + 18} w={58} />
    <Mark x={188} y={y - 14}>{`power factor ${pf}: ${amps} A`}</Mark><Note x={188} y={y + 26}>{note}</Note>
  </g>;
  return <>
    {row(46, '1.0', '115', 6, '80 kW used, 80 kVA of cable needed')}
    {row(128, '0.8', '144', 9.4, '80 kW used, 100 kVA of cable needed')}
    <Note x={200} y={182}>same work each hour, 56% more heat in the wires</Note>
  </>;
}

function LocalCapacitor() {
  return <>
    <Wire d="M40 74H330" tone={c.ink} width={2.4} /><Busbar x={222} y1={52} y2={98} />
    <TransformerSymbol x={40} y={74} /><Machine x={344} y={74} letter="M" r={20} />
    <Wire d="M222 98V112" tone={c.ink} /><Capacitor x={222} y1={110} y2={150} /><Earth x={222} y={150} />
    <Arrow x1={76} y1={56} x2={196} y2={56} color={tone.active} width={4} /><Arrow x1={76} y1={92} x2={196} y2={92} color={tone.reactive} width={2.4} />
    <Arrow x1={240} y1={56} x2={316} y2={56} color={tone.active} width={4} /><Arrow x1={240} y1={92} x2={316} y2={92} color={tone.reactive} width={4} />
    <Arrow x1={252} y1={150} x2={252} y2={106} color={tone.reactive} width={2.4} />
    <Mark x={136} y={44} color={tone.active}>80 kW</Mark><Mark x={136} y={114} color={tone.reactive}>30 kvar</Mark><Mark x={278} y={44} color={tone.active}>80 kW</Mark><Mark x={300} y={114} color={tone.reactive}>60 kvar</Mark>
    <Mark x={264} y={146} anchor="start" color={tone.reactive}>30 kvar</Mark><Mark x={344} y={44}>motor</Mark>
    <Mark x={136} y={146}>feeder carries</Mark><Mark x={136} y={163}>85.4 kVA, not 100</Mark><Note x={222} y={182}>capacitor beside the motor</Note>
  </>;
}

export default {
  'grid-journey': [288, Journey], 'grid-architecture': [198, OneLine], 'supply-balance': [190, Balance], 'power-and-energy': [186, PowerEnergy],
  'one-cycle': [214, OneCycle], 'rms-heating': [204, RmsHeating], 'rotating-arrow': [204, RotatingArrow], 'coil-and-capacitor': [252, CoilAndCapacitor],
  'power-in-time': [214, PowerInTime], 'same-work': [194, SameWork], 'local-capacitor': [194, LocalCapacitor],
};
