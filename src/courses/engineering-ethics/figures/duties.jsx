import React from 'react';
import { Arrow, Bubble, c, Colleague, Cross, Days, Guide, Label, Mark, Person, Redacted, Scribble, Sheet, Signature, Strip, Text, Tick, tone, Unknown } from './parts.jsx';

const Ferry = ({ x, y }) => <g stroke={tone.work} strokeWidth="1.8" fill={tone.work} fillOpacity=".16" strokeLinejoin="round"><path d={`M${x - 26} ${y}h52l-8 13h-36Z`} /><path d={`M${x - 14} ${y}v-11h26v11`} /></g>;

function LongWayRound() {
  return <><path d="M190 0C176 60 214 110 196 170S214 230 204 262H262C270 226 246 206 256 168S276 60 250 0Z" fill={tone.decide} fillOpacity=".13" />
    <Person x={92} ground={104} color={tone.people} /><Person x={118} ground={104} color={tone.people} /><Mark x={104} y={124}>passengers</Mark>
    <g fill={tone.work} fillOpacity=".15" stroke={tone.work} strokeWidth="1.8"><path d="M318 74h48v32h-48ZM312 74l30 -22l30 22Z" /></g><Mark x={342} y={124}>clinic</Mark>
    <path d="M140 86H190" stroke={tone.frame} strokeWidth="7" /><path d="M262 86H304" stroke={tone.frame} strokeWidth="7" /><Ferry x={226} y={84} /><Cross x={176} y={86} size={9} /><Mark x={188} y={60} color={tone.harm}>landing closed</Mark>
    <path d="M190 214H272" stroke={tone.frame} strokeWidth="9" /><path d="M190 207H272M190 221H272" stroke={tone.work} strokeWidth="1.5" /><Mark x={231} y={246}>bridge</Mark>
    <path d="M92 134C88 190 120 214 186 214M276 214C330 214 348 190 346 134" fill="none" stroke={tone.burden} strokeWidth="2.6" strokeDasharray="8 5" /><path d="M340 142l6 -10 6 10Z" fill={tone.burden} /><Text x={52} y={200} lines={['the long way', 'round']} tone={tone.burden} /></>;
}

function ExaminedPart() {
  return <><rect x="20" y="42" width="190" height="96" fill={tone.people} fillOpacity=".14" stroke={tone.people} strokeWidth="2" /><rect x="210" y="42" width="170" height="96" fill={tone.unknown} fillOpacity=".1" stroke={tone.unknown} strokeWidth="2" strokeDasharray="6 4" />
    <path d={Array.from({ length: 11 }, (_, k) => `M${50 + k * 30} 42v96`).join('')} stroke={tone.frame} strokeWidth="1.2" strokeOpacity=".6" />{[65, 125, 185].map(x => <Tick key={x} x={x} y={90} size={8} />)}{[245, 305, 350].map(x => <Unknown key={x} x={x} y={90} />)}
    <path d="M210 28V152" stroke={tone.harm} strokeWidth="4" strokeDasharray="10 6" /><Mark x={114} y={28}>boards I examined</Mark><Mark x={298} y={28}>boards I did not</Mark><Mark x={114} y={164}>“Sound when dry.”</Mark><Mark x={298} y={164}>“Keep this part closed.”</Mark></>;
}

function WhoDoesWhat() {
  return <><Colleague x={56} y={52} tone={tone.work} name="inspector" /><Colleague x={200} y={52} tone={tone.decide} name="official" /><Colleague x={344} y={52} tone={tone.people} name="crew" />
    <Sheet x={98} y={26} w={56} h={46} tone={tone.work}><Scribble x={106} y={46} w={38} widths={[1, 0.7]} /></Sheet><Arrow x1={78} y1={48} x2={94} y2={48} /><Arrow x1={158} y1={48} x2={176} y2={48} /><Mark x={126} y={18}>finding</Mark>
    <Sheet x={242} y={26} w={56} h={46} tone={tone.decide}><Signature x={248} y={54} /></Sheet><Arrow x1={224} y1={48} x2={238} y2={48} color={tone.decide} /><Arrow x1={302} y1={48} x2={320} y2={48} color={tone.decide} /><Mark x={270} y={18}>decision</Mark>
    <path d="M326 124v22M362 124v22M320 130h48" stroke={tone.burden} strokeWidth="4" /><Mark x={320} y={164}>keeps the barrier up</Mark><path d="M300 138H56V104" fill="none" stroke={tone.unknown} strokeWidth="2.2" strokeDasharray="6 4" /><path d="M50 110l6 -11 6 11Z" fill={tone.unknown} /><Mark x={172} y={128}>“The barrier has moved.”</Mark></>;
}

function WhoIsReached() {
  return <><rect x="12" y="34" width="376" height="192" rx="10" fill={tone.people} fillOpacity=".08" stroke={tone.people} strokeWidth="2" /><Mark x={200} y={22}>owes a reason to the people affected</Mark>
    <circle cx="142" cy="134" r="78" fill={tone.decide} fillOpacity=".12" stroke={tone.decide} strokeWidth="2" /><circle cx="236" cy="134" r="78" fill={tone.private} fillOpacity=".12" stroke={tone.private} strokeWidth="2" strokeDasharray="7 4" />
    <Colleague x={114} y={126} /><Colleague x={189} y={126} /><Colleague x={262} y={126} /><Colleague x={350} y={126} /><Text x={124} y={166} lines={['works under', 'this contract']} /><Mark x={189} y={172}>both</Mark><Text x={258} y={166} lines={['registered', 'in Ohio']} /><Mark x={350} y={164}>neither</Mark></>;
}

function HowAStandardBinds() {
  const doc = (y, title, dash) => <Sheet x={16} y={y} w={96} h={62} title={title} tone={tone.work} dash={dash}><Scribble x={24} y={y + 34} w={76} widths={[1, 0.8]} /></Sheet>;
  return <>{doc(16, 'code')}<Arrow x1={118} y1={48} x2={296} y2={48} dashed="6 5" color={c.muted} /><Mark x={206} y={38}>nobody has adopted it</Mark><Colleague x={334} y={42} /><Mark x={334} y={82}>useful guidance</Mark>
    <path d="M14 98H386" stroke={c.grid} strokeWidth="2" />{doc(116, 'code')}<Arrow x1={118} y1={148} x2={158} y2={148} color={tone.decide} /><Sheet x={164} y={112} w={92} h={70} title="contract" tone={tone.decide}><Mark x={210} y={150}>names it</Mark><Signature x={186} y={174} /></Sheet><Arrow x1={262} y1={148} x2={296} y2={148} color={tone.decide} /><Colleague x={334} y={142} tone={tone.decide} /><Mark x={334} y={182}>must follow it</Mark></>;
}

function NoticeBeforeHold() {
  const row = (y, title) => <Mark x={14} y={y} anchor="start">{title}</Mark>;
  return <>{row(22, 'Told on Monday')}<Days y={92} stops={[[60, 'Mon'], [130, 'Tue'], [200, 'Wed'], [270, 'Thu'], [340, 'Fri']]} /><Sheet x={42} y={34} w={36} h={40} tone={tone.people}><Scribble x={49} y={54} w={22} widths={[1, 0.6]} /></Sheet><Arrow x1={90} y1={66} x2={300} y2={66} color={tone.people} /><Mark x={196} y={56}>time to arrange a lift</Mark><Tick x={340} y={68} size={9} />
    {row(140, 'Not told')}<Days y={210} stops={[[60, 'Mon'], [130, 'Tue'], [200, 'Wed'], [270, 'Thu'], [340, 'Fri']]} /><Person x={318} ground={204} color={tone.people} /><path d="M346 166v38M362 166v38M340 176h28M340 192h28" stroke={tone.harm} strokeWidth="3" /><Mark x={196} y={186}>finds the gate shut</Mark></>;
}

function InfluenceRunsOn() {
  const steps = ['criteria', 'shortlist', 'scoring', 'award']; const row = (y, title, from) => <g><Mark x={14} y={y - 14} anchor="start">{title}</Mark>{steps.map((name, k) => { const mine = k < from; const x = 14 + k * 94; return <g key={name}><Strip x={x} y={y} w={78} h={32} tone={mine || from > 0 ? tone.private : tone.decide} text={name} opacity={mine ? 0.45 : 0.18} dash={!mine && from > 0 ? '5 3' : undefined} />{k < 3 && <Arrow x1={x + 79} y1={y + 16} x2={x + 93} y2={y + 16} head={7} color={from > 0 ? tone.private : tone.decide} />}<Colleague x={x + 39} y={y + 58} s={0.8} tone={mine ? tone.private : tone.decide} /></g>; })}</g>;
  return <>{row(38, 'New person starts at the award', 3)}{row(164, 'New person rechecks from the criteria', 0)}<path d="M14 132H386" stroke={c.grid} strokeWidth="2" /></>;
}

function ThreeConflicts() {
  return <>{[[72, 'actual', ['you score the bid', 'that pays your home']], [200, 'possible later', ['an interview now,', 'a renewal next year']], [328, 'apparent', ['a friend’s name', 'on the bid list']]].map(([x, name, lines], k) => <g key={name}><Mark x={x} y={22}>{name}</Mark><Colleague x={x - (k === 1 ? 34 : 24)} y={76} tone={tone.work} />
    {k === 0 && <><Sheet x={x + 6} y={54} w={40} h={44} tone={tone.work}><Scribble x={x + 13} y={74} w={24} widths={[1, 0.6]} /></Sheet><circle cx={x + 26} cy={48} r="11" fill={tone.private} fillOpacity=".45" stroke={tone.private} strokeWidth="1.8" /></>}
    {k === 1 && <><Arrow x1={x - 12} y1={78} x2={x + 26} y2={78} dashed="5 4" color={tone.private} /><circle cx={x + 42} cy={78} r="11" fill={tone.private} fillOpacity=".08" stroke={tone.private} strokeWidth="1.8" strokeDasharray="3 3" /></>}
    {k === 2 && <><Sheet x={x - 2} y={54} w={36} h={44} tone={tone.work}><Scribble x={x + 4} y={74} w={22} widths={[1, 0.6]} tone={tone.private} /></Sheet><Colleague x={x + 48} y={86} s={0.66} tone={tone.people} /></>}<Text x={x} y={126} lines={lines} tone={c.muted} /></g>)}<path d="M136 16V146M264 16V146" stroke={c.grid} strokeWidth="2" /></>;
}

function InTimeToAct() {
  const row = (y, at, good) => <g><path d={`M14 ${y}H386`} stroke={c.axis} strokeWidth="2" /><Strip x={196} y={y - 16} w={96} h={32} tone={good ? tone.decide : tone.private} text="scoring" /><circle cx={at} cy={y} r="8" fill={tone.private} fillOpacity=".6" stroke={tone.private} strokeWidth="2" /><Mark x={at} y={y - 18}>you tell them</Mark>{good ? <><Arrow x1={at + 12} y1={y + 24} x2={192} y2={y + 24} color={tone.decide} /><Mark x={130} y={y + 43}>time to hand it over</Mark></> : <Mark x={244} y={y + 34}>already influenced</Mark>}</g>;
  return <>{row(50, 66, true)}{row(148, 336, false)}</>;
}

export default {
  'engineers-and-the-public': [258, LongWayRound], 'examined-part': [176, ExaminedPart], 'who-does-what': [176, WhoDoesWhat],
  'duties-and-authority': [238, WhoIsReached], 'how-a-standard-binds': [196, HowAStandardBinds], 'notice-before-hold': [238, NoticeBeforeHold],
  'declare-and-manage-conflicts': [250, InfluenceRunsOn], 'three-kinds-of-conflict': [154, ThreeConflicts], 'in-time-to-act': [192, InTimeToAct],
};
