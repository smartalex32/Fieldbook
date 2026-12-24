import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Drawing, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Page, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { boardEvents, deliverEvents } from './models.js';

function EventDrawing({ result, moment, compares }) {
  const status = revision => revision ? 'passed at rev ' + revision : 'waiting for test';
  const short = revision => revision ? 'passed rev ' + revision : 'waits for test';
  return <Drawing height={318} maxWidth={560} label={`T3 ${status(result.t3)}. T4 ${status(result.t4)}. ${result.requests} review requests sent.`}>
    {width => {
      const narrow = width < 340;
      const eventWidth = narrow ? 84 : 96;
      const boardWidth = narrow ? 108 : 124;
      const right = width - boardWidth - 4;
      const centre = 4 + eventWidth / 2;
      const task = (name, revision, y) => {
        const wrong = revision && revision !== 8;
        const colour = wrong ? tone.stop : revision ? tone.proof : tone.limit;
        return <Page x={right} y={y} w={boardWidth} h={52} tone={colour} strong={Boolean(revision)} title={`${name}, rev 8`} lines={[(narrow ? short : status)(revision)]} />;
      };
      return <>
        <Label x={4} y={14} anchor="start" size={13} weight={700}>Events, as they arrive</Label><Label x={width - 4} y={14} anchor="end" size={13} weight={700}>Board</Label>
        {boardEvents.map((event, index) => {
          const y = 26 + index * 48;
          const entry = result.log[index];
          const accepted = entry?.verdict === 'accepted';
          const colour = !entry ? c.axis : accepted ? entry.revision === 8 && index === 1 ? tone.proof : tone.stop : tone.code;
          return <g key={index}>
            <Cell x={4} y={y} w={eventWidth} h={36} tone={colour} dash={entry ? undefined : '4 3'} strong={index === moment - 1} />
            <Label x={centre} y={y + 15} size={13} halo="none">{event.id} · T3</Label><Label x={centre} y={y + 31} size={13} weight={500} halo="none">revision {event.revision}</Label>
            {entry && (accepted ? <Arrow x1={eventWidth + 8} y1={y + 18} x2={right - 4} y2={44 + index * 12} color={colour} width={2.4} />
              : <><Wire d={`M${eventWidth + 8} ${y + 18}h12`} tone={tone.code} width={2.4} /><Cross x={eventWidth + 30} y={y + 18} size={5} tone={c.muted} /></>)}
          </g>;
        })}
        {task('T3', result.t3, 26)}{task('T4', result.t4, 104)}
        <Label x={4} y={196} anchor="start" size={13} weight={700}>Result store</Label>
        <Cell x={4} y={206} w={eventWidth} h={36} tone={tone.saved} strong /><Label x={centre} y={221} size={13} halo="none">T4 passed</Label><Label x={centre} y={237} size={13} weight={500} halo="none">revision 8</Label>
        <Label x={eventWidth + 12} y={229} anchor="start" size={13} tone={tone.stop}>{result.repaired ? '' : 'its event was lost'}</Label>
        {result.repaired && <Arrow x1={eventWidth + 8} y1={222} x2={right + 10} y2={160} color={tone.saved} width={3} />}
        {moment === 4 && !compares && <Label x={right + boardWidth / 2} y={176} size={13} tone={tone.limit}>nobody looks</Label>}
        <Label x={4} y={274} anchor="start" size={13} weight={700}>Review requests sent</Label>
        {Array.from({ length: result.requests }, (_, index) => <Cell key={index} x={4 + index * 40} y={284} w={34} h={26} tone={tone.first} strong>{index + 1}</Cell>)}
        {!result.requests && <Label x={4} y={302} anchor="start" size={13} tone={c.muted}>none yet</Label>}
      </>;
    }}
  </Drawing>;
}

function explain({ guarded, compares, moment }) {
  if (moment === 1) return guarded ? 'E12 reports a pass for revision 6. The board reviews revision 8, so the event is kept but changes nothing.'
    : 'E12 is about revision 6, yet T3 is now marked as passed. Nobody has tested revision 8.';
  if (moment === 2) return guarded ? 'E17 matches the task and the revision. T3 moves on and one review request goes out.'
    : 'E17 is the right event, but the old one was already accepted. A second review request goes out.';
  if (moment === 3) return guarded ? 'E17 arrives again. Its number is known, so nothing happens a second time.'
    : 'E17 arrives again and is treated as news. The reviewer is asked a third time.';
  return compares ? 'The regular comparison finds a stored pass for T4 at revision 8. T4 moves on without its event.'
    : 'T4 still waits, although its result is in the store. No message will ever arrive to move it.';
}

export default function EventLab() {
  const [moment, setMoment] = useState(2);
  const [guarded, setGuarded] = useState(true);
  const [compares, setCompares] = useState(true);
  const result = deliverEvents({ guarded, compares, moment });
  const needed = Number(result.t3 === 8) + Number(result.t4 === 8);
  return <Bench>
    <PlotStage formula="T3 and T4 need a pass at revision 8" status={result.requests > needed ? 'Too many requests' : moment === 4 && !compares ? 'T4 is stuck' : moment === 4 ? 'Both tasks moved on' : 'No needless requests'} tone={result.requests > needed ? 'danger' : moment === 4 && !compares ? 'signal' : 'success'}>
      <EventDrawing result={result} moment={moment} compares={compares} />
    </PlotStage>
    <ControlGroup title="What happens">
      <Slider name="Moment" min={1} max={4} value={moment} format={value => value + ' of 4'} onChange={setMoment} />
      <ChipToggle label="Check number and revision" checked={guarded} onChange={setGuarded} />
      {moment === 4 && <ChipToggle label="Compare with the store" checked={compares} onChange={setCompares} />}
    </ControlGroup>
    <Result items={[['Review requests needed', needed], ['Review requests sent', result.requests], ['Tasks passed at rev 8', `${needed} of 2`]]}>{explain({ guarded, compares, moment })}</Result>
    <p className="lab-caption">Three events arrive at moments 1 to 3. At moment 4 the workflow makes its regular comparison between the board and the store.</p>
  </Bench>;
}
