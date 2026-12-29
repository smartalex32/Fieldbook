import React from 'react';
import { Arrow, Bubble, c, Clock, Colleague, Cross, Days, Guide, Label, Link, Lock, Mark, Scribble, Sheet, Strip, Text, Tick, tone, Unknown } from './parts.jsx';

function SameQuestion() {
  const row = (y, title, words, answers) => <g><Mark x={14} y={y - 14} anchor="start">{title}</Mark>{words.map((text, k) => { const x = 74 + k * 126; return <g key={k}><Bubble x={x - 56} y={y} w={104} lines={[text]} tone={answers ? tone.team : tone.open} from={answers ? 'bottom' : ''} at={0.5} /><Colleague x={x - 4} y={y + 66} tone={tone.team} s={0.9} /></g>; })}</g>;
  return <>{row(36, 'Three questions: nothing to compare', ['“Hobbies?”', '“Hard bug?”', '“Why us?”'], false)}<path d="M14 134H386" stroke={c.grid} strokeWidth="2" />{row(170, 'One question, “Stale signal?”: three answers', ['check time', 'check log', 'call owner'], true)}</>;
}

function GapInTheCover() {
  return <><Mark x={14} y={24} anchor="start">Who can handle a build alarm?</Mark>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d, k) => <g key={d}>{[0, 1].map(r => { const free = r === 1 && (k === 2 || k === 3); return <rect key={r} x={76 + k * 61} y={40 + r * 40} width="56" height="34" fill={free ? 'none' : tone.team} fillOpacity=".3" stroke={free ? tone.short : tone.team} strokeWidth={free ? 2.2 : 1.4} strokeDasharray={free ? '5 3' : undefined} />; })}<Mark x={104 + k * 61} y={136} color={c.muted}>{d}</Mark></g>)}<Mark x={14} y={62} anchor="start">day</Mark><Mark x={14} y={102} anchor="start">evening</Mark><Label x={226} y={104} size={20} tone={tone.short}>?</Label><Label x={287} y={104} size={20} tone={tone.short}>?</Label><Mark x={256} y={160}>this is the work to hire for</Mark></>;
}

function FirstTaskPath() {
  return <><path d="M20 126H92M108 126H180M250 126H312M318 126H380" stroke={tone.frame} strokeWidth="5" /><path d="M187 126H243" stroke={tone.short} strokeWidth="2.4" strokeDasharray="6 5" /><Colleague x={42} y={104} tone={tone.team} /><Mark x={42} y={148}>starts</Mark><g><circle cx="128" cy="98" r="9" fill="none" stroke={tone.manager} strokeWidth="2.6" /><path d="M137 98h26m-6 0v9m-8 -9v6" stroke={tone.manager} strokeWidth="2.6" fill="none" /></g><Mark x={144} y={148}>access</Mark><Sheet x={196} y={76} w={34} h={42} tone={tone.short} dash="5 4" /><Mark x={214} y={148} color={tone.short}>no guide</Mark><Colleague x={280} y={104} tone={tone.team} /><Mark x={280} y={148}>buddy</Mark><path d="M350 122V72l24 10-24 10" fill={tone.team} fillOpacity=".3" stroke={tone.team} strokeWidth="2.2" /><Mark x={350} y={148}>first task</Mark><Mark x={200} y={40}>take the guide away and the path has a hole in it</Mark></>;
}

function ThreeAnswers() {
  const answer = (y, text, parts, rating) => <g><Sheet x={14} y={y} w={196} h={64} tone={tone.record}><Text x={24} y={y + 20} lines={text} anchor="start" /></Sheet>{parts.map((ok, k) => <g key={k}>{ok ? <Tick x={238 + k * 40} y={y + 32} size={8} /> : <path d={`M${232 + k * 40} ${y + 32}h12`} stroke={c.muted} strokeWidth="2.2" />}</g>)}<Label x={370} y={y + 39} size={20} mono>{rating}</Label></g>;
  return <>{[['fresh', 238], ['second', 281], ['stop', 321], ['fits', 368]].map(([name, x]) => <Mark key={name} x={x} y={24} color={c.muted}>{name}</Mark>)}{answer(36, ['“I would call the', 'owner.”'], [false, false, false], '1')}{answer(110, ['“Check the time.', 'If unsure, stop', 'and call.”'], [true, false, true], '2')}{answer(184, ['“Time and build log.', 'If they differ, stop', 'and call the owner.”'], [true, true, true], '3')}</>;
}

function FromTaskToQuestion() {
  return <><Mark x={66} y={24}>a real moment</Mark><g><rect x="24" y="40" width="84" height="54" rx="4" fill={c.surface} stroke={tone.record} strokeWidth="2" /><circle cx="44" cy="58" r="6" fill={tone.team} /><Mark x={56} y={63} anchor="start">OK</Mark><Mark x={66} y={84} color={tone.open}>9 days old</Mark></g><Arrow x1={114} y1={67} x2={140} y2={67} /><Mark x={200} y={24}>the skill</Mark><Clock x={176} y={62} turn={120} color={tone.lead} /><path d="M196 62h10" stroke={tone.lead} strokeWidth="2" /><Sheet x={210} y={42} w={30} h={40} tone={tone.lead}><Scribble x={215} y={60} w={18} widths={[1, 0.6]} /></Sheet><Mark x={204} y={104}>compare two</Mark><Mark x={204} y={121}>sources</Mark><Arrow x1={248} y1={67} x2={272} y2={67} /><Mark x={328} y={24}>the question</Mark><Bubble x={278} y={40} w={110} lines={['“How would', 'you check it?”']} tone={tone.manager} from="" /></>;
}

function WriteThenTalk() {
  return <><Mark x={14} y={24} anchor="start">First, alone</Mark>{[[60, 'no fix given', '2', tone.team], [270, 'time, log, call', '3', tone.lead]].map(([x, reason, n, color]) => <g key={n}><Colleague x={x - 20} y={64} tone={color} s={0.95} /><Sheet x={x + 4} y={38} w={106} h={48} tone={color}><Mark x={x + 12} y={70} anchor="start">{reason}</Mark></Sheet><Label x={x + 57} y={108} size={18} mono>{n}</Label></g>)}<path d="M117 116C117 140 160 134 176 146M327 116C327 140 240 134 224 146" fill="none" stroke={tone.frame} strokeWidth="2.4" /><Mark x={14} y={146} anchor="start">Then together</Mark><Sheet x={132} y={150} w={136} h={52} title="what was said" tone={tone.record}><Mark x={142} y={190} anchor="start">time, log, call</Mark></Sheet><Arrow x1={274} y1={176} x2={306} y2={176} color={tone.team} /><Label x={328} y={183} size={20} mono>3</Label><Mark x={72} y={174}>back to</Mark><Mark x={72} y={190}>the notes</Mark></>;
}

function LessAndLessHelp() {
  return <>{[[72, 'watch', 1], [200, 'together', 0.6], [328, 'alone, in practice', 0]].map(([x, name, help], k) => { const base = 150 - k * 30; return <g key={name}><path d={`M${x - 60} ${base}h120v${170 - base}h-120Z`} fill={tone.record} fillOpacity=".08" stroke={tone.frame} strokeWidth="1.8" /><Colleague x={x + (help ? 20 : 0)} y={base - 20} tone={tone.team} />{help > 0 && <g opacity={help === 1 ? 1 : 0.85}><Colleague x={x - 24} y={base - 20} tone={k ? tone.frame : tone.record} /></g>}<Mark x={x} y={base + 18}>{name}</Mark></g>; })}<Mark x={48} y={192} color={c.muted}>Devon leads</Mark><Mark x={200} y={192} color={c.muted}>Devon is beside</Mark><Mark x={330} y={192} color={c.muted}>Inez reads the result</Mark></>;
}

function BeforeDayOne() {
  const x = d => 232 + d * 28;
  return <><Days y={150} x1={x(-7.2)} x2={x(5.4)} stops={[[x(-7), '7 before'], [x(0), 'day 1'], [x(4), 'day 5']]} /><path d={`M${x(0)} 24V156`} stroke={tone.manager} strokeWidth="2.4" strokeDasharray="6 4" /><Strip x={x(-7)} y={36} w={x(0) - x(-7)} h={28} tone={tone.manager} text="training account" /><Strip x={x(-4)} y={72} w={x(-1) - x(-4)} h={28} tone={tone.manager} text="guide" /><Strip x={x(0)} y={72} w={x(4) - x(0)} h={28} tone={tone.team} text="buddy’s time" /><Strip x={x(1)} y={108} w={x(4) - x(1)} h={28} tone={tone.team} text="practice" /><Mark x={x(0) + 7} y={32} anchor="start">starts</Mark></>;
}

function BlockedAttempt() {
  return <><Mark x={14} y={24} anchor="start">Tuesday</Mark><Colleague x={40} y={74} tone={tone.team} /><Arrow x1={66} y1={70} x2={112} y2={70} color={tone.team} /><Link x={136} y={70} missing /><Mark x={136} y={96}>link broken</Mark><Bubble x={176} y={44} w={98} lines={['“I need help.”']} tone={tone.team} from="left" /><Mark x={284} y={58} anchor="start">seen: asks</Mark><Mark x={284} y={76} anchor="start">not seen: can</Mark><Mark x={284} y={94} anchor="start">they recover it?</Mark><path d="M14 116H386" stroke={c.grid} strokeWidth="2" /><Mark x={14} y={142} anchor="start">Thursday, link repaired</Mark><Colleague x={40} y={190} tone={tone.team} /><Arrow x1={66} y1={186} x2={112} y2={186} color={tone.team} /><Link x={136} y={186} /><Arrow x1={158} y1={186} x2={214} y2={186} color={tone.team} /><Sheet x={222} y={162} w={36} h={46} tone={tone.team}><Tick x={240} y={190} size={8} /></Sheet><Mark x={284} y={182} anchor="start">now the skill</Mark><Mark x={284} y={200} anchor="start">can be seen</Mark></>;
}

export default {
  'from-a-staffing-need-to-a-first-task': [262, SameQuestion], 'gap-in-the-cover': [172, GapInTheCover], 'first-task-path': [160, FirstTaskPath],
  'build-a-structured-interview': [260, ThreeAnswers], 'from-task-to-question': [134, FromTaskToQuestion], 'write-then-talk': [214, WriteThenTalk],
  'onboard-through-supported-work': [204, LessAndLessHelp], 'before-day-one': [180, BeforeDayOne], 'blocked-attempt': [218, BlockedAttempt],
};
