import React from 'react';
import { Arrow, Block, c, Cross, Curve, Dots, FigurePlot, Guide, Line, Mark, Note, samples } from '../../../components/lab/ModelParts.jsx';
import { basinAlarm, basinRun } from '../labs/models.js';
import { Envelope, Person, Screen, Tank, tone, Tram } from './parts.jsx';

function TwoTanks() {
  return <><Mark x={75} y={20} color={tone.tram}>Tank A</Mark><Mark x={325} y={20} color={tone.signal}>Tank B</Mark><Tank x={25} y={142} w={100} h={108} level={3} color={tone.tram} /><Tank x={275} y={142} w={100} h={108} level={1} color={tone.signal} /><Mark x={75} y={104}>3 m deep</Mark><Mark x={325} y={133}>1 m deep</Mark>
    <Arrow x1={129} y1={132} x2={271} y2={132} width={4} color={c.ink} /><Mark x={200} y={118}>0.50 m³/s</Mark><circle cx="200" cy="66" r="31" fill={c.plot} stroke={tone.hub} strokeWidth="2.2" /><Mark x={200} y={71}>K × gap</Mark><Arrow x1={129} y1={66} x2={165} y2={66} color={tone.tram} dashed="5 4" /><Arrow x1={271} y1={66} x2={235} y2={66} color={tone.signal} dashed="5 4" /><Mark x={200} y={27} color={tone.hub}>coupler</Mark><Note x={200} y={166}>Dashed: depths sent. Solid: water that flows.</Note></>;
}

function FirstExchange() {
  const pair = (x, title, a, b) => <g><Mark x={x} y={20}>{title}</Mark><Tank x={x - 42} y={122} w={36} h={84} level={a} color={tone.tram} /><Tank x={x + 6} y={122} w={36} h={84} level={b} color={tone.signal} /><Mark x={x - 24} y={140} mono>{a.toFixed(1)}</Mark><Mark x={x + 24} y={140} mono>{b.toFixed(1)}</Mark></g>;
  return <>{pair(66, 'start', 3, 1)}{pair(200, 'one 1 s step', 2.5, 1.5)}{pair(334, 'one 2 s step', 2, 2)}<Arrow x1={118} y1={80} x2={146} y2={80} /><Guide d="M266 34V146" /><Note x={200} y={166}>Depths in metres. Both steps start from 3 m and 1 m.</Note></>;
}

function GapMultiplier() {
  const panel = (x, title, multiplier, text) => { const y = gap => 92 - gap * 9; const gaps = [0, 1, 2, 3].map(k => 2 * multiplier ** k).filter(gap => Math.abs(gap) <= 6); return <g><Mark x={x} y={20}>{title}</Mark><Line d={`M${x - 52} 92H${x + 52}`} width={1.6} />{gaps.map((gap, k) => <g key={k}><Line d={`M${x - 42 + 28 * k} 92V${y(gap)}`} color={gap < 0 ? tone.fault : tone.tram} width={3} /><Dots points={[[x - 42 + 28 * k, y(gap)]]} color={gap < 0 ? tone.fault : tone.tram} open={gap < 0} /></g>)}<Mark x={x} y={174}>{text}</Mark></g>; };
  return <>{panel(66, '1 s steps', 0.5, 'halves: ×0.5')}{panel(200, '4 s steps', -1, 'flips: ×−1')}{panel(334, '8 s steps', -3, 'grows: ×−3')}<Note x={200} y={196}>Gap after each step. Below the line, B is higher.</Note></>;
}

function ThreeNeeds() {
  return <><Mark x={66} y={20}>see it now</Mark><Mark x={200} y={20}>right instant</Mark><Mark x={334} y={20}>collect and show</Mark><Person x={36} y={116} /><Screen x={58} y={50} w={62} h={46}><Tram x={89} y={90} s={0.8} /></Screen>
    <Line d="M146 106H254" /><Line d="M150 60H186V84H250" color={tone.signal} /><Guide d="M186 44V112" color={tone.hub} width={2} /><Mark x={192} y={54} anchor="start" color={tone.hub}>4 s</Mark><Mark x={200} y={124} color={c.muted}>volts drop</Mark>
    {[[292, 52], [288, 84], [300, 114]].map(([x, y]) => <g key={y}><circle cx={x} cy={y} r="6" fill={tone.tram} /><Line d={`M${x + 8} ${y}L338 84`} width={1.4} /></g>)}<Screen x={340} y={64} w={50} h={38}><Mark x={365} y={88}>18 °C</Mark></Screen><Mark x={66} y={150}>DIS</Mark><Mark x={200} y={150}>HLA or HELICS</Mark><Mark x={334} y={150}>messaging: MQTT</Mark></>;
}

function SentTwice() {
  const [a, b] = [96, 300];
  return <><Mark x={a} y={20} color={tone.tram}>field sensor</Mark><Mark x={b} y={20} color={tone.signal}>dashboard</Mark><Line d={`M${a} 30V182M${b} 30V182`} /><Arrow x1={a} y1={44} x2={b - 2} y2={58} color={tone.tram} /><Mark x={198} y={42}>reading 81</Mark><Arrow x1={b} y1={76} x2={196} y2={86} color={tone.fault} dashed="5 4" /><Cross x={188} y={88} /><Mark x={210} y={105} color={tone.fault}>receipt lost</Mark><Arrow x1={a} y1={130} x2={b - 2} y2={144} color={tone.tram} /><Mark x={198} y={127}>reading 81 again</Mark><Mark x={b + 10} y={64} anchor="start">count 1</Mark><Mark x={b + 10} y={142} anchor="start">seen 81,</Mark><Mark x={b + 10} y={159} anchor="start">still 1</Mark></>;
}

function BridgeOneWay() {
  return <><Screen x={12} y={44} w={104} h={60} color={tone.signal}><Mark x={64} y={70}>grid run B12</Mark><Mark x={64} y={88} mono>t = 4 s</Mark></Screen><path d="M150 104Q200 40 250 104" fill="none" stroke={tone.hub} strokeWidth="3" /><Line d="M144 104H256M170 104V86M200 104V72M230 104V86" color={tone.hub} width={2} /><Mark x={200} y={126} color={tone.hub}>bridge</Mark><Screen x={284} y={44} w={104} h={60} color={c.axis}><Mark x={336} y={70}>dashboard</Mark><Mark x={336} y={88}>B12, 4 s</Mark></Screen>
    <Envelope x={200} y={40} color={tone.signal} /><Mark x={200} y={22}>run, time, volts</Mark><Arrow x1={126} y1={58} x2={180} y2={44} color={tone.signal} /><Arrow x1={220} y1={44} x2={276} y2={58} color={tone.signal} /><Arrow x1={280} y1={152} x2={216} y2={152} color={tone.fault} dashed="5 4" /><Cross x={204} y={152} /><Mark x={290} y={157} anchor="start">slow reply</Mark><Note x={200} y={182}>A slow dashboard must not hold up the run</Note></>;
}

const runs = [basinRun({ sameOrder: true, sameStart: true }), basinRun({ sameOrder: true, sameStart: false })];
function DefaultInput() {
  return <FigurePlot x={44} y={34} w={336} h={150} xDomain={[0, 12]} yDomain={[0, 2.4]} xTicks={[0, 4, 8, 12]} yTicks={[0, 1, 2]} xLabel="Step" yLabel="Basin level (m)">{(px, py) => <>
    {runs.map(({ rows }, k) => <g key={k}><Curve points={rows.map(row => [row.step, row.level])} px={px} py={py} tone={k ? tone.fault : tone.signal} dash={k ? '6 4' : undefined} width={2.6} /><Dots points={[[px(0), py(rows[0].level)]]} color={k ? tone.fault : tone.signal} open={k === 1} /></g>)}<Guide d={`M${px(0)} ${py(basinAlarm)}H${px(12)}`} color={tone.late} width={2} /><Mark x={px(0.2)} y={py(basinAlarm) - 8} anchor="start" color={tone.late}>alarm level</Mark><Mark x={px(0.4)} y={py(1.42)} anchor="start" color={tone.signal}>sent: 1.2 m</Mark><Mark x={px(0.4)} y={py(0.42)} anchor="start" color={tone.fault}>default used: 0.8 m</Mark></>}</FigurePlot>;
}

function SeedOrder() {
  const card = (x, y, value, color) => <g key={x + value}><rect x={x - 19} y={y - 16} width="38" height="32" rx="5" fill={c.plot} stroke={color} strokeWidth="2" /><Mark x={x} y={y + 5} mono>{value}</Mark></g>;
  const row = (y, title, owners) => <g><Mark x={12} y={y} anchor="start">{title}</Mark>{['0.7', '0.2', '0.9', '0.4'].map((value, k) => { const rain = owners[k] === 'rain'; return <g key={value}>{card(66 + 90 * k, y + 28, value, rain ? tone.tram : tone.signal)}<Mark x={66 + 90 * k} y={y + 62} color={rain ? tone.tram : tone.signal}>{owners[k]}</Mark></g>; })}</g>;
  return <>{row(20, 'Run 1: same seed, same numbers', ['rain', 'demand', 'rain', 'demand'])}{row(116, 'Run 2: demand asked first the second time', ['rain', 'demand', 'demand', 'rain'])}</>;
}

function DrainBeforeStop() {
  return <><Mark x={76} y={20}>clock at the stop time</Mark><circle cx="76" cy="78" r="38" fill={c.plot} stroke={c.ink} strokeWidth="2.4" /><Line d="M76 78V50M76 78H98" color={c.ink} width={3} /><Mark x={76} y={136}>24 s</Mark><Envelope x={166} y={78} color={tone.late} dash="4 3" /><Envelope x={204} y={78} color={tone.late} dash="4 3" /><Mark x={185} y={56} color={tone.late}>2 still queued</Mark><Arrow x1={222} y1={78} x2={258} y2={78} /><path d="M270 50v58q0 12 46 12t46 -12V50" fill={c.plot} stroke={tone.hub} strokeWidth="2.2" /><ellipse cx="316" cy="50" rx="46" ry="11" fill={c.plot} stroke={tone.hub} strokeWidth="2.2" /><Mark x={316} y={92}>58 of 60</Mark><Mark x={316} y={142}>events on disk</Mark><Note x={200} y={166}>Finished only when the disk holds all 60</Note></>;
}

function EveryoneToEveryone() {
  const ring = (x, title, links, count) => { const at = k => [x + 62 * Math.sin(k * Math.PI / 4), 100 - 62 * Math.cos(k * Math.PI / 4)]; return <g><Mark x={x} y={20}>{title}</Mark>{Array.from({ length: 8 }, (_, from) => links.map(step => (from + step) % 8).filter(to => links.length < 2 || to > from).map(to => { const [[x1, y1], [x2, y2]] = [at(from), at(to)]; return <Line key={`${from}-${to}`} d={`M${x1} ${y1}L${x2} ${y2}`} color={tone.tram} width={links.length > 1 ? 1 : 2.4} />; }))}{Array.from({ length: 8 }, (_, k) => <circle key={k} cx={at(k)[0]} cy={at(k)[1]} r="9" fill={c.plot} stroke={tone.hub} strokeWidth="2.4" />)}<Mark x={x} y={194}>{count}</Mark></g>; };
  return <>{ring(100, 'all to all', [1, 2, 3, 4, 5, 6, 7], '56 deliveries a tick')}{ring(300, 'two neighbours', [1], '16 deliveries a tick')}<Note x={200} y={216}>Each line carries one message each way</Note></>;
}

function CriticalPath() {
  const at = time => 62 + time * 8.6;
  const bar = (row, start, length, color) => <Block x={at(start)} y={34 + row * 40} w={length * 8.6} h={26} color={color} />;
  return <>{['fast', 'slow', 'coupler'].map((name, k) => <Mark key={name} x={54} y={52 + k * 40} anchor="end">{name}</Mark>)}{bar(0, 0, 6, tone.tram)}<rect x={at(6)} y="34" width={16 * 8.6} height="26" fill="none" stroke={tone.late} strokeWidth="1.8" strokeDasharray="4 4" /><Mark x={at(14)} y={52} color={tone.late}>waiting 16 ms</Mark>{bar(1, 0, 22, tone.fault)}<Mark x={at(11)} y={92}>22 ms</Mark>{bar(2, 22, 8, tone.fault)}<Mark x={at(26)} y={132}>8 ms</Mark><Mark x={at(3)} y={52}>6 ms</Mark><Arrow x1={at(22)} y1={102} x2={at(22)} y2={112} color={tone.fault} /><Line d={`M${at(0)} 150H${at(36)}`} width={1.6} />{[0, 10, 20, 30].map(time => <Mark key={time} x={at(time)} y={170} color={c.muted} mono>{time}</Mark>)}<Note x={at(18)} y={190}>Wall time in one tick (ms). The slow chain sets 30 ms.</Note></>;
}

function TwoQuestions() {
  const curve = (x, value) => samples(value, 0, 8).map(([time, y]) => `${(x + time * 18).toFixed(1)} ${(140 - y * 44).toFixed(1)}`).join('L');
  const exact = time => 2 * Math.exp(-0.5 * time);
  const basin = time => 0.5 + 1.3 * Math.exp(-0.24 * time);
  return <><Mark x={98} y={20}>right sums?</Mark><Mark x={300} y={20}>right model?</Mark>{[26, 228].map(x => <Line key={x} d={`M${x} 40V140H${x + 150}`} width={1.6} />)}<path d={'M' + curve(26, exact)} fill="none" stroke={tone.truth} strokeWidth="2.6" /><Dots points={[0, 1, 2, 4, 6, 8].map(time => [26 + time * 18, 140 - exact(time) * 44])} color={tone.signal} /><path d={'M' + curve(228, exact)} fill="none" stroke={tone.signal} strokeWidth="2.4" strokeDasharray="6 4" />{[0, 1.5, 3, 5, 7].map(time => <path key={time} d={`M${224 + time * 18} ${136 - basin(time) * 44}l8 8m0 -8l-8 8`} stroke={c.ink} strokeWidth="2" />)}<Mark x={98} y={162}>against exact curve</Mark><Mark x={300} y={162}>against the real basin</Mark><Note x={200} y={184}>Crosses: invented field readings, for illustration</Note></>;
}

export default {
  'synthetic-co-simulation': [174, TwoTanks],
  'first-exchange': [174, FirstExchange],
  'gap-multiplier': [204, GapMultiplier],
  'three-needs': [160, ThreeNeeds],
  'sent-twice': [190, SentTwice],
  'bridge-one-way': [190, BridgeOneWay],
  'default-input': [236, DefaultInput],
  'seed-order': [186, SeedOrder],
  'drain-before-stop': [174, DrainBeforeStop],
  'everyone-to-everyone': [224, EveryoneToEveryone],
  'critical-path': [198, CriticalPath],
  'two-questions': [192, TwoQuestions],
};
