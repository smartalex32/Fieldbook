import React from 'react';
import { Arrow, c, Cross, Curve, Dots, FigurePlot, Guide, Line, Mark, Note, samples, Span } from '../../../components/lab/ModelParts.jsx';
import { reportedCart } from '../labs/models.js';
import { Envelope, Event, Screen, TimeAxis, tone, Tram } from './parts.jsx';

function PromiseAhead() {
  const at = time => 30 + (time - 8) * 56;
  return <><Mark x={12} y={20} anchor="start" color={tone.tram}>Tram program is at 9 s and promises 2 s</Mark><Line d={`M${at(9)} 64H${at(11)}`} color={tone.tram} width={7} /><Envelope x={at(12)} y={64} dash="4 3" /><Envelope x={at(13)} y={64} dash="4 3" /><Mark x={at(10)} y={50}>nothing new</Mark><Mark x={at(12.5)} y={46}>may still send</Mark>
    <Guide d={`M${at(11)} 34V146`} color={tone.late} width={2.4} dash="6 4" /><Mark x={12} y={104} anchor="start" color={tone.signal}>Receiver’s events</Mark><TimeAxis at={at} y={148} from={8} to={14} ticks={[8, 9, 10, 11, 12, 13, 14]} /><Event x={at(10)} y={148} /><Event x={at(12)} y={148} open /><Mark x={at(10) - 10} y={126} anchor="end">safe</Mark><Mark x={at(12) + 12} y={126} anchor="start">must wait</Mark><Note x={200} y={190}>Simulation time (s)</Note></>;
}

function TighterBound() {
  const at = time => 78 + (time - 9) * 48;
  const row = (y, name, from, ahead) => <g><Mark x={68} y={y + 5} anchor="end">{name}</Mark><Dots points={[[at(from), y]]} color={tone.tram} r={6} /><Line d={`M${at(from) + 6} ${y}H${at(from + ahead)}`} color={tone.tram} width={6} /><Line d={`M${at(from + ahead)} ${y - 12}v24`} color={tone.tram} width={3} /><Mark x={at(from + ahead) + 8} y={y + 5} anchor="start" mono>{from + ahead}</Mark></g>;
  return <>{row(36, 'sender 1', 9, 2)}{row(80, 'sender 2', 10, 4)}<Guide d={`M${at(11)} 50V136`} color={tone.late} width={2.4} dash="6 4" /><TimeAxis at={at} y={138} from={9} to={15} ticks={[9, 10, 11, 12, 13, 14, 15]} /><Event x={at(10)} y={138} h={22} /><Event x={at(11)} y={138} h={22} open /><Mark x={at(11) + 12} y={114} anchor="start">waits at the bound</Mark><Note x={222} y={180}>Simulation time (s)</Note></>;
}

function NullMessage() {
  const pair = (x, title) => <g><Mark x={x} y={20}>{title}</Mark><Screen x={x - 78} y={52} w={60} h={42} color={tone.tram}><Mark x={x - 48} y={78}>A</Mark></Screen><Screen x={x + 18} y={52} w={60} h={42} color={tone.signal}><Mark x={x + 48} y={78}>B</Mark></Screen></g>;
  return <>{pair(100, 'both wait for ever')}{pair(300, 'promises keep them moving')}<Mark x={100} y={132}>“after you”</Mark><Mark x={100} y={149}>“no, after you”</Mark><Cross x={100} y={74} />
    <Arrow x1={284} y1={64} x2={316} y2={64} color={tone.tram} dashed="4 3" /><Arrow x1={316} y1={84} x2={284} y2={84} color={tone.signal} dashed="4 3" /><Mark x={300} y={132}>“nothing before 11 s”</Mark><Mark x={300} y={149}>“nothing before 13 s”</Mark><Guide d="M200 34V156" /></>;
}

function StragglerArrives() {
  const at = time => 30 + (time - 9) * 66;
  return <><Mark x={12} y={20} anchor="start">Already run: 10, 12 and 13 s</Mark><TimeAxis at={at} y={82} from={9} to={14} ticks={[9, 10, 11, 12, 13, 14]} />{[10, 12, 13].map(time => <Event key={time} x={at(time)} y={82} color={time > 11 ? tone.late : tone.signal} />)}<Envelope x={at(11)} y={42} color={tone.fault} /><Arrow x1={at(11)} y1={52} x2={at(11)} y2={76} color={tone.fault} /><Mark x={at(11) + 16} y={40} anchor="start" color={tone.fault}>arrives late</Mark>
    <Mark x={12} y={134} anchor="start">Go back to 10 s, then run again</Mark><TimeAxis at={at} y={186} from={9} to={14} ticks={[9, 10, 11, 12, 13, 14]} />{[10, 11, 12, 13].map(time => <Event key={time} x={at(time)} y={186} color={time === 11 ? tone.fault : tone.signal} />)}<path d={`M${at(13)} 148Q${at(11.5)} 140 ${at(10) + 12} 152`} fill="none" stroke={tone.late} strokeWidth="2" strokeDasharray="5 4" /><Arrow x1={at(10) + 26} y1={148} x2={at(10) + 9} y2={152.6} color={tone.late} /><Note x={200} y={226}>Simulation time (s)</Note></>;
}

function CancelTheMessage() {
  const [a, b] = [110, 300];
  const step = (y, text, color, dash) => <g><Arrow x1={a} y1={y} x2={b} y2={y + 12} color={color} dashed={dash} /><Mark x={(a + b) / 2} y={y - 2} color={color}>{text}</Mark></g>;
  return <><Mark x={a} y={20}>track</Mark><Mark x={b} y={20}>display</Mark><Line d={`M${a} 30V216M${b} 30V216`} width={2} />{step(52, 'G1: gate open at 13 s', tone.tram)}<Mark x={b + 12} y={80} anchor="start">shows open</Mark>
    <Arrow x1={14} y1={96} x2={a - 4} y2={96} color={tone.fault} /><Mark x={12} y={86} anchor="start" color={tone.fault}>late: 11 s</Mark>{step(126, 'cancel G1', tone.late, '5 4')}<Mark x={b + 12} y={150} anchor="start">undoes it</Mark>{step(182, 'G2: gate closed at 13 s', tone.tram)}<Mark x={b + 12} y={206} anchor="start">shows closed</Mark></>;
}

function CommitFrontier() {
  const at = time => 90 + (time - 12) * 42;
  return <><rect x="20" y="30" width={at(14) - 20} height="114" fill={tone.signal} fillOpacity=".12" /><Guide d={`M${at(14)} 26V146`} color={tone.hub} width={2.4} dash="6 4" /><Mark x={at(14) - 8} y={22} anchor="end">cannot change now</Mark><Mark x={at(14) + 8} y={22} anchor="start">may still be undone</Mark>
    {[['worker 1', 16, 56], ['worker 2', 18, 92]].map(([name, time, y]) => <g key={name}><Mark x={26} y={y + 5} anchor="start">{name}</Mark><Line d={`M${at(12)} ${y}H${at(time)}`} color={tone.tram} width={5} /><Dots points={[[at(time), y]]} color={tone.tram} r={6} /></g>)}<Envelope x={at(14)} y={126} color={tone.fault} /><Mark x={at(14) + 18} y={131} anchor="start" color={tone.fault}>still on its way, 14 s</Mark><TimeAxis at={at} y={152} from={12} to={19} ticks={[12, 14, 16, 18]} unit=" s" /></>;
}

function StateReport() {
  const x = metres => 40 + metres * 54;
  return <><Mark x={12} y={20} anchor="start" color={tone.tram}>Report: cart-3, at 2.0 m, moving 1.5 m/s</Mark><Line d="M20 100H384" /><Tram x={x(2)} y={100} s={0.8} /><Tram x={x(5)} y={100} s={0.8} color={tone.signal} dash="4 3" /><Arrow x1={x(2) + 30} y1={56} x2={x(5) - 30} y2={56} color={tone.signal} dashed="6 4" /><Mark x={x(3.5)} y={48} color={tone.signal}>guess after 2 s</Mark>{[0, 1, 2, 3, 4, 5, 6].map(value => <Mark key={value} x={x(value)} y={120} color={c.muted} mono>{value}</Mark>)}<Mark x={x(5)} y={144}>2.0 + 1.5 × 2 = 5.0 m</Mark><Note x={x(1.4)} y={144}>Position (m)</Note></>;
}

const { path, reports } = reportedCart(0.5, 4);
function ReportWhenWrong() {
  const out = path.map(row => [row.time, Math.abs(row.position - row.guess)]);
  return <FigurePlot x={44} y={52} w={336} h={134} xDomain={[0, 8]} yDomain={[0, 0.62]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 0.25, 0.5]} xLabel="Time (s)">{(px, py) => <>
    <Mark x={14} y={20} anchor="start" color={tone.signal}>Distance between the guess and the cart (m)</Mark>
    <Guide d={`M${px(0)} ${py(0.5)}H${px(8)}`} color={tone.fault} width={2} dash="6 4" /><Curve points={out} px={px} py={py} tone={tone.signal} width={2.4} />{reports.slice(1).map(row => <Dots key={row.time} points={[[px(row.time), py(0)]]} color={tone.tram} r={5} />)}
    <Mark x={px(4.5)} y={py(0.5) - 7} color={tone.fault}>limit 0.50 m</Mark><Mark x={px(4.5)} y={py(0.2)}>steady speed</Mark><Mark x={px(1.5)} y={44}>speeding up</Mark><Mark x={px(7)} y={44}>braking</Mark></>}</FigurePlot>;
}

function AgeAndLatency() {
  const at = time => 40 + (time - 0.9) * 460;
  return <><TimeAxis at={at} y={72} from={0.9} to={1.6} ticks={[1, 1.2, 1.5]} unit=" s" /><Event x={at(1)} y={72} color={tone.tram} /><Event x={at(1.2)} y={72} color={tone.signal} /><Event x={at(1.5)} y={72} color={c.ink} /><Mark x={at(1)} y={32} color={tone.tram}>sampled, sent</Mark><Mark x={at(1.2)} y={32} color={tone.signal}>arrives</Mark><Mark x={at(1.5)} y={32}>drawn</Mark>
    <Span x1={at(1)} y1={114} x2={at(1.2)} y2={114} color={tone.signal} /><Mark x={at(1.2) + 10} y={119} anchor="start" color={tone.signal}>latency 0.2 s</Mark><Span x1={at(1)} y1={146} x2={at(1.5)} y2={146} color={tone.late} /><Mark x={at(1.25)} y={168} color={tone.late}>age 0.5 s when drawn</Mark></>;
}

function HoldOrProject() {
  const truth = time => 4 + 3 * (time - 1) + (time - 1) ** 2;
  return <FigurePlot x={48} y={34} w={250} h={160} xDomain={[1, 1.5]} yDomain={[3.8, 6.2]} xTicks={[1, 1.2, 1.5]} yTicks={[4, 5, 6]} xLabel="Wall time (s)" yLabel="Position (m), axis from 3.8">{(px, py) => <>
    <Curve points={samples(truth, 1, 1.5)} px={px} py={py} tone={tone.truth} width={2.8} /><Curve points={[[1, 4], [1.5, 5.5]]} px={px} py={py} tone={tone.signal} dash="7 4" /><Curve points={[[1, 4], [1.5, 4]]} px={px} py={py} tone={tone.late} dash="2 5" /><Dots points={[[px(1), py(4)]]} color={tone.tram} r={5} />
    {[['true 5.75', 5.75, tone.truth, 0], ['projected 5.5', 5.5, tone.signal, 8], ['held 4.0', 4, tone.late, 0]].map(([text, value, color, shift]) => <g key={text}><Dots points={[[px(1.5), py(value)]]} color={color} /><Mark x={px(1.5) + 10} y={py(value) + 5 + shift} anchor="start" color={color}>{text}</Mark></g>)}</>}</FigurePlot>;
}

function PlayoutBuffer() {
  const at = time => 40 + time * 0.62;
  const y = metres => 150 - metres * 62;
  const known = [[100, 0.31], [200, 0.64], [300, 0.99], [400, 1.36]];
  return <><Line d={`M${at(100)} ${y(0.31)}L${at(200)} ${y(0.64)}L${at(300)} ${y(0.99)}L${at(400)} ${y(1.36)}`} color={tone.tram} width={1.8} /><Dots points={known.map(([time, value]) => [at(time), y(value)])} color={tone.tram} r={5} /><Guide d={`M${at(350)} 34V150`} color={tone.signal} width={2} /><Dots points={[[at(350), y(1.175)]]} open color={tone.signal} r={6} /><Mark x={at(350)} y={26} color={tone.signal}>draw 350 ms</Mark><Guide d={`M${at(480)} 34V150`} color={c.ink} width={2} /><Mark x={at(480)} y={26}>now, 480</Mark>
    <Span x1={at(350) + 2} y1={126} x2={at(480) - 2} y2={126} color={tone.late} /><Mark x={at(415)} y={118} color={tone.late}>130 ms</Mark><TimeAxis at={at} y={152} from={50} to={540} ticks={[100, 200, 300, 400]} /><Note x={200} y={194}>Sample time (ms). Dots: samples that have arrived.</Note></>;
}

export default {
  'conservative-synchronization': [200, PromiseAhead],
  'tighter-bound': [190, TighterBound],
  'null-message': [162, NullMessage],
  'optimistic-synchronization': [236, StragglerArrives],
  'cancel-the-message': [222, CancelTheMessage],
  'commit-frontier': [182, CommitFrontier],
  'interactive-state-exchange': [154, StateReport],
  'report-when-wrong': [236, ReportWhenWrong],
  'latency-and-dead-reckoning': [178, AgeAndLatency],
  'hold-or-project': [242, HoldOrProject],
  'playout-buffer': [204, PlayoutBuffer],
};
