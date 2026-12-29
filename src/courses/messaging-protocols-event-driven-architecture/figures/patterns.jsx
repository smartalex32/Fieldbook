import React from 'react';
import {
  Arrow, Cell, Cross, Device, Head, Label, Lanes, Note, Pointer, Region, Rule, Slots, Tick, tone,
} from '../parts.jsx';

function OwnerAndCopy() {
  return <Lanes lanes={[{ name: 'Owner' }, { name: 'Dashboard' }]} x={82} w={304} y={42} gap={92} foot={36} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 34, arrive: 62, label: 'C9 approved', tone: tone.message, along: 0.4 }]}
    spans={[{ lane: 0, from: 0, to: 32, tone: tone.stored, label: 'version 8' }, { lane: 0, from: 33, to: 100, tone: tone.stored, label: 'version 9' }, { lane: 1, from: 0, to: 61, tone: tone.work, label: 'shows version 8' }, { lane: 1, from: 63, to: 100, tone: tone.work, label: 'version 9' }]}>
    {(px, laneY) => <><path d={`M${px(33)} ${laneY(1) + 22}H${px(62)}`} stroke={tone.limit} strokeWidth="3" /><Label x={px(47)} y={laneY(1) + 40} size={13} tone={tone.limit}>copy is behind</Label></>}
  </Lanes>;
}

function ProgressOnRecord() {
  const steps = [['Reserve a bracket', 'done', 'inventory'], ['Calibrate', 'failed', 'calibration'], ['Release the bracket', 'next', 'inventory']];
  return <>
    <Head y={16}>Commissioning station B12</Head>
    {steps.map(([name, state, owner], index) => { const y = 28 + index * 48; const colour = { done: tone.ack, failed: tone.fault, next: tone.limit }[state]; return <g key={name}><Cell x={8} y={y} w={196} h={34} tone={colour} dash={state === 'next' ? '4 3' : undefined}>{name}</Cell>{state === 'done' ? <Tick x={226} y={y + 17} /> : state === 'failed' ? <Cross x={226} y={y + 17} /> : <Arrow x1={246} y1={y + 17} x2={214} y2={y + 17} color={tone.limit} />}<Label x={258} y={y + 22} anchor="start" size={13} tone={colour}>{state}</Label><Note x={392} y={y + 22} anchor="end">{owner}</Note></g>; })}
  </>;
}

function CommitThenRelay() {
  return <>
    <Region x={8} y={18} w={148} h={118} label="one transaction" tone={tone.stored} dash="0" /><Cell x={20} y={40} w={124} h={32} tone={tone.stored} strong>level 1.6 → 1.5</Cell><Cell x={20} y={90} w={124} h={32} tone={tone.stored} strong>outbox: E18</Cell>
    <Arrow x1={158} y1={106} x2={182} y2={106} color={tone.message} /><Cell x={186} y={88} w={56} h={36} tone={tone.work}>relay</Cell><Arrow x1={244} y1={98} x2={284} y2={98} color={tone.message} /><Arrow x1={284} y1={116} x2={244} y2={116} color={tone.ack} /><Cell x={288} y={88} w={104} h={36} tone={tone.machine}>broker</Cell><Note x={264} y={138}>ok</Note>
    <Arrow x1={340} y1={126} x2={340} y2={160} color={tone.message} /><Region x={236} y={172} w={156} h={74} label="one transaction" tone={tone.stored} dash="0" /><Cell x={246} y={192} w={66} h={32} tone={tone.stored}>inbox</Cell><Cell x={316} y={192} w={66} h={32} tone={tone.stored}>effect</Cell>
    <Label x={8} y={196} anchor="start" size={13}>If the relay crashes before it</Label><Label x={8} y={213} anchor="start" size={13}>notes “ok”, E18 goes out again.</Label><Label x={8} y={230} anchor="start" size={13}>The inbox skips the repeat.</Label>
  </>;
}

function EitherOrderBreaks() {
  const row = (y, title, first, second, result) => <g key={title}><Head y={y}>{title}</Head><Cell x={8} y={y + 12} w={96} h={34} tone={tone.stored} strong>{first}</Cell><Arrow x1={106} y1={y + 29} x2={128} y2={y + 29} color={tone.machine} /><Cross x={141} y={y + 29} /><Cell x={158} y={y + 12} w={96} h={34} tone={tone.machine} dash="4 3">{second}</Cell>{result.map((line, index) => <Label key={line} x={266} y={y + 25 + index * 17} anchor="start" size={13} tone={tone.fault}>{line}</Label>)}</g>;
  return <>{row(16, 'Database first', 'save 1.5', 'publish E18', ['changed, and', 'nobody knows'])}<Rule y={78} />{row(100, 'Broker first', 'publish E18', 'save 1.5', ['announced, but', 'never changed'])}</>;
}

function TwoWaysToRead() {
  return <>
    <Head y={16}>Polling: ask the table again and again</Head><Slots x={8} y={36} w={52} h={30} items={[{ label: 'E16', tone: tone.machine }, { label: 'E17', tone: tone.machine }, { label: 'E18', strong: true }]} tone={tone.stored} mono /><Arrow x1={300} y1={46} x2={172} y2={46} color={tone.message} /><Arrow x1={172} y1={60} x2={300} y2={60} color={tone.ack} /><Label x={236} y={39} size={13}>unsent?</Label><Label x={236} y={78} size={13}>E18</Label><Cell x={306} y={36} w={86} h={30} tone={tone.work}>relay</Cell>
    <Rule y={92} /><Head y={114}>Change data capture: follow the database’s log</Head><Slots x={8} y={128} w={52} h={30} items={['+row', '±1.5', { label: '+E18', strong: true }]} tone={tone.stored} mono /><Arrow x1={168} y1={143} x2={300} y2={143} color={tone.message} /><Label x={236} y={135} size={13}>each change</Label><Cell x={306} y={128} w={86} h={30} tone={tone.work}>relay</Cell>
  </>;
}

const events = [['10', 'Approved +0.02'], ['11', 'Approved +0.03'], ['12', 'Revoked']];
function FoldTheEvents() {
  return <>
    <Head y={16}>Stored events</Head><Head x={250} y={16}>State after it</Head>
    {events.map(([version, name], index) => { const y = 28 + index * 46; const state = ['+0.02 m', '+0.03 m', 'uncalibrated'][index]; return <g key={version}><Cell x={8} y={y} w={34} h={32} tone={index ? tone.stored : tone.machine} dash={index ? undefined : '4 3'} mono>{version}</Cell><Cell x={42} y={y} w={138} h={32} tone={index ? tone.stored : tone.machine} dash={index ? undefined : '4 3'}>{name}</Cell><Arrow x1={184} y1={y + 16} x2={244} y2={y + 16} color={tone.machine} /><Cell x={250} y={y} w={110} h={32} tone={index === 2 ? tone.limit : tone.work} strong={index === 2}>{state}</Cell></g>; })}
    <path d="M366 30v28" stroke={tone.ack} strokeWidth="3" /><Label x={368} y={182} anchor="end" size={13} tone={tone.ack}>snapshot at 10: +0.02 m</Label><path d="M366 44h14v130h-8" fill="none" stroke={tone.ack} strokeWidth="1.8" /><Note x={8} y={182} anchor="start">1 to 10 are not read again</Note>
  </>;
}

function ViewIsBehind() {
  return <>
    <Slots x={96} y={50} w={48} h={32} items={['8', '9', '10', '11', '12']} tone={tone.stored} mono /><Label x={88} y={71} anchor="end" size={13} weight={700}>Events</Label>
    <Pointer x={312} y={46} length={16} tone={tone.message} label="written" /><Pointer x={216} y={88} up length={22} tone={tone.work} label="view has read" />
    <Rule y={142} /><Cell x={8} y={156} w={186} h={34} tone={tone.fault}>“+0.02 m”</Cell><Cell x={206} y={156} w={186} h={34} tone={tone.ack}>“+0.02 m, 2 behind”</Cell><Note x={101} y={210}>looks current</Note><Note x={299} y={210}>says how old it is</Note>
  </>;
}

function StaleWriterRefused() {
  return <Lanes lanes={[{ name: 'Ana' }, { name: 'Store' }, { name: 'Ben' }]} x={56} w={330} y={34} gap={74} foot={22} domain={[0, 100]}
    messages={[{ from: 1, to: 0, at: 4, arrive: 12, label: 'version 10', tone: tone.ack, along: 0.5 }, { from: 1, to: 2, at: 4, arrive: 12, label: 'version 10', tone: tone.ack, along: 0.5 }, { from: 0, to: 1, at: 40, arrive: 50, label: 'after 10: approve', tone: tone.message, along: 0.35 }, { from: 2, to: 1, at: 62, arrive: 72, label: 'after 10: revoke', tone: tone.message, along: 0.3 }]}
    events={[{ lane: 1, at: 50, label: '11', tone: tone.stored, below: true, dx: -8 }, { lane: 1, at: 72, label: 'refused: it is at 11', tone: tone.fault, anchor: 'middle', dx: 8 }]} />;
}

function PublishingIsNotSourcing() {
  return <>
    <Head y={16}>Events as news</Head><Device kind="database" x={50} y={54} tone={tone.stored} label="truth:" sub="uncalibrated" size={13} /><Arrow x1={76} y1={62} x2={118} y2={62} color={tone.message} /><Slots x={124} y={48} w={30} h={28} items={['11', '12']} tone={tone.message} mono /><Label x={200} y={58} anchor="start" size={13}>Deleting old events is fine.</Label><Note x={200} y={76} anchor="start">The database still knows.</Note>
    <Rule y={114} /><Head y={136}>Events as the source</Head><Slots x={20} y={150} w={30} h={28} items={['1', '…', '11', '12']} tone={tone.stored} strong mono /><Note x={80} y={198}>truth</Note><Arrow x1={144} y1={164} x2={178} y2={164} color={tone.message} /><Label x={200} y={160} anchor="start" size={13} tone={tone.fault}>Deleting them destroys the</Label><Label x={200} y={177} anchor="start" size={13} tone={tone.fault}>state. There is no other copy.</Label>
  </>;
}

function CommissionStation() {
  return <Lanes lanes={[{ name: 'Manager' }, { name: 'Inventory' }, { name: 'Calibration' }]} x={84} w={302} y={34} gap={76} foot={34} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 4, arrive: 11, label: 'reserve', tone: tone.message, along: 0.4 }, { from: 1, to: 0, at: 25, arrive: 32, tone: tone.ack }, { from: 0, to: 2, at: 38, arrive: 48, label: 'calibrate', tone: tone.message, along: 0.25 }, { from: 2, to: 0, at: 58, arrive: 68, label: 'failed', tone: tone.fault, along: 0.72 }, { from: 0, to: 1, at: 76, arrive: 83, label: 'release', tone: tone.limit, along: 0.4 }]}
    events={[{ lane: 1, at: 14, label: 'bracket held', tone: tone.ack, below: true, dx: 14 }, { lane: 1, at: 86, label: 'free again', tone: tone.limit, below: true }]}>
    {(px, laneY) => <Note x={px(50)} y={laneY(2) + 28}>The release is a new action, not an undo.</Note>}
  </Lanes>;
}

function DanceOrConductor() {
  const names = ['stock', 'test', 'publish'];
  return <>
    <Head y={16}>Choreography: each one reacts to the last event</Head>
    {names.map((name, index) => <g key={name}><Cell x={16 + index * 136} y={32} w={92} h={34} tone={tone.work}>{name}</Cell>{index < 2 && <><Arrow x1={110 + index * 136} y1={49} x2={148 + index * 136} y2={49} color={tone.message} /><Note x={130 + index * 136} y={84}>{['reserved', 'tested'][index]}</Note></>}</g>)}
    <Rule y={100} /><Head y={122}>Orchestration: one manager gives the orders</Head><Cell x={118} y={134} w={164} h={34} tone={tone.stored} strong>manager: step 2 of 3</Cell>
    {names.map((name, index) => <g key={name}><Arrow x1={160 + index * 40} y1={170} x2={62 + index * 136} y2={204} color={index === 1 ? tone.message : tone.machine} width={index === 1 ? 2.8 : 1.8} /><Cell x={16 + index * 136} y={208} w={92} h={34} tone={tone.work}>{name}</Cell></g>)}
  </>;
}

function CannotUnsend() {
  return <Lanes lanes={[{ name: 'Workflow' }, { name: 'Public' }]} x={76} w={310} y={40} gap={82} foot={36} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 8, arrive: 16, label: '“flood warning”', tone: tone.message, along: 0.4 }, { from: 0, to: 1, at: 62, arrive: 70, label: '“correction”', tone: tone.limit, along: 0.4 }]}
    events={[{ lane: 0, at: 48, label: 'later step fails', tone: tone.fault }, { lane: 1, at: 16, label: 'read it', tone: tone.work, below: true }, { lane: 1, at: 70, label: 'read both', tone: tone.work, below: true }]} />;
}

const measured = [[2, 1.2], [5, 1.5], [8, 1.8]];
function OneWindow() {
  const px = minute => 34 + minute * 17;
  const py = level => 150 - (level - 1) * 100;
  return <>
    <rect x={px(0)} y="28" width={px(10) - px(0)} height="122" fill={tone.work} fillOpacity=".08" stroke={tone.work} strokeWidth="1.6" /><Label x={px(5)} y={20} size={13} tone={tone.work}>window (10:00, 10:10]</Label>
    <path d={`M${px(0)} 150H${px(20)}`} stroke={tone.machine} strokeWidth="1.6" />{[0, 5, 10, 15, 20].map(minute => <Note key={minute} x={px(minute)} y={170} mono>{`10:${String(minute).padStart(2, '0')}`}</Note>)}
    {[...measured, [12, 2]].map(([minute, level], index) => <g key={minute}><path d={`M${px(minute)} 150V${py(level)}`} stroke={index < 3 ? tone.message : tone.machine} strokeWidth="2" /><circle cx={px(minute)} cy={py(level)} r="5" fill={index < 3 ? tone.message : tone.machine} /><Label x={px(minute)} y={py(level) - 10} size={13} mono>{level.toFixed(1)}</Label></g>)}
    <path d={`M${px(0)} ${py(1.5)}H${px(10)}`} stroke={tone.ack} strokeWidth="2.2" strokeDasharray="6 4" /><Label x={px(13)} y={py(1.5) + 5} anchor="start" size={13} tone={tone.ack}>mean 1.5 m</Label>
    <Note x={px(10)} y={192}>time of measuring; 2.0 m belongs to the next window</Note>
  </>;
}

function WaitForPartner() {
  return <>
    <Label x={86} y={18} size={13} weight={700}>Forecasts waiting</Label><Label x={314} y={18} size={13} weight={700}>Observations arriving</Label>
    {[['07, 16:00', 2.3, 'match'], ['12, 16:00', 1.7, 'open'], ['07, 10:00', 1.6, 'old']].map(([key, value, state], index) => { const y = 30 + index * 44; return <g key={key}><Cell x={8} y={y} w={104} h={32} tone={state === 'old' ? tone.limit : tone.stored} dash={state === 'old' ? '4 3' : undefined}>{key}</Cell><Cell x={112} y={y} w={52} h={32} mono tone={state === 'old' ? tone.limit : tone.stored} dash={state === 'old' ? '4 3' : undefined}>{value}</Cell>{state === 'old' && <Label x={174} y={y + 21} anchor="start" size={13} tone={tone.limit}>too old, forget it</Label>}{state === 'open' && <Note x={174} y={y + 21} anchor="start">still waiting</Note>}</g>; })}
    <Cell x={236} y={30} w={104} h={32} tone={tone.message}>07, 16:00</Cell><Cell x={340} y={30} w={52} h={32} tone={tone.message} mono>2.1</Cell><Arrow x1={232} y1={46} x2={170} y2={46} color={tone.ack} />
    <Cell x={90} y={170} w={220} h={34} tone={tone.ack} strong>07, 16:00: 0.2 m too high</Cell>
  </>;
}

function StateAndPosition() {
  const row = (y, title, position, state, after, bad) => <g key={title}><Head y={y}>{title}</Head><Cell x={8} y={y + 12} w={98} h={34} tone={tone.stored}>{position}</Cell><Cell x={110} y={y + 12} w={98} h={34} tone={bad ? tone.fault : tone.stored}>{state}</Cell><Arrow x1={212} y1={y + 29} x2={244} y2={y + 29} color={tone.message} /><Label x={252} y={y + 34} anchor="start" size={13} tone={bad ? tone.fault : tone.ack}>{after}</Label></g>;
  return <>{row(16, 'Saved together', 'next is 4', 'sum of 0–3', 'goes on correctly', false)}<Rule y={78} />{row(100, 'Saved separately, crash in between', 'next is 3', 'sum of 0–3', 'adds record 3 twice', true)}</>;
}

export default {
  'patterns-orientation': [188, OwnerAndCopy], 'progress-on-record': [170, ProgressOnRecord],
  'outbox-and-inbox': [254, CommitThenRelay], 'either-order-breaks': [158, EitherOrderBreaks], 'two-ways-to-read': [172, TwoWaysToRead],
  'event-sourcing-and-cqrs': [192, FoldTheEvents], 'view-is-behind': [218, ViewIsBehind], 'stale-writer-refused': [210, StaleWriterRefused], 'publishing-is-not-sourcing': [206, PublishingIsNotSourcing],
  'sagas-and-workflows': [224, CommissionStation], 'dance-or-conductor': [250, DanceOrConductor], 'cannot-unsend': [164, CannotUnsend],
  'stream-processing': [202, OneWindow], 'wait-for-partner': [212, WaitForPartner], 'state-and-position': [158, StateAndPosition],
};
