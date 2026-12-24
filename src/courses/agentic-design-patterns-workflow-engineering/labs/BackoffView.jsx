import React, { useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Cell, tone } from '../parts.jsx';
import { plural, Result } from './bench.jsx';
import { callSeconds, retrySchedule } from './models.js';

const maxSeconds = 32;
const longestWait = 16;

function ScheduleDrawing({ schedule, cap, deadline }) {
  const { calls, waits, sent } = schedule;
  const label = calls.map(({ start, end, sent }, index) => `Call ${index + 1} from ${start} to ${end} s${sent ? '' : ', not sent'}`).join('. ');
  return <Drawing height={290} maxWidth={600} label={`${label}. Deadline ${deadline} s. Cap ${cap} s.`}>
    {width => {
      const px = second => 10 + second * (width - 24) / maxSeconds;
      const wx = second => 56 + second * (width - 134) / longestWait;
      const limit = px(deadline);
      return <>
        <Label x={limit + (deadline > maxSeconds / 2 ? 6 : -6)} y={16} anchor={deadline > maxSeconds / 2 ? 'end' : 'start'} size={13}>deadline {deadline} s</Label>
        {/* Behind the calls, so that it never strikes through a number. */}
        <path d={`M${limit} 22V104`} stroke={c.ink} strokeWidth="2.6" />
        {calls.map(({ start, sent: inTime }, index) => <Cell key={index} x={px(start)} y={34} w={px(callSeconds) - px(0)} h={34} tone={inTime ? tone.first : tone.stop} strong={inTime} dash={inTime ? undefined : '4 3'}>{index + 1}</Cell>)}
        {waits.map(({ length }, index) => {
          const from = calls[index].end;
          const used = index < sent - 1;
          return <g key={index}>
            <path d={`M${px(from) + 1} 51H${px(from + length) - 1}`} stroke={used ? tone.limit : c.axis} strokeWidth="6" strokeDasharray={used ? undefined : '2 3'} />
            <Label x={px(from + length / 2)} y={86} size={13} tone={used ? tone.limit : c.muted}>{length}</Label>
          </g>;
        })}
        <path d={`M${px(0)} 104H${px(maxSeconds)}`} stroke={c.axis} strokeWidth="1.6" />
        {[0, 8, 16, 24, 32].map(second => <g key={second}><path d={`M${px(second)} 104v6`} stroke={c.axis} /><Label x={px(second)} y={125} size={13} mono tone={c.muted}>{second}</Label></g>)}
        <Label x={px(16)} y={143} size={13} tone={c.muted}>seconds</Label>
        <Label x={4} y={172} anchor="start" size={13} weight={700}>Each wait doubles, up to the cap</Label>
        {waits.map(({ doubled, length }, index) => {
          const y = 204 + index * 30;
          return <g key={index}>
            <Label x={4} y={y + 14} anchor="start" size={13}>wait {index + 1}</Label>
            {doubled > length && <rect x={wx(0)} y={y} width={wx(doubled) - wx(0)} height="20" rx="2" fill="none" stroke={c.axis} strokeDasharray="4 3" />}
            <rect x={wx(0)} y={y} width={wx(length) - wx(0)} height="20" rx="2" fill={tone.limit} fillOpacity=".35" stroke={tone.limit} strokeWidth="1.6" />
            <Label x={width - 4} y={y + 14} anchor="end" size={13} tone={tone.limit}>{doubled > length ? `${doubled} → ${length} s` : `${length} s`}</Label>
          </g>;
        })}
        <path d={`M${wx(cap)} 198V288`} stroke={c.ink} strokeWidth="2.2" strokeDasharray="6 4" /><Label x={wx(cap)} y={193} size={13}>cap {cap} s</Label>
      </>;
    }}
  </Drawing>;
}

function explain({ sent, calls, waits, stopsAt, needs }, deadline) {
  if (sent === calls.length) return needs === deadline ? `All four calls fit. The last one ends exactly at the deadline.`
    : `All four calls fit. The last one ends at ${needs} s, ${deadline - needs} s before the deadline.`;
  return `After call ${sent}, a wait of ${waits[sent - 1].length} s and another call would end at ${calls[sent].end} s, after the deadline. The worker stops at ${stopsAt} s and reports the failure.`;
}

export default function BackoffView() {
  const [firstWait, setFirst] = useState(2);
  const [cap, setCap] = useState(5);
  const [deadline, setDeadline] = useState(20);
  const schedule = retrySchedule({ firstWait, cap, deadline });
  const { sent, stopsAt, needs } = schedule;
  return <>
    <PlotStage formula="a wait must leave time for its call" status={sent === 4 ? 'All four calls fit' : `Stops after ${plural(sent, 'call')}`} tone={sent === 4 ? 'success' : 'signal'}>
      <ScheduleDrawing schedule={schedule} cap={cap} deadline={deadline} />
    </PlotStage>
    <ControlGroup title="The schedule">
      <Slider name="First wait" min={1} max={4} value={firstWait} format={value => value + ' s'} onChange={setFirst} />
      <Slider name="Cap on each wait" min={1} max={8} value={cap} format={value => value + ' s'} onChange={setCap} />
      <Slider name="Deadline" min={6} max={maxSeconds} value={deadline} format={value => value + ' s'} onChange={setDeadline} />
    </ControlGroup>
    <Result items={[['Calls sent', `${sent} of 4`], ['Worker stops at', stopsAt + ' s'], ['All four would need', needs + ' s']]}>{explain(schedule, deadline)}</Result>
    <p className="lab-caption">Every call here fails after {callSeconds} s. A real client would also add a random part to each wait.</p>
  </>;
}
