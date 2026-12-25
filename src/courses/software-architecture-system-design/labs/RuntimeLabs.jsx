import React, { useState } from 'react';
import {
  Arrow, c, Cell, ControlGroup, Cross, Curve, Drawing, Envelope, FigurePlot, Head, integer, Label, LaneLab, LanePlayback, Lanes, Note, Outcome, PlotStage, Rule, Segmented, Select, Slider, StagePair, tone, useMoments,
} from './kit.jsx';
import { appRate, bookingCapacity, capacityWindow, eventProjection, eventSequences, runtimeTrace, storageRate } from './models.js';

const kindTone = { request: tone.request, reply: tone.good, stored: tone.stored, failure: tone.fault, later: tone.request, wait: tone.limit, pending: tone.limit };

export function RuntimeDependencyLab({ initialMode = 'shared' }) {
  const [mode, setMode] = useState(initialMode);
  const [failed, setFailed] = useState('healthy');
  const [handoff, setHandoff] = useState('blocking');
  const run = runtimeTrace({ mode, failed: failed === 'failed', handoff });
  const clock = useMoments(run.steps, { rate: 18, initial: 100 });
  const now = clock.time;
  const answered = run.answeredAt !== null && now >= run.answeredAt;
  const booking = run.confirms ? 'Durably confirmed' : 'Confirmation unavailable';
  return <LaneLab caption="A frame encloses the parts that run in one process. A fatal crash stops everything inside the frame. The store has its own process and stays healthy. The lab shows the order of events, not real durations.">
    <ControlGroup title="The design and the fault">
      <Select name="Process layout" value={mode} onChange={setMode} options={[['shared', 'Shared process'], ['separate', 'Separate processes']]} />
      <Select name="Reminder process" value={failed} onChange={setFailed} options={[['healthy', 'Healthy'], ['failed', 'Failed']]} />
      <Select name="Reminder handoff" value={handoff} onChange={setHandoff} options={[['blocking', 'Blocking'], ['deferred', 'Deferred']]} />
    </ControlGroup>
    <PlotStage formula={mode === 'shared' ? 'one process' : 'two processes'} status={answered ? run.confirms ? 'Reader gets R401' : 'No booking' : now < 100 ? 'Reader waits' : 'No booking'} tone={answered && run.confirms ? 'success' : now < 100 && !answered ? 'signal' : 'danger'}>
      <Drawing maxWidth={680} height={264} label={`${mode === 'shared' ? 'Shared process' : 'Separate processes'}, ${handoff} handoff, reminders ${failed}. ${booking}.`}>
        {width => <Lanes lanes={[{ name: 'Kiosk' }, { name: 'Bookings' }, { name: 'Reminders' }, { name: 'Store' }].map((lane, index) => ({ ...lane, down: run.down.includes(index) ? [[0, 100]] : [] }))}
          x={88} w={width - 100} y={24} gap={66} foot={20} domain={[0, 100]} now={now} cursor={now < 100}
          messages={run.messages.map(({ kind, ...message }) => ({ ...message, tone: kindTone[kind], dash: kind === 'later' ? '5 4' : undefined, dy: message.to === 0 && !(run.confirms && run.blocking) ? -6 : 0, along: Math.abs(message.to - message.from) > 1 ? 0.7 : 0.45, side: ['save', 'send', 'sent', 'owed'].includes(message.label) || (message.label === 'R401' && run.blocking) ? 'left' : 'right' }))}
          spans={run.spans.map(({ kind, label, ...span }) => ({ ...span, label: kind === 'pending' ? undefined : label, tone: kindTone[kind], dash: '4 3' }))}>
          {(px, laneY) => <>{run.intentPending && now > run.spans[0].from && <Label x={px(60)} y={laneY(3) + 25} size={13} tone={tone.limit}>{run.spans[0].label}</Label>}{(mode === 'shared' ? [[1, 2]] : [[1, 1], [2, 2]]).map(([first, last]) => <rect key={first} x="4" y={laneY(first) - 13} width={width - 8} height={laneY(last) - laneY(first) + 26} rx="8" fill="none" stroke={run.down.includes(first) || run.down.includes(last) ? tone.fault : tone.part} strokeWidth="1.8" strokeDasharray="6 4" />)}</>}
        </Lanes>}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} readout={`${Math.round(now)}% of the exchange`} />
    <Outcome quiet={clock.playing} items={[['Booking outcome', booking], ['Reminder outcome', run.intentPending ? 'Stored intent waiting' : run.confirms ? 'Delivery path available' : 'No new intent']]}>
      {!run.bookingUp ? 'The crash in Reminders stops the shared process, so Bookings is gone as well. The handoff makes no difference.'
        : run.confirms ? run.intentPending ? 'Bookings saves the booking with a note that a reminder is owed. The reader is confirmed, and the note waits.' : run.blocking ? 'Bookings confirms only after Reminders has answered. That works while both are up. But the reminder goes out before the booking is saved. If the save failed, the reader would be reminded of a booking that does not exist.' : 'The reader is confirmed first. The reminder follows from the stored note.'
          : 'Bookings is running, but it waits for a part that cannot answer. A second process alone did not help the reader.'}
    </Outcome>
  </LaneLab>;
}

const statusWord = { Booked: 'booked', Cancelled: 'cancelled', Unknown: 'empty' };
export function EventSequenceLab() {
  const [sequence, setSequence] = useState('ordered');
  const [rule, setRule] = useState('guarded');
  const events = eventSequences[sequence];
  const clock = useMoments(Array.from({ length: events.length + 1 }, (_, index) => index), { rate: 0.8, initial: 1 });
  const count = Math.min(events.length, Math.floor(clock.time + 1e-6));
  const { version, status, steps } = eventProjection(sequence, count, rule === 'guarded');
  const last = steps.at(-1);
  const finished = count === events.length;
  const wrong = finished && status !== 'Cancelled';
  const seen = [...new Set(steps.map(({ event }) => event.id))];
  const change = value => { setSequence(value); clock.reset(); };
  return <LaneLab caption="Bookings has already saved both facts about R401: booked as version 1, cancelled as version 2. Only the delivery to Reporting varies. Each message carries the full state.">
    <ControlGroup title="Delivery">
      <Select name="Delivery sequence" value={sequence} onChange={change} options={[['ordered', 'Ordered delivery'], ['replay', 'Repeat first'], ['reversed', 'Latest first']]} />
      <Segmented label="Reporting" value={rule} onChange={setRule} options={[['guarded', 'Checks ID and version'], ['all', 'Applies everything']]} />
    </ControlGroup>
    <PlotStage formula="booking R401" status={wrong ? 'Cancelled room looks booked' : !last ? 'Nothing delivered' : finished ? 'Report is right' : 'More to come'} tone={wrong ? 'danger' : finished ? 'success' : 'primary'}>
      <Drawing maxWidth={560} height={290} label={`${count} of ${events.length} messages delivered. ${last ? `${last.event.id}: ${last.result}.` : ''} Reporting shows ${version ? `version ${version}, ${status}` : 'nothing'}.`}>
        {width => {
          const w = (width - 16) / 3;
          return <>
            <Head y={16}>Messages, in order of arrival</Head>
            {events.map((event, index) => { const here = index < count; const current = index === count - 1; return <g key={index}><Cell x={8 + index * w} y={26} w={w - 6} h={44} tone={here ? tone.request : tone.rest} strong={current} dash={here ? undefined : '3 4'} /><Label x={5 + index * w + w / 2} y={44} size={13} mono>{`${event.id} v${event.version}`}</Label><Label x={5 + index * w + w / 2} y={61} size={13} weight={550}>{statusWord[event.status]}</Label>
              {here && <Label x={5 + index * w + w / 2} y={88} size={13} tone={steps[index].result === 'Applied' ? tone.good : tone.limit}>{({ Applied: 'applied', Duplicate: 'seen before', 'Stale version': 'too old' })[steps[index].result]}</Label>}</g>; })}
            {last && <Arrow x1={5 + (count - 0.5) * w} y1={96} x2={width / 2} y2={130} color={last.result === 'Applied' ? tone.good : tone.rest} dashed={last.result === 'Applied' ? undefined : '5 4'} />}{last && last.result !== 'Applied' && <Cross x={(5 + (count - 0.5) * w + width / 2) / 2} y={113} tone={tone.limit} size={5} />}
            <Rule y={136} x2={width - 8} /><Head y={158}>What Reporting has stored</Head>
            <Label x={8} y={188} anchor="start" size={13}>View</Label><Cell x={84} y={168} w={width - 92} h={32} tone={wrong ? tone.fault : version ? tone.stored : tone.rest} strong={Boolean(version)} dash={version ? undefined : '3 4'}>{version ? `version ${version}: ${statusWord[status]}` : 'empty'}</Cell>
            <Label x={8} y={228} anchor="start" size={13}>IDs seen</Label>{rule === 'guarded' ? ['E1', 'E2'].map((id, index) => <Cell key={id} x={84 + index * 54} y={208} w={48} h={32} tone={seen.includes(id) ? tone.stored : tone.rest} dash={seen.includes(id) ? undefined : '3 4'} mono>{seen.includes(id) ? id : ''}</Cell>) : <Note x={84} y={228} anchor="start">not recorded</Note>}
            <Label x={8} y={272} anchor="start" size={13}>Truth</Label><Cell x={84} y={252} w={width - 92} h={32} tone={tone.good}>version 2: cancelled</Cell>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} stepLabel="Next message" readout={`${count} of ${events.length} delivered`} />
    <Outcome quiet={clock.playing} items={[['Last message', last ? `${last.event.id}, version ${last.event.version}` : 'none yet'], ['Last action', last?.result ?? 'Waiting'], ['View of R401', version ? `v${version}, ${status}` : 'Unknown']]}>
      {!last ? 'Reporting has not heard of this booking yet.' : last.result === 'Duplicate' ? 'Reporting has already recorded this ID, so it changes nothing.' : last.result === 'Stale version' ? 'This message is new to Reporting, but it describes an older state. The newer one stays.'
        : wrong ? 'The last message to arrive won, although it was the oldest. The report shows a booking that was cancelled.' : status === 'Cancelled' ? 'The view now matches the truth.' : rule === 'all' && steps.length > 1 ? 'The same fact was applied again. With a counter instead of a full state it would now be counted twice.' : 'The view follows the message. It is behind the truth until the cancellation arrives.'}
    </Outcome>
  </LaneLab>;
}

export function CapacityLab() {
  const [arrival, setArrival] = useState(70);
  const [replicas, setReplicas] = useState(1);
  const result = bookingCapacity(arrival, replicas);
  const flow = Math.min(arrival, result.capacity);
  const growing = result.backlog > 0;
  return <LaneLab caption={`Each replica finishes ${appRate} requests a second. All of them share one store, which finishes ${storageRate}. Rates are steady, the queue starts empty and may grow without limit.`}>
    <StagePair>
      <PlotStage formula="requests per second" status={growing ? 'Too slow' : 'Keeps up'} tone={growing ? 'danger' : 'success'}>
        <Drawing maxWidth={460} height={250} label={`${arrival} requests a second arrive. ${replicas} replicas can finish ${result.applicationRate} and the store ${storageRate}. ${flow} are finished.`}>
          {width => {
            const px = value => 14 + value * (width - 28) / 200;
            const row = (y, name, value, colour, limiting, pieces = 1) => <g key={name}><Label x={14} y={y - 6} anchor="start" size={13}>{name}</Label><Label x={width - 14} y={y - 6} anchor="end" size={13} mono tone={limiting ? tone.limit : c.ink}>{limiting ? `${value}, the limit` : value}</Label>{Array.from({ length: pieces }, (_, index) => <rect key={index} x={px(index * value / pieces)} y={y} width={Math.max(1, px(value / pieces) - px(0) - (pieces > 1 ? 2 : 0))} height="24" rx="2" fill={colour} fillOpacity={limiting ? 0.4 : 0.18} stroke={colour} strokeWidth={limiting ? 2.4 : 1.6} />)}</g>;
            return <>{row(28, 'Arrive', arrival, tone.request)}{row(84, replicas === 1 ? '1 replica can finish' : `${replicas} replicas can finish`, result.applicationRate, tone.part, result.bottleneck !== 'Booking store', replicas)}{row(140, 'The store can finish', storageRate, tone.stored, result.bottleneck !== 'Application')}{row(196, 'Really finished', flow, tone.good)}
              <path d={[28, 84, 140, 196].map(y => `M${px(result.capacity)} ${y - 4}v32`).join('')} stroke={tone.limit} strokeWidth="1.8" strokeDasharray="5 4" />{arrival > result.capacity && <><rect x={px(result.capacity)} y="28" width={px(arrival) - px(result.capacity)} height="24" fill={tone.fault} fillOpacity=".4" /><Label x={px(result.capacity) + 5} y={214} anchor="start" size={13} tone={tone.fault}>{`${arrival - result.capacity} left over`}</Label></>}</>;
          }}
        </Drawing>
      </PlotStage>
      <PlotStage formula="waiting requests" status={growing ? `${integer(result.backlog)} after a minute` : 'No queue'} tone={growing ? 'danger' : 'success'}>
        <Drawing maxWidth={460} height={250} label={`After ${capacityWindow} seconds ${result.backlog} requests wait.`}>
          {width => <FigurePlot x={56} y={24} w={width - 76} h={176} xDomain={[0, 60]} yDomain={[0, 6000]} xTicks={[0, 20, 40, 60]} yTicks={[0, [2000, '2,000'], [4000, '4,000'], [6000, '6,000']]} xLabel="seconds">
            {(px, py) => <><path d={`M${px(0)} ${py(0)}L${px(60)} ${py(result.backlog)}V${py(0)}Z`} fill={tone.limit} fillOpacity=".2" /><Curve points={[[0, 0], [60, result.backlog]]} px={px} py={py} tone={growing ? tone.fault : tone.good} width={3} /><circle cx={px(60)} cy={py(result.backlog)} r="5" fill={growing ? tone.fault : tone.good} /></>}
          </FigurePlot>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <ControlGroup title="Load and replicas">
      <Slider name="Arrival rate" value={arrival} min={0} max={140} step={5} format={value => value + ' requests/s'} onChange={setArrival} />
      <Slider name="App replicas" value={replicas} min={1} max={5} format={value => value + (value === 1 ? ' replica' : ' replicas')} onChange={setReplicas} />
    </ControlGroup>
    <Outcome items={[['Path capacity', result.capacity + ' requests/s'], ['Bottleneck', result.bottleneck], ['Backlog after 60 s', integer(result.backlog) + ' requests']]}>
      {!growing ? arrival === result.capacity && arrival ? 'The path is exactly full. The smallest burst would start a queue.' : `${result.capacity - arrival} requests a second to spare on average.` : result.bottleneck === 'Booking store' ? 'The store limits the path. Another replica only sends it work faster, and the queue grows just the same.' : `The application limits the path. ${arrival - result.capacity} requests join the queue every second. Another replica helps.`}
    </Outcome>
  </LaneLab>;
}
