import React, { useState } from 'react';
import { c, ChipToggle, Colleague, ControlGroup, Curve, days, Drawing, FigurePlot, Guide, Key, Lab, Label, Legend, Mark, Metrics, PlotStage, Slider, StagePair, Strip, Tick, tone, within } from './LabParts.jsx';
import { approvalsFor, catchUp, packetReady, upkeepChoice } from './models.js';

const personTone = { Ruth: tone.record, Leena: tone.record, Mara: tone.lead, Ivo: tone.archive, Nadia: tone.ops };

export function ApprovalLab() {
  const [change, setChange] = useState({ scope: false, contract: false, staff: false, live: true, versions: false });
  const set = key => value => setChange(current => ({ ...current, [key]: value }));
  const gates = approvalsFor(change);
  const needed = gates.filter(gate => gate.needed);
  return <Lab caption="The route follows the invented Alder charter. A raised bar is a person who must say yes, and one yes never replaces another. Every museum or company would draw this map from its own charter.">
    <PlotStage formula="Sol’s change, on its way to the gallery" status={needed.length ? `${needed.length} ${needed.length === 1 ? 'approval' : 'approvals'} needed` : 'bench work, inside Sol’s remit'}><Drawing height={212} maxWidth={620} label={needed.length ? `Approval needed from ${needed.map(({ name, what }) => `${name} for ${what}`).join(', ')}.` : 'No approval is needed for assigned bench work.'}>{width => { const step = (width - 74) / 5; const x = k => 62 + step * (k + 0.5); return <>
      <path d={`M10 150H${width - 10}`} stroke={tone.frame} strokeWidth="9" strokeOpacity=".4" /><Colleague x={30} y={122} tone={tone.good} s={0.9} /><Mark x={30} y={178}>Sol</Mark>
      {gates.map(({ name, needed: on }, k) => { const color = on ? personTone[name] : c.muted; return <g key={name} opacity={on ? 1 : 0.6}><Colleague x={x(k)} y={on ? 38 : 50} s={0.85} tone={color} dash={on ? undefined : '4 3'} /><Mark x={x(k)} y={on ? 72 : 84} color={on ? undefined : c.muted}>{name}</Mark>{on ? <path d={`M${x(k)} 82V166`} stroke={color} strokeWidth="6" /> : <path d={`M${x(k)} 166h${step * 0.55}`} stroke={color} strokeWidth="4" />}</g>; })}<Mark x={width - 12} y={196} anchor="end" color={c.muted}>towards the gallery</Mark></>; }}</Drawing></PlotStage>
    <ControlGroup title="What does the change do?"><ChipToggle label="Adds a second gallery" checked={change.scope} onChange={set('scope')} /><ChipToggle label="Needs extra staff time" checked={change.staff} onChange={set('staff')} /><ChipToggle label="Uses a new build" checked={change.versions} onChange={set('versions')} /><ChipToggle label="Changes a promised archive column" checked={change.contract} onChange={set('contract')} /><ChipToggle label="Goes live" checked={change.live} onChange={set('live')} /></ControlGroup>
    <Metrics items={needed.length ? needed.map(({ name, what }) => [name, what[0].toUpperCase() + what.slice(1)]) : [['Approvals', 'None for assigned bench work']]} />
  </Lab>;
}

const LIMIT = 15;
export function CatchUpLab() {
  const [backlog, setBacklog] = useState(200);
  const [sending, setSending] = useState(18);
  const [arriving, setArriving] = useState(1);
  const { net, minutes } = catchUp({ backlog, sending, arriving });
  const ok = minutes <= LIMIT;
  const max = 30;
  const left = m => Math.max(0, backlog - net * m);
  const points = Number.isFinite(minutes) && minutes < max ? [[0, backlog], [minutes, 0], [max, 0]] : [[0, backlog], [max, left(max)]];
  const text = Number.isFinite(minutes) ? minutes.toFixed(1) + ' min' : 'never';
  return <Lab caption="The model uses steady rates. A real recorder speeds up, stalls and tries again, so a calculated time tells you which case to test and cannot replace the test.">
    <PlotStage formula="Readings still waiting to be sent" status={ok ? `caught up after ${text}` : Number.isFinite(minutes) ? `needs ${text}: reopen` : 'the queue never clears'} tone={ok ? 'primary' : 'danger'}><Drawing height={266} maxWidth={620} label={`${backlog} readings wait. ${sending} go out and ${arriving} arrive each minute. Catching up takes ${text}. The limit is ${LIMIT} minutes.`}>{width => <FigurePlot x={52} y={38} w={width - 72} h={176} xDomain={[0, max]} yDomain={[0, 920]} xTicks={[0, 5, 10, 15, 20, 25, 30]} yTicks={[0, 300, 600, 900]} xLabel="Minutes since reconnecting" yLabel="Readings waiting">{(px, py) => <><path d={`M${points.map(([m, n]) => `${px(m)} ${py(n)}`).join('L')}L${px(points.at(-1)[0])} ${py(0)}L${px(0)} ${py(0)}Z`} fill={ok ? tone.good : tone.bad} fillOpacity=".14" /><Curve points={points} px={px} py={py} tone={ok ? tone.good : tone.bad} width={3} /><Guide d={`M${px(LIMIT)} ${py(920)}V${py(0)}`} tone={tone.gap} dash="7 4" width={2.8} /><circle cx={px(0)} cy={py(200)} r="6" fill={c.plot} stroke={tone.record} strokeWidth="2.4" /></>}</FigurePlot>}</Drawing><Key><Legend items={[['waiting', ok ? tone.good : tone.bad], ['15 min limit, dashed', tone.gap], ['ring: the 200 readings that were tested', tone.record]]} /></Key></PlotStage>
    <ControlGroup title="After the outage"><Slider name="Readings waiting" min={50} max={600} step={50} value={backlog} onChange={setBacklog} /><Slider name="Sent each minute" min={4} max={40} value={sending} onChange={setSending} /><Slider name="New readings each minute" min={0} max={12} value={arriving} onChange={setArriving} /></ControlGroup>
    <Metrics items={[['The queue changes by', `${net > 0 ? '−' : net < 0 ? '+' : ''}${Math.abs(net)} a minute`], ['Caught up after', text[0].toUpperCase() + text.slice(1)], ['Largest backlog inside the limit', net > 0 ? `${net * LIMIT} readings` : 'None']]} />
  </Lab>;
}

export function PacketLab() {
  const [versionDay, setVersionDay] = useState(2);
  const [replay, setReplay] = useState(2);
  const [rehearsal, setRehearsal] = useState(2);
  const [together, setTogether] = useState(false);
  const [booked, setBooked] = useState(7);
  const { replayEnd, rehearsalStart, rehearsalEnd, ready } = packetReady({ versionDay, replay, rehearsal, together });
  const slack = booked - ready;
  return <Lab caption="Days are working days from today. Day 7 on the scale means the end of the seventh working day. The gallery opens after that. The lab assumes that every check passes the first time. A failed check needs a new build, and the chain starts again from there.">
    <PlotStage formula="Is the evidence ready before the gallery opens?" status={slack >= 0 ? (slack ? `${days(slack)} to spare` : 'just in time') : `${days(-slack)} late`} tone={slack < 0 ? 'danger' : 'primary'}><Drawing height={234} maxWidth={620} label={`The importer version is confirmed on day ${versionDay}. The packet is complete after day ${ready}. The gallery opens after day ${booked}.`}>{width => { const x = d => 16 + d * (width - 32) / 18; const bar = (y, from, to, color, name) => <g><Mark x={within(x(from), 14, width - 150)} y={y - 7} anchor="start">{name}</Mark><Strip x={x(from)} y={y} w={Math.max(3, x(to) - x(from))} h={24} tone={color} /></g>; return <>
      <path d={`M${x(booked)} 26V54M${x(booked)} 76V104M${x(booked)} 126V176`} stroke={tone.gap} strokeWidth="3.2" />
      {bar(28, 0, versionDay, tone.archive, 'Ivo confirms the version')}{bar(78, versionDay, replayEnd, tone.good, 'Sol replays')}{bar(128, rehearsalStart, rehearsalEnd, tone.ops, 'Nadia rehearses')}
      {slack < 0 && <path d={`M${x(booked)} 164H${x(ready)}`} stroke={tone.bad} strokeWidth="7" />}
      <path d={`M${x(0)} 176H${x(18)}`} stroke={c.axis} strokeWidth="2" />{[0, 3, 6, 9, 12, 15, 18].map(d => <g key={d}><path d={`M${x(d)} 172v8`} stroke={c.axis} strokeWidth="2" /><Label x={x(d)} y={198} size={13} mono weight={500} tone={c.muted}>{d}</Label></g>)}<Mark x={width / 2} y={220}>Working days from today</Mark></>; }}</Drawing><Key><Legend items={[['the gallery opens', tone.gap], ...(slack < 0 ? [['late', tone.bad]] : [])]} /></Key></PlotStage>
    <ControlGroup title="The plan"><Slider name="Version confirmed after" min={0} max={8} value={versionDay} onChange={setVersionDay} format={days} /><Slider name="Replay takes" min={1} max={4} value={replay} onChange={setReplay} format={days} /><Slider name="Rehearsal takes" min={1} max={4} value={rehearsal} onChange={setRehearsal} format={days} /><Slider name="Gallery opens after day" min={3} max={16} value={booked} onChange={setBooked} /><ChipToggle label="Replay and rehearse in one shared slot" checked={together} onChange={setTogether} /></ControlGroup>
    <Metrics items={[['Packet complete after', `day ${ready}`], ['Latest day for the version', versionDay + slack >= 0 ? `day ${versionDay + slack}` : 'No day is early enough'], ['Before the gallery opens', slack >= 0 ? days(slack) + ' spare' : days(-slack) + ' short']]} />
  </Lab>;
}

export function UpkeepLab() {
  const [low, setLow] = useState(2);
  const [high, setHigh] = useState(5);
  const [branches, setBranches] = useState(6);
  const [upgrade, setUpgrade] = useState(40);
  const { even, verdict, low: a, high: b } = upkeepChoice({ branches, upgrade, low, high });
  const text = { adapter: 'both would keep the adapter', direct: 'both would upgrade', depends: 'the estimate decides it', tie: 'both designs cost the same', edge: 'one estimate makes it a tie' }[verdict];
  const hours = value => value + ' h';
  return <Lab caption="Hours are invented and cover one year of effort only. Archive safety, recovery and approval are separate conditions, and no saving can buy them off.">
    <PlotStage formula="Does the disagreement change the choice?" status={text} tone={verdict === 'depends' ? 'warning' : 'primary'}><Drawing height={256} maxWidth={620} label={`Sol expects ${low} and Ivo expects ${high} hours for each branch. With ${branches} branches the adapter costs ${a * branches} to ${b * branches} hours. The upgrade costs ${upgrade} hours.`}>{width => <FigurePlot x={50} y={38} w={width - 70} h={166} xDomain={[0, 12]} yDomain={[0, 125]} xTicks={[0, 3, 6, 9, 12]} yTicks={[0, 40, 80, 120]} xLabel="Branches that join in a year" yLabel="Hours in the year">{(px, py) => { const end = each => Math.min(12, 125 / each); return <><path d={`M${px(0)} ${py(0)}L${px(end(a))} ${py(a * end(a))}${end(b) < 12 && end(a) === 12 ? `L${px(12)} ${py(125)}` : ''}L${px(end(b))} ${py(b * end(b))}Z`} fill={tone.gap} fillOpacity=".12" /><Curve points={[[0, 0], [end(low), low * end(low)]]} px={px} py={py} tone={tone.good} width={2.8} /><Curve points={[[0, 0], [end(high), high * end(high)]]} px={px} py={py} tone={tone.archive} width={2.8} /><Guide d={`M${px(0)} ${py(upgrade)}H${px(12)}`} tone={tone.lead} dash="7 4" width={2.8} /><path d={`M${px(branches)} ${py(0)}V${py(125)}`} stroke={tone.record} strokeWidth="1.8" strokeOpacity=".6" />{[[low, tone.good], [high, tone.archive]].map(([each, color], k) => each * branches <= 125 && <circle key={k} cx={px(branches)} cy={py(each * branches)} r="6.5" fill={color} />)}</>; }}</FigurePlot>}</Drawing><Key><Legend items={[['adapter, Sol’s estimate', tone.good], ['adapter, Ivo’s estimate', tone.archive], ['direct upgrade, dashed', tone.lead], ['branches expected', tone.record]]} /></Key></PlotStage>
    <ControlGroup title="Two estimates"><Slider name="Sol: hours for each branch" min={1} max={10} value={low} onChange={setLow} format={hours} /><Slider name="Ivo: hours for each branch" min={1} max={10} value={high} onChange={setHigh} format={hours} /><Slider name="Branches in the year" min={1} max={12} value={branches} onChange={setBranches} /><Slider name="Direct upgrade, once" min={10} max={100} step={5} value={upgrade} onChange={setUpgrade} format={hours} /></ControlGroup>
    <Metrics items={[['By Sol’s estimate', hours(low * branches)], ['By Ivo’s estimate', hours(high * branches)], ['The choice tips at', `${Number(even.toFixed(1))} h a branch`]]} />
  </Lab>;
}
