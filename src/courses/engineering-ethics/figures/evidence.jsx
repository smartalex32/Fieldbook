import React from 'react';
import { Arrow, Board, Bubble, c, Colleague, Cross, Days, Guide, Label, Mark, Person, Redacted, Scribble, Sheet, Signature, Strip, Text, Tick, tone, Unknown } from './parts.jsx';

function OneSquareSeen() {
  const times = ['morning', 'noon', 'evening', 'night']; const places = ['Linden', 'North pier', 'Mill stage'];
  return <>{times.map((t, k) => <Mark key={t} x={136 + k * 74} y={24}>{t}</Mark>)}{places.map((p, r) => <g key={p}><Mark x={92} y={62 + r * 52} anchor="end">{p}</Mark>{times.map((t, k) => { const seen = r === 0 && k === 0; return <g key={t}><rect x={102 + k * 74} y={34 + r * 52} width="68" height="46" rx="3" fill={seen ? tone.people : tone.unknown} fillOpacity={seen ? 0.3 : 0.05} stroke={seen ? tone.people : tone.unknown} strokeWidth={seen ? 2.4 : 1.4} strokeDasharray={seen ? undefined : '4 4'} />{seen ? <Tick x={136} y={57} size={9} /> : <Mark x={136 + k * 74} y={62 + r * 52} color={tone.unknown}>?</Mark>}</g>; })}</g>)}
    <Mark x={102} y={212} anchor="start">one trial, with staff present</Mark></>;
}

function UnknownOrFailed() {
  return <><Mark x={100} y={22}>Never examined</Mark><path d="M20 142H180M220 142H384" stroke={tone.frame} strokeWidth="4" /><Board x={100} ground={140} lines={['?']} color={tone.unknown} dash="4 3" /><Mark x={100} y={166}>go and look</Mark><path d="M200 12V174" stroke={c.grid} strokeWidth="2" />
    <Mark x={302} y={22}>Seen to fail</Mark><Board x={254} ground={140} w={64} lines={['Board now']} /><path d="M330 90v50M346 90v50M324 100h28M324 122h28" stroke={tone.harm} strokeWidth="3" /><Person x={366} ground={140} color={tone.people} /><Arrow x1={290} y1={80} x2={346} y2={80} color={tone.harm} dashed="5 4" /><Mark x={302} y={166}>find the cause and fix it</Mark></>;
}

function Meanwhile() {
  return <><path d="M14 142H386" stroke={tone.frame} strokeWidth="4" /><Person x={46} ground={140} color={tone.work} /><Bubble x={14} y={22} w={132} lines={['“Queue here for', 'the 10 o’clock.”']} tone={tone.people} from="bottom" at={0.25} /><Mark x={46} y={162}>staff</Mark>{[98, 122, 146, 170].map(x => <Person key={x} x={x} ground={140} color={tone.people} />)}<Mark x={134} y={162}>passengers</Mark>
    <Board x={226} ground={140} lines={['off']} dash="4 3" /><Mark x={226} y={162}>new display</Mark><Sheet x={272} y={84} w={34} h={42} tone={tone.work}><Scribble x={278} y={102} w={22} widths={[1, 0.6]} /></Sheet><Arrow x1={308} y1={104} x2={326} y2={104} /><Colleague x={350} y={106} tone={tone.decide} /><Mark x={346} y={162}>decides later</Mark></>;
}

function InsideTheFence() {
  const at = [56, 130, 246, 320];
  return <><rect x="14" y="34" width="168" height="142" rx="8" fill={tone.decide} fillOpacity=".08" stroke={tone.decide} strokeWidth="2.6" /><Mark x={98} y={24} color={tone.decide}>inside the agreed limits</Mark><Mark x={290} y={24}>outside them</Mark><path d="M22 148H382" stroke={tone.frame} strokeWidth="4" />
    {at.map((x, k) => <g key={x}><Board x={x + (k < 2 ? 14 : 14)} ground={146} w={50} lines={[k < 2 ? 'on' : 'off']} color={k < 2 ? tone.people : c.muted} dash={k < 2 ? undefined : '4 3'} />{k < 2 && <Person x={x - 24} ground={146} />}</g>)}<Mark x={98} y={168}>staffed landings</Mark><Mark x={296} y={168}>nobody on duty</Mark>
    <path d="M200 40v104" stroke={tone.decide} strokeWidth="5" strokeDasharray="12 5" /><Mark x={200} y={200}>someone must be able to keep this line in place</Mark></>;
}

function HazardExposure() {
  const row = (g, title, staffed) => <g><Mark x={14} y={g - 88} anchor="start">{title}</Mark><path d={`M14 ${g}H270`} stroke={tone.frame} strokeWidth="4" /><path d={`M270 ${g}q14 22 28 14t28 10t28 -8t32 6V${g + 30}H270Z`} fill={tone.decide} fillOpacity=".2" /><Board x={66} ground={g - 2} w={72} lines={['Board now']} color={tone.harm} /><Person x={136} ground={g - 2} color={tone.people} />
    {staffed ? <><Person x={212} ground={g - 2} /><path d={`M206 ${g - 38}h-16`} stroke={tone.work} strokeWidth="3" /><Mark x={236} y={g - 34} anchor="start">“Not yet, it is closed.”</Mark></> : <><Arrow x1={152} y1={g - 26} x2={292} y2={g - 26} color={tone.harm} dashed="6 4" /><Mark x={302} y={g - 34} anchor="start">nobody to</Mark><Mark x={302} y={g - 18} anchor="start">stop them</Mark></>}</g>;
  return <>{row(106, 'Wrong message, staff present', true)}{row(238, 'Wrong message, nobody there', false)}</>;
}

function EscalationPath() {
  return <><Colleague x={48} y={176} tone={tone.work} name="engineer" /><Colleague x={186} y={116} tone={tone.decide} name="duty lead" /><Colleague x={330} y={58} tone={tone.decide} name="next authority" />
    <Arrow x1={74} y1={164} x2={156} y2={128} color={tone.work} width={2.6} /><path d="M78 180C150 192 268 192 318 116" fill="none" stroke={tone.work} strokeWidth="2.6" /><path d="M326 104l-1 14l-12 -7Z" fill={tone.work} /><Mark x={106} y={132} anchor="end">1 first</Mark><Mark x={302} y={176} anchor="start">2 if overruled</Mark><Bubble x={90} y={30} w={128} lines={['“Open it today', 'anyway.”']} tone={tone.harm} from="bottom" at={0.72} />
    <Sheet x={92} y={206} w={286} h={62} tone={tone.work}><Mark x={104} y={230} anchor="start">what was seen, and what was not checked</Mark><Mark x={104} y={250} anchor="start">who could be hurt, and what to do now</Mark></Sheet></>;
}

function HoldAndRestart() {
  const bar = (y, name, pieces) => <g><Mark x={12} y={y + 20} anchor="start">{name}</Mark>{pieces.map(([a, b, color, dash]) => <Strip key={a} x={a} y={y} w={b - a} h={30} tone={color} dash={dash} />)}</g>;
  return <>{bar(26, 'manual', [[84, 246, tone.people], [318, 386, tone.people]])}{bar(68, 'new', [[84, 246, c.muted, '4 3'], [246, 318, tone.decide], [318, 386, c.muted, '4 3']])}
    <path d="M84 122H386" stroke={c.axis} strokeWidth="2" />{[[116, 'check'], [178, 'rehearse'], [246, 'sign'], [318, 'staff leave']].map(([x, name], k) => <g key={name}><path d={`M${x} 116v12`} stroke={k === 3 ? tone.harm : k === 2 ? tone.decide : c.axis} strokeWidth="3" /><Mark x={x} y={146} color={k === 3 ? tone.harm : undefined}>{name}</Mark>{k > 1 && <Guide d={`M${x} 20V114`} tone={k === 3 ? tone.harm : tone.decide} />}</g>)}<Mark x={352} y={164} color={c.muted}>hold again</Mark></>;
}

function ThirtyRuns() {
  const dots = (x, y) => Array.from({ length: 30 }, (_, k) => { const [cx, cy] = [x + (k % 10) * 17, y + Math.floor(k / 10) * 19]; return k < 24 ? <circle key={k} cx={cx} cy={cy} r="6" fill={tone.people} fillOpacity=".55" stroke={tone.people} strokeWidth="1.4" /> : <circle key={k} cx={cx} cy={cy} r="6" fill={tone.unknown} fillOpacity=".1" stroke={tone.unknown} strokeWidth="1.6" strokeDasharray="3 2" />; });
  return <><Mark x={14} y={24} anchor="start">The chart</Mark>{dots(22, 44).slice(0, 24)}<Label x={214} y={62} anchor="start" size={20} mono>24 of 24</Label><Mark x={214} y={82} anchor="start" color={tone.harm}>six runs have vanished</Mark><path d="M14 108H386" stroke={c.grid} strokeWidth="2" />
    <Mark x={14} y={134} anchor="start">The run ledger</Mark>{dots(22, 154)}<Label x={214} y={166} anchor="start" size={20} mono>24 of 30</Label><Mark x={214} y={186} anchor="start" color={tone.unknown}>and six unresolved</Mark></>;
}

function TraceBack() {
  return <><Sheet x={14} y={34} w={82} h={78} title="chart" tone={tone.work}><path d="M28 102V66M28 102H84M40 102v-22h10v22M60 102v-30h10v30" fill="none" stroke={tone.work} strokeWidth="2" /></Sheet><Sheet x={156} y={34} w={82} h={78} title="analysis" tone={tone.work}><Scribble x={166} y={72} w={60} widths={[1, 0.8, 0.5]} /></Sheet><Sheet x={298} y={34} w={82} h={78} title="run list" tone={tone.work}><Scribble x={308} y={68} w={60} widths={[1, 1, 1, 1]} gap={10} /></Sheet>
    <Arrow x1={102} y1={74} x2={150} y2={74} color={tone.decide} /><Arrow x1={244} y1={74} x2={292} y2={74} color={tone.decide} /><Mark x={55} y={132}>“24 of 24”</Mark><Mark x={197} y={132}>version 3</Mark><Mark x={339} y={132}>every run, dated</Mark><Mark x={200} y={164} color={c.muted}>each item says where it came from</Mark></>;
}

function CorrectionKeepsBoth() {
  return <><Sheet x={16} y={40} w={104} h={76} title="Sent on 3 May" tone={c.muted}><Mark x={68} y={88} color={c.muted}>24 of 24</Mark><path d="M34 84H102" stroke={tone.harm} strokeWidth="2.4" /></Sheet><Mark x={68} y={136}>kept, not deleted</Mark><Arrow x1={126} y1={78} x2={158} y2={78} /><Sheet x={164} y={40} w={104} h={76} title="Correction" tone={tone.decide}><Mark x={216} y={84}>24 of 30,</Mark><Mark x={216} y={102}>6 open</Mark></Sheet>
    {[42, 84, 126].map((y, k) => <g key={y}><Arrow x1={274} y1={78} x2={318} y2={y} color={tone.decide} /><Colleague x={344} y={y} s={0.72} tone={tone.people} /></g>)}<Mark x={298} y={164}>everyone who had the chart</Mark></>;
}

function TwoInvitations() {
  return <><Mark x={14} y={24} anchor="start">Asked by the person who rates your work</Mark><Colleague x={44} y={84} s={1.3} tone={tone.harm} /><Bubble x={78} y={44} w={142} lines={['“I need you in', 'my study today.”']} tone={tone.harm} from="left" at={0.7} /><Colleague x={350} y={84} tone={tone.people} /><Mark x={284} y={90}>“…all right.”</Mark><path d="M14 124H386" stroke={c.grid} strokeWidth="2" />
    <Mark x={14} y={150} anchor="start">Asked by someone outside the team</Mark><Colleague x={44} y={206} tone={tone.work} /><Bubble x={78} y={166} w={186} lines={['“Here is what we record.', 'You can say no, or stop.”']} tone={tone.people} from="left" at={0.7} /><Colleague x={350} y={206} tone={tone.people} /><Text x={296} y={196} lines={['a real', 'choice']} /></>;
}

function WhereScoresGo() {
  return <><Colleague x={42} y={86} tone={tone.people} name="volunteer" /><Arrow x1={68} y1={82} x2={98} y2={82} /><Sheet x={104} y={46} w={84} h={76} title="K-07" tone={tone.work}><Scribble x={114} y={84} w={62} /></Sheet><Mark x={146} y={142}>code, no name</Mark>
    <Arrow x1={194} y1={64} x2={300} y2={46} color={tone.people} /><Colleague x={330} y={44} tone={tone.work} /><Mark x={330} y={84}>study staff</Mark><Arrow x1={194} y1={108} x2={226} y2={128} color={tone.people} /><g fill={tone.decide} fillOpacity=".3" stroke={tone.decide} strokeWidth="1.6"><path d="M236 160v-20h12v20ZM252 160v-34h12v34ZM268 160v-26h12v26Z" /></g><Arrow x1={286} y1={140} x2={304} y2={140} color={tone.decide} /><Colleague x={330} y={138} tone={tone.decide} /><Mark x={330} y={178}>manager</Mark><Mark x={256} y={178}>group only</Mark></>;
}

function BeforeRecruiting() {
  return <><Days y={92} stops={[[52, 'plan'], [150, 'office decides'], [262, 'invite people'], [352, 'collect']]} /><Sheet x={32} y={30} w={40} h={46} tone={tone.work}><Scribble x={39} y={52} w={26} widths={[1, 0.7]} /></Sheet><Sheet x={120} y={30} w={60} h={46} tone={tone.decide}><Signature x={125} y={60} /></Sheet><Person x={250} ground={86} color={tone.people} /><Person x={274} ground={86} color={tone.people} /><Sheet x={334} y={34} w={36} h={42} tone={tone.people}><Scribble x={340} y={54} w={24} widths={[1, 0.6]} /></Sheet>
    <path d="M206 24V104" stroke={tone.harm} strokeWidth="2.6" strokeDasharray="6 4" /><Mark x={206} y={18} color={tone.harm}>not before this</Mark><path d="M352 118V150H150V122" fill="none" stroke={tone.unknown} strokeWidth="2.2" strokeDasharray="6 4" /><path d="M144 128l6 -11 6 11Z" fill={tone.unknown} /><Mark x={252} y={168}>“We also want to record audio.”</Mark></>;
}

export default {
  'evidence-before-release': [222, OneSquareSeen], 'unknown-or-failed': [180, UnknownOrFailed], meanwhile: [174, Meanwhile],
  'safety-release-decisions': [212, InsideTheFence], 'hazard-and-exposure': [274, HazardExposure], 'escalation-path': [278, EscalationPath], 'hold-and-restart': [174, HoldAndRestart],
  'preserve-data-integrity': [212, ThirtyRuns], 'trace-back': [174, TraceBack], 'correction-keeps-both': [174, CorrectionKeepsBoth],
  'protect-research-participants': [240, TwoInvitations], 'where-scores-go': [188, WhereScoresGo], 'before-recruiting': [178, BeforeRecruiting],
};
