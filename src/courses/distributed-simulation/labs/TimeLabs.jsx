import React, { useState } from 'react';
import { c, ChipToggle, ControlGroup, Drawing, FigurePlot, Lab, Legend, Metrics, Playback, PlotStage, Segmented, Slider, StagePair, usePlayhead } from '../../../components/lab/LabParts.jsx';
import { Arrow, Block, Curve, Dots, Guide, inUnit, Key, Line, Mark, show } from '../../../components/lab/ModelParts.jsx';
import { Envelope, Event, TimeAxis, tone } from '../figures/parts.jsx';
import { crossings, deliverMessages, grantTrace, pacedRun, polledCrossings, synchronizationWindow } from './models.js';

const seconds = inUnit('s');
const tenths = inUnit('s', 1);
const hundredths = inUnit('s', 2);

export function PaceLab() {
  const [rate, setRate] = useState(2);
  const [cost, setCost] = useState(0.4);
  const steps = pacedRun(rate, cost);
  const last = steps.at(-1);
  const lateSteps = steps.filter(({ late }) => late > 0.001).length;
  const end = Math.max(12, Math.ceil(last.shown / 4) * 4);
  return <Lab caption="The model needs some real time to work out each scenario second. If it finishes early, it waits for the due time. If it finishes late, waiting cannot give that time back. Here every step takes the same time, so each one finishes further behind.">
    <StagePair>
      <PlotStage formula="Work and waiting" status={lateSteps ? `${lateSteps} of 10 steps late` : 'every step on time'} tone={lateSteps ? 'warning' : 'primary'}><Drawing height={264} maxWidth={440} label={`Each step takes ${show(cost, 1)} wall seconds and is due every ${show(1 / rate, 2)} seconds.`}>{width => { const x = time => 34 + time * (width - 52) / end; return <>
        <Mark x={12} y={20} anchor="start">Step, and the wall time it used</Mark>{steps.map(({ simulation, due, ready, shown }) => { const y = 14 + simulation * 19; return <g key={simulation}><Mark x={26} y={y + 11} anchor="end" color={c.muted} mono>{simulation}</Mark><Block x={x(ready - cost)} y={y} w={x(cost) - x(0)} h={13} color={ready > due + 0.001 ? tone.fault : tone.tram} />{shown > ready + 0.001 && <Block x={x(ready)} y={y} w={x(shown) - x(ready)} h={13} color={tone.late} open dash="3 3" />}<Line d={`M${x(due)} ${y - 2}v17`} color={c.ink} width={2.4} /></g>; })}
        <Line d={`M${x(0)} 222H${x(end)}`} width={1.6} />{Array.from({ length: 5 }, (_, k) => k * end / 4).map(time => <Mark key={time} x={x(time)} y={238} color={c.muted} mono>{time}</Mark>)}<Mark x={width / 2} y={257} color={c.muted}>Wall time (s)</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Target and actual" status={`last step ${last.late > 0.001 ? hundredths(last.late) + ' late' : 'on time'}`} tone={last.late > 0.001 ? 'warning' : 'primary'}><Drawing height={264} maxWidth={440} label={`Simulation second 10 is due at ${show(last.due, 2)} and shown at ${show(last.shown, 2)} wall seconds.`}>{width => <FigurePlot x={44} y={34} w={width - 62} h={176} xDomain={[0, end]} yDomain={[0, 10.6]} xTicks={Array.from({ length: 5 }, (_, k) => k * end / 4)} yTicks={[0, 5, 10]} xLabel="Wall time (s)" yLabel="Simulation time (s)">{(px, py) => <><Curve points={[[0, 0], [10 / rate, 10]]} px={px} py={py} tone={c.ink} dash="6 4" /><Curve points={[[0, 0], ...steps.map(({ shown, simulation }) => [shown, simulation])]} px={px} py={py} tone={tone.tram} width={1.6} /><Dots points={steps.map(({ shown, simulation }) => [px(shown), py(simulation)])} color={tone.tram} r={3.5} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Key><Legend items={[['working', tone.tram, 'square'], ['finished late', tone.fault, 'square'], ['waiting, dashed', tone.late, 'dashed'], ['due', c.ink]]} /></Key>
    <ControlGroup title="Pace and work"><Slider name="Target pace" min={0.5} max={4} step={0.5} value={rate} onChange={setRate} format={value => `${value} simulated s per wall s`} /><Slider name="Work per step" min={0.1} max={3} step={0.1} value={cost} onChange={setCost} format={value => `${show(value, 1)} wall s`} /></ControlGroup>
    <Metrics items={[['Second 10 is due at', hundredths(last.due)], ['Second 10 is shown at', hundredths(last.shown)], ['Late by', hundredths(last.late)], ['Most work a step can take', hundredths(1 / rate)]]} />
  </Lab>;
}

const steps = [0.5, 1, 2, 4];
export function StepEventLab() {
  const [stepIndex, setStep] = useState(1);
  const step = steps[stepIndex];
  const seen = polledCrossings(step);
  const clock = usePlayhead({ duration: 8, rate: 1.2, step, startAtEnd: true });
  const ticks = Array.from({ length: Math.round(8 / step) }, (_, k) => (k + 1) * step);
  const worst = Math.max(...seen.map(({ delay }) => delay));
  const shared = ticks.filter(tick => seen.filter(row => row.seen === tick).length > 1);
  return <Lab caption="Trams cross at 2.3, 4.1, 4.8 and 7.5 s. The event queue goes straight to each crossing. The stepped controller looks only at its ticks, so a crossing has to wait for the next one. Dashed lines join each crossing to the tick that finds it.">
    <PlotStage formula={`Scenario at ${show(clock.time, 1)} s`} status={`longest wait ${hundredths(worst)}`}><Drawing height={276} maxWidth={620} label={`With a ${step} second step the four crossings are found at ${seen.map(row => row.seen).join(', ')} seconds.`}>{width => { const at = time => 24 + time * (width - 48) / 8; return <>
      <Mark x={12} y={20} anchor="start" color={tone.signal}>Event queue: 4 wake-ups</Mark><Line d={`M${at(0)} 72H${at(8)}`} width={2} />{crossings.map(time => <Event key={time} x={at(time)} y={72} h={24} open={time > clock.time} />)}
      {seen.map(({ time, seen: tick }) => <Guide key={time} d={`M${at(time)} 76L${at(tick)} 142`} color={tone.late} width={1.8} />)}<Line d={`M${at(0)} 178H${at(8)}`} width={2} />{ticks.map(tick => { const found = seen.filter(row => row.seen === tick).length; return <g key={tick}><Event x={at(tick)} y={178} h={found ? 28 : 14} open={!found || tick > clock.time} color={tone.tram} /></g>; })}
      <Guide d={`M${at(clock.time)} 30V186`} color={c.ink} />{[0, 2, 4, 6, 8].map(time => <Mark key={time} x={at(time)} y={200} color={c.muted} mono>{time}</Mark>)}<Mark x={width / 2} y={222} color={c.muted}>Simulation time (s)</Mark><Mark x={12} y={246} anchor="start" color={tone.tram}>{`Stepped: ${ticks.length} wake-ups`}</Mark><Mark x={12} y={266} anchor="start">Tall: finds a crossing. Short: finds none.</Mark></>; }}</Drawing></PlotStage>
    <Playback clock={clock} stepLabel={`Forward ${step} s`} readout={tenths(clock.time)} />
    <ControlGroup title="Controller"><Slider name="Step between looks" min={0} max={3} value={stepIndex} onChange={setStep} format={index => `${steps[index]} s`} /></ControlGroup>
    <Metrics items={[['Crossing at 2.3 s is found at', tenths(seen[0].seen)], ['Longest wait', hundredths(worst)], ['Crossings found in one look', shared.length ? `more than one, at ${shared.map(tick => tick + ' s').join(', ')}` : 'one at a time']]} />
  </Lab>;
}

const listTimes = times => times.length ? times.map(time => time + ' s').join(', ') : 'None';
export function SynchronizationLab({ initialMode = 'conservative' }) {
  const [optimistic, setOptimistic] = useState(initialMode === 'optimistic');
  const [lookahead, setLookahead] = useState(1);
  const [inputTime, setInputTime] = useState(11);
  const model = synchronizationWindow(lookahead, inputTime);
  const { boundSeconds, inputSeconds, replay, checkpoint } = model;
  const status = optimistic ? replay.length ? `${replay.length} to run again` : 'nothing to undo' : `${model.safe.length} safe, ${model.waits.length} waiting`;
  return <Lab caption="The receiver has events ready at 10, 12 and 13 s. The careful method runs only events before the sender’s promise. The optimistic method runs all three at once, and goes back if a late message shows that it was too soon.">
    <PlotStage formula={optimistic ? 'Run ahead and repair' : 'Wait for a promise'} status={status} tone={optimistic && replay.length ? 'warning' : 'primary'}><Drawing height={226} maxWidth={620} label="Local events and the incoming time on one simulation timeline">{width => { const at = time => 26 + (time - 8) * (width - 52) / 8; return <>
      <Mark x={12} y={20} anchor="start" color={tone.tram}>{`Sender: at 9 s, promises ${lookahead} s`}</Mark><Dots points={[[at(9), 44]]} color={tone.tram} r={6} /><Line d={`M${at(9)} 44H${at(boundSeconds)}`} color={tone.tram} width={7} />{!optimistic && <rect x={at(8)} y="60" width={at(boundSeconds) - at(8)} height="94" fill={tone.signal} fillOpacity=".12" />}<Guide d={`M${at(boundSeconds)} 34V154`} color={tone.late} width={2.4} dash="6 4" />
      {optimistic && <><Envelope x={at(inputSeconds)} y={74} color={tone.fault} /><Arrow x1={at(inputSeconds)} y1={84} x2={at(inputSeconds)} y2={108} color={tone.fault} /></>}<Mark x={12} y={optimistic ? 104 : 84} anchor="start" color={tone.signal}>Receiver</Mark><TimeAxis at={at} y={154} from={8} to={16} ticks={[8, 10, 12, 14, 16]} />
      {model.localEvents.map(time => { const undone = optimistic && replay.includes(time); const waits = !optimistic && model.waits.includes(time); return <Event key={time} x={at(time)} y={154} h={30} open={waits} color={undone ? tone.late : tone.signal} />; })}<Mark x={width / 2} y={196} color={c.muted}>Simulation time (s)</Mark><Mark x={12} y={217} anchor="start">{optimistic ? replay.length ? `Go back to ${checkpoint === null ? 'the start' : checkpoint + ' s'}, then run again.` : 'The message fits after the work done.' : model.waits.length ? 'Rings are waiting for a later promise.' : 'All three events are safe to run.'}</Mark></>; }}</Drawing></PlotStage>
    <Key><Legend items={optimistic ? [['late message', tone.fault, 'square'], ['must run again', tone.late, 'dot'], ['stays', tone.signal, 'dot']] : [['promise', tone.tram], ['limit, dashed', tone.late, 'dashed'], ['safe event', tone.signal, 'dot']]} /></Key>
    <ControlGroup title="Sender and method"><Slider name="Sender lookahead" value={lookahead} min={0} max={5} format={seconds} onChange={setLookahead} />{optimistic && <Slider name="Late input timestamp" value={inputSeconds} min={boundSeconds} max={15} format={seconds} onChange={setInputTime} />}<ChipToggle label="Process optimistically" checked={optimistic} onChange={setOptimistic} /></ControlGroup>
    <Metrics items={[['Earliest allowed incoming time', seconds(boundSeconds)], ...(optimistic ? [['Straggler recovery', !replay.length ? 'No rollback required' : checkpoint === null ? 'Go back to the start' : `Go back to the state after ${checkpoint} s`], ['Local events to replay', listTimes(replay)]] : [['Safe to process', listTimes(model.safe)], ['Waiting for a later promise', listTimes(model.waits)]])]} />
  </Lab>;
}

export function OrderLab() {
  const [extra, setExtra] = useState(150);
  const [order, setOrder] = useState('receive');
  const ordered = order === 'stamp';
  const { messages, log } = deliverMessages(extra, ordered);
  const wrong = log.some((stamp, k) => k > 0 && stamp < log[k - 1]);
  const held = Math.max(...messages.map(({ arrival, delivery }) => delivery - arrival));
  return <Lab caption="Four messages are on their way to the recorder. The one stamped 4 s is slow. Receive order hands each message on the moment it lands. Time-stamp order holds the later stamps until the slow one is in.">
    <PlotStage formula={ordered ? 'Time-stamp order' : 'Receive order'} status={wrong ? 'stamps out of order' : 'stamps in order'} tone={wrong ? 'warning' : 'primary'}><Drawing height={268} maxWidth={620} label={`The recorder gets the stamps in this order: ${log.join(', ')}.`}>{width => { const x = ms => 74 + ms * (width - 100) / 620; return <>
      <Mark x={12} y={20} anchor="start">Stamp, landing and hand-over</Mark>{messages.map(({ stamp, arrival, delivery }, k) => { const y = 48 + k * 32; return <g key={stamp}><Mark x={12} y={y + 5} anchor="start" mono>{`${stamp} s`}</Mark><Line d={`M${x(0)} ${y}H${x(arrival)}`} color={tone.tram} width={1.6} />{delivery > arrival && <Line d={`M${x(arrival)} ${y}H${x(delivery) + 18}`} color={tone.late} width={6} />}<Envelope x={x(arrival)} y={y} color={stamp === 4 ? tone.late : tone.tram} /><Dots points={[[x(delivery) + 18, y]]} color={tone.signal} r={6} /></g>; })}
      <Line d={`M${x(0)} 172H${x(620)}`} width={1.6} />{[0, 200, 400, 600].map(ms => <Mark key={ms} x={x(ms)} y={189} color={c.muted} mono>{ms}</Mark>)}<Mark x={x(310)} y={207} color={c.muted}>Wall time (ms)</Mark><Mark x={12} y={242} anchor="start">Recorder:</Mark>{log.map((stamp, k) => <g key={stamp}><rect x={92 + k * 42} y="226" width="36" height="25" rx="4" fill={c.plot} stroke={k && stamp < log[k - 1] ? tone.fault : tone.signal} strokeWidth="2" strokeDasharray={k && stamp < log[k - 1] ? '4 3' : undefined} /><Mark x={110 + k * 42} y={243} mono>{stamp}</Mark></g>)}</>; }}</Drawing></PlotStage>
    <Key><Legend items={[['lands', tone.tram, 'square'], ['held back', tone.late], ['handed on', tone.signal, 'dot']]} /></Key>
    <ControlGroup title="Delivery"><Segmented label="Order" value={order} onChange={setOrder} options={[['receive', 'Receive order'], ['stamp', 'Time-stamp order']]} /><Slider name="Extra delay for the 4 s message" min={0} max={400} step={50} value={extra} onChange={setExtra} format={inUnit('ms')} /></ControlGroup>
    <Metrics items={[['Order in the recorder', log.map(stamp => stamp + ' s').join(', ')], ['Longest time held back', `${held} ms`], ['Can it be replayed as it stands?', wrong ? 'no, sort by stamp first' : ordered ? 'yes, the order is guaranteed' : 'this time, by luck']]} />
  </Lab>;
}

export function GrantLab() {
  const [changeAt, setChange] = useState(4);
  const [uninterruptible, setUninterruptible] = useState(false);
  const { steps: trace, seenAt, late } = grantTrace(changeAt, uninterruptible);
  const clock = usePlayhead({ duration: trace.length - 1, rate: 0.8, step: 1, initial: 0 });
  const index = Math.min(trace.length - 1, Math.floor(clock.time + 1e-9));
  const now = trace[index];
  const known = now.feeder >= seenAt;
  return <Lab caption="Watch the two clocks. The feeder cannot move until the coordinator allows it. If it accepts an early grant, it learns of the charger at once. If it refuses to be interrupted, it runs on to 8 s with the old power.">
    <PlotStage formula="Time asked for and time granted" status={now.text} tone={late && index === trace.length - 1 ? 'warning' : 'primary'}><Drawing height={252} maxWidth={620} label={`${now.text} Feeder at ${now.feeder} seconds, charger at ${now.charger} seconds.`}>{width => { const at = time => 34 + time * (width - 60) / 8; const row = (y, name, time, color, dy = -22) => <g><Mark x={12} y={y + dy} anchor="start" color={color}>{name}</Mark><Line d={`M${at(0)} ${y}H${at(8)}`} width={2} /><Line d={`M${at(0)} ${y}H${at(time)}`} color={tone.hub} width={7} /><Dots points={[[at(time), y]]} color={color} r={7} /></g>; return <>
      {row(50, `Charger model: at ${now.charger} s`, now.charger, tone.tram)}{row(150, `Feeder model: at ${now.feeder} s`, now.feeder, tone.signal, 28)}{index > 0 && <Event x={at(changeAt)} y={50} h={0} color={tone.tram} />}
      {index > 0 && <><Guide d={`M${at(changeAt)} 58L${at(seenAt)} 140`} color={late ? tone.fault : tone.tram} width={2.2} dash={known ? undefined : '4 4'} /><Envelope x={(at(changeAt) + at(seenAt)) / 2} y={99} color={late ? tone.fault : tone.tram} /></>}<Mark x={12} y={196} anchor="start">{known ? 'knows: 9 kW' : 'knows: 0 kW'}</Mark>{[0, 2, 4, 6, 8].map(time => <Mark key={time} x={at(time)} y={218} color={c.muted} mono>{time}</Mark>)}<Mark x={width / 2} y={240} color={c.muted}>Simulation time (s)</Mark></>; }}</Drawing></PlotStage>
    <Playback clock={clock} stepLabel="Next message" readout={`message ${index + 1} of ${trace.length}`} />
    <Key><Legend items={[['granted time', tone.hub], ['power message', late ? tone.fault : tone.tram, 'square']]} /></Key>
    <ControlGroup title="Scenario"><Slider name="Charger switches on at" min={1} max={7} value={changeAt} onChange={setChange} format={seconds} /><ChipToggle label="Feeder refuses early grants" checked={uninterruptible} onChange={setUninterruptible} /></ControlGroup>
    <Metrics items={[['Feeder first knows about 9 kW at', seconds(seenAt)], ['Late by', seconds(late)], ['Grants the feeder receives before 8 s', uninterruptible ? 'none' : `one, at ${changeAt} s`]]} />
  </Lab>;
}
