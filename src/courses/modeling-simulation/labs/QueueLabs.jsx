import React, { useState } from 'react';
import { c, ControlGroup, Drawing, Lab, Legend, Metrics, PlotStage, Segmented, Slider, StagePair } from '../../../components/lab/LabParts.jsx';
import { inUnit, Key, Line, Mark, Note } from '../../../components/lab/ModelParts.jsx';
import { Bay, tone, Truck, TruckRow } from '../figures/parts.jsx';
import { eventTimes, intakeTrace, queueAt, simulateIntake } from './models.js';

const seconds = inUnit('s');
const service = 20;

/** One line of three trucks behind a bay that is already busy. */
function Depot({ name, release, time, color }) {
  const starts = [0, 1, 2].map(k => release + k * service);
  const waiting = starts.flatMap((start, k) => start > time ? [k + 1] : []);
  const inside = time < release ? 0 : starts.findIndex(start => time >= start && time < start + service) + 1;
  return <PlotStage formula={name} status={`${waiting.length} in line`}><Drawing height={168} maxWidth={440} label={`${name} at ${time} seconds. ${waiting.length} trucks are waiting. ${inside ? 'Truck ' + inside + ' is in the bay.' : time < release ? 'An earlier truck is in the bay.' : 'The bay is empty.'}`}>{width => <>
    <Line d={`M8 104H${width - 8}`} />{waiting.map((truck, k) => <Truck key={truck} x={width - 128 - 46 * k} y={104} name={truck} color={tone.wait} />)}
    <Bay x={width - 52} y={104} w={66} h={52} name="bay" color={color}>{time < release ? <Truck x={width - 54} y={104} color={c.muted} /> : inside > 0 && <Truck x={width - 54} y={104} name={inside} color={color} />}</Bay>
    <Mark x={width - 10} y={134} anchor="end">{time < release ? `earlier truck leaves in ${release - time} s` : inside ? `truck ${inside} leaves in ${starts[inside - 1] + service - time} s` : 'bay is empty'}</Mark></>}</Drawing></PlotStage>;
}

export function SameCountLab() {
  const [first, setFirst] = useState(5);
  const [second, setSecond] = useState(50);
  const [time, setTime] = useState(20);
  return <Lab caption="Both depots start with three waiting trucks. Each truck needs 20 s in the bay. Only the time at which the bay comes free differs, so a count alone cannot predict what happens next.">
    <StagePair><Depot name="Depot A" release={first} time={time} color={tone.one} /><Depot name="Depot B" release={second} time={time} color={tone.two} /></StagePair>
    <ControlGroup title="State at the start"><Slider name="Clock" min={0} max={120} step={5} value={time} onChange={setTime} format={seconds} /><Slider name="Bay A comes free at" min={0} max={60} step={5} value={first} onChange={setFirst} format={seconds} /><Slider name="Bay B comes free at" min={0} max={60} step={5} value={second} onChange={setSecond} format={seconds} /></ControlGroup>
    <Metrics items={[['Truck 3 starts at A', seconds(first + 2 * service)], ['Truck 3 starts at B', seconds(second + 2 * service)]]} />
  </Lab>;
}

const { arrivals, durations } = intakeTrace;
export function IntakeTraceLab() {
  const [bays, setBays] = useState(1);
  const [time, setTime] = useState(80);
  const { trucks, maxWait } = simulateIntake(arrivals, durations, bays);
  const events = eventTimes(trucks);
  const index = events.findLastIndex(at => at <= time);
  const now = events[index];
  const { waiting, serving, left } = queueAt(trucks, now, bays);
  const happened = [
    ...trucks.flatMap(({ finish }, k) => finish === now ? [`${k + 1} leaves`] : []),
    ...trucks.flatMap(({ arrival }, k) => arrival === now ? [`${k + 1} arrives`] : []),
    ...trucks.flatMap(({ start }, k) => start === now ? [`${k + 1} starts`] : []),
  ];
  return <Lab caption="The clock stops only at events. At each one the model frees any finished bay, adds the arrival to the line and then sends the first truck in line to a free bay. Dotted outlines show what is still to come.">
    <StagePair>
      <PlotStage formula={`Depot at ${now} s`} status={waiting.length ? `${waiting.length} waiting` : 'no line'}><Drawing height={186} maxWidth={440} label={`At ${now} seconds: ${happened.join(', ')}. ${waiting.length} waiting.`}>{width => { const y = 82; return <>
        <Line d={`M8 ${y}H${width - 8}`} />{waiting.map((truck, k) => <Truck key={truck} x={width - 128 - 46 * k} y={y} name={truck + 1} color={tone.wait} />)}
        {serving.map((truck, bay) => <g key={bay}><Bay x={width - 50} y={y + 74 * bay} w={66} h={46} name={`bay ${bay + 1}`} color={bay ? tone.two : tone.one}>{truck >= 0 && <Truck x={width - 52} y={y + 74 * bay} name={truck + 1} color={bay ? tone.two : tone.one} />}</Bay></g>)}
        {bays === 2 && <Line d={`M${width - 96} ${y + 74}H${width - 8}`} />}
        <Mark x={12} y={24} anchor="start">{happened[0]}</Mark>{happened[1] && <Mark x={12} y={42} anchor="start">{happened[1]}</Mark>}{happened.length > 2 && <Mark x={96} y={24} anchor="start">{happened[2]}</Mark>}{happened.length > 3 && <Mark x={96} y={42} anchor="start">{happened[3]}</Mark>}
        <Note x={12} y={112} anchor="start">{left.length ? `left: ${left.map(k => k + 1).join(', ')}` : 'none have left'}</Note></>; }}</Drawing></PlotStage>
      <PlotStage formula="Each truck in time" status={`longest wait ${maxWait} s`}><Drawing height={186} maxWidth={440} label={`Waits in seconds: ${trucks.map(({ wait }) => wait).join(', ')}.`}>{width => { const x = at => 28 + at * (width - 46) / 200; return <>
        {trucks.map((truck, k) => <g key={k}><Mark x={18} y={37 + 28 * k} anchor="end" mono>{k + 1}</Mark><TruckRow truck={truck} x={x} y={24 + 28 * k} h={18} until={now} /></g>)}
        <Line d={`M${x(now)} 14V138`} color={c.ink} width={2} /><Line d={`M${x(0)} 138H${x(200)}`} width={1.5} />{[0, 50, 100, 150, 200].map(at => <Mark key={at} x={x(at)} y={156} color={c.muted} mono>{at}</Mark>)}<Note x={width / 2} y={177}>Time (s)</Note></>; }}</Drawing></PlotStage>
    </StagePair>
    <Key><Legend items={[['waiting, dashed', tone.wait, 'dashed'], ['in bay 1', tone.one, 'band'], ...(bays === 2 ? [['in bay 2', tone.two, 'band']] : []), ['clock', c.ink]]} /></Key>
    <ControlGroup title="Run the trace"><Slider name="Event" min={1} max={events.length} value={index + 1} onChange={value => setTime(events[value - 1])} format={value => `${value} of ${events.length}, at ${events[value - 1]} s`} /><Segmented label="Staffed bays" value={bays} onChange={setBays} options={[[1, 'One bay'], [2, 'Two bays']]} /></ControlGroup>
    <Metrics items={trucks.map(({ wait }, k) => [`Vehicle ${k + 1} waits`, seconds(wait)])} />
  </Lab>;
}
