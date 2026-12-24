import React from 'react';
import { cartSpeed, dragTangent } from '../labs/plants.js';
import { Area, Arrow, Box, c, Conveyor, Curve, FigurePlot, Ground, Label, RoverSide, Route, samples, Sum, Tag, tone, Wire } from './parts.jsx';

// Room warming under a fixed reference: heater and room each act as a simple lag. Time in minutes, temperature in °C.
const warm = (() => {
  const rows = [];
  let [heater, room] = [0, 18];
  for (let step = 0; step <= 600; step += 1) {
    const time = step / 10;
    const power = time >= 5 && time < 25 ? 1 : 0;
    rows.push({ time, power, heater, room });
    heater += 0.1 * (power - heater) / 5;
    room += 0.1 * (6 * heater - (room - 18)) / 20;
  }
  return rows;
})();

function TwoTraces() {
  const measured = time => time < 5 ? 18 : 21 - 3 * Math.exp(-(time - 5) / 12);
  return <FigurePlot x={54} y={34} w={326} h={160} xDomain={[0, 45]} yDomain={[17, 22]} xTicks={[0, 15, 30, 45]} yTicks={[18, 19, 20, 21]} yLabel="Temperature (°C)" xLabel="Time (min)">{(px, py) => <>
    <path d={`M${px(0)} ${py(18)}H${px(5)}V${py(21)}H${px(45)}`} fill="none" stroke={tone.wanted} strokeWidth="2.6" />
    <Curve points={samples(measured, 0, 45)} px={px} py={py} tone={tone.sensed} width={2.8} />
    <Arrow x1={px(15)} y1={py(measured(15)) - 3} x2={px(15)} y2={py(21) + 2} color={tone.fault} width={2.4} doubleEnded />
    <Label x={px(15) + 9} y={py(20.45)} anchor="start" size={13} tone={tone.fault}>the error</Label>
    <Label x={px(6)} y={py(21) - 9} anchor="start" size={13} tone={tone.wanted}>how warm it should be</Label>
    <Label x={px(24)} y={py(19.7)} anchor="start" size={13} tone={tone.sensed}>what the sensor finds</Label>
  </>}</FigurePlot>;
}

function HeaterLag() {
  const peak = warm.reduce((best, row) => row.room > best.room ? row : best);
  return <>
    <FigurePlot x={70} y={18} w={310} h={34} xDomain={[0, 60]} yDomain={[0, 1]} yTicks={[[0, 'off'], [1, 'on']]}>{(px, py) =>
      <path d={`M${px(0)} ${py(0)}H${px(5)}V${py(1)}H${px(25)}V${py(0)}H${px(60)}`} fill="none" stroke={tone.wanted} strokeWidth="2.6" />}</FigurePlot>
    <Label x={262} y={40} size={13} tone={tone.wanted}>heater power</Label>
    <FigurePlot x={70} y={84} w={310} h={118} xDomain={[0, 60]} yDomain={[18, 22]} xTicks={[0, 25, 60]} yTicks={[18, 20, 22]} yLabel="Room temperature (°C)" xLabel="Time (min)">{(px, py) => <>
      <rect x={px(25)} y="84" width={px(peak.time) - px(25)} height="118" fill={tone.fault} fillOpacity=".12" />
      <Curve points={warm.map(row => [row.time, row.room])} px={px} py={py} tone={tone.body} width={2.8} />
      <line x1={px(25)} x2={px(25)} y1="18" y2="202" stroke={tone.world} strokeWidth="1.6" strokeDasharray="4 4" />
      <Label x={px(28.2)} y={py(18.85)} anchor="start" size={13} tone={tone.fault}>still warming after</Label>
      <Label x={px(28.2)} y={py(18.25)} anchor="start" size={13} tone={tone.fault}>power goes off</Label>
    </>}</FigurePlot>
  </>;
}

function ReturnAndForward() {
  return <>
    <Label x={36} y={106} size={13} tone={tone.wanted}>wanted</Label>
    <Arrow x1={62} y1={101} x2={88} y2={101} color={tone.wanted} />
    <Box x={92} y={76} w={96} h={50} lines={['Controller', 'compares']} tone={tone.wanted} strong />
    <Arrow x1={190} y1={101} x2={232} y2={101} color={tone.wanted} />
    <Label x={211} y={91} size={13} tone={tone.wanted}>heat</Label>
    <Box x={236} y={76} w={96} h={50} lines={['Plant', 'heater, room']} tone={tone.body} />
    <Arrow x1={334} y1={101} x2={392} y2={101} color={tone.body} />
    <Route points={[[362, 101], [362, 170], [140, 170], [140, 130]]} color={tone.sensed} />
    <Label x={252} y={190} size={13} tone={tone.sensed}>feedback: the room as measured</Label>
    <Box x={82} y={8} w={114} h={34} lines={['Outside sensor']} size={13} tone={tone.second} />
    <Arrow x1={140} y1={44} x2={140} y2={73} color={tone.second} dashed="5 4" />
    <Label x={204} y={30} anchor="start" size={13} tone={tone.second}>feedforward: a cold front</Label>
    <Label x={204} y={48} anchor="start" size={13} tone={tone.second}>arrives, so heat early</Label>
  </>;
}

function ThreeRoutes() {
  const row = (y, name, from, fromTone, note, back) => <g>
    <Tag y={y - 34}>{name}</Tag>
    <Box x={6} y={y - 22} w={102} h={40} lines={from} size={13} tone={fromTone} />
    <Arrow x1={110} y1={y - 2} x2={131} y2={y - 2} color={fromTone} />
    <Box x={134} y={y - 22} w={78} h={40} lines={['Command']} size={13} tone={tone.wanted} />
    <Arrow x1={214} y1={y - 2} x2={242} y2={y - 2} color={tone.wanted} />
    <Conveyor x={248} y={y - 6} w={136} />
    {back && <Route points={[[316, y + 14], [316, y + 32], [173, y + 32], [173, y + 20]]} color={tone.sensed} />}
    <Label x={back ? 244 : 316} y={back ? y + 49 : y + 30} size={13} tone={c.muted}>{note}</Label>
  </g>;
  return <>
    {row(54, 'OPEN LOOP', ['Timer'], tone.world, 'nobody checks the belt')}
    {row(148, 'FEEDFORWARD', ['Known load'], tone.second, 'acts before the belt slows')}
    {row(242, 'FEEDBACK', ['Wanted speed'], tone.wanted, 'corrects the speed it measures', true)}
  </>;
}

function ConveyorLoop() {
  return <>
    <Label x={30} y={62} size={13} tone={tone.wanted}>wanted</Label>
    <Label x={30} y={100} size={13} mono>1.00</Label>
    <Arrow x1={12} y1={80} x2={62} y2={80} color={tone.wanted} />
    <Sum x={76} y={80} />
    <Label x={60} y={106} size={14} tone={tone.sensed}>−</Label>
    <Arrow x1={90} y1={80} x2={138} y2={80} color={tone.fault} />
    <Label x={113} y={62} size={13} tone={tone.fault}>error</Label>
    <Label x={113} y={100} size={13} mono>0.24</Label>
    <Box x={142} y={54} w={108} h={52} lines={['Controller', 'and motor: × 4']} tone={tone.body} />
    <Arrow x1={252} y1={80} x2={294} y2={80} color={tone.body} />
    <Label x={272} y={100} size={13} mono>0.96</Label>
    <Sum x={308} y={80} />
    <Arrow x1={308} y1={34} x2={308} y2={66} color={tone.fault} />
    <Label x={308} y={24} size={13} tone={tone.fault}>load change −0.20</Label>
    <Arrow x1={322} y1={80} x2={392} y2={80} color={tone.body} />
    <Label x={362} y={62} size={13} tone={tone.body}>belt speed</Label>
    <Label x={366} y={100} size={13} mono>0.76</Label>
    <Route points={[[340, 80], [340, 146], [76, 146], [76, 95]]} color={tone.sensed} />
    <Label x={208} y={166} size={13} tone={tone.sensed}>measured speed comes back: 0.76</Label>
    <Label x={208} y={188} size={13} tone={c.muted}>all speeds in m/s, once everything has settled</Label>
  </>;
}

function SensitivityBars() {
  const gains = [0, 1, 3, 4, 9];
  return <FigurePlot x={64} y={34} w={312} h={150} xDomain={[0, 5]} yDomain={[0, 1]} xTicks={gains.map((gain, i) => [i + 0.5, String(gain)])} yTicks={[0, [0.5, '0.5'], 1]} yLabel="Share of a disturbance that is left" xLabel="Steady loop gain">{(px, py) => <>
    {gains.map((gain, i) => <g key={gain}>
      <rect x={px(i + 0.22)} y={py(1)} width={px(0.56) - px(0)} height={py(0) - py(1)} fill={tone.fault} fillOpacity=".1" />
      <rect x={px(i + 0.22)} y={py(1 / (1 + gain))} width={px(0.56) - px(0)} height={py(0) - py(1 / (1 + gain))} fill={tone.fault} fillOpacity=".65" />
      <Label x={px(i + 0.5)} y={py(1 / (1 + gain)) + (gain === 0 ? 18 : -7)} size={13} mono>{(1 / (1 + gain)).toFixed(2)}</Label>
    </g>)}
  </>}</FigurePlot>;
}

function SameMark() {
  const row = (y, name, dx, color) => <g>
    <Tag y={y - 60}>{name}</Tag>
    <Ground x1={12} x2={388} y={y} />
    {dx > 0 && <RoverSide x={120 + dx} ground={y} scale={0.8} mast={false} color={color} />}
    <g opacity={dx > 0 ? 0.42 : 1}><RoverSide x={120} ground={y} scale={0.8} mast={false} color={color} /></g>
    {dx > 0 && <Arrow x1={152} y1={y - 38} x2={116 + dx} y2={y - 38} color={color} width={2.6} />}
  </g>;
  return <>
    {row(84, 'AT REST ON THE MARK', 0, tone.body)}
    {row(178, 'ROLLING ACROSS THE MARK', 190, tone.second)}
    <Wire d="M120 30V104M120 126V196" tone={tone.sensed} width={2} dash="5 4" />
    <Label x={120} y={214} size={13} tone={tone.sensed}>same reading now</Label>
    <Label x={310} y={214} size={13}>one second later</Label>
    <Label x={200} y={56} anchor="start" size={13}>still here one second later</Label>
  </>;
}

function StateMemory() {
  const at = 2;
  const trace = (speed, push) => time => time < at ? 3 + speed * (time - at) : 3 + speed * (time - at) + push * (time - at) ** 2 / 2;
  return <FigurePlot x={54} y={34} w={300} h={164} xDomain={[0, 4]} yDomain={[0, 6]} xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 3, 6]} yLabel="Position (m)" xLabel="Time (s)">{(px, py) => <>
    <Curve points={samples(trace(1, 0), 0, 4)} px={px} py={py} tone={tone.body} width={2.8} />
    <Curve points={samples(trace(-1, 0), 0, 4)} px={px} py={py} tone={tone.second} width={2.8} dash="7 4" />
    <circle cx={px(2)} cy={py(3)} r="6" fill={c.plot} stroke={tone.sensed} strokeWidth="3" />
    <Label x={px(2)} y={py(3) - 20} size={13} tone={tone.sensed}>both at 3 m</Label>
    <Label x={px(2.75)} y={py(5.2)} anchor="end" size={13} tone={tone.body}>state: 3 m, +1 m/s</Label>
    <Label x={px(2.7)} y={py(0.7)} anchor="end" size={13} tone={tone.second}>state: 3 m, −1 m/s</Label>
  </>}</FigurePlot>;
}

function SumOfInputs() {
  const cart = { mass: 10, drag: 4 };
  const pulse = (force, from) => time => time < from ? 0 : cartSpeed({ ...cart, force }, time - from);
  const [a, b] = [pulse(8, 0), pulse(-4, 5)];
  const panel = (x, fn, name, color, sign) => <g>
    <FigurePlot x={x} y={44} w={98} h={104} xDomain={[0, 10]} yDomain={[-1.2, 2.2]} xTicks={[0, 10]} yTicks={[]}>{(px, py) => <>
      <line x1={x} x2={x + 98} y1={py(0)} y2={py(0)} stroke={tone.world} strokeDasharray="3 3" />
      <Curve points={samples(fn, 0, 10)} px={px} py={py} tone={color} width={2.8} />
    </>}</FigurePlot>
    <Label x={x + 49} y={30} size={13} tone={color}>{name}</Label>
    {sign && <Label x={x + 116} y={104} size={20}>{sign}</Label>}
  </g>;
  return <>
    {panel(16, a, 'steady push', tone.wanted, '+')}
    {panel(148, b, 'later brake', tone.second, '=')}
    {panel(280, t => a(t) + b(t), 'both together', tone.body)}
    <Label x={200} y={192} size={13} tone={c.muted}>speed against time in seconds, each from rest</Label>
  </>;
}

function Dictionary() {
  const row = (y, name, points, formula, note, slope) => <g>
    <FigurePlot x={16} y={y} w={104} h={48} xDomain={[0, 6]} yDomain={[0, 1.15]}>{(px, py) => <>
      <Curve points={points} px={px} py={py} tone={tone.body} width={2.8} />
      {slope && <Curve points={slope} px={px} py={py} tone={tone.fault} dash="5 3" />}
    </>}</FigurePlot>
    <Label x={134} y={y + 22} anchor="start" size={13}>{name}</Label>
    <Label x={134} y={y + 40} anchor="start" size={13} tone={c.muted}>{note}</Label>
    <Arrow x1={250} y1={y + 24} x2={280} y2={y + 24} color={tone.world} doubleEnded />
    <Box x={284} y={y + 2} w={108} h={44} lines={[formula]} tone={tone.second} size={15} />
  </g>;
  return <>
    <Tag y={18} tone={tone.body}>HISTORY IN TIME</Tag><Tag x={284} y={18} tone={tone.second}>FORM IN s</Tag>
    {row(34, 'constant 1', [[0, 1], [6, 1]], '1 / s', 'a steady push')}
    {row(100, 'fading e⁻ᵃᵗ', samples(t => Math.exp(-0.6 * t), 0, 6), '1 / (s + a)', 'motion dying out')}
    {row(166, 'rate of change', samples(t => 1 - Math.exp(-0.6 * t), 0, 6), 's V − v(0)', 'slope of a speed v', [[0.3, 0.317], [2.6, 0.987]])}
  </>;
}

const conveyor = { mass: 10, drag: 4, force: 8 };

function LagStep() {
  return <FigurePlot x={54} y={34} w={326} h={160} xDomain={[0, 12]} yDomain={[0, 2.3]} xTicks={[0, [2.5, '2.5'], 5, 10]} yTicks={[0, 1, 2]} yLabel="Belt speed (m/s)" xLabel="Time since the 8 N step (s)">{(px, py) => <>
    <line x1={px(0)} x2={px(12)} y1={py(2)} y2={py(2)} stroke={tone.wanted} strokeWidth="2" strokeDasharray="6 4" />
    <Curve points={samples(t => cartSpeed(conveyor, t), 0, 12)} px={px} py={py} width={3} />
    <path d={`M${px(0)} ${py(cartSpeed(conveyor, 2.5))}H${px(2.5)}V${py(0)}`} fill="none" stroke={tone.sensed} strokeWidth="2" strokeDasharray="4 3" />
    <circle cx={px(2.5)} cy={py(cartSpeed(conveyor, 2.5))} r="5.5" fill={tone.sensed} />
    <Label x={px(2.5) + 12} y={py(1.12)} anchor="start" size={13} tone={tone.sensed}>1.26 m/s after one time constant</Label>
    <Label x={px(2.5) + 12} y={py(0.88)} anchor="start" size={13} tone={tone.sensed}>63% of the way</Label>
    <Label x={px(11.9)} y={py(2) - 9} anchor="end" size={13} tone={tone.wanted}>settles at 8 N ÷ 4 = 2 m/s</Label>
  </>}</FigurePlot>;
}

function TwoStarts() {
  return <FigurePlot x={54} y={34} w={326} h={164} xDomain={[0, 10]} yDomain={[0, 2.3]} xTicks={[0, [2.5, '2.5'], 5, 10]} yTicks={[0, 1, 2]} yLabel="Belt speed (m/s)" xLabel="Time (s)">{(px, py) => <>
    <line x1={px(2.5)} x2={px(2.5)} y1={py(0)} y2={py(1.632)} stroke={tone.world} strokeDasharray="4 3" strokeWidth="1.6" />
    <Curve points={samples(t => cartSpeed({ ...conveyor, start: 1 }, t), 0, 10)} px={px} py={py} width={3} />
    <Curve points={samples(t => cartSpeed(conveyor, t), 0, 10)} px={px} py={py} tone={tone.wanted} dash="7 4" />
    <Curve points={samples(t => Math.exp(-0.4 * t), 0, 10)} px={px} py={py} tone={tone.second} dash="2 5" width={3} />
    {[[1.632, tone.body, '1.63', -10], [1.264, tone.wanted, '1.26', 17], [0.368, tone.second, '0.37', -9]].map(([v, color, text, dy]) => <g key={text}>
      <circle cx={px(2.5)} cy={py(v)} r="5" fill={color} /><Label x={px(2.5) + (dy > 0 ? 10 : dy === -9 ? 10 : -10)} y={py(v) + dy} anchor={dy === -10 ? 'end' : 'start'} size={13} mono>{text}</Label></g>)}
    <Label x={px(5)} y={py(2) - 14} anchor="start" size={13}>already moving at 1 m/s</Label>
    <Label x={px(4.6)} y={py(1.42)} anchor="start" size={13} tone={tone.wanted}>from rest, motor on</Label>
    <Label x={px(4.6)} y={py(0.32)} anchor="start" size={13} tone={tone.second}>rolling start, motor off</Label>
  </>}</FigurePlot>;
}

function LoopTransforms() {
  return <>
    <Label x={16} y={76} size={16} tone={tone.wanted}>R</Label>
    <Arrow x1={30} y1={71} x2={58} y2={71} color={tone.wanted} />
    <Sum x={72} y={71} /><Label x={56} y={97} size={14} tone={tone.sensed}>−</Label>
    <Arrow x1={86} y1={71} x2={108} y2={71} color={tone.fault} />
    <Box x={112} y={48} w={78} h={46} lines={['C(s)', 'controller']} tone={tone.wanted} size={15} />
    <Arrow x1={192} y1={71} x2={214} y2={71} color={tone.wanted} />
    <Box x={218} y={48} w={78} h={46} lines={['P(s)', 'plant']} tone={tone.body} size={15} />
    <Arrow x1={298} y1={71} x2={316} y2={71} color={tone.body} />
    <Sum x={330} y={71} />
    <Arrow x1={330} y1={28} x2={330} y2={57} color={tone.fault} />
    <Label x={330} y={20} size={13} tone={tone.fault}>D: load change</Label>
    <Arrow x1={344} y1={71} x2={376} y2={71} color={tone.body} />
    <Label x={388} y={76} size={16} tone={tone.body}>Y</Label>
    <Route points={[[358, 71], [358, 128], [72, 128], [72, 86]]} color={tone.sensed} />
    <path d="M112 108v7H296v-7" fill="none" stroke={tone.second} strokeWidth="1.8" />
    <Label x={204} y={146} size={13} tone={tone.second}>one trip through both blocks: L = P × C</Label>
    <Box x={24} y={164} w={168} h={46} lines={['L / (1 + L)', 'share of R that arrives']} tone={tone.wanted} size={15} />
    <Box x={208} y={164} w={168} h={46} lines={['1 / (1 + L)', 'share of D that is left']} tone={tone.fault} size={15} />
  </>;
}

function StateAndCamera() {
  return <>
    <Ground x1={12} x2={388} y={150} />
    <RoverSide x={150} ground={150} scale={1.1} mast={false} />
    <Arrow x1={192} y1={120} x2={262} y2={120} color={tone.body} width={3.2} />
    <Label x={226} y={108} size={13} tone={tone.body}>speed 2 m/s</Label>
    <rect x="136" y="8" width="28" height="18" rx="3" fill={tone.sensed} fillOpacity=".25" stroke={tone.sensed} strokeWidth="2" />
    <path d="M144 26L118 112H182L156 26Z" fill={tone.sensed} fillOpacity=".13" />
    <Label x={128} y={22} anchor="end" size={13} tone={tone.sensed}>camera</Label>
    <Wire d="M30 172H150" tone={tone.sensed} width={2.4} /><Wire d="M30 164V180M150 164V180" tone={tone.sensed} width={2.4} />
    <Label x={90} y={192} size={13} tone={tone.sensed}>position 3 m</Label>
    <Box x={272} y={8} w={118} h={62} lines={['The state', '3 m', '2 m/s']} tone={tone.body} />
    <Box x={272} y={166} w={118} h={44} lines={['Camera output', '3 m only']} tone={tone.sensed} size={13} />
  </>;
}

function EulerStep() {
  const row = (y, name, now, how, rate, next) => <g>
    <Label x={8} y={y - 32} anchor="start" size={13}>{name}</Label>
    <Box x={8} y={y - 22} w={74} h={44} lines={[now]} tone={tone.body} />
    <Arrow x1={84} y1={y} x2={106} y2={y} />
    <Box x={110} y={y - 22} w={164} h={44} lines={[how, rate]} tone={tone.second} size={13} />
    <Arrow x1={276} y1={y} x2={308} y2={y} />
    <Box x={312} y={y - 22} w={80} h={44} lines={[next]} tone={tone.body} strong />
  </g>;
  return <>
    <Tag y={18}>NOW</Tag><Tag x={110} y={18}>RATE OF CHANGE</Tag><Tag x={312} y={18}>0.1 s ON</Tag>
    {row(76, 'Position', '3 m', 'it moves at its speed', '2 m/s', '3.2 m')}
    {row(158, 'Speed', '2 m/s', '−0.4 × 2 + 0.1 × 4 N', '−0.4 m/s²', '1.96 m/s')}
    <Label x={200} y={206} size={13} tone={c.muted}>next value = value now + rate × 0.1 s</Label>
  </>;
}

function DragTangent() {
  const { slope, force } = dragTangent(3, 2, 0.5);
  return <FigurePlot x={54} y={34} w={326} h={170} xDomain={[1, 3]} yDomain={[0, 27]} xTicks={[1, 2, [2.5, '2.5'], 3]} yTicks={[0, 12, 27]} yLabel="Drag (N)" xLabel="Speed (m/s)">{(px, py) => <>
    <Curve points={samples(v => 3 * v * v, 1, 3)} px={px} py={py} tone={tone.body} width={3} />
    <Curve points={[[1, force - slope], [3, force + slope]]} px={px} py={py} tone={tone.wanted} dash="7 4" />
    <circle cx={px(2)} cy={py(12)} r="5.5" fill={c.ink} />
    <line x1={px(2.5)} x2={px(2.5)} y1={py(18)} y2={py(18.75)} stroke={tone.fault} strokeWidth="7" />
    <Label x={px(2.5) + 10} y={py(17)} anchor="start" size={13} tone={tone.fault}>gap 0.75 N</Label>
    <Label x={px(2) - 12} y={py(13)} anchor="end" size={13}>operating point</Label>
    <Label x={px(1.42)} y={py(1.6)} anchor="start" size={13} tone={tone.wanted}>straight-line model, slope 12</Label>
    <Label x={px(2.6)} y={py(24)} anchor="end" size={13} tone={tone.body}>real drag 3v²</Label>
  </>}</FigurePlot>;
}

export default {
  'two-traces': [240, TwoTraces], 'heater-lag': [248, HeaterLag], 'return-and-forward': [202, ReturnAndForward],
  'three-routes': [300, ThreeRoutes], 'feedback-and-feedforward': [200, ConveyorLoop], 'sensitivity-bars': [230, SensitivityBars],
  'same-mark': [226, SameMark], 'state-memory': [244, StateMemory], 'sum-of-inputs': [204, SumOfInputs],
  'time-and-s': [226, Dictionary], 'lag-step': [240, LagStep], 'two-starts': [244, TwoStarts], 'loop-transforms': [220, LoopTransforms],
  'state-and-camera': [220, StateAndCamera], 'euler-step': [218, EulerStep], 'drag-tangent': [250, DragTangent],
};
