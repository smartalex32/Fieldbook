import React, { useState } from 'react';
import {
  c, Cell, ControlGroup, Cross, Drawing, Head, integer, Label, LaneLab, LanePlayback, Lanes, lanesHeight, Note, Outcome, PlotStage, Pointer, Rule, Select, Slider, tone, useMoments,
} from './kit.jsx';
import { coapExchange, hopPresets, rankProtocols, requirements, resumePlan } from './models.js';

const passed = (at, now) => at !== null && at <= now + 1e-6;
const inSeconds = value => `${Number(value.toFixed(1))} s`;

export function RetransmissionLab() {
  const [initial, setInitial] = useState(2);
  const [wakesAt, setWakes] = useState(10);
  const run = coapExchange({ initial, wakesAt });
  const end = run.acknowledgedAt ?? run.giveUpAt;
  const clock = useMoments([...run.sends, end], { rate: 5, initial: run.sends[2] ?? end });
  const now = Math.min(clock.time, end);
  const over = passed(end, now);
  const sent = run.sends.filter(at => passed(at, now)).length;
  const domain = Math.max(20, Math.ceil(end / 10) * 10);
  const change = setter => value => { setter(value); clock.reset(); };
  return <LaneLab caption="Each message needs 0.5 s in either direction, and the sonde confirms at once. It hears nothing while it sleeps. The gateway sends at most five copies and doubles its wait each time.">
    <PlotStage formula={`first wait ${inSeconds(initial)}`} status={over ? run.heard === null ? 'Gave up' : `Heard copy ${run.heard + 1}` : 'Waiting'} tone={over ? run.heard === null ? 'danger' : 'success' : 'signal'}>
      <Drawing maxWidth={660} height={lanesHeight(2, { y: 38, gap: 84, foot: 34 }) + 88} label={`${inSeconds(now)}. ${sent} copies sent. ${over ? run.heard === null ? 'The gateway gave up.' : `The sonde heard copy ${run.heard + 1}.` : 'No confirmation yet.'}`}>
        {width => {
          const base = lanesHeight(2, { y: 38, gap: 84, foot: 34 });
          const w = (width - 16) / 5;
          return <>
            <Lanes x={78} w={width - 92} y={38} gap={84} foot={34} lanes={[{ name: 'Gateway' }, { name: 'Sonde', down: wakesAt > 0 ? [[0, Math.min(domain, wakesAt)]] : [] }]} domain={[0, domain]} ticks={[0, domain / 2, domain]} unit="seconds" now={now} cursor
              messages={[...run.sends.map((at, index) => ({ from: 0, to: 1, at, arrive: at + 0.5, tone: tone.message, lost: index !== run.heard })), ...(run.heard === null ? [] : [{ from: 1, to: 0, at: end - 0.5, arrive: end, tone: tone.ack }])]}>
              {(px, laneY) => wakesAt > 0 && <>
                {now < wakesAt && <path d={`M${px(now)} ${laneY(1)}H${px(Math.min(domain, wakesAt))}`} stroke={c.plot} strokeWidth="5" />}
                {now < wakesAt && <path d={`M${px(now)} ${laneY(1)}H${px(Math.min(domain, wakesAt))}`} stroke={tone.fault} strokeWidth="2" strokeDasharray="2 5" strokeOpacity=".45" />}
                {wakesAt < domain && <><path d={`M${px(wakesAt)} ${laneY(1) - 10}v20`} stroke={tone.ack} strokeWidth="2.4" /><Label x={px(wakesAt) + 6} y={laneY(1) + 22} anchor={wakesAt > domain * 0.8 ? 'end' : 'start'} size={13} tone={tone.ack}>wakes</Label></>}
              </>}
            </Lanes>
            {run.all.map((at, index) => {
              const [out, heard] = [index < sent, index === run.heard];
              const x = 8 + index * w;
              return <g key={index}><Cell x={x} y={base + 24} w={w - 4} h={34} mono tone={!out ? tone.machine : heard ? tone.ack : tone.fault} dash={out ? undefined : '3 4'} strong={heard && out}>{out ? inSeconds(at) : ''}</Cell>
                <Note x={x + (w - 4) / 2} y={base + 14}>{`copy ${index + 1}`}</Note><Label x={x + (w - 4) / 2} y={base + 78} size={13} tone={heard ? tone.ack : tone.fault}>{out ? heard ? 'heard' : 'missed' : ''}</Label></g>;
            })}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={{ ...clock, time: now }} readout={inSeconds(now)} />
    <ControlGroup title="The wait and the sleep">
      <Slider name="First wait" value={initial} min={2} max={3} step={0.1} format={inSeconds} onChange={change(setInitial)} />
      <Slider name="Sonde wakes after" value={wakesAt} min={0} max={60} step={1} format={value => `${value} s`} onChange={change(setWakes)} />
    </ControlGroup>
    <Outcome quiet={clock.playing} items={[['Copies sent', `${sent} of at most 5`], ['Current wait', over ? 'over' : inSeconds(initial * 2 ** (sent - 1))], ['Would give up at', inSeconds(run.giveUpAt)]]}>
      {!over ? `Copy ${sent} was sent at ${inSeconds(run.sends[sent - 1])}. ${sent === 5 ? `It was the last one. The gateway waits another ${inSeconds(initial * 2 ** 4)} for a confirmation.` : 'Without a confirmation the gateway waits and tries again.'}`
        : run.heard === null ? `The last copy left at ${inSeconds(run.all.at(-1))}, but the sonde woke at ${wakesAt} s. The gateway reports a failure after ${inSeconds(run.giveUpAt)}.`
          : run.heard === 0 ? 'The sonde was awake and heard the first copy.' : `The sonde heard copy ${run.heard + 1}, and the gateway stopped sending.`}
    </Outcome>
  </LaneLab>;
}

export function ResumeLab() {
  const [away, setAway] = useState(20);
  const [kept, setKept] = useState(40);
  const plan = resumePlan({ away, kept });
  const first = 60;
  return <LaneLab caption="The server creates one event a second, and the browser had seen everything up to event 80. The scale starts at event 60, so older events that the server still keeps are not shown.">
    <PlotStage formula="Last-Event-ID: 80" status={away === 0 ? 'Nothing missed' : plan.replay ? 'Resumes' : 'Needs a snapshot'} tone={plan.replay ? 'success' : 'danger'}>
      <Drawing maxWidth={640} height={236} label={`The server keeps events ${plan.oldest} to ${plan.newest}. The browser last saw 80. ${plan.replay ? `It gets ${plan.sent} events.` : `${plan.gone} events are gone, so it gets a snapshot as of event ${plan.newest}.`}`}>
        {width => {
          const px = value => 12 + (value - first) * (width - 24) / 112;
          const bar = (from, to, y, colour, solid) => to > from && <rect x={px(from)} y={y} width={px(to) - px(from)} height="32" fill={colour} fillOpacity={solid ? 0.22 : 0.05} stroke={colour} strokeWidth="1.8" strokeDasharray={solid ? undefined : '4 3'} />;
          const start = Math.max(first, plan.oldest);
          return <>
            <Head x={12} y={16}>Events kept by the server</Head>
            {bar(first, start, 28, tone.fault, false)}{bar(start, plan.newest + 1, 28, tone.stored, true)}
            {start - first > 24 && <Label x={px((first + start) / 2)} y={49} size={13} tone={tone.fault} halo="none">deleted</Label>}
            <Label x={px((start + plan.newest + 1) / 2)} y={49} size={13} halo="none">{px(plan.newest) - px(start) > 74 ? `${plan.oldest}–${plan.newest}` : ''}</Label>
            <Pointer x={px(81)} y={62} up length={18} tone={tone.limit} label="last seen: 80" />
            <Rule y={112} x2={width - 8} /><Head x={12} y={134}>Sent to the browser</Head>
            {plan.replay ? <>{bar(81, plan.newest + 1, 146, tone.message, true)}{away === 0 && <Note x={12} y={167} anchor="start">nothing, it is up to date</Note>}{away > 0 && <Label x={px(81)} y={198} anchor="start" size={13} tone={tone.message}>{away === 1 ? 'event 81' : `events 81 to ${plan.newest}`}</Label>}</>
              : <><Cell x={12} y={146} w={Math.min(230, width - 24)} h={32} tone={tone.stored} strong>{`snapshot as of ${plan.newest}`}</Cell><Label x={12} y={198} anchor="start" size={13} tone={tone.fault}>{plan.gone === 1 ? 'event 81 is gone' : `events 81 to ${plan.oldest - 1} are gone`}</Label></>}
            <Note x={12} y={226} anchor="start">{`then live from event ${plan.newest + 1}`}</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="The break and the memory">
      <Slider name="Browser away" value={away} min={0} max={90} format={value => value + ' s'} onChange={setAway} />
      <Slider name="Events kept" value={kept} min={10} max={100} step={10} onChange={setKept} />
    </ControlGroup>
    <Outcome items={[['Events missed', plan.missed], ['Oldest event kept', plan.oldest], ['Missing from the log', plan.gone]]}>
      {away === 0 ? 'The browser has seen every event.' : plan.replay ? `Event 81 is still kept, so the server sends the ${plan.sent} missed event${plan.sent === 1 ? '' : 's'} and carries on.`
        : 'The server cannot fill the gap. If it only sent what it still has, the browser would show a wrong history. It sends the complete current state first.'}
    </Outcome>
  </LaneLab>;
}

const needNames = {
  constrained: 'runs on a small device', offline: 'holds data while away', replay: 'replays history', fanout: 'many receivers', requestReply: 'request and reply',
  browser: 'reaches a browser', httpOnly: 'HTTPS callbacks only', brokerless: 'works without a broker', realtimeQos: 'deadlines between peers',
};
const shortNames = { 'RabbitMQ (AMQP 0-9-1)': 'RabbitMQ' };
const hopOptions = Object.entries(hopPresets).map(([id, [name]]) => [id, name]);
const extraOptions = [['none', 'Nothing more'], ...Object.entries(requirements)];

function Fit({ x, y, score }) {
  if (score === 0) return <Cross x={x} y={y} size={5} />;
  return <circle cx={x} cy={y} r="6" fill={score === 2 ? tone.ack : 'none'} stroke={score === 2 ? tone.ack : tone.limit} strokeWidth="2.4" />;
}

export function SelectionLab() {
  const [hop, setHop] = useState('dashboard');
  const [extra, setExtra] = useState('none');
  const needs = [...new Set([...hopPresets[hop][1], ...(extra === 'none' ? [] : [extra])])];
  const ranked = rankProtocols(needs, needs[0]);
  const left = ranked.filter(({ disqualified }) => !disqualified);
  const scores = needs.map(need => new Map(rankProtocols([need]).map(({ name, score }) => [name, score])));
  const top = 34 + needs.length * 20;
  return <LaneLab caption="The marks are this course’s judgement of typical use, not a measurement. A product can add what its protocol leaves out. A high score is a reason to look closer, not a decision.">
    <ControlGroup title="The connection">
      <Select name="Hop" value={hop} onChange={setHop} options={hopOptions} />
      <Select name="Also require" value={extra} onChange={setExtra} options={extraOptions} />
    </ControlGroup>
    <PlotStage formula={`${needs.length} requirements`} status={left.length ? `${left.length} of 15 left` : 'None left'} tone={left.length ? 'success' : 'danger'}>
      <Drawing maxWidth={560} height={top + 26 + ranked.length * 25 + 32} label={`Requirements: ${needs.map(need => needNames[need]).join(', ')}. Left: ${left.map(({ name, score, max }) => `${name} ${score} of ${max}`).join(', ') || 'none'}.`}>
        {width => {
          const at = index => needs.length === 1 ? 160 : 146 + index * (width - 146 - 62) / (needs.length - 1);
          return <>
            {needs.map((need, index) => <g key={need}><Label x={8} y={18 + index * 20} anchor="start" size={13} weight={700}>{index + 1}</Label><Note x={24} y={18 + index * 20} anchor="start">{needNames[need]}</Note></g>)}
            {needs.map((need, index) => <Label key={need} x={at(index)} y={top + 10} size={13} weight={700}>{index + 1}</Label>)}<Note x={width - 8} y={top + 10} anchor="end">score</Note>
            {ranked.map(({ name, score, disqualified }, row) => {
              const y = top + 32 + row * 25;
              return <g key={name}>{row === left.length && row > 0 && <path d={`M8 ${y - 13}H${width - 8}`} stroke={tone.limit} strokeWidth="1.8" strokeDasharray="5 4" />}
                <Label x={8} y={y + 5} anchor="start" size={13} weight={disqualified ? 500 : 700} tone={disqualified ? c.muted : c.ink}>{shortNames[name] ?? name}</Label>
                {needs.map((need, index) => <Fit key={need} x={at(index)} y={y} score={scores[index].get(name)} />)}
                <Label x={width - 8} y={y + 5} anchor="end" size={13} mono={!disqualified} tone={disqualified ? tone.fault : c.ink}>{disqualified ? 'out' : score}</Label></g>;
            })}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ul className="lane-notes">
      <li><b>Filled mark:</b> built in, 2 points. <b>Ring:</b> possible with an addition, 1 point. <b>Cross:</b> missing, and the candidate is out.</li>
      {left.slice(0, 3).map(({ name, caveat }) => <li key={name}><b>{name}:</b> {caveat}</li>)}
    </ul>
    <Outcome items={[['Candidates left', left.length], ['Highest score', left.length ? `${left[0].score} of ${left[0].max}` : 'none']]}>
      {left.length ? `${left.length === 1 ? 'One candidate meets' : `${integer(left.length)} candidates meet`} every requirement at least with an addition. ${left.length > 3 ? 'The list shows the notes of the first three.' : 'Read what each one still needs.'}`
        : 'No single candidate meets all of these. Split the hop with a gateway, or question one of the requirements.'}
    </Outcome>
  </LaneLab>;
}
