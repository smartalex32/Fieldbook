import React from 'react';
import { Arrow, Buoy, c, Dial, Dish, Dots, Guide, Line, Mark, Note, Plane, radians, samples, Satellite, Tick, tone, Water } from './parts-b.jsx';

const path = points => 'M' + points.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
const Panel = ({ x, y, w, h, color = tone.frame, dash }) => <rect x={x} y={y} width={w} height={h} rx="6" fill={color} fillOpacity=".1" stroke={color} strokeWidth="1.8" strokeDasharray={dash} />;
const Page = ({ x, y, w = 96, h = 70, lines }) => <g><rect x={x} y={y} width={w} height={h} fill={c.plot} stroke={tone.frame} strokeWidth="1.8" />{lines.map((t, k) => <Mark key={k} x={x + w / 2} y={y + 20 + k * 19}>{t}</Mark>)}</g>;

function MarkAndNote() {
  const screen = (x, fade, title) => <g><circle cx={x} cy={84} r="46" fill={c.plot} stroke={tone.frame} strokeWidth="2.4" /><path d={`M${x} 84L${x + 32} 52`} stroke={c.grid} strokeWidth="2" /><circle cx={x + 18} cy={62} r="6" fill={tone.echo} fillOpacity={fade} stroke={tone.echo} strokeOpacity={fade ? 1 : 0.6} strokeDasharray={fade ? undefined : '2 3'} /><Mark x={x} y={22}>{title}</Mark></g>;
  return <>{screen(66, 1, 'display, 14:05')}{screen(196, 0, 'a minute later')}<Page x={276} y={48} w={112} h={68} lines={['14:05', 'mark, 40 km', 'north-east']} /><Mark x={332} y={22}>the note</Mark><Mark x={66} y={156}>seen</Mark><Mark x={196} y={156}>gone</Mark><Mark x={332} y={156}>can still be read</Mark></>;
}

function WhatSurvives() {
  const rows = [['antenna', 1, 0, 0], ['photograph', 0, 1, 0], ['measurements', 0, 1, 1]];
  return <>{[['the', 'equipment'], ['one', 'moment'], ['a new', 'analysis']].map(([a, b], k) => <g key={b}><Note x={172 + k * 88} y={20}>{a}</Note><Note x={172 + k * 88} y={37}>{b}</Note></g>)}{rows.map(([name, ...has], j) => <g key={name}><Line d={`M10 ${48 + j * 36}H392`} color={c.grid} width={1} /><Mark x={12} y={71 + j * 36} anchor="start">{name}</Mark>{has.map((yes, k) => yes ? <Tick key={k} x={172 + k * 88} y={66 + j * 36} size={7} tone={tone.echo} /> : <Line key={k} d={`M${167 + k * 88} ${66 + j * 36}h10`} width={1.8} />)}</g>)}</>;
}

function ServiceChain() {
  return <>{[['measure', 'radar'], ['pass on', 'line, radio'], ['interpret', 'forecaster'], ['use', 'the public']].map(([a, b], k) => <g key={a}><Panel x={10 + k * 98} y={42} w={86} h={48} color={[tone.sent, tone.frame, tone.truth, tone.echo][k]} /><Mark x={53 + k * 98} y={71}>{a}</Mark><Note x={53 + k * 98} y={112}>{b}</Note>{k < 3 && <Arrow x1={97 + k * 98} y1={66} x2={107 + k * 98} y2={66} color={c.ink} head={5} />}</g>)}<Mark x={200} y={24}>four steps, and each can fail</Mark></>;
}

function ThreeSources() {
  return <><path d="M50 114L64 40H72L86 114M61 56H75M58 72H78M55 90H81M61 56L78 72L55 90L86 114M75 56L58 72L81 90L50 114" fill="none" stroke={tone.frame} strokeWidth="2" strokeLinejoin="round" /><path d="M46 48H90M42 114H94" stroke={c.ink} strokeWidth="2.4" /><Page x={150} y={42} w={100} h={72} lines={['3 March', '09:12', 'mark, 95 km']} /><g><path d="M286 46Q308 36 330 46Q352 36 374 46V112Q352 102 330 112Q308 102 286 112Z" fill={c.plot} stroke={tone.frame} strokeWidth="1.8" /><path d="M330 46V112" stroke={tone.frame} /><path d="M296 62H320M296 74H320M296 86H316M340 62H364M340 74H364M340 86H360" stroke={tone.clutter} strokeWidth="1.8" /></g><Mark x={68} y={22}>a mast</Mark><Mark x={200} y={22}>a log</Mark><Mark x={330} y={22}>a later book</Mark><Note x={68} y={138}>what they had</Note><Note x={200} y={138}>what was reported</Note><Note x={330} y={138}>how it is explained</Note></>;
}

function Steps() {
  const rows = [['echo received', '', 336], ['shown on the display', 'strong enough', 236], ['noticed by the operator', 'seen in time', 196], ['written in the log', 'asked for by the rules', 146]];
  return <>{rows.map(([a, kept, w], k) => <g key={a}><rect x={12} y={14 + k * 48} width={w + 40} height="36" fill={k === 3 ? tone.truth : tone.echo} fillOpacity=".18" stroke={k === 3 ? tone.truth : tone.echo} strokeWidth="1.8" /><Mark x={22} y={37 + k * 48} anchor="start">{a}</Mark>{kept && <Note x={62 + w} y={37 + k * 48} anchor="start">{kept}</Note>}</g>)}<Mark x={12} y={222} anchor="start">Each step keeps less than the one before</Mark></>;
}

function AfterTheWar() {
  return <><Line d="M20 74H384" width={2.4} />{[[70, 'wartime', ['Radiation', 'Laboratory']], [200, '1946', ['Research Laboratory', 'of Electronics']], [328, 'later', ['weather, air traffic,', 'Earth observation']]].map(([x, when, text], k) => <g key={when}><circle cx={x} cy="74" r="8" fill={k === 2 ? tone.echo : tone.truth} /><Mark x={x} y={52}>{when}</Mark>{text.map((t, j) => <Note key={t} x={x} y={102 + j * 17}>{t}</Note>)}</g>)}<Arrow x1={84} y1={26} x2={186} y2={26} color={tone.truth} width={2.4} /><Arrow x1={214} y1={26} x2={316} y2={26} color={tone.truth} width={2.4} /><Mark x={135} y={16}>people</Mark><Mark x={265} y={16}>methods</Mark></>;
}

function ToForecast() {
  return <><Plane x={52} y={40} s={0.9} /><Satellite x={56} y={96} s={0.7} /><Buoy x={56} y={164} s={0.9} /><Mark x={92} y={44} anchor="start">aircraft</Mark><Mark x={92} y={100} anchor="start">satellite</Mark><Mark x={92} y={162} anchor="start">buoy</Mark>{[[40, 80], [96, 96], [158, 112]].map(([a, b]) => <Arrow key={a} x1={156} y1={a} x2={194} y2={b} color={tone.echo} width={2.2} />)}<Panel x={200} y={66} w={92} h={60} color={tone.truth} /><Mark x={246} y={92}>hurricane</Mark><Mark x={246} y={110}>center</Mark><Arrow x1={298} y1={96} x2={322} y2={96} color={c.ink} /><Mark x={356} y={92}>public</Mark><Mark x={356} y={110}>forecast</Mark><Note x={246} y={152}>same place, height</Note><Note x={246} y={169}>and time system</Note></>;
}

function Banked() {
  const side = (x, bank, title) => { const end = (s, d) => [x + s * 84 * Math.cos(radians(bank)), 78 + s * 84 * Math.sin(radians(bank)) + d]; return <g><Mark x={x} y={20}>{title}</Mark><Guide d={`M${x - 90} 78H${x + 90}`} />{[-1, 1].map(s => <path key={s} d={`M${x} 78L${end(s, -11)}L${end(s, 11)}Z`} fill={tone.sent} fillOpacity=".3" stroke={tone.sent} strokeWidth="1.4" />)}<g transform={`rotate(${bank} ${x} 78)`}><path d={`M${x - 30} 78H${x + 30}M${x} 78V64`} stroke={c.ink} strokeWidth="3.4" strokeLinecap="round" /><circle cx={x} cy="78" r="6" fill={c.ink} /></g></g>; };
  return <>{side(102, 0, 'level flight')}{side(300, 24, 'in a turn')}<Mark x={102} y={150}>same height on both sides</Mark><Mark x={236} y={142}>looks higher</Mark><Mark x={352} y={142}>looks lower</Mark><Note x={200} y={174}>seen from behind the aircraft</Note></>;
}

function LineOrVolume() {
  const line = samples(y => 150 + 10 * Math.sin(y / 28), 34, 168, 60).map(([y, x]) => [x, y]);
  return <><Plane x={150} y={20} s={0.8} /><Water x={10} y={176} w={380} h={20} /><Line d={path(line)} color={tone.truth} width={2.2} dash="2 5" /><Dots points={line.filter((_, k) => k % 10 === 4)} color={tone.truth} r={4.6} /><Mark x={112} y={92} anchor="end" color={tone.truth}>dropsonde:</Mark><Mark x={112} y={109} anchor="end" color={tone.truth}>exact points</Mark><path d="M170 24L372 58V126Z" fill={tone.sent} fillOpacity=".12" stroke={tone.sent} strokeWidth="1.2" /><path d="M290 44.200L330 50.900V104.800L290 84.600Z" fill={tone.echo} fillOpacity=".45" stroke={tone.echo} strokeWidth="2" /><Mark x={308} y={146}>radar: one average</Mark><Mark x={308} y={163}>for all of this</Mark></>;
}

function SameMinute() {
  return <><Mark x={100} y={20}>radar, 15:40</Mark><Mark x={300} y={20}>film, 15:40</Mark><Panel x={14} y={32} w={172} h={118} /><Panel x={214} y={32} w={172} h={118} />{[-1, 1].map(s => <g key={s}><ellipse cx={100 + s * 24} cy={84} rx="21" ry="28" fill={s < 0 ? tone.echo : tone.truth} fillOpacity=".4" stroke={s < 0 ? tone.echo : tone.truth} strokeWidth="2" /><Arrow x1={100 + s * 24} y1={84 + s * 18} x2={100 + s * 24} y2={84 - s * 18} color={c.ink} width={2.6} /></g>)}<Mark x={66} y={138}>closing</Mark><Mark x={142} y={138}>going away</Mark><path d="M236 54Q300 40 366 54L342 66Q318 74 314 104L306 142L296 104Q290 74 262 66Z" fill={tone.frame} fillOpacity=".5" stroke={tone.frame} strokeWidth="1.8" /><Line d="M222 142H378" /><Mark x={200} y={174}>two records of the same minute</Mark></>;
}

function ThreeQuestions() {
  return <>{[['altimeter', 'travel time', 'how high?', 0], ['scatterometer', 'echo strength', 'how windy?', 1], ['imaging radar', 'phase', 'what pattern?', 2]].map(([name, how, what, k]) => { const x = 68 + k * 132; return <g key={name}><Satellite x={x} y={24} s={0.7} /><Mark x={x} y={56}>{name}</Mark>{k === 0 && <><Arrow x1={x - 5} y1={66} x2={x - 5} y2={116} color={tone.sent} /><Arrow x1={x + 6} y1={116} x2={x + 6} y2={66} color={tone.echo} /></>}{k === 1 && <><Arrow x1={x - 24} y1={68} x2={x + 6} y2={116} color={tone.sent} /><Arrow x1={x - 2} y1={118} x2={x - 32} y2={72} color={tone.echo} width={3.4} /></>}{k === 2 && <><Dial x={x - 30} y={92} r={14} deg={20} /><Dial x={x} y={92} r={14} deg={95} /><Dial x={x + 30} y={92} r={14} deg={170} /></>}<Water x={x - 58} y={124} w={116} h={16} /><Note x={x} y={162}>{how}</Note><Mark x={x} y={182}>{what}</Mark></g>; })}</>;
}

function FitForPurpose() {
  return <><path d="M35 114L392 22V62Z" fill={tone.sent} fillOpacity=".14" stroke={tone.sent} strokeWidth="1.4" strokeDasharray="6 4" /><path d="M206 121L392 112V149Z" fill={tone.sent} fillOpacity=".32" stroke={tone.sent} strokeWidth="1.4" /><Line d="M8 150H392" width={1.8} /><rect x={272} y={150} width="118" height="7" fill={tone.frame} /><Dish x={27} y={150} s={0.9} /><Dish x={199} y={150} s={0.8} />
    <Arrow x1={320} y1={130} x2={286} y2={130} color={tone.truth} width={3} /><Arrow x1={344} y1={130} x2={378} y2={130} color={tone.truth} width={3} /><Mark x={14} y={24} anchor="start">passes above,</Mark><Mark x={14} y={41} anchor="start">less often</Mark><Mark x={306} y={99}>looks low, often</Mark><Mark x={12} y={172} anchor="start">ordinary radar</Mark><Mark x={199} y={172}>airport radar</Mark><Mark x={330} y={174}>wind at the runway</Mark></>;
}

export default {
  'record-mark-and-note': [166, MarkAndNote],
  'record-what-survives': [160, WhatSurvives],
  'record-service-chain': [122, ServiceChain],
  'history-three-sources': [148, ThreeSources],
  'history-steps': [230, Steps],
  'history-after-the-war': [130, AfterTheWar],
  'storm-to-forecast': [184, ToForecast],
  'storm-banked-aircraft': [184, Banked],
  'storm-line-or-volume': [204, LineOrVolume],
  'case-same-minute': [184, SameMinute],
  'case-three-questions': [190, ThreeQuestions],
  'case-fit-for-purpose': [188, FitForPurpose],
};
