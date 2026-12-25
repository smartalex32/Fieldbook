import React from 'react';
import { Arrow, Bubble, c, Clock, Colleague, Cross, Days, Guide, Label, Link, Lock, Mark, Scribble, Sheet, Strip, Text, Tick, tone, Unknown } from './parts.jsx';

const Handoff = ({ x, y, w = 96, title = 'handoff', missing = true }) => <Sheet x={x} y={y} w={w} h={82} title={title} tone={tone.record}><Scribble x={x + 10} y={y + 34} w={w - 24} widths={[1, 0.8]} /><Link x={x + w / 2} y={y + 65} missing={missing} /></Sheet>;

function SeenAndGuessed() {
  return <><Mark x={74} y={24}>What you can see</Mark><Handoff x={26} y={38} /><Mark x={74} y={142}>the link is missing</Mark><path d="M150 14V206" stroke={c.grid} strokeWidth="2" /><Mark x={272} y={24}>What you might guess</Mark>{[['“They forgot.”', 38], ['“They could not get in.”', 82], ['“It is filed elsewhere.”', 126]].map(([text, y]) => <Bubble key={y} x={176} y={y} w={196} lines={[text]} tone={tone.open} from="" dash="5 4" />)}<Mark x={272} y={182}>three stories, one fact</Mark><Mark x={74} y={182}>anyone can check it</Mark></>;
}

function RegularAndEarly() {
  return <><Days y={96} stops={[[56, 'week 1'], [156, 'week 2'], [256, 'week 3'], [356, 'week 4']]} />{[56, 156, 256, 356].map(x => <g key={x}><circle cx={x - 7} cy="70" r="11" fill={tone.manager} fillOpacity=".3" stroke={tone.manager} strokeWidth="1.8" /><circle cx={x + 7} cy="70" r="11" fill={tone.team} fillOpacity=".3" stroke={tone.team} strokeWidth="1.8" /></g>)}<Mark x={206} y={42}>a regular time for both people’s topics</Mark><circle cx="184" cy="96" r="6" fill={tone.open} /><path d="M184 104V146H206" fill="none" stroke={tone.open} strokeWidth="2.6" /><path d="M202 140l10 6-10 6Z" fill={tone.open} /><Mark x={218} y={151} anchor="start" color={tone.open}>cannot wait: talk today</Mark></>;
}

function TalkTryCheck() {
  return <><path d="M118 66H172M228 66H282" stroke={tone.manager} strokeWidth="2.6" /><path d="M168 60l10 6-10 6ZM278 60l10 6-10 6Z" fill={tone.manager} /><Colleague x={64} y={62} tone={tone.manager} s={0.95} /><Colleague x={98} y={62} tone={tone.team} s={0.95} /><Mark x={80} y={104}>agree one thing</Mark><Handoff x={180} y={26} w={48} title="" missing={false} /><Mark x={204} y={130}>try it</Mark><g><circle cx="318" cy="60" r="17" fill={tone.team} fillOpacity=".12" stroke={tone.team} strokeWidth="2.4" /><path d="M330 72l14 15" stroke={tone.team} strokeWidth="4.5" /><Tick x={318} y={60} size={7} /></g><Mark x={322} y={108}>look at the result</Mark><path d="M322 118V158H80V118" fill="none" stroke={tone.open} strokeWidth="2.2" strokeDasharray="6 4" /><path d="M74 124l6-11 6 11Z" fill={tone.open} /><Mark x={200} y={152}>on Friday, as agreed</Mark></>;
}

function MarkedSentence() {
  const part = (y, w, text, color, name) => <g><rect x="16" y={y - 16} width={w} height="24" rx="3" fill={color} fillOpacity=".2" /><Mark x={22} y={y + 1} anchor="start">{text}</Mark><Mark x={384} y={y + 1} anchor="end" color={color}>{name}</Mark></g>;
  return <><Mark x={14} y={22} anchor="start">Feedback you can check</Mark>{part(50, 210, '“The day-5 handoff has no link', tone.record, 'what happened')}{part(80, 238, 'where our agreement asks for one.', tone.manager, 'what was expected')}{part(110, 236, 'Review paused while we looked.', tone.short, 'what it caused')}{part(140, 204, 'Where should we look for it?”', tone.open, 'a real question')}<path d="M14 162H386" stroke={c.grid} strokeWidth="2" /><Mark x={14} y={188} anchor="start">Feedback you cannot</Mark><rect x="16" y="200" width="148" height="24" rx="3" fill={tone.short} fillOpacity=".08" stroke={tone.short} strokeWidth="1.4" strokeDasharray="5 3" /><Mark x={22} y={217} anchor="start">“You were careless.”</Mark><Mark x={384} y={217} anchor="end" color={c.muted}>a guess about a person</Mark></>;
}

function OneGapThreeCauses() {
  return <><Handoff x={14} y={62} w={84} />{[[34, 'filed somewhere else', 'show the path'], [104, 'could not open it', 'fix the access'], [174, 'step was missed', 'practise it']].map(([y, cause, fix], k) => <g key={cause}><path d={`M104 104C126 104 120 ${y} 142 ${y}`} fill="none" stroke={tone.open} strokeWidth="2.2" strokeDasharray="5 4" />{k === 0 && <Link x={160} y={y} />}{k === 1 && <Lock x={160} y={y + 9} />}{k === 2 && <circle cx="160" cy={y} r="8" fill="none" stroke={tone.short} strokeWidth="2.2" strokeDasharray="3 3" />}<Mark x={180} y={y + 5} anchor="start">{cause}</Mark><Arrow x1={180} y1={y + 24} x2={206} y2={y + 24} color={tone.manager} head={7} /><Mark x={214} y={y + 29} anchor="start" color={tone.manager}>{fix}</Mark></g>)}</>;
}

function TwoPromises() {
  return <><Colleague x={36} y={48} tone={tone.manager} /><Colleague x={36} y={124} tone={tone.team} /><path d="M62 50H224C262 50 262 88 288 88M62 126H224C262 126 262 88 288 88" fill="none" stroke={tone.frame} strokeWidth="2.6" /><Strip x={78} y={34} w={136} h={30} tone={tone.manager} text="opens the access" /><Strip x={78} y={110} w={136} h={30} tone={tone.team} text="adds the link" /><Handoff x={292} y={46} w={92} title="Friday" missing={false} /><Mark x={310} y={156}>the next one shows it</Mark></>;
}

function ShowTellAsk() {
  return <>{[[70, 'show', ['has never', 'seen it done'], tone.team], [200, 'tell', ['a rule is fixed,', 'and it is clear'], tone.short], [330, 'ask', ['can choose, and has', 'what they need'], tone.manager]].map(([x, verb, lines, color], k) => <g key={verb}><Label x={x} y={28} size={17} tone={color}>{verb}</Label><Colleague x={x - 26} y={84} tone={tone.manager} s={0.95} /><Colleague x={x + 28} y={84} tone={tone.team} s={0.95} />
    {k === 0 && <g><rect x={x - 14} y="40" width="30" height="20" rx="2" fill={tone.record} fillOpacity=".15" stroke={tone.record} strokeWidth="1.6" /><path d={`M${x - 8} 50l5 5 11-10`} fill="none" stroke={tone.team} strokeWidth="2.2" /></g>}{k === 1 && <g><path d={`M${x - 11} 42h22l7 8-7 8h-22Z`} fill={color} fillOpacity=".25" stroke={color} strokeWidth="1.8" /></g>}{k === 2 && <Label x={x} y={58} size={22} tone={color}>?</Label>}<Text x={x} y={126} lines={lines} tone={c.muted} /></g>)}<path d="M135 14V146M265 14V146" stroke={c.grid} strokeWidth="2" /></>;
}

function LeaveAGap() {
  const row = (y, title, pieces) => <g><Mark x={14} y={y - 10} anchor="start">{title}</Mark><path d={`M14 ${y + 15}H386`} stroke={c.axis} strokeWidth="1.6" />{pieces.map(([a, b, who, text]) => <Strip key={a} x={a} y={y} w={b - a} h={30} tone={who === 'quiet' ? c.muted : tone[who]} dash={who === 'quiet' ? '3 4' : undefined} text={text} />)}</g>;
  return <>{row(36, 'Answering your own question', [[14, 84, 'manager', 'question'], [86, 340, 'manager', 'the manager’s own answer'], [342, 386, 'team', '“OK”']])}{row(110, 'Leaving room', [[14, 84, 'manager', 'question'], [86, 156, 'quiet', 'silence'], [158, 386, 'team', 'Jules works it out aloud']])}<Mark x={200} y={164} color={c.muted}>time in the conversation</Mark></>;
}

function WhoHears() {
  return <><Colleague x={200} y={92} tone={tone.team} name="Jules" /><rect x="14" y="26" width="138" height="122" rx="8" fill={tone.manager} fillOpacity=".07" stroke={tone.manager} strokeWidth="2" /><Colleague x={54} y={76} tone={tone.manager} name="Mira" /><Text x={110} y={64} lines={['also rates', 'the work']} /><Mark x={83} y={138}>work agreements</Mark><rect x="248" y="26" width="138" height="122" rx="8" fill={tone.team} fillOpacity=".07" stroke={tone.team} strokeWidth="2" /><Colleague x={350} y={76} tone={tone.record} name="coach" /><Text x={296} y={64} lines={['has no say', 'in ratings']} /><Mark x={317} y={138}>doubts and worries</Mark><Arrow x1={178} y1={92} x2={158} y2={92} color={tone.manager} /><Arrow x1={222} y1={92} x2={242} y2={92} color={tone.team} /><Mark x={200} y={174}>agree first who will hear what</Mark></>;
}

function FewerHints() {
  const row = (y, title, stops, hint) => <g><Mark x={14} y={y - 24} anchor="start">{title}</Mark><path d={`M42 ${y}H318`} stroke={tone.team} strokeWidth="2.6" strokeDasharray={hint ? undefined : undefined} /><Colleague x={28} y={y - 2} s={0.7} tone={tone.team} />{stops.map(([x, name, ok]) => <g key={x}><rect x={x - 26} y={y - 12} width="52" height="24" rx="3" fill={c.surface} stroke={ok ? tone.team : tone.open} strokeWidth="1.8" strokeDasharray={ok ? undefined : '4 3'} /><Mark x={x} y={y + 5}>{name}</Mark></g>)}</g>;
  return <>{row(54, 'First try: Devon needs a hint', [[106, 'story', true], [186, 'story', true], [266, 'link', false]], true)}<Bubble x={300} y={12} w={86} lines={['“At the end.”']} tone={tone.open} from="" /><path d="M330 46L298 50" stroke={tone.open} strokeWidth="1.8" />{row(130, 'Second try: found alone', [[106, 'link', true]], false)}<rect x="136" y="124" width="190" height="12" fill={c.plot} /><Tick x={150} y={130} size={8} /><Mark x={172} y={135} anchor="start">in the first minute</Mark></>;
}

function PromiseCarried() {
  const row = (y, title, notes, done) => <g><Mark x={14} y={y - 34} anchor="start">{title}</Mark>{notes.map((note, k) => <g key={k}><Sheet x={14 + k * 128} y={y - 22} w={112} h={52} tone={done && k === 2 ? tone.team : done ? tone.manager : tone.open}><Mark x={70 + k * 128} y={y + 2}>{note[0]}</Mark><Mark x={70 + k * 128} y={y + 20}>{note[1]}</Mark></Sheet>{k < 2 && <Arrow x1={127 + k * 128} y1={y + 4} x2={141 + k * 128} y2={y + 4} head={7} color={c.muted} />}</g>)}</g>;
  return <>{row(56, 'Carried from meeting to meeting', [['“circle back', 'on access”'], ['“circle back', 'on access”'], ['“circle back', 'on access”']], false)}{row(154, 'Closed', [['Mira finds an', 'approver, Thu'], ['approver found,', 'asked Tue'], ['access works,', 'done']], true)}</>;
}

function TwoAgendas() {
  return <><rect x="14" y="40" width="372" height="42" fill={tone.record} fillOpacity=".04" stroke={tone.frame} strokeWidth="1.6" /><Strip x={14} y={40} w={96} h={42} tone={tone.open} text="urgent first" /><Strip x={112} y={40} w={148} h={42} tone={tone.team} text="their topics" /><Strip x={262} y={40} w={64} h={42} tone={tone.manager} text="yours" /><Strip x={328} y={40} w={58} h={42} tone={tone.record} dash="4 3" text="room" /><Days y={100} x1={14} x2={386} stops={[[14, '0'], [200, '15'], [386, '30']].map(([x, t]) => [x === 14 ? 20 : x === 386 ? 376 : x, t])} /><Mark x={200} y={140} color={c.muted}>minutes</Mark><Mark x={14} y={26} anchor="start">Half an hour for two people</Mark></>;
}

function WhatTheBoardNeeds() {
  return <><Mark x={96} y={24}>Said in private</Mark><Sheet x={20} y={36} w={152} h={102} tone={tone.team}>{[60, 78, 96].map((y, k) => <rect key={y} x="32" y={y - 9} width={[118, 96, 110][k]} height="11" fill={tone.record} fillOpacity=".85" />)}<Mark x={32} y={122} anchor="start">access is blocked</Mark></Sheet><Arrow x1={178} y1={112} x2={216} y2={98} color={tone.manager} /><Mark x={306} y={24}>On the team board</Mark><Sheet x={224} y={36} w={164} h={102} tone={tone.manager}><Mark x={234} y={68} anchor="start">Mira: find approver</Mark><Mark x={234} y={90} anchor="start">by Thursday</Mark><Mark x={234} y={118} anchor="start">Friday: use sandbox</Mark></Sheet><Mark x={200} y={164} color={c.muted}>only what others need in order to act</Mark></>;
}

export default {
  'what-a-one-on-one-is-for': [198, SeenAndGuessed], 'regular-and-early': [168, RegularAndEarly], 'talk-try-check': [170, TalkTryCheck],
  'write-observable-feedback': [236, MarkedSentence], 'one-gap-three-causes': [214, OneGapThreeCauses], 'two-promises': [166, TwoPromises],
  'coach-with-a-next-check': [156, ShowTellAsk], 'leave-a-gap': [176, LeaveAGap], 'who-hears': [186, WhoHears], 'fewer-hints': [156, FewerHints],
  'run-a-one-on-one': [198, PromiseCarried], 'two-agendas': [152, TwoAgendas], 'what-the-board-needs': [176, WhatTheBoardNeeds],
};
