import React from 'react';
import { Arrow, Bubble, c, Clock, Colleague, Cross, Days, Guide, Label, Link, Lock, Mark, Scribble, Sheet, Strip, Text, Tick, tone, Unknown } from './parts.jsx';

function Fence() {
  const posts = [30, 72, 114, 156, 198, 240];
  return <><path d="M30 44H240V152H30Z" fill={tone.team} fillOpacity=".1" stroke={tone.team} strokeWidth="2.6" />{posts.map(x => <path key={x} d={`M${x} 38v12M${x} 146v12`} stroke={tone.team} strokeWidth="4" />)}<path d="M240 82V116" stroke={c.plot} strokeWidth="6" /><path d="M240 82l22-12M240 116l22 12" stroke={tone.lead} strokeWidth="3" /><Colleague x={70} y={98} tone={tone.team} name="Jules" /><Mark x={164} y={74}>order of sections</Mark><Mark x={164} y={96}>wording</Mark><Mark x={164} y={118}>where links go</Mark><Mark x={134} y={28}>Jules decides</Mark><Arrow x1={248} y1={99} x2={296} y2={99} color={tone.lead} /><Colleague x={328} y={94} tone={tone.lead} name="Inez" /><Text x={322} y={42} lines={['a required step', 'changes: ask first']} tone={tone.lead} /></>;
}

function OneTicketTwoPictures() {
  return <><Sheet x={138} y={18} w={124} h={62} title="Ticket 12" tone={tone.record}><Mark x={148} y={62} anchor="start">Better handoff</Mark></Sheet><Colleague x={52} y={148} tone={tone.manager} name="Mira" /><Colleague x={348} y={148} tone={tone.team} name="Jules" /><path d="M136 74L112 92M264 74L288 92" stroke={tone.open} strokeWidth="2" strokeDasharray="4 4" /><Bubble x={82} y={98} w={104} lines={['one page,', 'by Friday']} tone={tone.manager} from="left" at={0.8} dash="5 3" /><Bubble x={210} y={98} w={108} lines={['new tool, in', 'two months']} tone={tone.team} from="right" at={0.8} dash="5 3" /></>;
}

function RehearseFirst() {
  return <><Days y={104} stops={[[60, 'agree'], [190, 'rehearse'], [330, 'real release']]} /><Sheet x={164} y={38} w={52} h={56} tone={tone.team}><Scribble x={172} y={60} w={34} widths={[1, 0.7]} /><Link x={190} y={84} /></Sheet><Colleague x={60} y={76} tone={tone.manager} /><path d="M330 92V38l14 12v28l-14 -8" fill={tone.owner} fillOpacity=".3" stroke={tone.owner} strokeWidth="2" /><path d="M190 128V158H60V130" fill="none" stroke={tone.open} strokeWidth="2.2" strokeDasharray="6 4" /><path d="M54 136l6-11 6 11Z" fill={tone.open} /><Mark x={128} y={152}>needs help</Mark><Arrow x1={226} y1={66} x2={300} y2={66} color={tone.team} /><Mark x={264} y={54}>ready</Mark></>;
}

function PageWithEdges() {
  return <><Sheet x={20} y={22} w={170} h={176} title="New handoff page" tone={tone.record}><rect x="30" y="52" width="150" height="38" fill={tone.team} fillOpacity=".18" stroke={tone.team} strokeWidth="1.6" /><rect x="30" y="98" width="150" height="38" fill={tone.open} fillOpacity=".12" stroke={tone.open} strokeWidth="1.6" strokeDasharray="5 3" /><rect x="30" y="144" width="150" height="38" fill={tone.lead} fillOpacity=".18" stroke={tone.lead} strokeWidth="1.6" /><Mark x={105} y={76}>layout</Mark><Mark x={105} y={122}>new evidence path</Mark><Mark x={105} y={168}>required check</Mark></Sheet>
    {[[71, tone.team, 'Jules decides', 'go ahead'], [117, tone.open, 'Jules proposes', 'Inez says yes or no'], [163, tone.lead, 'Inez decides', 'ask before touching it']].map(([y, color, a, b]) => <g key={y}><path d={`M194 ${y}H222`} stroke={color} strokeWidth="2.6" /><Mark x={230} y={y - 2} anchor="start" color={color}>{a}</Mark><Mark x={230} y={y + 16} anchor="start">{b}</Mark></g>)}</>;
}

function InspectableResult() {
  return <><Mark x={96} y={24}>“Make handoffs better”</Mark><Sheet x={44} y={38} w={100} h={104} tone={tone.open} dash="5 4"><Label x={94} y={102} size={30} tone={tone.open}>?</Label></Sheet><Mark x={94} y={164}>when is it done?</Mark><path d="M196 12V174" stroke={c.grid} strokeWidth="2" /><Mark x={296} y={24}>“Devon finds both, alone”</Mark><Sheet x={232} y={38} w={100} h={104} tone={tone.team}><Link x={262} y={74} /><Tick x={312} y={74} size={7} /><Mark x={242} y={104} anchor="start">rollback:</Mark><Mark x={242} y={122} anchor="start">Inez</Mark><Tick x={312} y={116} size={7} /></Sheet><Clock x={362} y={72} turn={30} color={tone.team} /><Mark x={362} y={104}>1 min</Mark><Mark x={296} y={164}>both can see it is done</Mark></>;
}

function MakeRoom() {
  const row = (y, name, pieces) => <g><Mark x={12} y={y + 21} anchor="start">{name}</Mark>{pieces.map(([a, w, color, text, dash]) => <Strip key={a} x={a} y={y} w={w} h={32} tone={color} text={text} dash={dash} />)}</g>;
  return <>{row(28, 'asked', [[72, 200, tone.record, 'work already agreed'], [272, 100, tone.short, 'new task', '5 3']])}{row(84, 'planned', [[72, 120, tone.record, 'work kept'], [192, 80, tone.team, 'new task']])}<path d="M272 18V126" stroke={tone.open} strokeWidth="2.6" strokeDasharray="7 4" /><Mark x={272} y={142} color={tone.open}>end of the week</Mark><Strip x={300} y={84} w={72} h={32} tone={tone.record} dash="4 3" text="moved" /><Mark x={330} y={18} color={tone.short}>does not fit</Mark></>;
}

function DayAndNight() {
  const x = h => 78 + h * 12.8;
  return <>{[['early shift', 6, 14], ['late shift', 14, 22]].map(([name, a, b], k) => <g key={name}><Mark x={12} y={52 + k * 46} anchor="start">{name}</Mark><Strip x={x(a)} y={32 + k * 46} w={x(b) - x(a)} h={30} tone={tone.team} /></g>)}<rect x={x(10)} y="22" width={x(11) - x(10) + 6} height="136" fill={tone.manager} fillOpacity=".3" stroke={tone.manager} strokeWidth="1.8" /><Mark x={x(10.7)} y={16} color={tone.manager}>design review</Mark><Mark x={12} y={142} anchor="start">write-in</Mark><Strip x={x(6)} y={124} w={x(22) - x(6)} h={26} tone={tone.manager} dash="5 3" text="" /><Mark x={x(17)} y={142}>open to both shifts</Mark><Days y={174} x1={x(4)} x2={x(24)} stops={[[x(6), '06'], [x(10), '10'], [x(14), '14'], [x(18), '18'], [x(22), '22']]} /></>;
}

function TwoPaths() {
  return <><Colleague x={44} y={92} tone={tone.team} name="Jules" /><path d="M72 88C110 88 108 48 146 48H208M72 96C110 96 108 142 146 142H208" fill="none" stroke={tone.team} strokeWidth="2.8" /><g fill={tone.lead} fillOpacity=".25" stroke={tone.lead} strokeWidth="1.8"><rect x="222" y="28" width="26" height="18" /><rect x="262" y="28" width="26" height="18" /><rect x="242" y="56" width="26" height="18" /></g><path d="M235 46v10M275 46v10" stroke={tone.lead} strokeWidth="1.8" /><Mark x={302} y={46} anchor="start">deciding across</Mark><Mark x={302} y={63} anchor="start">more systems</Mark><Colleague x={232} y={140} s={0.8} tone={tone.team} /><Colleague x={256} y={140} s={0.8} tone={tone.team} /><Colleague x={280} y={140} s={0.8} tone={tone.team} /><Mark x={302} y={138} anchor="start">supporting</Mark><Mark x={302} y={155} anchor="start">other people</Mark><Mark x={126} y={26}>technical work</Mark><Mark x={126} y={172}>managing people</Mark></>;
}

function OnePieceOfEvidence() {
  return <><Sheet x={16} y={42} w={118} h={98} title="Review note" tone={tone.team}><Mark x={26} y={84} anchor="start">gave options</Mark><Mark x={26} y={104} anchor="start">asked for doubts</Mark><Mark x={26} y={124} anchor="start">wrote it down</Mark></Sheet><Arrow x1={140} y1={92} x2={180} y2={92} color={tone.team} /><Mark x={288} y={26}>What the next role needs</Mark>{[['leads a small review', true], ['leads a hard review', false], ['decides across teams', false]].map(([text, ok], k) => <g key={text}><rect x="190" y={42 + k * 34} width="22" height="22" rx="3" fill={ok ? tone.team : 'none'} fillOpacity=".2" stroke={ok ? tone.team : tone.open} strokeWidth="1.8" strokeDasharray={ok ? undefined : '4 3'} />{ok && <Tick x={201} y={53} size={7} />}<Mark x={222} y={58 + k * 34} anchor="start">{text}</Mark></g>)}<Mark x={200} y={168} color={c.muted}>one box filled, and the next thing to practise is clear</Mark></>;
}

export default {
  'why-an-assignment-needs-an-agreement': [172, Fence], 'one-ticket-two-pictures': [194, OneTicketTwoPictures], 'rehearse-first': [172, RehearseFirst],
  'delegate-with-guardrails': [212, PageWithEdges], 'inspectable-result': [180, InspectableResult], 'make-room': [156, MakeRoom],
  'design-a-growth-experiment': [204, DayAndNight], 'two-paths': [186, TwoPaths], 'one-piece-of-evidence': [180, OnePieceOfEvidence],
};
