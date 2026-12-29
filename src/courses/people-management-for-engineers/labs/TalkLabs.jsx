import React, { useState } from 'react';
import { Arrow, c, ChipToggle, Colleague, ControlGroup, Drawing, Key, Lab, Label, Legend, Link, Lock, Mark, Metrics, PlotStage, Select, Sheet, Slider, Tick, tone, within } from './LabParts.jsx';
import { firstHelp, nextTalk } from './models.js';

const help = {
  access: ['open the door first', 'Mira finds the approver'], show: ['show it once', 'then let Jules try'], tell: ['say the rule', 'and why it is there'], ask: ['ask, then wait', 'Jules chooses a way'],
};
export function HelpLab() {
  const [blocked, setBlocked] = useState(false);
  const [fixedRule, setFixedRule] = useState(false);
  const [seen, setSeen] = useState(false);
  const kind = firstHelp({ blocked, fixedRule, seen });
  const stops = [['access', blocked, 'locked out?'], ['tell', fixedRule, 'fixed rule?'], ['show', !seen, 'never seen it?'], ['ask', true, 'can choose']];
  const at = stops.findIndex(([name]) => name === kind);
  return <Lab caption="Read the four questions in order. The first one that applies decides where to start. The later kinds of help still matter, but only after that.">
    <PlotStage formula="Where should Mira start?" status={help[kind][0]}><Drawing height={250} maxWidth={620} label={`Start here: ${help[kind].join(', ')}.`}>{width => { const x = k => width * (k * 2 + 1) / 8; return <>
      <path d={`M${x(0)} 60H${x(3)}`} stroke={tone.frame} strokeWidth="2" strokeDasharray="4 4" /><path d={`M${x(0)} 60H${x(at)}`} stroke={tone.manager} strokeWidth="3.4" />{stops.map(([name, , text], k) => { const on = k === at; const passed = k < at; const color = on ? tone.manager : c.muted; return <g key={name}><circle cx={x(k)} cy="60" r="20" fill={c.plot} /><circle cx={x(k)} cy="60" r="20" fill={color} fillOpacity={on ? 0.28 : 0.04} stroke={color} strokeWidth={on ? 3 : 1.6} strokeDasharray={k > at ? '4 3' : undefined} />{name === 'access' && <Lock x={x(k)} y={68} color={color} />}{name === 'tell' && <path d={`M${x(k) - 9} 53h14l6 7-6 7h-14Z`} fill="none" stroke={color} strokeWidth="2" />}{name === 'show' && <path d={`M${x(k) - 10} 60q10 -11 20 0q-10 11 -20 0m10 -3.4v6.8`} fill="none" stroke={color} strokeWidth="2" />}{name === 'ask' && <Label x={x(k)} y={67} size={19} tone={color}>?</Label>}
        <Mark x={within(x(k), 46, width - 40)} y={k % 2 ? 26 : 106} color={on ? undefined : c.muted}>{text}</Mark>{passed && <Mark x={x(k)} y={k % 2 ? 98 : 32} color={c.muted}>no</Mark>}</g>; })}
      <Colleague x={width / 2 - 70} y={156} tone={tone.manager} name="Mira" /><Colleague x={width / 2 + 70} y={156} tone={tone.team} name="Jules" /><Arrow x1={width / 2 - 46} y1={156} x2={width / 2 + 46} y2={156} color={tone.manager} dashed={kind === 'ask' ? '5 4' : undefined} /><Mark x={width / 2} y={220}>{help[kind][0]}</Mark><Mark x={width / 2} y={240} color={c.muted}>{help[kind][1]}</Mark></>; }}</Drawing></PlotStage>
    <ControlGroup title="The task and the person"><ChipToggle label="The tool is locked" checked={blocked} onChange={setBlocked} /><ChipToggle label="An approved rule fixes the step" checked={fixedRule} onChange={setFixedRule} /><ChipToggle label="Jules has seen it done" checked={seen} onChange={setSeen} /></ControlGroup>
  </Lab>;
}

const gaps = [['5', 'Every week'], ['10', 'Every two weeks'], ['20', 'Every four weeks']];
export function CadenceLab() {
  const [gap, setGap] = useState('10');
  const [day, setDay] = useState(2);
  const [needed, setNeeded] = useState(3);
  const [early, setEarly] = useState(false);
  const every = Number(gap);
  const { meeting, talk, wait, deadline, late } = nextTalk({ gap: every, day, needed, early });
  const show = value => value + (value === 1 ? ' day' : ' days');
  return <Lab caption="Tall marks are the regular meetings. The bar runs from the day the problem comes up to the day somebody talks about it. Meeting more often shortens the longest wait. An agreed early route removes it.">
    <PlotStage formula="When does the problem get a hearing?" status={late ? `${show(talk - deadline)} too late` : wait ? `in time, after ${show(wait)}` : 'the same day'} tone={late ? 'danger' : 'primary'}><Drawing height={190} maxWidth={620} label={`The problem comes up on day ${day} and must be handled by day ${deadline}. It is discussed on day ${talk}.`}>{width => { const x = d => 22 + d * (width - 44) / 30; return <>
      <path d={`M${x(0)} 110H${x(30)}`} stroke={c.axis} strokeWidth="2" />{Array.from({ length: Math.floor(30 / every) + 1 }, (_, k) => k * every).map(d => <g key={d}><path d={`M${x(d)} 66V110`} stroke={tone.manager} strokeWidth="3" /><circle cx={x(d)} cy="58" r="8" fill={tone.manager} fillOpacity={d === talk ? 0.6 : 0.15} stroke={tone.manager} strokeWidth="1.8" /></g>)}{[0, 5, 10, 15, 20, 25, 30].map(d => <g key={d}><path d={`M${x(d)} 106v8`} stroke={c.axis} strokeWidth="2" /><Label x={x(d)} y={132} size={13} mono weight={500} tone={c.muted}>{d}</Label></g>)}
      <rect x={x(day)} y="86" width={x(talk) - x(day)} height="16" fill={late ? tone.short : tone.team} fillOpacity=".4" stroke={late ? tone.short : tone.team} strokeWidth="1.6" /><circle cx={x(day)} cy="94" r="7" fill={tone.open} /><path d={`M${x(deadline)} 30V110`} stroke={tone.open} strokeWidth="2.6" strokeDasharray="6 4" /><Mark x={x(deadline) + (deadline > 18 ? -6 : 6)} y={36} anchor={deadline > 18 ? 'end' : 'start'} color={tone.open}>needed by</Mark><Mark x={width / 2} y={156}>Working day</Mark><Mark x={width / 2} y={178} color={c.muted}>{early && meeting > day ? 'they talk at once and keep the meeting' : wait === 0 ? 'the meeting is that same day' : `it waits for the meeting on day ${meeting}`}</Mark></>; }}</Drawing><Key><Legend items={[['regular meeting', tone.manager], ['problem and deadline', tone.open], [late ? 'waiting, too long' : 'waiting', late ? tone.short : tone.team]]} /></Key></PlotStage>
    <ControlGroup title="The agreement"><Select name="Regular meeting" value={gap} options={gaps} onChange={setGap} /><Slider name="Problem comes up on day" min={1} max={20} value={day} onChange={setDay} /><Slider name="Needs an answer within" min={0} max={10} value={needed} onChange={setNeeded} format={show} /><ChipToggle label="Urgent topics may come early" checked={early} onChange={setEarly} /></ControlGroup>
    <Metrics items={[['Wait for a hearing', show(wait)], ['Longest possible wait', early ? show(0) : show(every - 1)], ['Regular meetings in 20 days', 20 / every]]} />
  </Lab>;
}
