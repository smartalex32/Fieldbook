import React, { useState } from 'react';
import {
  Arrow, c, Cell, ControlGroup, Cross, Drawing, Head, Label, LaneLab, LanePlayback, Lanes, lanesHeight, Note, Outcome, PlotStage, Rule, Segmented, Select, Slider, tone, useMoments,
} from './kit.jsx';
import { deliveryContracts, deliveryFailures, deliveryTrace, outboxHistory, poisonHistory, poisonQueue, versionArrivals, versionHistory } from './models.js';

const passed = (at, now) => at !== null && at <= now + 1e-6;
const counting = times => Array.from({ length: times }, (_, index) => index);

/** Short names for the arrows of a delivery trace. */
const shortName = [
  [/^Publish event/, 'publish'], [/^Publication lost/, 'publish'], [/^Producer sends/, 'publish again'], [/^Publisher confirm|^Broker accepts/, 'confirm'], [/^Offer/, 'message'],
  [/^Commit effect and/, 'alert + key'], [/^Commit/, 'alert'], [/^Identity already/, 'key known'], [/^Application acknowledgement/, 'done'], [/crashes|stops/, 'crash'],
  [/^Broker makes/, 'offers it again'], [/^Reconnect/, 'reconnect'], [/^Resend|^PUBLISH/, 'PUBLISH'], [/^Receiver recognises/, 'same number'], [/^PUBREC/, 'PUBREC'], [/^PUBREL/, 'PUBREL'], [/^PUBCOMP/, 'PUBCOMP'],
];
const short = event => shortName.find(([pattern]) => pattern.test(event))?.[1] ?? event;
const actors = ['Producer', 'Broker', 'Consumer', 'Store'];
const isLost = step => step.tags.some(tag => tag.startsWith('LOST'));
const shown = 7;

export function DeliveryLab() {
  const [contract, setContract] = useState('qos1');
  const [failure, setFailure] = useState('frame');
  const { steps } = deliveryTrace(contract, failure);
  const clock = useMoments(counting(steps.length), { rate: 1.6, initial: 7 });
  const position = Math.min(steps.length - 1, Math.floor(clock.time + 1e-6));
  const step = steps[position];
  const { metrics } = step;
  const change = setter => value => { setter(value); clock.reset(); };
  const visible = steps.slice(Math.max(0, position - shown + 1), position + 1);
  const effects = id => steps.slice(0, position + 1).filter(entry => entry.id === id && /^Commit effect/.test(entry.event)).length;
  const over = position === steps.length - 1;
  const missing = over && metrics.lost > 0;
  return <LaneLab caption="Time runs down, and the drawing keeps the last seven steps. The number beside an arrow is the message. The lab counts alerts in the store, not packets.">
    <ControlGroup title="The run">
      <Select name="Delivery contract" value={contract} onChange={change(setContract)} options={Object.entries(deliveryContracts)} />
      <Select name="What goes wrong" value={failure} onChange={change(setFailure)} options={Object.entries(deliveryFailures)} />
    </ControlGroup>
    <PlotStage formula="four messages, four intended alerts" status={metrics.duplicateEffects ? 'One alert too many' : missing ? 'An alert is missing' : over ? 'Four alerts' : `${metrics.effects} so far`} tone={metrics.duplicateEffects || missing ? 'danger' : over ? 'success' : 'signal'}>
      <Drawing maxWidth={620} height={356} label={`Step ${position + 1}: message ${step.id}, ${step.from} to ${step.to}, ${step.event}. Alerts saved for messages 1 to 4: ${[1, 2, 3, 4].map(effects).join(', ')}.`}>
        {width => {
          const x = name => 34 + actors.indexOf(name) * (width - 66) / 3;
          return <>
            {actors.map(name => <g key={name}><Label x={x(name)} y={18} size={13} weight={700}>{name}</Label><path d={`M${x(name)} 26V282`} stroke={tone.machine} strokeWidth="1.8" /></g>)}
            {visible.map((entry, index) => {
              const y = 52 + index * 35;
              const [from, to] = [x(entry.from), x(entry.to)];
              const latest = index === visible.length - 1;
              const lost = isLost(entry);
              const bad = lost || entry.tags.some(tag => ['CRASH', 'DUP EFFECT'].includes(tag));
              const colour = bad ? tone.fault : entry.to === 'Store' ? tone.stored : to < from ? tone.ack : tone.message;
              const name = `${entry.id} ${short(entry.event)}`;
              if (from === to) return <g key={position - visible.length + index}>{entry.tags.includes('CRASH') ? <Cross x={from} y={y - 4} /> : <circle cx={from} cy={y - 4} r="5" fill={tone.limit} />}<Label x={from + 11} y={y} anchor="start" size={13} tone={bad ? tone.fault : c.ink}>{name}</Label></g>;
              const stop = lost ? from + (to - from) * 0.6 : to;
              return <g key={position - visible.length + index}><Arrow x1={from} y1={y} x2={stop} y2={y} color={colour} width={latest ? 3.2 : 2} dashed={lost ? '5 4' : undefined} />{lost && <Cross x={stop + Math.sign(to - from) * 10} y={y} />}
                <Label x={(from + to) / 2} y={y - 6} size={13} tone={bad ? tone.fault : c.ink} weight={latest ? 700 : 550}>{name}</Label></g>;
            })}
            <Rule y={296} x2={width - 8} />
            <Label x={8} y={330} anchor="start" size={13} weight={700}>Alerts</Label>
            {[1, 2, 3, 4].map((id, index) => {
              const count = effects(id);
              const w = (width - 66) / 4;
              return <g key={id}><Cell x={58 + index * w} y={306} w={w - 5} h={38} tone={count > 1 ? tone.fault : count ? tone.stored : tone.machine} strong={count > 0} dash={count ? undefined : '3 4'}>{`${id}: ${count || '–'}`}</Cell></g>;
            })}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} readout={`step ${position + 1} of ${steps.length}`} />
    <Outcome quiet={clock.playing} items={[['Times a message reached the consumer', metrics.deliveryAttempts], ['Alerts sent', metrics.effects], ['Repeated alerts', metrics.duplicateEffects]]}>
      {metrics.duplicateEffects ? 'Message 2 was handled twice, and nothing in the store recognised it. One person gets the same alert twice.'
        : missing ? 'Message 2 was lost and nobody tried again. Its alert was never sent.'
          : over ? metrics.deliveryAttempts > 4 ? 'Message 2 arrived twice, but its key was already in the inbox. Four alerts were sent.' : failure === 'crash' && contract === 'qos0' ? 'The crash came after the alert was saved, so nothing is missing this time. An earlier crash would have lost it.' : 'Every message led to exactly one alert.'
            : step.event + '.'}
    </Outcome>
  </LaneLab>;
}

export function PoisonLab() {
  const [limit, setLimit] = useState(0);
  const frames = poisonHistory({ limit });
  const clock = useMoments(counting(frames.length), { rate: 1.1, initial: 3 });
  const frame = frames[Math.min(frames.length - 1, Math.floor(clock.time + 1e-6))];
  const over = frame === frames.at(-1);
  const blocked = frame.attempts > 0 && frame.queue[0] === 'E20';
  return <LaneLab caption="One worker takes the first message, makes one attempt in each turn and keeps the order of the queue. E20 holds text instead of a number, so it fails every time. The run ends after ten turns at most.">
    <PlotStage formula={limit ? `at most ${limit} ${limit === 1 ? 'attempt' : 'attempts'}` : 'no attempt limit'} status={frame.queue.length === 0 ? 'Queue is empty' : blocked ? 'Queue is blocked' : 'Working'} tone={frame.queue.length === 0 ? 'success' : blocked ? 'danger' : 'signal'}>
      <Drawing maxWidth={560} height={282} label={`Turn ${frame.turn}. Waiting: ${frame.queue.join(', ') || 'nothing'}. Saved: ${frame.saved.join(', ') || 'nothing'}. Dead letters: ${frame.dead.join(', ') || 'none'}.`}>
        {width => {
          const size = Math.min(44, (width - 16) / 6);
          const cells = (y, items, colour) => poisonQueue.map((_, index) => <Cell key={index} x={8 + index * size} y={y} w={size - 4} h={28} mono size={size < 42 ? 13 : 14} tone={items[index] ? items[index] === 'E20' ? tone.fault : colour : tone.machine} strong={items[index] === 'E20'} dash={items[index] ? undefined : '2 5'}>{items[index]}</Cell>);
          return <>
            <Head x={8} y={16}>Waiting, first in line at the left</Head>{cells(26, frame.queue, tone.stored)}
            <Arrow x1={8 + size / 2} y1={58} x2={8 + size / 2} y2={86} color={tone.message} />
            <Cell x={8} y={90} w={86} h={34} tone={tone.work} strong>worker</Cell>
            {frame.tried ? <><Label x={106} y={104} anchor="start" size={13} weight={700}>{`turn ${frame.turn}: ${frame.tried}`}</Label><Label x={106} y={121} anchor="start" size={13} tone={frame.result === 'saved' ? tone.ack : tone.fault}>{frame.result === 'saved' ? 'saved' : frame.result === 'dead' ? 'given up' : `failed, attempt ${frame.attempts}`}</Label></> : <Note x={106} y={112} anchor="start">has not started</Note>}
            <Head x={8} y={158}>Saved</Head>{cells(168, frame.saved, tone.ack)}
            <Head x={8} y={226}>Dead letters</Head>{cells(236, frame.dead, tone.fault)}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} stepLabel="Next turn" readout={`turn ${frame.turn}`} />
    <ControlGroup title="The rule"><Slider name="Attempts before giving up" value={limit} min={0} max={5} onChange={value => { setLimit(value); clock.reset(); }} format={value => value ? String(value) : 'no limit'} /></ControlGroup>
    <Outcome quiet={clock.playing} items={[['Valid readings saved', `${frame.saved.length} of 5`], ['Attempts for E20', frame.attempts], ['Dead letters', frame.dead.length]]}>
      {!frame.tried ? 'Six messages wait. The third one can never succeed.' : frame.result === 'dead' ? 'The limit is reached. E20 leaves the queue with its reason, and the readings behind it can go on.'
        : blocked ? over ? 'Ten turns are over, and the same message is still first. Three valid readings are stuck behind it.' : 'E20 went back to the front of the queue. Everything behind it waits.'
          : over ? 'All five valid readings are saved. An operator can look at E20 later.' : 'The queue is moving.'}
    </Outcome>
  </LaneLab>;
}

export function VersionLab() {
  const [policy, setPolicy] = useState('any');
  const frames = versionHistory(policy);
  const clock = useMoments(counting(frames.length), { rate: 0.8, initial: 2 });
  const position = Math.min(frames.length - 1, Math.floor(clock.time + 1e-6));
  const frame = frames[position];
  const wentBack = frame.shown.some((value, index) => index && value < frame.shown[index - 1]);
  const repeated = frame.shown.some((value, index) => index && value === frame.shown[index - 1]);
  return <LaneLab caption="The station numbered its readings 41, 42 and 43. The second 43 is a repeat. The lab leaves out the deadline that a real resequencer needs in case 42 never arrives.">
    <PlotStage formula="numbers given by the station" status={wentBack ? 'Went back in time' : frame.held.length ? 'Waiting for 42' : 'Order kept'} tone={wentBack ? 'danger' : frame.held.length ? 'signal' : 'success'}>
      <Drawing maxWidth={520} height={284} label={`Arrived so far: ${versionArrivals.slice(0, position).join(', ') || 'nothing'}. The display has shown ${frame.shown.join(', ') || 'nothing'}. Held: ${frame.held.join(', ') || 'none'}. Ignored: ${frame.ignored.join(', ') || 'none'}.`}>
        {width => {
          const px = index => 44 + index * (width - 60) / 4;
          const py = value => 220 - (value - 41) * 34;
          return <>
            <Head x={8} y={16}>Arriving</Head>
            {versionArrivals.map((value, index) => <Cell key={index} x={px(index) + 4} y={24} w={(width - 60) / 4 - 8} h={30} mono tone={index < position ? tone.message : tone.machine} strong={index === position - 1} dash={index < position ? undefined : '3 4'}>{index < position ? value : undefined}</Cell>)}
            {versionArrivals.map((_, index) => index < position && <Label key={index} x={px(index + 0.5)} y={74} size={13} tone={frames[index + 1].action === 'shown' ? tone.ack : frames[index + 1].action === 'held' ? tone.limit : c.muted}>{frames[index + 1].action}</Label>)}
            <Head x={8} y={112}>The display</Head>
            {[41, 42, 43].map(value => <g key={value}><path d={`M44 ${py(value)}H${width - 16}`} stroke={c.grid} /><Note x={36} y={py(value) + 5} anchor="end" mono>{value}</Note></g>)}
            {frames.slice(1, position + 1).flatMap((entry, index) => {
              const before = frames[index].shown;
              const added = entry.shown.slice(before.length);
              const values = added.length ? added : before.slice(-1);
              const w = (px(index + 1) - px(index)) / values.length;
              return values.map((value, item) => {
                const back = added.length > 0 && value < (item ? values[item - 1] : before.at(-1) ?? value);
                return <rect key={`${index}-${item}`} x={px(index) + item * w} y={py(value) - 5} width={w} height="10" fill={back ? tone.fault : tone.work} fillOpacity={added.length ? 0.8 : 0.35} />;
              });
            })}
            {counting(5).map(index => <Note key={index} x={px(index)} y={246} mono>{index}</Note>)}<Note x={px(2)} y={266}>arrivals so far</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} stepLabel="Next arrival" readout={`${position} of 4 arrived`} />
    <ControlGroup title="The rule of the display"><Segmented label="What it shows" value={policy} onChange={value => { setPolicy(value); clock.reset(); }} options={[['any', 'Show whatever arrives'], ['higher', 'Only a higher number'], ['gap', 'Wait for the gap']]} /></ControlGroup>
    <Outcome quiet={clock.playing} items={[['On the display now', frame.shown.at(-1) ?? 'nothing yet'], ['Shown in turn', frame.shown.join(', ') || 'nothing yet'], ['Held back', frame.held.join(', ') || 'none']]}>
      {position === 0 ? 'Nothing has arrived yet.' : wentBack ? repeated || frame.shown.length === 4 ? 'The display went from 43 back to 42 and then forward again.' : 'Reading 42 is older than 43, but it replaced it.'
        : frame.held.length ? 'Reading 43 is here, but 42 is missing. The display stays on 41 for now.'
          : policy === 'gap' && frame.shown.length === 3 ? 'All three readings were shown in order. Reading 43 had to wait for 42.'
            : policy === 'higher' && frame.ignored.includes(42) ? 'The display never goes back. Reading 42 is left out here, so a history has to store it elsewhere.' : 'So far the numbers have only gone up.'}
    </Outcome>
  </LaneLab>;
}

const designs = [['direct', 'Save, then publish'], ['outbox', 'Outbox'], ['inbox', 'Outbox + inbox']];

export function OutboxLab() {
  const [design, setDesign] = useState('direct');
  const [crash, setCrash] = useState('saved');
  const run = outboxHistory({ design, crash });
  const clock = useMoments(run.moments, { rate: 2.5, initial: 7 });
  const now = clock.time;
  const change = setter => value => { setter(value); clock.reset(); };
  const direct = design === 'direct';
  const saved = passed(run.savedAt, now);
  const effects = run.effects.filter(at => passed(at, now)).length;
  const over = passed(run.moments.at(-1), now);
  const lost = over && effects === 0;
  const row = !saved ? 'no row yet' : passed(run.markedAt, now) ? 'E18: sent' : 'E18: to send';
  return <LaneLab caption="The service corrects one reading and should publish one event, E18. The database, the broker and the network never fail here. Only the service program crashes, and it is back after 4 s.">
    <PlotStage formula="one correction, one alert check" status={lost ? 'Event never sent' : effects > 1 ? 'Handled twice' : effects ? 'Handled once' : 'On its way'} tone={lost || effects > 1 ? 'danger' : effects ? 'success' : 'signal'}>
      <Drawing maxWidth={640} height={lanesHeight(3, { y: 34, gap: 66, foot: 34 }) + 72} label={`${Math.round(now)} s. The correction is ${saved ? 'saved' : 'not saved'}. The consumer has handled the event ${effects} times.`}>
        {width => {
          const base = lanesHeight(3, { y: 34, gap: 66, foot: 34 });
          const w = (width - 24) / 2;
          return <>
            <Lanes x={84} w={width - 100} y={34} gap={66} foot={34} lanes={[{ name: 'Service', down: run.stopAt === null ? [] : [[run.stopAt, run.backAt]] }, { name: 'Broker' }, { name: 'Consumer' }]}
              domain={[0, 18]} ticks={[0, 4, 8, 12, 16]} unit="seconds" now={now} ghost cursor
              messages={run.messages.map(({ kind, ...message }) => ({ ...message, from: kind === 'event' ? 0 : 1, to: kind === 'event' ? 1 : 2, label: 'E18', tone: tone.message }))}
              events={[{ lane: 0, at: run.savedAt, label: 'saved', tone: tone.stored }, ...run.effects.map((at, index) => ({ lane: 2, at, label: index ? 'again' : 'handled', tone: index ? tone.fault : tone.work, below: true })), ...run.repeats.map(at => ({ lane: 2, at, label: 'known', tone: tone.limit, below: true }))]} />
            <Cell x={8} y={base + 20} w={w} h={34} tone={saved ? tone.stored : tone.machine} dash={saved ? undefined : '4 3'}>{saved ? '1.6 → 1.5 m' : '1.6 m'}</Cell><Note x={8 + w / 2} y={base + 12}>reading</Note>
            <Cell x={16 + w} y={base + 20} w={w} h={34} tone={direct || !saved ? tone.machine : tone.stored} dash={direct || !saved ? '4 3' : undefined}>{direct ? 'none' : row}</Cell><Note x={16 + w * 1.5} y={base + 12}>outbox table</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} readout={Math.round(now) + ' s'} />
    <ControlGroup title="The design and the fault">
      <Segmented label="How the event is published" value={design} onChange={change(setDesign)} options={designs} />
      <Segmented label="The service crashes" value={crash} onChange={change(setCrash)} options={[['none', 'Never'], ['saved', 'After saving'], ['published', 'After publishing']]} />
    </ControlGroup>
    <Outcome quiet={clock.playing} items={[['Correction', saved ? 'saved' : 'not yet'], ['Event reached the consumer', run.messages.filter(({ kind, arrive }) => kind === 'deliver' && passed(arrive, now)).length], ['Consumer acted', effects]]}>
      {lost ? 'The database has the new value, but the program forgot that it still had to publish. No consumer will ever hear of the correction.'
        : effects > 1 ? 'The service crashed before it marked the row as sent, so it published E18 again. The consumer acted twice.'
          : over && run.repeats.length ? 'E18 was published twice. The consumer’s inbox knew the ID and skipped the second one.'
            : over && !direct && crash === 'saved' ? 'After the restart, the outbox row was still there and marked “to send”. The event is late, but not lost.'
              : over ? direct && crash === 'published' ? 'This time the crash came late enough. A moment earlier the event would have been lost.' : 'Without a crash at a bad moment, the event is handled once.'
                : run.stopAt !== null && passed(run.stopAt, now) && !passed(run.backAt, now) ? 'The service has crashed. Only what is in the database survives.' : 'Step on to see what the consumer learns.'}
    </Outcome>
  </LaneLab>;
}
