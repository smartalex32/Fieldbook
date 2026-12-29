import React from 'react';
import { Activity, Arrow, Bell, Bubble, c, Colleague, Cross, DayAxis, Fixture, Guide, Label, Logger, Mark, Scribble, Sheet, Strip, Text, Thousands, Tick, tone, toneOf, Unknown } from './parts.jsx';
import { activities } from '../content/case.js';

function ColdRoomQuestion() {
  const y = t => 74 - (t - 4) * 16; const temperature = Array.from({ length: 49 }, (_, k) => 4 + Math.sin(k / 3.1) * 0.7 + (k > 30 && k < 36 ? 1.2 : 0));
  return <><path d="M140 28V112H382" fill="none" stroke={c.axis} strokeWidth="2" /><path d={'M' + temperature.map((t, k) => `${140 + k * 5} ${y(t)}`).join('L')} fill="none" stroke={tone.firmware} strokeWidth="2.6" /><Mark x={262} y={132}>one whole day of temperatures</Mark><Mark x={146} y={22} anchor="start">cold room</Mark><Colleague x={50} y={66} tone={tone.trial} name="operator" /><Text x={62} y={128} lines={['“Can I see', 'last night?”']} /><Sheet x={226} y={146} w={120} h={38} tone={tone.good}><Mark x={236} y={170} anchor="start">accepted</Mark><Tick x={328} y={167} size={6} /></Sheet></>;
}

function EvidenceChain() {
  return <><Logger x={48} y={62} /><Mark x={48} y={120}>make it</Mark><Arrow x1={78} y1={64} x2={108} y2={64} /><Fixture x={148} y={60} /><Logger x={148} y={54} s={0.62} /><Mark x={148} y={120}>check it</Mark><Arrow x1={184} y1={64} x2={214} y2={64} /><path d="M222 32h68v58h-68ZM222 32l34-16 34 16" fill={tone.trial} fillOpacity=".08" stroke={tone.trial} strokeWidth="2" /><Logger x={256} y={62} s={0.62} /><Mark x={256} y={120}>try it on site</Mark><Arrow x1={294} y1={64} x2={322} y2={64} /><Sheet x={328} y={34} w={58} h={60} tone={tone.good}><Scribble x={336} y={52} w={34} /><Tick x={356} y={80} size={7} /></Sheet><Mark x={356} y={120}>sign it</Mark><path d="M380 146H26" stroke={tone.good} strokeWidth="2.4" /><path d="M32 140l-12 6 12 6Z" fill={tone.good} /><Mark x={204} y={168}>plan it from the signature backwards</Mark></>;
}

function InsideTheBoundary() {
  return <><rect x="20" y="34" width="216" height="110" rx="8" fill={tone.good} fillOpacity=".07" stroke={tone.good} strokeWidth="2.6" /><Mark x={128} y={24}>the agreed pilot</Mark><Logger x={76} y={84} /><Arrow x1={106} y1={84} x2={140} y2={84} /><Sheet x={148} y={54} w={66} h={62} tone={tone.good}><Scribble x={156} y={78} w={48} widths={[1, 0.7, 0.9]} /></Sheet><Mark x={181} y={134}>records</Mark><Bell x={296} y={62} /><Mark x={296} y={96}>alarms</Mark><Mark x={296} y={112}>stay as they are</Mark><g fill="none" stroke={tone.limit} strokeWidth="2.2" strokeDasharray="5 4"><rect x="282" y="128" width="28" height="48" rx="5" /></g><Mark x={318} y={150} anchor="start">phone</Mark><Mark x={318} y={167} anchor="start">alerts?</Mark><Mark x={128} y={170} color={tone.limit}>new work, so a new decision</Mark><Guide d="M224 165H276" tone={tone.limit} /></>;
}

function ThreeReferenceChecks() {
  const x = h => 50 + h * 13; const y = d => 84 - d * 90; const checks = [[0, 0.2], [8, -0.3], [16, 0.4]];
  return <><rect x={x(0)} y={y(0.5)} width={x(24) - x(0)} height={y(-0.5) - y(0.5)} fill={tone.good} fillOpacity=".12" /><path d={`M${x(0)} ${y(0.5)}H${x(24)}M${x(0)} ${y(-0.5)}H${x(24)}`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="7 4" /><path d={`M${x(0)} ${y(0)}H${x(24)}`} stroke={c.axis} strokeWidth="2" /><Label x={44} y={y(0.5) + 5} anchor="end" size={13} mono>+0.5</Label><Label x={44} y={y(0) + 5} anchor="end" size={13} mono>0</Label><Label x={44} y={y(-0.5) + 5} anchor="end" size={13} mono>−0.5</Label>{checks.map(([h, d]) => <g key={h}><path d={`M${x(h)} ${y(0)}V${y(d)}`} stroke={tone.firmware} strokeWidth="2.6" /><circle cx={x(h)} cy={y(d)} r="6.5" fill={tone.firmware} /></g>)}<Mark x={14} y={22} anchor="start">Logger minus reference, in kelvin</Mark><path d={`M${x(0)} 146H${x(24)}`} stroke={c.axis} strokeWidth="2" />{[0, 8, 16, 24].map(h => <g key={h}><path d={`M${x(h)} 142v8`} stroke={c.axis} strokeWidth="2" /><Label x={x(h)} y={166} size={13} mono weight={500} tone={c.muted}>{h}</Label></g>)}<Mark x={x(12)} y={184}>Hours since the first record</Mark></>;
}

function ProductAndProject() {
  return <><circle cx="200" cy="96" r="82" fill={tone.trial} fillOpacity=".07" stroke={tone.trial} strokeWidth="2.2" /><circle cx="200" cy="96" r="42" fill={tone.firmware} fillOpacity=".1" stroke={tone.firmware} strokeWidth="2.2" /><Logger x={200} y={94} s={0.9} /><Mark x={200} y={32}>check it</Mark><Mark x={200} y={164}>teach people</Mark><Mark x={14} y={60} anchor="start" color={tone.firmware}>product: what</Mark><Mark x={14} y={77} anchor="start" color={tone.firmware}>it does</Mark><Guide d="M108 74L158 88" tone={tone.firmware} /><Mark x={296} y={120} anchor="start" color={tone.trial}>project: the</Mark><Mark x={296} y={137} anchor="start" color={tone.trial}>work around it</Mark><Guide d="M292 122L268 118" tone={tone.trial} /></>;
}

function TwoSidesOfAPlug() {
  const side = (y, right, ok) => <g><rect x="70" y={y} width="72" height="48" rx="5" fill={tone.firmware} fillOpacity=".16" stroke={tone.firmware} strokeWidth="2" /><Mark x={106} y={y + 21}>firmware</Mark><Mark x={106} y={y + 38}>v1</Mark><path d={`M142 ${y + 14}h22M142 ${y + 34}h22`} stroke={tone.firmware} strokeWidth="5" /><rect x="212" y={y} width="72" height="48" rx="5" fill={tone.fixture} fillOpacity=".16" stroke={tone.fixture} strokeWidth="2" /><Mark x={248} y={y + 21}>fixture</Mark><Mark x={248} y={y + 38}>{right}</Mark><path d={ok ? `M212 ${y + 14}h-22M212 ${y + 34}h-22` : `M212 ${y + 8}h-22M212 ${y + 24}h-22M212 ${y + 40}h-22`} stroke={tone.fixture} strokeWidth="5" />{ok ? <Tick x={330} y={y + 24} size={10} /> : <Cross x={330} y={y + 24} size={9} />}</g>;
  return <><Mark x={70} y={22} anchor="start">Both sides built to agreement v1</Mark>{side(34, 'v1', true)}<Mark x={70} y={114} anchor="start">One side moved on and told nobody</Mark>{side(126, 'v2', false)}</>;
}

function BreakdownTree() {
  const branches = [[54, tone.start, 'interface', ['A']], [150, tone.firmware, 'firmware', ['B', 'D']], [250, tone.fixture, 'fixture', ['C', 'E']], [346, tone.trial, 'trial', ['F', 'G']]];
  return <><rect x="140" y="12" width="120" height="34" rx="5" fill={tone.good} fillOpacity=".12" stroke={tone.good} strokeWidth="2" /><Mark x={200} y={34}>Birch pilot</Mark><path d="M200 46V62M54 78V62H346V78M150 62V78M250 62V78" fill="none" stroke={tone.frame} strokeWidth="2.2" />{branches.map(([x, color, name, ids]) => <g key={name}><rect x={x - 42} y="78" width="84" height="34" rx="5" fill={color} fillOpacity=".12" stroke={color} strokeWidth="1.9" /><Mark x={x} y={100}>{name}</Mark>{ids.map((id, k) => { const at = x + (k - (ids.length - 1) / 2) * 40; return <g key={id}><path d={`M${x} 112L${at} 130`} stroke={tone.frame} strokeWidth="2" /><circle cx={at} cy="145" r="15" fill={color} fillOpacity=".2" stroke={color} strokeWidth="1.9" /><Label x={at} y={150} size={15}>{id}</Label></g>; })}</g>)}<Mark x={200} y={186} color={c.muted}>each circle is work that one person can plan and check</Mark></>;
}

function ChildrenFillTheParent() {
  const u = 7.4; const total = activities.reduce((sum, { budget }) => sum + budget, 0); let a = 15; let b = 15;
  const order = ['A', 'B', 'D', 'C', 'E', 'F', 'G'].map(id => activities.find(row => row.id === id));
  const packages = [['', 4, tone.start], ['firmware 18', 18, tone.firmware], ['fixture 14', 14, tone.fixture], ['trial 14', 14, tone.trial]];
  return <><Strip x={15} y={34} w={total * u} h={36} tone={tone.good} text={`whole pilot ${total}`} />{packages.map(([name, n, color]) => { const x = a; a += n * u; return <Strip key={color} x={x} y={74} w={n * u} h={36} tone={color} text={name || '4'} />; })}{order.map(({ id, budget }) => { const x = b; b += budget * u; return <Strip key={id} x={x} y={114} w={budget * u} h={36} tone={toneOf[id]} text={budget < 5 ? id : `${id} ${budget}`} />; })}<Mark x={15} y={22} anchor="start">Budget in thousands of euros</Mark><Mark x={200} y={174} color={c.muted}>no gaps and no overlaps, at any level</Mark></>;
}

function OnePackageTwoBars() {
  const x = d => 218 + (d - 1) * 23;
  return <><Sheet x={14} y={24} w={176} h={122} title="Package 3" tone={tone.fixture}><Mark x={24} y={66} anchor="start">qualified fixture</Mark><Mark x={24} y={86} anchor="start">owner: fixture lead</Mark><Mark x={24} y={106} anchor="start">in: both configurations</Mark><Mark x={24} y={126} anchor="start">not in: firmware</Mark></Sheet><Guide d="M192 62H238M192 100H328V104" tone={tone.fixture} /><Activity id="C" x={x} y={48} from={2} to={5} text="C build" /><Activity id="E" x={x} y={92} from={5} to={7} text="E" /><DayAxis x={x} y={140} days={[1, 3, 5, 7]} title="Day" /><Mark x={97} y={174}>what belongs together</Mark><Mark x={300} y={30}>when it happens</Mark></>;
}

function ThreeWaysToGuess() {
  const u = 14; const brick = (x, y, n, color, text) => <Strip x={x} y={y} w={n * u} h={28} tone={color} text={text} />;
  return <><Mark x={14} y={22} anchor="start">Like the last job, plus what is new</Mark>{brick(14, 30, 7, tone.plan, 'last job 7')}{brick(14 + 7 * u, 30, 5, tone.fixture, '+ 5')}<Mark x={14} y={84} anchor="start">A rate for each configuration</Mark>{brick(14, 92, 2, tone.start, '2')}{brick(14 + 2 * u, 92, 5, tone.fixture, '5')}{brick(14 + 7 * u, 92, 5, tone.fixture, '5')}<Mark x={14} y={146} anchor="start">Every small task, added up</Mark>{[2, 1, 2, 2, 1, 2, 2].map((n, k, all) => <React.Fragment key={k}>{brick(14 + all.slice(0, k).reduce((a, b) => a + b, 0) * u, 154, n, tone.fixture, String(n))}</React.Fragment>)}{[44, 106, 168].map(y => <Label key={y} x={206} y={y + 5} anchor="start" size={16} mono>12 h</Label>)}<Text x={258} y={96} anchor="start" lines={['If they disagree,', 'find out why', 'before you', 'choose one.']} /></>;
}

function SameHoursOtherDays() {
  const row = (y, perDay, title) => { const days = 12 / perDay; return <g><Mark x={14} y={y - 8} anchor="start">{title}</Mark>{Array.from({ length: days }, (_, d) => <g key={d}><rect x={14 + d * 108} y={y} width="100" height="40" rx="4" fill="none" stroke={tone.frame} strokeWidth="1.6" />{Array.from({ length: perDay }, (_, h) => <rect key={h} x={18 + d * 108 + h * (92 / perDay)} y={y + 5} width={92 / perDay - 2.5} height="30" rx="2" fill={tone.fixture} fillOpacity=".4" stroke={tone.fixture} strokeWidth="1.4" />)}<Mark x={64 + d * 108} y={y + 57}>{'day ' + (d + 1)}</Mark></g>)}</g>; };
  return <>{row(34, 4, 'Four hours a day are free')}{row(124, 6, 'Six hours a day are free')}<Text x={240} y={142} anchor="start" lines={['The same 12 hours', 'of work both times']} /></>;
}

function WhereANumberComesFrom() {
  return <><Strip x={20} y={40} w={54} h={40} tone={tone.firmware} /><Strip x={74} y={40} w={306} h={40} tone={tone.fixture} text="materials and services €6,800" /><Mark x={20} y={28} anchor="start">12 h × €100 = €1,200</Mark><path d="M20 88v8H380v-8" fill="none" stroke={tone.frame} strokeWidth="2" /><Mark x={200} y={114}>activity C, €8,000</Mark><Sheet x={90} y={126} w={220} h={74} title="written next to the number" tone={tone.start}><Mark x={100} y={167} anchor="start">4 h a day, from one person</Mark><Mark x={100} y={187} anchor="start">not in it: extra alignment</Mark></Sheet></>;
}

export default {
  'a-cold-room-question': [194, ColdRoomQuestion], 'why-project-plans-change': [178, EvidenceChain], 'inside-the-boundary': [186, InsideTheBoundary],
  'define-engineering-scope': [194, ThreeReferenceChecks], 'product-and-project': [190, ProductAndProject], 'two-sides-of-a-plug': [184, TwoSidesOfAPlug],
  'build-a-work-breakdown': [196, BreakdownTree], 'children-fill-the-parent': [184, ChildrenFillTheParent], 'one-package-two-bars': [190, OnePackageTwoBars],
  'three-ways-to-guess': [192, ThreeWaysToGuess], 'estimate-effort-and-duration': [192, SameHoursOtherDays], 'where-a-number-comes-from': [210, WhereANumberComesFrom],
};
