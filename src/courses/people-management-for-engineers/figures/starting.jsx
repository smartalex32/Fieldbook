import React from 'react';
import { Arrow, Bubble, c, Clock, Colleague, Cross, Days, Guide, Label, Link, Mark, Scribble, Sheet, Strip, Text, Tick, tone, Unknown } from './parts.jsx';

function TwoQuestions() {
  return <><Sheet x={150} y={58} w={100} h={84} title="change 41" tone={tone.record}><Scribble x={160} y={94} w={76} widths={[1, 0.8, 0.9]} /></Sheet><Colleague x={46} y={86} tone={tone.lead} name="Inez" /><Colleague x={354} y={86} tone={tone.manager} name="Mira" /><Bubble x={14} y={18} w={118} lines={['“Is it sound?”']} tone={tone.lead} from="bottom" at={0.3} /><Bubble x={252} y={18} w={136} lines={['“Who has time?”']} tone={tone.manager} from="bottom" at={0.72} />
    <Arrow x1={72} y1={94} x2={142} y2={94} color={tone.lead} /><Arrow x1={328} y1={94} x2={258} y2={94} color={tone.manager} /><Mark x={64} y={146}>accepts or refuses</Mark><Mark x={342} y={146}>frees a reviewer</Mark><Mark x={200} y={170} color={c.muted}>it needs both before it can move</Mark></>;
}

function RoomForOthers() {
  const blocks = (x, base, n, color) => Array.from({ length: n }, (_, k) => <rect key={k} x={x + (k % 3) * 18} y={base - 16 - Math.floor(k / 3) * 16} width="17" height="15" fill={color} fillOpacity=".35" stroke={color} strokeWidth="1.4" />);
  return <><Mark x={14} y={24} anchor="start">Before: your own work</Mark><Colleague x={46} y={80} tone={tone.team} />{blocks(76, 98, 7, tone.team)}<path d="M20 98H190" stroke={c.axis} strokeWidth="2" /><path d="M14 122H386" stroke={c.grid} strokeWidth="2" />
    <Mark x={14} y={148} anchor="start">Now: other people’s work</Mark><Colleague x={46} y={204} tone={tone.manager} name="you" />{[['time', 128], ['access', 220], ['review', 312]].map(([name, x]) => <g key={name}><Colleague x={x - 14} y={226} s={0.85} tone={tone.team} />{blocks(x + 6, 241, 6, tone.team)}<Mark x={x + 14} y={178} color={tone.manager}>{name}</Mark><Arrow x1={x + 14} y1={184} x2={x + 14} y2={202} head={7} color={tone.manager} /></g>)}<path d="M72 192H340" stroke={tone.manager} strokeWidth="1.6" strokeDasharray="4 4" strokeOpacity=".6" /><path d="M96 241H386" stroke={c.axis} strokeWidth="2" /></>;
}

function DecisionRoutes() {
  return <><Colleague x={52} y={96} tone={tone.manager} name="Mira" />{[[40, 'is the change sound?', tone.lead, 'Inez'], [96, 'who works on what?', tone.manager, 'Mira'], [152, 'can the date move?', tone.owner, 'Ari']].map(([y, text, color, name]) => <g key={name}><path d={`M82 96C110 96 104 ${y} 132 ${y}H312`} fill="none" stroke={color} strokeWidth="2.6" /><path d={`M308 ${y - 6}l10 6-10 6Z`} fill={color} /><Mark x={218} y={y - 9}>{text}</Mark><Colleague x={344} y={y - 2} s={0.8} tone={color} name={undefined} /><Mark x={360} y={y + 5} anchor="start">{name}</Mark></g>)}</>;
}

function OneSlot() {
  const x = h => 40 + (h - 13) * 88;
  return <><rect x={x(15)} y="40" width={x(16.6) - x(15)} height="94" fill={tone.owner} fillOpacity=".14" /><Strip x={x(14)} y={58} w={74} h={34} tone={tone.team} text="review" /><Arrow x1={x(14) + 78} y1={75} x2={x(15) + 46} y2={75} color={tone.short} dashed="5 4" /><Strip x={x(15) + 52} y={58} w={74} h={34} tone={tone.short} dash="5 3" text="review" /><Mark x={x(14) + 37} y={48}>in time</Mark><Mark x={x(15) + 89} y={48}>too late</Mark><path d={`M${x(15)} 34V146`} stroke={tone.owner} strokeWidth="3" /><Mark x={x(15)} y={26} color={tone.owner}>after 15:00 it is Ari’s decision</Mark><Days y={134} x1={x(13)} x2={x(16.6)} stops={[[x(13), '13:00'], [x(14), '14:00'], [x(15), '15:00'], [x(16), '16:00']]} /><Mark x={x(14)} y={176}>Mira arranges cover</Mark></>;
}

function ShipItSplits() {
  return <><Bubble x={146} y={14} w={108} lines={['“Ship it.”']} tone={tone.record} from="" />{[[72, 'accept', 'the evidence', tone.lead, 'reviewer'], [200, 'schedule', 'the reviewer', tone.manager, 'manager'], [328, 'agree', 'the new date', tone.owner, 'date owner']].map(([x, verb, what, color, who]) => <g key={verb}><Arrow x1={200 + (x - 200) * 0.28} y1={50} x2={200 + (x - 200) * 0.86} y2={78} color={color} /><Label x={x} y={102} size={16} tone={color}>{verb}</Label><Mark x={x} y={122}>{what}</Mark><Colleague x={x} y={152} s={0.9} tone={color} name={who} /></g>)}</>;
}

function WayBackIn() {
  return <><Sheet x={20} y={28} w={214} h={134} title="Decision, Tuesday" tone={tone.record}><Mark x={32} y={74} anchor="start">seen: test run 88 passed</Mark><Mark x={32} y={96} anchor="start">do: review at 14:00</Mark><Mark x={32} y={118} anchor="start">who: Mira</Mark><Mark x={32} y={144} anchor="start" color={tone.open}>reopen if: no reviewer</Mark></Sheet><path d="M240 140H330V98" fill="none" stroke={tone.open} strokeWidth="2.6" strokeDasharray="7 4" /><path d="M324 104l6-11 6 11Z" fill={tone.open} /><Bubble x={262} y={44} w={126} lines={['“The reviewer', 'is off sick.”']} tone={tone.open} from="" /><Mark x={318} y={164}>so look again</Mark></>;
}

function HandOverTheQueue() {
  const ticket = (x, y, k) => <rect key={k} x={x} y={y} width="22" height="30" rx="2" fill={tone.record} fillOpacity=".12" stroke={tone.record} strokeWidth="1.6" />;
  return <><Colleague x={42} y={72} tone={tone.manager} name="Mira" /><Colleague x={344} y={72} tone={tone.team} name="Devon" />{[0, 1, 2, 3].map(k => ticket(76 + k * 28, 52, k))}<Arrow x1={198} y1={68} x2={312} y2={68} color={tone.manager} width={2.8} /><Mark x={255} y={56}>the queue</Mark>
    <path d="M14 128H386" stroke={c.grid} strokeWidth="2" /><Mark x={14} y={150} anchor="start">and what makes it usable</Mark><g><circle cx="52" cy="182" r="8" fill="none" stroke={tone.manager} strokeWidth="2.4" /><path d="M60 182h24m-6 0v8m-7 -8v6" stroke={tone.manager} strokeWidth="2.4" fill="none" /></g><Mark x={68} y={216}>access</Mark><Clock x={152} y={182} color={tone.manager} /><Mark x={152} y={216}>time</Mark><g fill="none" stroke={tone.lead} strokeWidth="2.4"><path d="M222 190V166h26v12h-26" /><path d="M214 192h18" /></g><Mark x={236} y={216}>hard cases</Mark><g fill="none" stroke={tone.manager} strokeWidth="2"><rect x="322" y="168" width="30" height="26" rx="2" /><path d="M322 176h30M330 164v7M344 164v7" /></g><Mark x={337} y={216}>a review date</Mark></>;
}

function SameDoor() {
  const people = [[70, true], [130, true], [210, false], [270, false], [330, false]];
  return <><Colleague x={200} y={42} tone={tone.manager} s={1.15} /><Mark x={236} y={44} anchor="start">Mira</Mark>{people.map(([x, friend]) => <g key={x}><path d={`M${x} 134C${x} 96 ${200 + (x - 200) * 0.2} 104 ${200 + (x - 200) * 0.12} 72`} fill="none" stroke={tone.manager} strokeWidth="2.4" /><Colleague x={x} y={156} tone={tone.team} s={0.95} />{friend && <circle cx={x} cy={152} r="25" fill="none" stroke={tone.open} strokeWidth="1.8" strokeDasharray="4 3" />}</g>)}<Mark x={100} y={200} color={tone.open}>old lunch group</Mark><Mark x={270} y={200}>everyone else</Mark></>;
}

function FirstWeek() {
  const day = (y, title, cells) => <g><Mark x={14} y={y - 8} anchor="start">{title}</Mark>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((name, k) => <g key={name}><rect x={14 + k * 75} y={y} width="70" height="62" fill={tone.record} fillOpacity=".03" stroke={tone.frame} strokeWidth="1.4" />{cells[k].map(([kind, h], j, all) => { const top = y + 62 - all.slice(0, j + 1).reduce((sum, item) => sum + item[1], 0); const color = { old: tone.record, talk: tone.manager, open: tone.open }[kind]; return <rect key={j} x={17 + k * 75} y={top + 1} width="64" height={h - 2} fill={color} fillOpacity={kind === 'open' ? 0.05 : 0.38} stroke={color} strokeWidth="1.4" strokeDasharray={kind === 'open' ? '3 3' : undefined} />; })}</g>)}</g>;
  return <>{day(34, 'The old week, carried over', [[['old', 58]], [['old', 58]], [['old', 58]], [['old', 58]], [['old', 58]]])}{day(130, 'Room for the new work', [[['old', 24], ['talk', 24]], [['old', 16], ['talk', 24]], [['talk', 34], ['open', 20]], [['talk', 24], ['open', 20]], [['talk', 34]]])}{['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d, k) => <Mark key={d} x={49 + k * 75} y={210} color={c.muted}>{d}</Mark>)}<rect x="20" y="224" width="14" height="12" fill={tone.record} fillOpacity=".38" stroke={tone.record} /><Mark x={40} y={235} anchor="start">old queue</Mark><rect x="130" y="224" width="14" height="12" fill={tone.manager} fillOpacity=".38" stroke={tone.manager} /><Mark x={150} y={235} anchor="start">talking with people</Mark><rect x="290" y="224" width="14" height="12" fill="none" stroke={tone.open} strokeDasharray="3 3" /><Mark x={310} y={235} anchor="start">kept free</Mark></>;
}

export default {
  'from-engineer-to-manager': [184, TwoQuestions], 'room-for-others': [254, RoomForOthers], 'decision-routes': [180, DecisionRoutes],
  'map-decision-authority': [188, OneSlot], 'ship-it-splits': [196, ShipItSplits], 'way-back-in': [176, WayBackIn],
  'reset-your-first-week': [228, HandOverTheQueue], 'same-door': [212, SameDoor], 'first-week': [246, FirstWeek],
};
