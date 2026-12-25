import React, { useState } from 'react';
import { c, ChipToggle, Colleague, ControlGroup, Drawing, Key, Lab, Label, Legend, Link, Mark, Metrics, PlotStage, Slider, Strip, Tick, tone } from './LabParts.jsx';
import { anchorRating, firstPractice } from './models.js';

export function AnchorLab() {
  const [fresh, setFresh] = useState(true);
  const [second, setSecond] = useState(false);
  const [stop, setStop] = useState(true);
  const [fix, setFix] = useState(false);
  const [complete, setComplete] = useState(true);
  const rating = anchorRating({ fresh, second, stop, complete });
  const pieces = [[fresh, ['“I would check the time on it,”'], 'a fresh signal'], [second, ['“and compare the build log.”'], 'a second source'], [stop, ['“If I cannot tell, I would stop', 'and call the owner.”'], 'when to stop, and who']];
  const missing = pieces.filter(([on]) => !on).length;
  return <Lab caption="The rating comes from the example in this lesson and applies to one answer to one question. It says nothing about the person as a whole. Polish and extra ideas appear in the notes, but they do not move the marker.">
    <PlotStage formula="One answer against the agreed points" status={rating === null ? 'cannot be rated' : `rating ${rating}`} tone={rating === null ? 'warning' : 'primary'}><Drawing height={317} maxWidth={560} label={`${pieces.map(([on, , name]) => `${name}: ${on ? 'present' : 'missing'}`).join('; ')}. ${rating === null ? 'The record is incomplete and cannot be rated.' : `Rating ${rating}.`}`}>{width => { const step = (width - 28) / 3; return <>
      {pieces.map(([on, text, name], k) => <g key={name}><rect x="14" y={12 + k * 48} width={width - 28} height={k === 2 ? 59 : 42} rx="6" fill={on ? tone.team : tone.open} fillOpacity={on ? 0.14 : 0.03} stroke={on ? tone.team : tone.open} strokeWidth="1.7" strokeDasharray={on ? undefined : '5 3'} opacity={complete ? 1 : 0.5} />{(on ? text : ['not said']).map((line, n) => <Mark key={line} x={24} y={30 + k * 48 + n * 17} anchor="start" color={on ? undefined : c.muted}>{line}</Mark>)}<Mark x={24} y={(on && k === 2 ? 64 : 47) + k * 48} anchor="start" color={c.muted}>{name}</Mark>{on && <Tick x={width - 32} y={42 + k * 48} size={7} />}</g>)}
      {fix && <Mark x={width / 2} y={187} color={c.muted}>also offered a fix: noted, not rated</Mark>}{!complete && <path d={`M14 ${fix ? 197 : 185}H${width - 14}`} stroke={tone.short} strokeWidth="3" strokeDasharray="9 6" />}
      {[1, 2, 3].map(n => { const on = rating === n; const h = 14 + n * 14; return <g key={n}><rect x={14 + (n - 1) * step} y={289 - h} width={step - 4} height={h} fill={on ? tone.manager : tone.record} fillOpacity={on ? 0.4 : 0.05} stroke={on ? tone.manager : tone.frame} strokeWidth={on ? 2.6 : 1.4} /><Label x={14 + (n - 0.5) * step - 2} y={283} size={15} mono halo="none">{n}</Label></g>; })}<Mark x={width / 2} y={309} color={c.muted}>{rating === null ? 'ask for a comparable follow-up' : ['', 'none of the points', 'some of the points', 'all three points'][rating]}</Mark></>; }}</Drawing></PlotStage>
    <ControlGroup title="What the candidate said"><ChipToggle label="Checks that it is fresh" checked={fresh} onChange={setFresh} /><ChipToggle label="Names a second source" checked={second} onChange={setSecond} /><ChipToggle label="Says when to stop and whom to call" checked={stop} onChange={setStop} /><ChipToggle label="Also offers a fix" checked={fix} onChange={setFix} /><ChipToggle label="The record is complete" checked={complete} onChange={setComplete} /></ControlGroup>
    <Metrics items={[['Agreed points present', `${3 - missing} of 3`], ['Rating of this answer', rating ?? 'Insufficient evidence']]} />
  </Lab>;
}

export function FirstWeekLab() {
  const [requested, setRequested] = useState(3);
  const [takes, setTakes] = useState(7);
  const [practice, setPractice] = useState(4);
  const [linkWorks, setLinkWorks] = useState(false);
  const { ready, latest, observed } = firstPractice({ requested, takes, practice, linkWorks });
  const text = { nothing: 'nothing about Niko', asking: 'Niko asks for help in time', skill: 'whether Niko can do it' }[observed];
  const days = value => value + (value === 1 ? ' day' : ' days');
  const dayName = day => day < 1 ? `${days(1 - day)} before the start` : `Day ${day}`;
  return <Lab caption="The first bar is the wait for the training account. Practice before the bar ends cannot happen, and practice with a broken guide link shows only how Niko handles being stuck. Neither result says that Niko cannot do the task.">
    <PlotStage formula="What can the practice show?" status={text} tone={observed === 'skill' ? 'primary' : 'warning'}><Drawing height={216} maxWidth={620} label={`The account is ready on ${dayName(ready)}. Practice is on day ${practice}. It shows ${text}.`}>{width => { const x = d => 16 + (d + 9) * (width - 32) / 21; return <>
      <path d={`M${x(1)} 18V76M${x(1)} 100V166`} stroke={tone.manager} strokeWidth="2.4" strokeDasharray="6 4" /><Mark x={x(1) + 6} y={24} anchor="start">Niko starts</Mark><Strip x={x(1 - requested)} y={42} w={x(ready) - x(1 - requested)} h={32} tone={ready > practice ? tone.short : tone.manager} /><Mark x={Math.min(Math.max((x(1 - requested) + x(ready)) / 2, 90), width - 90)} y={92}>waiting for the account</Mark>
      <path d={`M${x(practice)} 104V166`} stroke={observed === 'skill' ? tone.team : tone.open} strokeWidth="3" /><Colleague x={x(practice)} y={126} s={0.85} tone={observed === 'nothing' ? c.muted : tone.team} dash={observed === 'nothing' ? '4 3' : undefined} />{observed === 'skill' ? <Tick x={x(practice) + 34} y={126} size={9} /> : observed === 'asking' ? <Link x={x(practice) + 36} y={126} missing /> : <Label x={x(practice) + 32} y={132} size={18} tone={tone.open}>?</Label>}<Mark x={x(practice) - 22} y={130} anchor="end">practice</Mark>
      <path d={`M${x(-9)} 166H${x(12)}`} stroke={c.axis} strokeWidth="2" />{[-9, -4, 1, 6, 11].map(d => <g key={d}><path d={`M${x(d)} 162v8`} stroke={c.axis} strokeWidth="2" /><Label x={x(d)} y={188} size={13} mono weight={500} tone={c.muted} anchor={d === -9 ? 'start' : 'middle'}>{d < 1 ? '−' + (1 - d) : d}</Label></g>)}<Mark x={width / 2} y={208}>Working days before and after the start</Mark></>; }}</Drawing></PlotStage>
    <ControlGroup title="Preparation"><Slider name="Account requested before the start" min={0} max={10} value={requested} onChange={setRequested} format={days} /><Slider name="Account takes" min={1} max={10} value={takes} onChange={setTakes} format={days} /><Slider name="Practice on day" min={1} max={9} value={practice} onChange={setPractice} /><ChipToggle label="The guide link works" checked={linkWorks} onChange={setLinkWorks} /></ControlGroup>
    <Metrics items={[['Account ready', dayName(ready)], ['The practice can show', text[0].toUpperCase() + text.slice(1)], ['Latest day to ask for it', dayName(latest)]]} />
  </Lab>;
}
