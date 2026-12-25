import React from 'react';
import { Archive, Arrow, Bubble, Build, c, Colleague, Cross, Dashboard, Days, FigurePlot, Curve, Guide, Label, Lock, Mark, Readings, Recorder, Scribble, Sheet, Strip, Text, Tick, tone, Unknown, Watch } from './parts.jsx';

function QueueAtOneDesk() {
  const page = (x, y, k) => <rect key={k} x={x} y={y} width="20" height="26" rx="2" fill={tone.record} fillOpacity=".12" stroke={tone.record} strokeWidth="1.5" />;
  return <><Mark x={14} y={22} anchor="start">Every result waits for Mara</Mark>{[0, 1, 2, 3, 4, 5].map(k => page(62 + k * 27, 46, k))}<Colleague x={34} y={60} tone={tone.good} /><Arrow x1={228} y1={60} x2={282} y2={60} /><Colleague x={314} y={60} tone={tone.lead} name="Mara" /><path d="M14 108H386" stroke={c.grid} strokeWidth="2" /><Mark x={14} y={132} anchor="start">Sol judges them, Mara approves the entry</Mark><Colleague x={34} y={172} tone={tone.good} name="Sol" />{[0, 1, 2, 3, 4].map(k => <g key={k}>{page(62 + k * 27, 158, k)}<Tick x={72 + k * 27} y={171} size={5} /></g>)}<Arrow x1={206} y1={172} x2={282} y2={172} color={tone.lead} /><Mark x={244} y={160}>one packet</Mark><Colleague x={314} y={172} tone={tone.lead} name="Mara" /></>;
}

function EarlyLook() {
  const row = (y, title, at, turn) => <g><Mark x={14} y={y - 22} anchor="start">{title}</Mark><path d={`M20 ${y}H380`} stroke={c.axis} strokeWidth="2" /><path d={`M80 ${y}L${at} ${y + (at - 80) * 0.16}`} stroke={tone.bad} strokeWidth="3" /><circle cx="80" cy={y} r="5" fill={tone.bad} /><path d={`M${at} ${y + (at - 80) * 0.16}L${at} ${y}`} stroke={tone.lead} strokeWidth="2.4" /><circle cx={at} cy={y} r="9" fill={tone.lead} fillOpacity=".35" stroke={tone.lead} strokeWidth="2" /></g>;
  return <>{row(48, 'First look after two days', 130)}{row(124, 'First look on the last day', 350)}<Mark x={150} y={66} anchor="start">a small correction</Mark><Mark x={340} y={186} anchor="end">most of the work to redo</Mark><Mark x={80} y={146} color={tone.bad}>wrong turn</Mark></>;
}

function BenchAndCabinet() {
  return <><Mark x={118} y={22}>Sol chooses</Mark><path d="M18 128H222M34 128V160M206 128V160" stroke={tone.good} strokeWidth="5" />{[['order of', 'the tests', 34], ['how to', 'compare', 98], ['what to', 'look into', 162]].map(([a, b, x]) => <g key={x}><rect x={x - 6} y="76" width="60" height="50" rx="4" fill={tone.good} fillOpacity=".15" stroke={tone.good} strokeWidth="1.8" /><Text x={x + 24} y={97} lines={[a, b]} /></g>)}<path d="M238 12V172" stroke={c.grid} strokeWidth="2" /><Mark x={316} y={22}>needs the owner</Mark>{[['15 min limit', tone.lead, 48], ['archive format', tone.archive, 90], ['live settings', tone.ops, 132]].map(([name, color, y]) => <g key={name}><rect x="250" y={y - 13} width="136" height="36" rx="4" fill={color} fillOpacity=".1" stroke={color} strokeWidth="1.8" /><Mark x={260} y={y + 10} anchor="start">{name}</Mark><Lock x={370} y={y + 15} color={color} /></g>)}</>;
}

function OwnTheTest() {
  return <><Mark x={92} y={22}>“Own the test.”</Mark><Sheet x={48} y={40} w={88} h={108} tone={tone.gap} dash="5 4"><Label x={92} y={104} size={30} tone={tone.gap}>?</Label></Sheet><path d="M188 12V178" stroke={c.grid} strokeWidth="2" /><Mark x={294} y={22}>A packet that Ivo can open</Mark><Sheet x={210} y={38} w={168} h={124} title="for the review" tone={tone.good}>{['three build names', 'expected and received', 'time to send', 'way back, seen by Nadia'].map((text, k) => <Mark key={text} x={220} y={82 + k * 21} anchor="start">{text}</Mark>)}</Sheet></>;
}

function CostOfTurningBack() {
  const cost = d => d < 6 ? 0.4 + d * 0.25 : 1.9 + (d - 6) * 0.35 + 5;
  return <FigurePlot x={48} y={36} w={322} h={140} xDomain={[0, 10]} yDomain={[0, 9.5]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[]} xLabel="Day of the work" yLabel="Effort to undo it">{(px, py) => <><Curve points={[[0, cost(0)], [5.99, cost(5.99)]]} px={px} py={py} tone={tone.record} /><Curve points={[[6, cost(6)], [10, cost(10)]]} px={px} py={py} tone={tone.bad} /><Guide d={`M${px(6)} ${py(cost(5.99))}V${py(cost(6))}`} tone={tone.bad} width={2.4} /><path d={`M${px(5)} ${py(0)}V${py(5.6)}`} stroke={tone.lead} strokeWidth="3" /><circle cx={px(5)} cy={py(6)} r="8" fill={tone.lead} fillOpacity=".35" stroke={tone.lead} strokeWidth="2" /><Mark x={px(5) - 14} y={py(6) + 5} anchor="end">look here</Mark><Mark x={px(8)} y={py(8.6) - 8}>the format is shared</Mark></>}</FigurePlot>;
}

function FixOrAsk() {
  const row = (y, title, bubble, color, next) => <g><Mark x={14} y={y} anchor="start">{title}</Mark><Colleague x={36} y={y + 44} tone={tone.lead} />{bubble}<Arrow x1={250} y1={y + 42} x2={282} y2={y + 42} color={c.muted} /><Sheet x={290} y={y + 16} w={86} h={52} title="next build" tone={color}>{next}</Sheet></g>;
  return <>{row(22, 'Mara fixes the sentence', <Mark x={150} y={70} color={c.muted}>(says nothing)</Mark>, tone.bad, <Cross x={333} y={76} size={7} />)}<path d="M14 104H386" stroke={c.grid} strokeWidth="2" />{row(130, 'Mara asks', <Bubble x={64} y={148} w={178} lines={['“How could 200 be', 'right and still wrong?”']} tone={tone.lead} from="left" at={0.6} />, tone.good, <Tick x={333} y={184} size={8} />)}</>;
}

function PointAtTheLine() {
  return <><Sheet x={16} y={26} w={176} h={122} title="replay summary" tone={tone.record}><Scribble x={26} y={60} w={150} widths={[1, 0.8]} /><rect x="24" y="84" width="160" height="26" fill={tone.gap} fillOpacity=".22" stroke={tone.gap} strokeWidth="1.8" /><Mark x={32} y={102} anchor="start">200 received, so fine</Mark><Scribble x={26} y={126} w={150} widths={[0.9]} /></Sheet><Guide d="M186 97H214" tone={tone.gap} width={2.2} /><Bubble x={218} y={66} w={166} lines={['“This line. What would', 'show a missing one?”']} tone={tone.lead} from="" /><Mark x={301} y={42}>about the line</Mark><Mark x={301} y={146} color={c.muted}>not about Sol</Mark></>;
}

function HelpFadesGateStays() {
  return <>{[0, 1, 2].map(k => { const x = 62 + k * 110; return <g key={k}><Colleague x={x - 14} y={76} tone={tone.good} s={0.95} />{k < 2 && <g opacity={k ? 0.5 : 1}><Colleague x={x + 20} y={76} tone={tone.lead} s={0.95} /></g>}<Mark x={x} y={118}>{['side by side', 'one question', 'alone'][k]}</Mark><Mark x={x} y={26}>{'build ' + (k + 1)}</Mark></g>; })}<path d="M20 136H340" stroke={c.axis} strokeWidth="2" /><path d="M362 40V140M378 40V140M356 56h28M356 90h28M356 124h28" stroke={tone.lead} strokeWidth="3.4" /><Mark x={366} y={30}>gate</Mark><Mark x={200} y={164}>the help gets smaller, and the gate stays the same</Mark></>;
}

export default {
  'how-ownership-spreads': [208, QueueAtOneDesk], 'early-look': [200, EarlyLook],
  'delegate-an-engineering-outcome': [178, BenchAndCabinet], 'own-the-test': [184, OwnTheTest], 'cost-of-turning-back': [220, CostOfTurningBack],
  'mentor-through-a-review': [212, FixOrAsk], 'point-at-the-line': [166, PointAtTheLine], 'help-fades-gate-stays': [176, HelpFadesGateStays],
};
