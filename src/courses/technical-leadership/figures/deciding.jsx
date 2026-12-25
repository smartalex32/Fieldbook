import React from 'react';
import { Archive, Arrow, Bubble, Build, c, Colleague, Cross, Dashboard, Days, Guide, Label, Lock, Mark, Readings, Recorder, Scribble, Sheet, Strip, Text, Tick, tone, Unknown, Watch } from './parts.jsx';

function OneReceiverMisses() {
  return <><Recorder x={42} y={104} /><Mark x={42} y={152}>recorder</Mark><path d="M70 104H130C160 104 150 58 180 58H288M130 104C160 104 150 156 180 156H288" fill="none" stroke={tone.frame} strokeWidth="2.4" /><Readings x={190} y={58} color={tone.good} /><Readings x={190} y={156} color={tone.good} lost={[2]} /><Dashboard x={330} y={56} /><Mark x={330} y={100}>dashboard: five</Mark><Archive x={330} y={156} /><Mark x={330} y={196}>archive: four</Mark><Mark x={220} y={182} color={tone.bad}>one is lost</Mark><Mark x={110} y={88}>five sent</Mark></>;
}

function TheUnaskedQuestion() {
  return <><Colleague x={44} y={66} tone={tone.ops} /><Bubble x={76} y={24} w={128} lines={['“Nine minutes.', 'It works!”']} tone={tone.ops} from="left" at={0.8} /><Dashboard x={344} y={62} /><Tick x={300} y={60} size={9} /><Colleague x={44} y={156} tone={tone.lead} /><Bubble x={76} y={118} w={158} lines={['“And did the archive', 'get every reading?”']} tone={tone.lead} from="left" at={0.8} /><Archive x={344} y={156} /><Unknown x={300} y={156} /><Mark x={44} y={196}>Mara</Mark></>;
}

function OldEvidenceNewBuild() {
  return <><Strip x={20} y={40} w={176} h={34} tone={tone.archive} text="Import 1.4" /><Strip x={196} y={40} w={184} h={34} tone={tone.archive} dash="6 3" text="Import 1.5" /><Strip x={74} y={92} w={122} h={30} tone={tone.good} text="tested, decided" /><Unknown x={288} y={107} r={13} /><path d="M196 26V142" stroke={tone.gap} strokeWidth="2.8" strokeDasharray="7 4" /><Mark x={196} y={18} color={tone.gap}>the importer changes</Mark><Mark x={288} y={142}>does it still hold?</Mark><path d="M264 160H136V130" fill="none" stroke={tone.lead} strokeWidth="2.4" /><path d="M130 136l6-11 6 11Z" fill={tone.lead} /><Mark x={274} y={165} anchor="start" color={tone.lead}>Mara reopens it</Mark></>;
}

function KindsOfPart() {
  const stop = (x, color, verb, who, extra) => <g><Mark x={x} y={26} color={color}>{verb}</Mark><Colleague x={x} y={66} tone={color} s={0.95} name={who} />{extra}</g>;
  return <>{stop(52, tone.good, 'does the work', 'Sol')}{stop(150, tone.archive, 'challenges', 'Ivo')}{stop(250, tone.lead, 'decides', 'Mara')}{stop(350, tone.ops, 'permits', 'Nadia')}<path d="M28 134H372" stroke={tone.frame} strokeWidth="6" strokeOpacity=".5" /><circle cx="52" cy="134" r="8" fill={tone.good} /><path d="M150 122l12 12-12 12-12-12Z" fill={c.plot} stroke={tone.archive} strokeWidth="2.4" /><rect x="240" y="124" width="20" height="20" fill={tone.lead} fillOpacity=".5" stroke={tone.lead} strokeWidth="2" /><path d="M350 116v36" stroke={tone.ops} strokeWidth="7" /><Mark x={52} y={172}>a proposal</Mark><Mark x={360} y={172} anchor="middle">live</Mark><Mark x={200} y={172} color={c.muted}>one choice moving along</Mark></>;
}

function ThreeKeys() {
  return <><rect x="250" y="34" width="118" height="128" rx="6" fill={tone.record} fillOpacity=".06" stroke={tone.record} strokeWidth="2.4" /><Mark x={309} y={186}>live in the gallery</Mark>{[['Mara: it is sound', tone.lead, 62], ['Ivo: the archive agrees', tone.archive, 100], ['Nadia: we can run it', tone.ops, 138]].map(([text, color, y]) => <g key={text}><Mark x={14} y={y + 4} anchor="start">{text}</Mark><g fill="none" stroke={color} strokeWidth="2.6"><circle cx="188" cy={y} r="8" /><path d={`M196 ${y}h36m-7 0v8m-8 -8v6`} /></g><circle cx="272" cy={y} r="5" fill={color} /><path d={`M272 ${y}v12`} stroke={color} strokeWidth="4" /></g>)}<path d="M318 96v24" stroke={tone.record} strokeWidth="5" /><Mark x={326} y={70}>needs</Mark><Mark x={326} y={86}>all three</Mark></>;
}

function SentAndAccepted() {
  const row = (y, title, ok) => <g><Mark x={14} y={y - 28} anchor="start">{title}</Mark><Colleague x={40} y={y + 8} tone={tone.lead} /><Sheet x={ok ? 280 : 172} y={y - 16} w={44} h={48} tone={tone.lead}><Scribble x={ok ? 288 : 180} y={y + 4} w={28} /></Sheet><Arrow x1={64} y1={y + 6} x2={ok ? 272 : 164} y2={y + 6} color={tone.lead} dashed={ok ? undefined : '6 4'} /><Colleague x={354} y={y + 8} tone={ok ? tone.lead : c.muted} /></g>;
  return <>{row(56, 'The link was sent', false)}<Mark x={275} y={46} color={tone.gap}>whose is</Mark><Mark x={275} y={62} color={tone.gap}>it now?</Mark><path d="M14 108H386" stroke={c.grid} strokeWidth="2" />{row(160, 'The new owner said yes', true)}<Bubble x={132} y={144} w={100} lines={['“I have it.”']} tone={tone.lead} from="" /></>;
}

function WhatMustBeTrue() {
  const cell = (x, color, Icon, name) => <g><Icon x={x} y={52} /><Mark x={x} y={98}>{name}</Mark><path d={`M${x - 48} 116h96v20h-96Z`} fill={color} fillOpacity=".4" stroke={color} strokeWidth="1.8" /><Mark x={x} y={131}>200 of 200</Mark></g>;
  return <>{cell(70, tone.archive, Archive, 'archive')}{cell(190, tone.ops, Dashboard, 'dashboard')}<Watch x={308} y={56} share={0.25} /><Mark x={308} y={98}>within 15 min</Mark><path d="M258 116h100v20H258Z" fill={tone.gap} fillOpacity=".14" stroke={tone.gap} strokeWidth="1.8" /><Mark x={308} y={131}>limit</Mark><path d="M358 166H60" stroke={tone.good} strokeWidth="2.6" /><path d="M66 160l-12 6 12 6Z" fill={tone.good} /><Mark x={206} y={188}>and a practised way back</Mark></>;
}

function ThreeDesigns() {
  const row = (y, name, sender, middle) => <g><Mark x={14} y={y - 20} anchor="start">{name}</Mark><Build x={56} y={y + 6} w={76} name={sender} color={sender === 'new' ? tone.good : tone.record} /><path d={`M96 ${y + 6}H262`} stroke={tone.frame} strokeWidth="2.4" />{middle && <Build x={180} y={y + 6} w={80} name="adapter" color={tone.good} />}<path d={`M262 ${y + 6}C282 ${y + 6} 282 ${y - 8} 300 ${y - 8}M262 ${y + 6}C282 ${y + 6} 282 ${y + 20} 300 ${y + 20}`} fill="none" stroke={tone.frame} strokeWidth="2.4" /><circle cx="308" cy={y - 8} r="7" fill={tone.archive} fillOpacity=".6" /><circle cx="308" cy={y + 20} r="7" fill={tone.ops} fillOpacity=".6" /><Mark x={322} y={y - 3} anchor="start">archive</Mark><Mark x={322} y={y + 25} anchor="start">dashboard</Mark></g>;
  return <>{row(46, 'Stay as we are', 'old', false)}{row(118, 'Translate on the way', 'new', true)}{row(190, 'Send the new format directly', 'new', false)}</>;
}

function OneRoomFirst() {
  return <>{[0, 1, 2, 3].map(k => <g key={k}><path d={`M${22 + k * 92} 50h80v66h-80Z`} fill={k ? 'none' : tone.good} fillOpacity=".16" stroke={k ? tone.frame : tone.good} strokeWidth={k ? 1.6 : 2.6} strokeDasharray={k ? '5 4' : undefined} /><Mark x={62 + k * 92} y={138} color={k ? c.muted : undefined}>{k ? 'later' : 'the trial'}</Mark></g>)}<Recorder x={62} y={84} color={tone.good} /><path d="M46 44C46 14 120 14 128 34" fill="none" stroke={tone.lead} strokeWidth="2.4" /><path d="M42 38l4 12 7-10Z" fill={tone.lead} /><Mark x={142} y={26} anchor="start" color={tone.lead}>a way back, already practised</Mark><Guide d="M108 70V164" tone={tone.gap} width={2.4} dash="6 4" /><Mark x={118} y={168} anchor="start" color={tone.gap}>new importer, or over 15 min: decide again</Mark></>;
}

export default {
  'who-keeps-the-decision': [210, OneReceiverMisses], 'the-unasked-question': [206, TheUnaskedQuestion], 'old-evidence-new-build': [178, OldEvidenceNewBuild],
  'map-decision-rights': [184, KindsOfPart], 'three-keys': [198, ThreeKeys], 'sent-and-accepted': [204, SentAndAccepted],
  'frame-a-technical-decision': [200, WhatMustBeTrue], 'three-designs': [226, ThreeDesigns], 'one-room-first': [180, OneRoomFirst],
};
