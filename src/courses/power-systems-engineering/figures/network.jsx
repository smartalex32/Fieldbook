import React from 'react';
import { Arrow, Blade, Box, Breaker, Busbar, c, Capacitor, Cross, Curve, Earth, FigurePlot, FlowBand, Label, Machine, Mark, Note, Phasor, Region, samples, Tag, Tick, tone, TransformerSymbol, Wire, Workshop } from './parts.jsx';
import { angleSteps, heldVoltage } from '../labs/power-flow.js';

function AdmittanceStamp() {
  const cell = (col, row, text, color) => <g><rect x={226 + col * 78} y={60 + row * 48} width="74" height="44" rx="5" fill={color} fillOpacity=".14" stroke={color} strokeWidth="2" /><Label x={263 + col * 78} y={87 + row * 48} mono>{text}</Label></g>;
  return <>
    <Wire d="M34 70H170M150 70V104" tone={c.ink} width={2.4} /><Busbar x={34} y1={48} y2={92} /><Busbar x={170} y1={48} y2={92} /><rect x="78" y="60" width="48" height="20" rx="3" fill={c.plot} stroke={tone.voltage} strokeWidth="2.4" /><Capacitor x={150} y1={98} y2={134} tone={tone.reactive} /><Earth x={150} y={134} />
    <Mark x={34} y={38}>bus 1</Mark><Mark x={170} y={38}>bus 2</Mark><Mark x={102} y={52} color={tone.voltage}>line −j4</Mark><Mark x={134} y={122} anchor="end" color={tone.reactive}>shunt j0.1</Mark>
    <Mark x={263} y={46}>bus 1</Mark><Mark x={341} y={46}>bus 2</Mark>
    {cell(0, 0, '−j4', tone.voltage)}{cell(1, 0, '+j4', tone.world)}{cell(0, 1, '+j4', tone.world)}{cell(1, 1, '−j3.9', tone.reactive)}
    <Note x={302} y={176}>line: 4 cells</Note><Note x={302} y={192}>shunt: 1 cell</Note><Note x={102} y={176}>two buses, one line</Note>
  </>;
}

function CurrentFromNeighbours() {
  return <>
    <Wire d="M70 60H330" tone={tone.voltage} width={2.4} /><Busbar x={200} y1={52} y2={118} /><Busbar x={70} y1={42} y2={78} /><Busbar x={330} y1={42} y2={78} />
    <Mark x={70} y={32}>1.02 p.u.</Mark><Mark x={200} y={32}>1.00 p.u.</Mark><Mark x={330} y={32}>0.97 p.u.</Mark>
    <Arrow x1={108} y1={76} x2={164} y2={76} color={tone.current} width={2.8} /><Arrow x1={236} y1={76} x2={300} y2={76} color={tone.current} width={3.6} />
    <Arrow x1={200} y1={166} x2={200} y2={124} color={tone.current} width={2.4} />
    <Mark x={134} y={98}>4 × 0.02</Mark><Mark x={134} y={115}>= 0.08 in</Mark><Mark x={270} y={98}>4 × 0.03</Mark><Mark x={270} y={115}>= 0.12 out</Mark><Mark x={212} y={158} anchor="start">0.04 must be injected here</Mark>
    <Note x={200} y={190}>sizes only: each line passes 4 times its voltage difference</Note>
  </>;
}

function InjectionSign() {
  return <>
    <Busbar x={200} y1={34} y2={132} /><Wire d="M76 58H200M200 108H318" tone={c.ink} width={2.4} /><Machine x={58} y={58} /><Workshop x={350} y={120} w={56} />
    <Arrow x1={100} y1={44} x2={176} y2={44} color={tone.active} width={3.4} /><Arrow x1={222} y1={94} x2={298} y2={94} color={tone.active} width={3.4} />
    <Mark x={138} y={34} color={tone.active}>+0.50</Mark><Mark x={260} y={84} color={tone.active}>−0.80</Mark><Mark x={58} y={96}>generator</Mark><Mark x={350} y={140}>load</Mark>
    <Mark x={222} y={42} anchor="start">bus injection</Mark><Mark x={222} y={60} anchor="start" mono>0.50 − 0.80 = −0.30</Mark>
    <Note x={200} y={166}>negative: the network must bring 0.30 p.u. to this bus</Note>
  </>;
}

function BreakerIsland() {
  const bus = (x, y, name) => <g><circle cx={x} cy={y} r="13" fill={c.plot} stroke={c.ink} strokeWidth="2.2" /><Label x={x} y={y + 5}>{name}</Label></g>;
  return <>
    <Region x={10} y={30} w={196} h={122} label="island 1" tone={tone.voltage} /><Region x={250} y={30} w={140} h={122} label="island 2" tone={tone.fault} />
    <Wire d="M56 70H156M56 70L106 124L156 70M294 70L346 118" tone={c.ink} width={2.4} /><Wire d="M168 70H220M238 70H282" tone={c.ink} width={2.4} /><Breaker x={229} y={70} open size={18} />
    {bus(56, 70, '1')}{bus(156, 70, '2')}{bus(106, 124, '3')}{bus(294, 70, '4')}{bus(346, 118, '5')}
    <Mark x={229} y={106}>open</Mark><Mark x={106} y={174}>has its reference at bus 1</Mark><Mark x={320} y={174} color={tone.fault}>needs its own</Mark>
  </>;
}

function BusTypes() {
  const card = (x, title, known, found, icon, color) => <g>
    <rect x={x} y="12" width="120" height="176" rx="8" fill={color} fillOpacity=".08" stroke={color} strokeWidth="1.6" />{icon}<Mark x={x + 60} y={86}>{title}</Mark>
    <Note x={x + 60} y={108}>given</Note><Mark x={x + 60} y={125}>{known}</Mark><Note x={x + 60} y={150}>solved</Note><Mark x={x + 60} y={167} color={color === tone.world ? c.ink : color}>{found}</Mark>
  </g>;
  return <>
    {card(8, 'reference bus', 'voltage, angle', 'P and Q', <TransformerSymbol x={68} y={44} r={15} tone={tone.voltage} />, tone.voltage)}
    {card(140, 'PV: generator', 'P, voltage', 'Q and angle', <Machine x={200} y={44} r={20} tone={tone.active} />, tone.active)}
    {card(272, 'PQ: load', 'P and Q', 'voltage, angle', <Workshop x={332} y={60} w={56} tone={tone.reactive} />, tone.reactive)}
  </>;
}

const demand = { p: 0.6, q: 0.2, x: 0.5 };
function gaussPath(count) {
  let [e, f] = [1, 0];
  const path = [[e, f]];
  for (let k = 0; k < count; k += 1) {
    const size = e * e + f * f;
    [e, f] = [1 + demand.x * (demand.p * f - demand.q * e) / size, -demand.x * (demand.p * e + demand.q * f) / size];
    path.push([e, f]);
  }
  return path;
}

function GaussSteps() {
  const path = gaussPath(6);
  return <FigurePlot x={58} y={36} w={324} h={134} xDomain={[0.72, 1.02]} yDomain={[-0.33, 0.02]} xTicks={[0.75, 0.8, 0.85, 0.9, 0.95, 1].map(v => [v, v.toFixed(2)])} yTicks={[[0, '0'], [-0.1, '−0.1'], [-0.2, '−0.2'], [-0.3, '−0.3']]} yLabel="Voltage at the load, imaginary part (p.u.)" xLabel="Real part (p.u.)">{(px, py) => <>
    {path.slice(1).map((point, k) => <Arrow key={k} x1={px(path[k][0])} y1={py(path[k][1])} x2={px(point[0])} y2={py(point[1])} color={tone.voltage} width={2} head={6} />)}
    {path.slice(0, 4).map((point, k) => <circle key={k} cx={px(point[0])} cy={py(point[1])} r="4.5" fill={tone.voltage} />)}
    <circle cx={px(0.745)} cy={py(-0.3)} r="7" fill="none" stroke={tone.active} strokeWidth="3" />
    <Mark x={px(1) - 32} y={py(0) + 20} anchor="end">start: 1.00</Mark><Mark x={px(0.9) + 8} y={py(-0.3) + 1} anchor="start">sweep 1</Mark><Mark x={px(0.796)} y={py(-0.2667) - 10} anchor="start">sweep 2</Mark><Mark x={px(0.745) - 6} y={py(-0.24)} anchor="start" color={tone.active}>answer</Mark>
  </>}</FigurePlot>;
}

function MismatchRace() {
  const { p, q, x } = demand;
  const miss = (e, f) => Math.max(Math.abs(-p - f / x), Math.abs(-q - (e * e + f * f - e) / x));
  const gauss = gaussPath(24).map(([e, f], k) => [k, Math.log10(miss(e, f))]);
  let [e, f] = [1, 0];
  const newton = [[0, Math.log10(miss(e, f))]];
  for (let k = 1; k <= 5; k += 1) {
    const [a, r] = [-p - f / x, -q - (e * e + f * f - e) / x];
    [e, f] = [e + (x * r - 2 * f * x * a) / (2 * e - 1), f + x * a];
    newton.push([k, Math.max(-10.5, Math.log10(miss(e, f)))]);
  }
  return <FigurePlot x={74} y={36} w={308} h={126} xDomain={[0, 24]} yDomain={[-10.5, 0]} xTicks={[0, 5, 10, 15, 20]} yTicks={[[0, '1'], [-4, '0.0001'], [-8, '10⁻⁸']]} yLabel="Power mismatch (p.u.)" xLabel="Sweeps or steps">{(px, py) => <>
    <Curve points={[[0, -8], [24, -8]]} px={px} py={py} tone={tone.limit} width={2} dash="6 4" />
    <Curve points={gauss} px={px} py={py} tone={tone.voltage} width={2.6} dash="7 4" /><Curve points={newton} px={px} py={py} tone={tone.current} width={3} />
    {newton.map(([k, value]) => <circle key={k} cx={px(k)} cy={py(value)} r="4" fill={tone.current} />)}
    <Mark x={px(5.8)} y={py(-9.6)} anchor="start" color={tone.current}>Newton: 5 steps</Mark><Mark x={px(13)} y={py(-2.6)} anchor="start" color={tone.voltage}>Gauss–Seidel</Mark><Mark x={px(6.4)} y={py(-7.2)} anchor="start" color={tone.limit}>tolerance</Mark>
  </>}</FigurePlot>;
}

function ReactiveLimit() {
  const load = percent => heldVoltage(percent / 100);
  const reach = samples(p => load(p).reactivePu, 0, 160, 1600).find(([p]) => load(p).atLimit)[0];
  return <>
    <FigurePlot x={52} y={36} w={330} h={76} xDomain={[0, 160]} yDomain={[0, 0.4]} yTicks={[[0, '0'], [0.3, '0.3']]} yLabel="Reactive power from the generator (p.u.)">{(px, py) => <>
      <Curve points={[[0, 0.3], [160, 0.3]]} px={px} py={py} tone={tone.limit} dash="6 4" width={2.2} /><Curve points={samples(p => load(p).reactivePu, 0, 160, 160)} px={px} py={py} tone={tone.reactive} width={3.4} />
      <Mark x={px(6)} y={py(0.3) - 6} anchor="start" color={tone.limit}>generator limit</Mark><Wire d={`M${px(reach)} ${py(0.4)}V${py(0)}`} tone={tone.world} width={1.4} dash="4 4" />
    </>}</FigurePlot>
    <FigurePlot x={52} y={148} w={330} h={84} xDomain={[0, 160]} yDomain={[0.7, 1.05]} xTicks={[0, 50, 100, 150].map(v => [v, `${v}%`])} yTicks={[[0.8, '0.80'], [1, '1.00']]} yLabel="Voltage at the bus (p.u.)" xLabel="Load">{(px, py) => <>
      <Wire d={`M${px(reach)} ${py(1.05)}V${py(0.7)}`} tone={tone.world} width={1.4} dash="4 4" /><Curve points={samples(p => load(p).voltagePu, 0, 160, 160)} px={px} py={py} tone={tone.voltage} width={3.4} />
      <circle cx={px(reach)} cy={py(1)} r="5.5" fill={tone.limit} /><Mark x={px(50)} y={py(0.9)}>voltage held: PV bus</Mark><Mark x={px(105)} y={py(0.75)} anchor="start">it falls: PQ bus</Mark>
    </>}</FigurePlot>
  </>;
}

function NewtonStep() {
  const wanted = 1.9;
  const [first, second, third] = angleSteps({ wanted });
  return <FigurePlot x={52} y={36} w={330} h={160} xDomain={[0, 1.4]} yDomain={[0, 2.3]} xTicks={[[0, '0'], [0.4, '0.4'], [0.8, '0.8'], [1.2, '1.2']]} yTicks={[0, 1, [1.9, '1.9']]} yLabel="Power on the line (p.u.)" xLabel="Angle between the two ends (rad)">{(px, py) => {
    const at = ({ angle }, power) => [px(angle), py(power)];
    const slope = (from, to) => { const [[x1, y1], [x2, y2]] = [at(from, from.power), at(to, wanted)]; return <Arrow x1={x1} y1={y1} x2={x2} y2={y2} color={tone.current} width={2.6} />; };
    return <>
      <Curve points={[[0, wanted], [1.4, wanted]]} px={px} py={py} tone={tone.active} width={2.2} dash="7 4" /><Curve points={samples(angle => 2 * Math.sin(angle), 0, 1.4)} px={px} py={py} tone={tone.voltage} width={3.4} />
      {slope(first, second)}{slope(second, third)}<Wire d={`M${px(second.angle)} ${py(wanted)}V${py(second.power)}`} tone={c.ink} width={2} dash="3 3" />
      {[first, second].map((point, k) => <circle key={k} cx={px(point.angle)} cy={py(point.power)} r="5.5" fill={c.ink} />)}
      <Mark x={px(0.02)} y={py(wanted) - 8} anchor="start" color={tone.active}>wanted: 1.90</Mark><Mark x={px(0.4)} y={py(1.12)} anchor="end" color={tone.current}>first slope</Mark><Mark x={px(0.1)} y={py(0.07)} anchor="start">guess 0</Mark><Mark x={px(0.97)} y={py(1.38)} anchor="start">step 1: 0.95</Mark><Mark x={px(third.angle)} y={py(wanted) - 14}>step 2: 1.18</Mark><Mark x={px(0.62)} y={py(0.92)} anchor="start" color={tone.voltage}>real curve</Mark>
    </>;
  }}</FigurePlot>;
}

function StraightSine() {
  return <FigurePlot x={52} y={36} w={330} h={124} xDomain={[0, 60]} yDomain={[0, 1.1]} xTicks={[[0, '0°'], [15, '15°'], [30, '30°'], [45, '45°'], [60, '60°']]} yTicks={[0, 0.5, 1]} yLabel="Power, of the line’s maximum" xLabel="Angle between the two ends">{(px, py) => <>
    <Curve points={samples(d => Math.sin(d * Math.PI / 180), 0, 60)} px={px} py={py} tone={tone.voltage} width={3.2} /><Curve points={samples(d => d * Math.PI / 180, 0, 60)} px={px} py={py} tone={tone.current} width={2.8} dash="7 4" />
    <Mark x={px(36)} y={py(0.88)} anchor="end" color={tone.current}>straight line: DC flow</Mark><Mark x={px(47)} y={py(0.55)} anchor="start" color={tone.voltage}>real curve</Mark>
    <Note x={px(17)} y={py(0.08)} anchor="start">nearly the same up to about 20°</Note>
  </>}</FigurePlot>;
}

function PathSplit() {
  return <>
    <Busbar x={64} y1={46} y2={134} /><Busbar x={336} y1={46} y2={134} /><Machine x={24} y={90} r={16} /><Wire d="M40 90H64M336 90H352" tone={c.ink} width={2.4} /><Workshop x={376} y={100} w={38} />
    <FlowBand x1={72} y1={58} x2={330} y2={58} size={36} tone={tone.active} /><FlowBand x1={72} y1={122} x2={330} y2={122} size={18} tone={tone.active} />
    <Mark x={196} y={63}>0.60 p.u., reactance 0.20</Mark><Mark x={196} y={127}>0.30 p.u.</Mark><Mark x={196} y={152}>reactance 0.40</Mark>
    <Mark x={64} y={34}>0 rad</Mark><Mark x={336} y={34}>−0.12 rad</Mark><Note x={200} y={180}>one angle difference pushes both paths</Note>
  </>;
}

function DcOmits() {
  const row = (y, name, dc) => <g><Mark x={16} y={y} anchor="start">{name}</Mark>{dc ? <Tick x={248} y={y - 5} /> : <Cross x={248} y={y - 5} />}<Tick x={344} y={y - 5} /><Wire d={`M12 ${y + 10}H388`} tone={c.grid} width={1.2} /></g>;
  return <>
    <Mark x={248} y={24}>DC flow</Mark><Mark x={344} y={24}>AC flow</Mark>
    {row(52, 'active power on each line', true)}{row(82, 'bus angles', true)}{row(112, 'voltage size', false)}{row(142, 'reactive power', false)}{row(172, 'losses', false)}
    <Note x={200} y={204}>DC gives a quick first list. AC confirms it.</Note>
  </>;
}

export default {
  'network-admittance': [202, AdmittanceStamp], 'current-from-neighbours': [200, CurrentFromNeighbours], 'injection-sign': [178, InjectionSign], 'breaker-island': [186, BreakerIsland],
  'bus-types': [198, BusTypes], 'gauss-steps': [216, GaussSteps], 'mismatch-race': [208, MismatchRace], 'reactive-limit': [276, ReactiveLimit], 'newton-step': [242, NewtonStep],
  'straight-sine': [206, StraightSine], 'path-split': [190, PathSplit], 'dc-omits': [214, DcOmits],
};
