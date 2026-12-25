import React, { useState } from 'react';
import { c, ChipToggle, ControlGroup, Cross, Drawing, FigurePlot, Guide, Key, Lab, Label, Legend, Link, Lock, Mark, Metrics, PlotStage, Select, Slider, StagePair, Strip, Tick, tone, Unknown, within } from './LabParts.jsx';
import { claimOnDay, handoffLog, questionsRead, sampleWindow } from './models.js';

export function QuestionLab() {
  const [questions, setQuestions] = useState(6);
  const [minutesEach, setMinutesEach] = useState(10);
  const [before, setBefore] = useState(30);
  const [readFirst, setReadFirst] = useState(false);
  const { answered, left, needed } = questionsRead({ questions, minutesEach, before, readFirst });
  const minutes = value => value + ' min';
  return <Lab caption="Rings are questions that the late shift left. The next shift starts at zero, and the upright line is the call where it decides. Reading takes real time, so a promise to read first works only if the call leaves room for it.">
    <PlotStage formula="What reaches the decision?" status={left ? `${left} ${left === 1 ? 'question' : 'questions'} unanswered` : 'every question answered'} tone={left ? 'danger' : 'primary'}><Drawing height={206} maxWidth={620} label={`${answered} of ${questions} questions are answered before the call at ${before} minutes.`}>{width => { const x = m => 20 + m * (width - 40) / 180; const gap = Math.min(30, (width - 40) / questions); const ring = Math.min(10, gap / 2 - 1.5); return <>
      <Mark x={14} y={22} anchor="start">Left by the late shift</Mark>{Array.from({ length: questions }, (_, k) => { const ok = k < answered; const color = ok ? tone.team : tone.short; return <g key={k}><circle cx={28 + k * gap} cy="46" r={ring} fill={color} fillOpacity={ok ? 0.3 : 0.05} stroke={color} strokeWidth="1.8" strokeDasharray={ok ? undefined : '3 3'} />{ok ? <Tick x={28 + k * gap} y={46} size={5} /> : <Mark x={28 + k * gap} y={51}>?</Mark>}</g>; })}
      {readFirst && Array.from({ length: Math.min(questions, Math.ceil(180 / minutesEach)) }, (_, k) => { const from = k * minutesEach; const to = Math.min(180, from + minutesEach); const done = k < answered; return from < 180 && <rect key={k} x={x(from) + 0.8} y="90" width={x(to) - x(from) - 1.6} height="34" fill={done ? tone.team : tone.short} fillOpacity={done ? 0.3 : 0.05} stroke={done ? tone.team : tone.short} strokeWidth="1.5" strokeDasharray={done ? undefined : '4 3'} />; })}<Mark x={14} y={82} anchor="start">{readFirst ? 'Reading in the next shift' : 'Reading in the next shift: none'}</Mark>
      <path d={`M${x(before)} 86V152`} stroke={tone.lead} strokeWidth="3.4" /><Mark x={x(before) + (before > 120 ? -7 : 7)} y={146} anchor={before > 120 ? 'end' : 'start'} color={tone.lead}>the call</Mark><path d={`M${x(0)} 156H${x(180)}`} stroke={c.axis} strokeWidth="2" />{[0, 60, 120, 180].map(m => <g key={m}><path d={`M${x(m)} 152v8`} stroke={c.axis} strokeWidth="2" /><Label x={x(m)} y={178} size={13} mono weight={500} tone={c.muted}>{m}</Label></g>)}<Mark x={width / 2} y={198}>Minutes into the next shift</Mark></>; }}</Drawing></PlotStage>
    <ControlGroup title="The agreement"><ChipToggle label="Read the thread first" checked={readFirst} onChange={setReadFirst} /><Slider name="Questions left" min={1} max={12} value={questions} onChange={setQuestions} />{readFirst && <Slider name="Time for each question" min={5} max={30} step={5} value={minutesEach} onChange={setMinutesEach} format={minutes} />}<Slider name="Call starts after" min={0} max={180} step={15} value={before} onChange={setBefore} format={minutes} /></ControlGroup>
    <Metrics items={[['Answered before the call', `${answered} of ${questions}`], ['Reading time available', minutes(readFirst ? before : 0)], ['Reading time needed', minutes(needed)]].slice(0, readFirst ? 3 : 1)} />
  </Lab>;
}

const share = value => Math.round(value * 100) + '%';
export function SampleLab() {
  const [start, setStart] = useState(2);
  const [length, setLength] = useState(3);
  const [reasons, setReasons] = useState(false);
  const { from, every, share: here, whole, low, high } = sampleWindow(start, length);
  const missing = handoffLog.slice(from, from + length).filter(item => item.missing).length;
  return <Lab caption="The frame holds the handoffs that a report chooses to mention. The chart shows the share of missing links for every place the frame could go. A short frame can make the same twelve handoffs look spotless or careless. The log is invented.">
    <StagePair>
      <PlotStage formula="Twelve handoffs in order" status={`${missing} of ${length} in the frame`}><Drawing height={204} maxWidth={460} label={`The frame covers handoffs ${from + 1} to ${from + length}. ${missing} have no link.`}>{width => { const w = (width - 28) / 6; const at = k => [14 + (k % 6) * w, 18 + Math.floor(k / 6) * 82]; return handoffLog.map(({ missing: gone, obstacle }, k) => { const [x, y] = at(k); const inside = k >= from && k < from + length; return <g key={k} opacity={inside ? 1 : 0.45}><rect x={x + 3} y={y} width={w - 6} height="66" rx="3" fill={gone ? tone.open : tone.team} fillOpacity={gone ? 0.06 : 0.14} stroke={inside ? tone.manager : gone ? tone.open : tone.team} strokeWidth={inside ? 3 : 1.4} strokeDasharray={gone && !inside ? '4 3' : undefined} /><Link x={x + w / 2} y={y + 24} missing={gone} />{reasons && gone ? obstacle ? <Lock x={x + w / 2} y={y + 60} color={tone.record} /> : <Unknown x={x + w / 2} y={y + 49} r={9} /> : <Label x={x + w / 2} y={y + 55} size={13} mono weight={500} tone={c.muted}>{k + 1}</Label>}</g>; }); }}</Drawing>{reasons && <Key><Legend items={[['padlock: the tool was locked', tone.record], ['question mark: no reason known', tone.open]]} /></Key>}</PlotStage>
      <PlotStage formula="Missing links, by where you look" status={`${share(here)} here, ${share(whole)} overall`}><Drawing height={230} maxWidth={460} label={`Shares for every position of the frame run from ${share(low)} to ${share(high)}. The whole period gives ${share(whole)}.`}>{width => <FigurePlot x={52} y={32} w={width - 70} h={142} xDomain={[0.4, 12.6]} yDomain={[0, 1.05]} xTicks={[1, 6, 12]} yTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]} xLabel="First handoff in the frame" yLabel="Share with no link">{(px, py) => <>{every.map((value, k) => <circle key={k} cx={px(k + 1)} cy={py(value)} r={k === from ? 7 : 4.5} fill={k === from ? tone.manager : tone.frame} fillOpacity={k === from ? 1 : 0.6} />)}<Guide d={`M${px(0.4)} ${py(whole)}H${px(12.6)}`} tone={tone.team} dash="7 4" width={2.6} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['this frame', tone.manager], ['whole period, dashed', tone.team]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="What the report includes"><Slider name="Handoffs in the frame" min={1} max={12} value={length} onChange={value => { setLength(value); setStart(Math.min(start, 12 - value)); }} /><Slider name="Frame starts at" min={1} max={12} value={from + 1} onChange={value => setStart(Math.min(value - 1, 12 - length))} /><ChipToggle label="Show what is known about each gap" checked={reasons} onChange={setReasons} /></ControlGroup>
    <Metrics items={[['In the frame', `${missing} of ${length}`], ['Whole period', '3 of 12'], ['Any frame this long', low === high ? share(low) : `${share(low)} to ${share(high)}`]]} />
  </Lab>;
}

const claims = [['b-skipped', 'B was never checked'], ['b-checked', 'B was checked'], ['b-absent', 'B had no usual link'], ['a-absent', 'A had no usual link'], ['a-checked', 'A was checked']];
export function ClaimLab() {
  const [day, setDay] = useState(5);
  const [claim, setClaim] = useState('b-skipped');
  const verdict = claimOnDay(claim, day);
  const text = { yes: 'the record supports it', no: 'the record contradicts it', open: 'nobody can say yet' }[verdict];
  const about = claim[0];
  const records = [['A', 3, 9], ['B', 5, 6]].map(([name, from, done]) => ({ name, from, done, state: day < from ? 'not handed over yet' : day < done ? 'check: not known' : 'check: done' }));
  return <Lab caption="Move the day and ask what anyone could honestly write in a note on that date. A record that arrives later can settle a question. It does not turn an earlier guess into knowledge. A broken chain is a handoff that came without its usual link.">
    <PlotStage formula={`On day ${day}: “${claims.find(([key]) => key === claim)[1]}”`} status={text} tone={verdict === 'no' ? 'danger' : verdict === 'open' ? 'warning' : 'primary'}><Drawing height={246} maxWidth={620} label={`On day ${day}, ${text}. ${records.map(({ name, state }) => `${name}: ${state}`).join('. ')}.`}>{width => { const x = d => 14 + (d - 3) * (width - 28) / 5; const middle = d => (x(d) + x(d + 1)) / 2; return <>
      <rect x={x(day)} y="32" width={x(day + 1) - x(day)} height="142" fill={tone.manager} fillOpacity=".2" /><Mark x={within(middle(day), 40, width - 40)} y={24} color={tone.manager}>your note</Mark>
      {records.map(({ name, from, done, state }, k) => { const y = 66 + k * 62; const here = about === name.toLowerCase(); const arrived = from <= day; return <g key={name} opacity={here ? 1 : 0.55}><Mark x={18} y={y - 8} anchor="start">{name + ', ' + state}</Mark>
        {arrived && <Strip x={x(from)} y={y} w={x(Math.min(done, day + 1)) - x(from)} h={34} tone={tone.open} dash="5 3" />}{done <= day && <Strip x={x(done)} y={y} w={x(day + 1) - x(done)} h={34} tone={tone.team} />}
        {arrived && <><Link x={middle(from)} y={y + 17} missing />{here && claim.endsWith('absent') && <circle cx={middle(from)} cy={y + 17} r="17" fill="none" stroke={tone.manager} strokeWidth="2.6" />}</>}{done <= day && <Tick x={middle(done)} y={y + 17} size={7} />}</g>; })}
      <path d={`M${x(3)} 176H${x(8)}`} stroke={c.axis} strokeWidth="2" />{[3, 4, 5, 6, 7].map(d => <Label key={d} x={middle(d)} y={196} size={13} mono weight={d === day ? 700 : 500} tone={d === day ? tone.manager : c.muted}>{d}</Label>)}<Mark x={day === 3 ? width - 14 : 14} y={222} anchor={day === 3 ? 'end' : 'start'} color={c.muted}>day</Mark>{verdict === 'yes' ? <Tick x={middle(day)} y={222} size={11} /> : verdict === 'no' ? <Cross x={middle(day)} y={222} size={10} /> : <Unknown x={middle(day)} y={222} />}</>; }}</Drawing><Key><Legend items={[['check: not known', tone.open], ['check: done', tone.team], ['the day of the note', tone.manager]]} /></Key></PlotStage>
    <ControlGroup title="Your note"><Slider name="Day" min={3} max={7} value={day} onChange={setDay} /><Select name="Claim" value={claim} options={claims} onChange={setClaim} /></ControlGroup>
  </Lab>;
}
