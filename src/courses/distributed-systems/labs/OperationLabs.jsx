import React, { useState } from 'react';
import {
  Arrow, c, Cell, ChipToggle, ControlGroup, Cross, Drawing, Head, Label, LaneLab, LanePlayback, Lanes, lanesHeight, Legend, Note, Outcome, PlotStage, Segmented,
  Select, Slider, StagePair, tone, useMoments,
} from './kit.jsx';
import { capacityHistory, commitHistory, retryCalls, sagaHistory } from './models.js';

const answerTone = { prepare: tone.request, yes: tone.reply, no: tone.fault, commit: tone.stored, abort: tone.fault };
const passed = (at, now) => at <= now + 1e-6;

export function CommitLab() {
  const [crash, setCrash] = useState('after');
  const [west, setWest] = useState('waits');
  const run = commitHistory({ crash, west });
  const clock = useMoments(run.moments, { rate: 14, initial: 45 });
  const now = clock.time;
  const change = setter => value => { setter(value); clock.reset(); };
  const state = who => passed(run.finish[who], now) ? run.outcome[who] === 'commit' ? 'saved' : 'undone' : passed(10, now) ? 'locked, waiting' : 'not asked';
  const over = passed(run.moments.at(-1), now);
  const both = passed(run.finish.east, now) && passed(run.finish.west, now);
  const broken = !run.whole && both;
  const waiting = passed(26, now) && !both;
  return <LaneLab caption="A bar shows how long a branch keeps its copy locked. A cross on the coordinator’s lane marks its crash. It comes back at 105 ms and reads its saved decision.">
    <ControlGroup title="What happens">
      <Select name="Coordinator" value={crash} onChange={change(setCrash)} options={[['none', 'Runs without a fault'], ['before', 'Crashes before saving a decision'], ['after', 'Crashes after telling East only']]} />
      <Select name="West" value={west} onChange={change(setWest)} options={[['waits', 'Votes yes and waits'], ['gives up', 'Votes yes, undoes after 30 ms'], ['refuses', 'Votes no']]} />
    </ControlGroup>
    <PlotStage formula="both save or both undo" status={broken ? 'Branches disagree' : both ? `Both ${run.decision === 'commit' ? 'saved' : 'undone'}` : waiting ? 'Outcome open' : 'Asking'} tone={broken ? 'danger' : both ? 'success' : 'signal'}>
      <Drawing maxWidth={660} height={lanesHeight(3, { y: 46, gap: 72, foot: 36 })} label={`${Math.round(now)} ms. East is ${state('east')} and West is ${state('west')}.`}>
        {width => <Lanes x={92} w={width - 106} y={46} gap={72} foot={36} lanes={[{ name: 'Coordinator', down: run.down ? [[run.down.from, run.down.to]] : [] }, { name: 'East' }, { name: 'West' }]}
          domain={[0, 125]} ticks={[0, 25, 50, 75, 100, 125]} unit="milliseconds" now={now} ghost cursor
          spans={[{ lane: 1, from: 10, to: run.finish.east, tone: tone.limit }, { lane: 2, from: 10, to: run.finish.west, tone: tone.limit }]}
          messages={run.messages.map(({ kind, ...message }) => ({ ...message, tone: answerTone[kind] }))}
          marks={run.givesUp ? [{ at: run.givesUp, lanes: [2, 2], tone: tone.fault, label: 'gives up' }] : []}
          events={[{ lane: 0, at: run.decided, tone: answerTone[run.decision], label: run.decision },
            ...['east', 'west'].map((who, index) => ({ lane: index + 1, at: run.finish[who], tone: answerTone[run.outcome[who]], label: run.outcome[who] === 'commit' ? 'saved' : 'undone', below: true, anchor: run.finish[who] > 105 ? 'end' : 'middle' }))]} />}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} readout={Math.round(now) + ' ms'} />
    <Outcome quiet={clock.playing} items={[['East', state('east')], ['West', state('west')], ['Saved decision', passed(run.decided, now) ? run.decision : 'none yet']]}>
      {broken ? 'East saved its half and West undid its half. The transfer is broken.'
        : over ? run.givesUp ? 'West guessed “undo” and was lucky, because the coordinator had saved no decision.' : west === 'refuses' ? 'One no is enough to stop the transfer. Both branches keep their old counts.' : `Both branches ${run.decision === 'commit' ? 'saved their half' : 'undid their half'}.${crash === 'none' ? '' : ' The wait lasted until the coordinator came back.'}${west === 'gives up' ? ' The decision reached West before its 30 ms were over, so it did not undo anything.' : ''}`
          : both ? 'Both branches have undone their part. The coordinator repeats its decision when it returns.'
          : run.down && passed(run.down.from, now) ? 'The coordinator is down or has only just returned. A branch that voted yes cannot know the outcome on its own.'
            : passed(run.decided, now) ? 'The decision is saved. Now the coordinator can tell the branches.'
            : passed(26, now) ? 'The votes are in. The coordinator has to save its decision before it tells anybody.' : 'Each branch locks its copy and saves its vote before it answers.'}
    </Outcome>
  </LaneLab>;
}

const sagaTone = { held: tone.reply, reserved: tone.reply, sent: tone.reply, refused: tone.fault, released: tone.limit };

export function SagaLab() {
  const [fails, setFails] = useState('supplies');
  const [lostReply, setLostReply] = useState(false);
  const run = sagaHistory({ fails, lostReply });
  const clock = useMoments(run.moments, { rate: 10, initial: 15 });
  const now = clock.time;
  const change = setter => value => { setter(value); clock.reset(); };
  const last = service => run.changes.filter(entry => entry.service === service && passed(entry.at, now)).at(-1)?.state;
  const over = passed(run.moments.at(-1), now);
  const sent = run.messages.filter(({ from, at }) => from === 0 && at <= now + 1e-6);
  const lost = run.messages.find(message => message.lost);
  const names = { hold: 'hold', reserve: 'reserve', send: 'send', release: 'release' };
  return <LaneLab caption="Read from left to right. A dot is a result that the service has saved. Released means that an undo step gave it back.">
    <ControlGroup title="What goes wrong">
      <Select name="Failing step" value={fails} onChange={change(setFails)} options={[['none', 'None'], ['supplies', 'No supplies left'], ['mail', 'Mail address refused']]} />
      <ChipToggle label="Lose the first reply from the seat service" checked={lostReply} onChange={change(setLostReply)} />
    </ControlGroup>
    <PlotStage formula="each step saves on its own" status={over ? run.result === 'confirmed' ? 'Confirmed' : 'Cancelled' : 'Pending'} tone={over ? run.result === 'confirmed' ? 'success' : 'primary' : 'signal'}>
      <Drawing maxWidth={680} height={lanesHeight(4, { y: 26, gap: 62, foot: 26, unit: false }) + 48} label={`Seat ${last('seats') ?? 'free'}, supplies ${last('supplies') ?? 'untouched'}, mail ${last('mail') ?? 'not sent'}. The reader sees ${over ? run.result : 'pending'}.`}>
        {width => <Lanes x={74} w={width - 86} y={26} gap={62} foot={26} lanes={[{ name: 'Workflow' }, { name: 'Seats' }, { name: 'Supplies' }, { name: 'Mail' }]} domain={[0, 116]} now={now} ghost cursor
          messages={run.messages.map(({ kind, ...message }) => ({ ...message, tone: kind === 'no' ? tone.fault : kind === 'yes' ? tone.reply : tone.request }))}
          events={run.changes.map(({ service, state, at }) => ({ lane: ['seats', 'supplies', 'mail'].indexOf(service) + 1, at, tone: sagaTone[state], label: state, below: true, anchor: at > 90 ? 'end' : service === 'supplies' && state === 'released' ? 'start' : 'middle' }))}>
          {(px, laneY) => { const y = laneY(3) + 50; const done = px(Math.min(now, run.end)); const last = run.result === 'confirmed' ? tone.reply : tone.fault; return <>
            <Label x={66} y={y + 19} anchor="end" size={13} weight={700}>Reader</Label>
            <Cell x={px(0)} y={y} w={Math.max(4, done - px(0))} h={28} tone={tone.limit}>{done - px(0) > 64 ? 'pending' : undefined}</Cell>
            {over && <><Cell x={done} y={y} w={px(10) - px(0)} h={28} tone={last} strong /><Label x={done + px(10) - px(0)} y={y - 6} anchor="end" size={13} tone={last}>{run.result}</Label></>}
          </>; }}
        </Lanes>}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} readout={`${run.moments.filter(at => passed(at, now)).length} of ${run.moments.length} messages`} />
    <Outcome quiet={clock.playing} items={[['Seat', last('seats') ?? 'free'], ['Supplies', last('supplies') ?? 'untouched'], ['Mail', last('mail') ?? 'not sent'], ['Calls sent', sent.length]]}>
      {over ? run.result === 'confirmed' ? 'Every step has saved its result.' : 'Every finished step has been undone, newest first.'
        : lost && passed(lost.at + 5, now) && sent.length === 1 ? 'The seat is held, but the workflow has not heard so. It will repeat the call with the same key.'
          : last('supplies') === 'refused' || last('mail') === 'refused' ? 'A later step was refused. The earlier steps are already saved, so they need an undo step.'
            : 'Other people can already see the steps that are saved.'}
    </Outcome>
  </LaneLab>;
}

const layerNames = { 2: ['reader', 'gateway', 'database'], 3: ['reader', 'gateway', 'holds', 'database'] };

export function RetryLab() {
  const [layers, setLayers] = useState(3);
  const [attempts, setAttempts] = useState(3);
  const [owner, setOwner] = useState('every');
  const calls = retryCalls({ layers, attempts, owner });
  const total = calls.at(-1);
  return <LaneLab caption="Each line is one call. The drawing shows the worst case, in which the database never answers and every allowed attempt is used.">
    <PlotStage formula={owner === 'every' ? `${Array(layers).fill(attempts).join(' × ')} = ${total}` : `1 × ${attempts} = ${total}`} status={`${total} calls`} tone={total > 9 ? 'danger' : 'signal'}>
      <Drawing maxWidth={680} height={48 + layers * 74} label={`One request becomes ${calls.slice(1).map((count, index) => `${count} at the ${layerNames[layers][index + 1]}`).join(', ')}.`}>
        {width => {
          const left = 82;
          const x = (row, index) => left + (index + 0.5) * (width - left - 8) / calls[row];
          const y = row => 20 + row * 74;
          return <>
            {calls.slice(1).map((count, step) => Array.from({ length: count }, (_, index) => <line key={step + '-' + index} x1={x(step, Math.floor(index * calls[step] / count))} y1={y(step)} x2={x(step + 1, index)} y2={y(step + 1)}
              stroke={tone.request} strokeWidth={count > 20 ? 1.1 : 1.8} />))}
            {calls.map((count, row) => <g key={row}>
              <Label x={8} y={y(row) + 1} anchor="start" size={13} weight={700}>{layerNames[layers][row]}</Label><Note x={8} y={y(row) + 17} anchor="start">{count === 1 ? '1 call' : count + ' calls'}</Note>
              {Array.from({ length: count }, (_, index) => <circle key={index} cx={x(row, index)} cy={y(row)} r={Math.max(1.5, Math.min(7, (width - left - 8) / count / 2 - 0.3))} fill={row === layers ? tone.fault : tone.request} stroke={c.plot} strokeWidth={count > 20 ? 0.4 : 1.2} />)}
            </g>)}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Retry policy">
      <Slider name="Attempts allowed" value={attempts} min={2} max={4} onChange={setAttempts} />
      <Slider name="Calls in a row" value={layers} min={2} max={3} onChange={setLayers} />
      <Segmented label="Who may retry" value={owner} onChange={setOwner} options={[['every', 'Every caller'], ['last', 'Only the last caller']]} />
    </ControlGroup>
    <Outcome items={[['Calls at the database', total], ['Compared with no retries', total + ' times']]}>
      {owner === 'every' ? `Each caller tries ${attempts} times, and every one of those tries starts ${attempts} more at the next caller.` : `Only the service next to the database retries, so ${attempts} is the limit.`}
    </Outcome>
  </LaneLab>;
}

const kinds = [['served', 'Served', tone.reply], ['queued', 'Still waiting', tone.limit], ['rejected', 'Rejected', tone.fault], ['deferred', 'Held back by the sender', tone.request]];

export function QueueLab() {
  const [workers, setWorkers] = useState('fault');
  const [offers, setOffers] = useState(90);
  const [backpressure, setBackpressure] = useState(false);
  const history = capacityHistory({ offersPerSecond: offers, workerFault: workers === 'fault', backpressure });
  const clock = useMoments([1, 2, 3, 4, 5, 6], { rate: 0.8 });
  const second = Math.max(1, Math.floor(clock.time + 1e-6));
  const frame = history[second];
  const so = key => history.slice(1, second + 1).reduce((sum, entry) => sum + entry[key], 0);
  const down = workers === 'fault' && second <= 3;
  const top = 184;
  return <LaneLab caption="The queue is drawn at the end of the chosen second. Each column of the chart shows where the work of one second went. Waiting work is counted again in the next second.">
    <ControlGroup title="Load and workers">
      <Select name="Worker availability" value={workers} onChange={setWorkers} options={[['healthy', 'Two workers'], ['fault', 'One worker down for 3 s']]} />
      <Slider name="Offered traffic" value={offers} min={0} max={150} step={10} format={value => value + ' requests/s'} onChange={setOffers} />
      <ChipToggle label="Apply backpressure" checked={backpressure} onChange={setBackpressure} />
    </ControlGroup>
    <StagePair>
      <PlotStage formula={`second ${second}`} status={frame.rejected ? 'Rejecting work' : frame.queued ? 'Work waiting' : frame.deferred ? 'Sender slowed down' : 'Keeping up'} tone={frame.rejected ? 'danger' : frame.queued || frame.deferred ? 'signal' : 'success'}>
        <Drawing maxWidth={420} height={256} label={`In second ${second}, ${frame.offered} requests were offered, ${frame.served} served, ${frame.rejected} rejected and ${frame.deferred} held back. ${frame.queued} of 30 places in the queue are taken.`}>
          {width => {
            const size = Math.min(17, (width - 150) / 6);
            const left = 72;
            const right = left + size * 6;
            const worker = (y, name, off) => <g key={name}><Cell x={width - 62} y={y} w={56} h={42} tone={off ? tone.fault : tone.work} dash={off ? '4 3' : undefined} strong={!off}>{off ? 'down' : '50/s'}</Cell></g>;
            return <>
              <Head x={left} y={34}>Queue</Head><Head x={width - 62} y={34}>Workers</Head>
              {Array.from({ length: 30 }, (_, index) => { const taken = index < frame.queued; return <rect key={index} x={right - size * (1 + Math.floor(index / 5)) + 1.5} y={46 + (index % 5) * 20} width={size - 3} height="17" rx="2" fill={taken ? tone.limit : c.plot} fillOpacity={taken ? 0.5 : 1} stroke={taken ? tone.limit : tone.machine} strokeWidth="1.3" strokeDasharray={taken ? undefined : '2 2'} />; })}
              <Arrow x1={8} y1={96} x2={left - 6} y2={96} color={frame.offered - frame.deferred ? tone.request : tone.machine} width={2.4} /><Label x={8} y={84} anchor="start" size={13} mono>{frame.offered - frame.deferred}/s</Label>
              <Arrow x1={right + 4} y1={96} x2={width - 68} y2={96} color={tone.work} width={2.4} />
              {worker(46, 'first', false)}{worker(102, 'second', down)}
              <Label x={left} y={166} anchor="start" size={13}>{frame.queued} of 30 taken</Label>
              {frame.rejected > 0 && <><Arrow x1={38} y1={102} x2={38} y2={186} color={tone.fault} width={2.4} /><Cross x={38} y={198} /><Label x={54} y={203} anchor="start" size={13} tone={tone.fault}>{frame.rejected} rejected</Label></>}
              {backpressure && <Label x={8} y={232} anchor="start" size={13} tone={tone.request}>{frame.deferred ? `${frame.deferred} held back by the sender` : 'sender may send everything'}</Label>}
            </>;
          }}
        </Drawing>
      </PlotStage>
      <PlotStage formula="six seconds" status={`${so('served')} served so far`} tone="primary">
        <Drawing maxWidth={420} height={256} label={kinds.map(([key, name]) => `${name} by second: ${history.slice(1, second + 1).map(entry => entry[key]).join(', ')}.`).join(' ')}>
          {width => {
            const px = index => 46 + (index - 0.5) * (width - 56) / 6;
            const py = value => 212 - value * 184 / top;
            const bar = (width - 56) / 6 * 0.64;
            return <>
              {[0, 50, 100, 150].map(tick => <g key={tick}><path d={`M46 ${py(tick)}H${width - 10}`} stroke={c.grid} /><Note x={40} y={py(tick) + 5} anchor="end" mono>{tick}</Note></g>)}
              {history.slice(1).map((entry, index) => {
                let base = 0;
                return <g key={index}>{index < second && kinds.map(([key, , colour]) => { const from = base; base += entry[key]; return entry[key] ? <rect key={key} x={px(index + 1) - bar / 2} y={py(base)} width={bar} height={py(from) - py(base)} fill={colour} fillOpacity={key === 'deferred' ? 0.15 : 0.45} stroke={colour} strokeWidth="1.4" strokeDasharray={key === 'deferred' ? '3 2' : undefined} /> : null; })}
                  <Note x={px(index + 1)} y={230} mono tone={index + 1 === second ? c.ink : c.muted}>{index + 1}</Note></g>;
              })}
              <Label x={8} y={16} anchor="start" size={13}>requests</Label><Note x={width / 2 + 20} y={247}>second</Note>
            </>;
          }}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={kinds.map(([, name, colour]) => [name, colour, 'band'])} />
    <LanePlayback clock={clock} stepLabel="Next second" readout={`Second ${second} of 6`} />
    <Outcome quiet={clock.playing} items={[['Served', frame.served], ['Queued', frame.queued], ['Rejected', frame.rejected], ['Deferred', frame.deferred], ['Rejected so far', so('rejected')], ['Deferred so far', so('deferred')]]}>
      {frame.rejected ? `The queue is full, so ${frame.rejected} requests were turned away in this second.`
        : frame.deferred ? `The sender kept ${frame.deferred} requests back in this second. Somebody still has to deal with them.`
          : frame.queued ? `${frame.queued} requests are waiting. ${frame.capacity > offers ? `The workers have ${frame.capacity - offers} places a second to clear them.` : 'The workers have no spare capacity to clear them.'}`
            : `The workers can do ${frame.capacity} a second and ${offers} arrived.`}
    </Outcome>
  </LaneLab>;
}
