import React, { useState } from 'react';
import {
  c, ControlGroup, Drawing, Label, LaneLab, LanePlayback, Lanes, Legend, Note, Outcome, PlotStage, Segmented, Slider, tone, useMoments,
} from './kit.jsx';
import { clockHistory, compareVectors, intervalOrder, placeRead } from './models.js';

const milliseconds = value => value + ' ms';

export function IntervalLab() {
  const [b, setB] = useState(106);
  const [boundA, setBoundA] = useState(4);
  const [boundB, setBoundB] = useState(4);
  const a = 100;
  const order = intervalOrder({ a, b, boundA, boundB });
  const [from, to] = [Math.max(a - boundA, b - boundB), Math.min(a + boundA, b + boundB)];
  return <LaneLab caption="Each bar covers every moment at which the event could really have happened. The dot is the clock reading.">
    <PlotStage formula="reading ± bound" status={order === 'Open' ? 'Order unknown' : order} tone={order === 'Open' ? 'signal' : 'success'}>
      <Drawing height={190} maxWidth={680} label={`A lies between ${a - boundA} and ${a + boundA} milliseconds, B between ${b - boundB} and ${b + boundB}.`}>
        {width => {
          const px = value => 34 + (value - 78) * (width - 50) / 54;
          return <>
            {[80, 90, 100, 110, 120, 130].map(tick => <g key={tick}><path d={`M${px(tick)} 20V146`} stroke={c.grid} /><Note x={px(tick)} y={164} mono>{tick}</Note></g>)}
            <Note x={width / 2} y={184}>reference time (ms)</Note>
            {order === 'Open' ? <rect x={px(from)} y="20" width={Math.max(2, px(to) - px(from))} height="126" fill={tone.limit} fillOpacity=".3" />
              : <rect x={px(to)} y="20" width={px(from) - px(to)} height="126" fill={tone.reply} fillOpacity=".25" />}
            {[['A', a, boundA, 56, tone.request], ['B', b, boundB, 110, tone.work]].map(([name, at, bound, y, colour]) => <g key={name}>
              <Label x={16} y={y + 5} weight={700}>{name}</Label>
              <rect x={px(at - bound) - 1} y={y - 13} width={px(at + bound) - px(at - bound) + 2} height="26" rx="3" fill={colour} fillOpacity=".25" stroke={colour} strokeWidth="2" />
              <circle cx={px(at)} cy={y} r="5.5" fill={colour} />
            </g>)}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={order === 'Open' ? [['Both events fit here', tone.limit, 'band']] : [['Gap between the bars', tone.reply, 'band']]} />
    <ControlGroup title="Readings and bounds">
      <Slider name="B’s reading" value={b} min={90} max={120} format={milliseconds} onChange={setB} />
      <Slider name="Bound on A" value={boundA} min={0} max={10} format={value => `±${value} ms`} onChange={setBoundA} />
      <Slider name="Bound on B" value={boundB} min={0} max={10} format={value => `±${value} ms`} onChange={setBoundB} />
    </ControlGroup>
    <Outcome items={[['A lies in', `[${a - boundA}, ${a + boundA}] ms`], ['B lies in', `[${b - boundB}, ${b + boundB}] ms`], ['Order', order === 'Open' ? 'not known' : order]]}>
      {order === 'Open' ? `Both events could have happened ${from === to ? `at ${from} ms` : `between ${from} and ${to} ms`}, so either could be first.`
        : order === 'A first' ? `A’s latest moment, ${a + boundA} ms, is before B’s earliest, ${b - boundB} ms.` : `B’s latest moment, ${b + boundB} ms, is before A’s earliest, ${a - boundA} ms.`}
    </Outcome>
  </LaneLab>;
}

const verdicts = { Before: 'A’s send came before this event.', After: 'This event came before A’s send.', Concurrent: 'Neither could have influenced the other.', Equal: 'This is A’s send itself.' };

export function ClockLab() {
  const [offset, setOffset] = useState(0);
  const events = clockHistory(offset);
  const clock = useMoments(events.map((_, index) => index + 1), { rate: 0.8, initial: 3 });
  const step = Math.max(1, Math.floor(clock.time + 1e-6));
  const current = events[step - 1];
  const send = events[2];
  const relation = step >= 3 ? compareVectors(send.vector, current.vector) : null;
  const colours = [tone.request, tone.work, tone.stored];
  return <LaneLab caption="The upper part shows the order of events and messages. The lower part places the same events by the calendar clock of each machine. The first three events and B’s receive keep their times.">
    <PlotStage formula="counter above, vector below" status={`event ${step} of 5`}>
      <Drawing maxWidth={660} height={334} label={`Event ${step}: ${current.label} Counter ${current.scalar}, vector ${current.vector.join(', ')}.`}>
        {width => {
          const x0 = 26;
          const w = width - x0 - 12;
          const px = value => x0 + 8 + (value + 45) * (w - 16) / 130;
          return <>
            <Lanes x={x0} w={w} y={34} gap={66} foot={30} lanes={[{ name: 'A' }, { name: 'B' }, { name: 'C' }]} domain={[0.4, 5.7]} now={step + 0.01} ghost
              messages={[{ from: 0, to: 1, at: 3, arrive: 5, label: step >= 5 ? 'update' : undefined }]}
              events={events.map((event, index) => ({ lane: event.process, at: index + 1, tone: colours[event.process], label: String(event.scalar), hollow: index + 1 !== step }))}>
              {(x, laneY) => events.slice(0, step).map((event, index) => <Label key={index} x={x(index + 1) + (index === 2 ? 8 : 0)} y={laneY(event.process) + 21} size={13} mono
                anchor={index === 4 || index === 2 ? 'end' : 'middle'}>{`[${event.vector.join(',')}]`}</Label>)}
            </Lanes>
            <path d={`M8 208H${width - 8}`} stroke={c.line} />
            <Label x={8} y={230} anchor="start" size={13} weight={700}>By calendar clock (ms)</Label>
            {[-40, 0, 40, 80].map(tick => <g key={tick}><path d={`M${px(tick)} 240V308`} stroke={c.grid} /><Note x={px(tick)} y={326} mono>{String(tick).replace('-', '−')}</Note></g>)}
            {events.map((event, index) => <g key={index} opacity={index < step ? 1 : 0.3}>
              <circle cx={px(event.wallMs)} cy={252 + event.process * 22} r="6" fill={colours[event.process]} stroke={index + 1 === step ? c.ink : c.plot} strokeWidth="2.2" />
            </g>)}
            {[0, 1, 2].map(process => <Label key={process} x={14} y={257 + process * 22} size={13} weight={700}>{'ABC'[process]}</Label>)}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} stepLabel="Next event" readout={`Event ${step} of 5`} />
    <ControlGroup title="C’s calendar clock"><Slider name="C’s wall-clock offset" value={offset} min={-50} max={50} step={5} format={value => String(value).replace('-', '−') + ' ms'} onChange={setOffset} /></ControlGroup>
    <Outcome quiet={clock.playing} items={[['Lamport counter', current.scalar], ['Vector', `[${current.vector.join(', ')}]`], ['Calendar time', String(current.wallMs).replace('-', '−') + ' ms'],
      ['Against A’s send', relation === null ? 'not sent yet' : relation === 'Equal' ? 'the same event' : relation === 'Concurrent' ? 'concurrent' : 'later']]}>
      {current.label} {relation === null ? '' : relation === 'Before' ? 'It follows A’s send.' : verdicts[relation]}
    </Outcome>
  </LaneLab>;
}

export function ReadLab() {
  const [start, setStart] = useState(27);
  const [length, setLength] = useState(8);
  const [saw, setSaw] = useState('old');
  const [writeStart, writeEnd] = [8, 22];
  const result = placeRead({ writeStart, writeEnd, readStart: start, readEnd: start + length, sawWrite: saw === 'new' });
  const overlap = start <= writeEnd && start + length >= writeStart;
  return <LaneLab caption="A bar runs from the call to the answer. A linearizable system must be able to place each operation at one instant inside its bar.">
    <PlotStage formula="one write, one read" status={result.legal ? 'Allowed' : 'Not allowed'} tone={result.legal ? 'success' : 'danger'}>
      <Drawing height={212} maxWidth={680} label={`The write runs from 8 to 22 ms and the read from ${start} to ${start + length} ms. The answer is ${result.legal ? 'allowed' : 'not allowed'}.`}>
        {width => {
          const px = value => 62 + value * (width - 78) / 52;
          const bar = (y, from, to, colour, at) => <g>
            <rect x={px(from)} y={y - 11} width={px(to) - px(from)} height="22" fill={colour} fillOpacity=".16" stroke={colour} strokeWidth="2" />
            {result.legal && <circle cx={px(at)} cy={y} r="6.5" fill={colour} stroke={c.plot} strokeWidth="2" />}
          </g>;
          return <>
            {[0, 10, 20, 30, 40, 50].map(tick => <g key={tick}><path d={`M${px(tick)} 14V168`} stroke={c.grid} /><Note x={px(tick)} y={186} mono>{tick}</Note></g>)}
            <Note x={(62 + width) / 2} y={206}>milliseconds</Note>
            <Label x={52} y={59} anchor="end" size={13} weight={700}>writer</Label>{bar(54, writeStart, writeEnd, tone.request, result.write)}<Label x={px(15)} y={36} size={13}>write “held”</Label>
            <Label x={52} y={129} anchor="end" size={13} weight={700}>reader</Label>{bar(124, start, start + length, result.legal ? tone.reply : tone.fault, result.read)}
            <Label x={Math.min(width - 60, Math.max(118, px(start + length / 2)))} y={156} size={13}>{saw === 'new' ? 'sees “held”' : 'sees “available”'}</Label>
            {result.legal && <path d={`M${px(result.write)} 62L${px(result.read)} 116`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="3 4" />}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="The read">
      <Slider name="Read starts at" value={start} min={0} max={40} format={milliseconds} onChange={setStart} />
      <Slider name="Read takes" value={length} min={2} max={12} format={milliseconds} onChange={setLength} />
      <Segmented label="The read returns" value={saw} onChange={setSaw} options={[['old', 'available (old)'], ['new', 'held (new)']]} />
    </ControlGroup>
    <Outcome items={[['Write', '8 to 22 ms'], ['Read', `${start} to ${start + length} ms`], ['Do they overlap?', overlap ? 'yes' : 'no']]}>
      {result.legal ? `This order explains the answer: ${saw === 'new' ? 'write first, then read' : 'read first, then write'}. The dots show one possible pair of instants.`
        : saw === 'new' ? 'The read ended before the write began, so it cannot have seen the new value.' : 'The write had ended before the read began, so the old value is no longer allowed.'}
    </Outcome>
  </LaneLab>;
}
