import React, { useState } from 'react';
import { ControlGroup, LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Bar, Signal, tone } from '../figures/parts.jsx';
import { interruptClockMHz, interruptHorizon, pulseCycles, simulateInterrupts } from './interrupt-model.js';
import './emb-labs.css';

const cycles = value => value + ' cycles';
const lanes = [['Handler 2', 104], ['Handler 1', 140], ['Main', 176]];
const laneOf = state => state === 'Main' ? 176 : state.endsWith('2') ? 104 : 140;

function CpuDrawing({ spans, pulses, polls }) {
  const summary = pulses.map(({ index, latency }) => latency === null ? `Pulse ${index + 1} is missed.` : `Pulse ${index + 1} waits ${latency} cycles.`).join(' ');
  return <Drawing height={264} label={summary}>
    {width => {
      const x = cycle => 74 + cycle * (width - 92) / interruptHorizon;
      return <>
        {pulses.map(({ index, arrival, firstService, latency }) => {
          const top = 14 + index * 38;
          const missed = latency === null;
          return <g key={index}>
            <Label x={66} y={top + 18} anchor="end" size={13}>{'Pulse ' + (index + 1)}</Label>
            <Signal edges={[[0, 0], [arrival, 1], [arrival + pulseCycles, 0]]} end={interruptHorizon} x={x} high={top} low={top + 22} />
            {missed ? <>
              <Cross x={x(arrival + pulseCycles / 2)} y={top + 11} />
              <Label x={x(arrival + pulseCycles) + 12} y={top + 15} anchor="start" size={13} tone={tone.fault}>missed</Label>
            </> : <>
              <line x1={x(arrival)} x2={x(firstService)} y1={top + 28} y2={top + 28} stroke={tone.wait} strokeWidth="4" />
              <Label x={Math.max(x(firstService), x(arrival + pulseCycles)) + 6} y={top + 16} anchor="start" size={13} tone={tone.wait}>{`waits ${latency}`}</Label>
            </>}
            {!missed && <line x1={x(firstService)} x2={x(firstService)} y1={top + 28} y2={lanes[1 - index][1]} stroke={tone.wait} strokeWidth="1.4" strokeDasharray="3 3" />}
          </g>;
        })}
        {lanes.map(([name, y]) => <g key={name}>
          <Label x={66} y={y + 19} anchor="end" size={13}>{name}</Label>
          <line x1={x(0)} x2={x(interruptHorizon)} y1={y + 28} y2={y + 28} stroke={c.grid} />
        </g>)}
        {spans.map(({ start, end, state }) => <Bar key={start} x={x(start)} y={laneOf(state)} w={x(end) - x(start)} h={28}
          color={state === 'Main' ? c.axis : state.startsWith('Entry') ? tone.wait : tone.cpu} strong={state.startsWith('Service')} />)}
        {polls.map(cycle => <g key={cycle}>
          <line x1={x(cycle)} x2={x(cycle)} y1="10" y2="176" stroke={tone.cpu} strokeWidth="1.4" strokeDasharray="3 4" />
          <circle cx={x(cycle)} cy="190" r="4" fill={tone.cpu} />
        </g>)}
        <Axis x={x} y={214} ticks={[0, 50, 100, 150, 200]} unit="clock cycles" />
      </>;
    }}
  </Drawing>;
}

export default function InterruptLab() {
  const [mode, setMode] = useState('interrupt');
  const [first, setFirst] = useState(3);
  const [second, setSecond] = useState(1);
  const [handlerCycles, setHandlerCycles] = useState(28);
  const [pollCycles, setPollCycles] = useState(32);
  const [arrival, setArrival] = useState(40);
  const polling = mode === 'polling';
  const { spans, pulses } = simulateInterrupts({ mode, priorities: [first, second], handlerCycles, pollCycles, arrivals: [20, arrival] });
  // The loop can read the pins only while no handler is running.
  const polls = !polling ? [] : Array.from({ length: Math.ceil(interruptHorizon / pollCycles) }, (_, index) => index * pollCycles)
    .filter(cycle => spans.some(({ start, end, state }) => state === 'Main' ? start <= cycle && cycle < end : start === cycle));
  const missed = pulses.filter(({ latency }) => latency === null).length;
  const waitText = latency => latency === null ? 'Missed' : `${cycles(latency)} (${(latency / interruptClockMHz).toFixed(2)} µs)`;
  const waited = pulses[1].latency;
  const message = polling
    ? missed === 2 ? 'Neither pulse is high at the moment the program looks, so both are missed.' : missed ? `Pulse ${pulses.find(({ latency }) => latency === null).index + 1} comes and goes between two looks.` : 'Both pulses happen to be high when the program looks.'
    : waited === 12 && spans.some(({ state, start }) => state === 'Entry 2' && start === arrival && start < pulses[0].complete)
      ? pulses[0].firstService < arrival ? 'Request 2 is more urgent, so it cuts into handler 1. Handler 1 finishes afterwards.' : 'Request 2 is more urgent and arrives before handler 1 has started, so it runs first.'
      : waited > 12 ? `Request 2 has to wait until handler 1 can be left. It starts ${waited} cycles after its pulse.` : 'The two requests do not overlap, so each waits only for the entry steps.';
  return (
    <LabInstrument className="system-lab emb-lab">
      <PlotStage formula={polling ? 'look every ' + cycles(pollCycles) : 'hardware remembers each edge'} status={missed ? `${missed} missed` : 'Both caught'} tone={missed ? 'danger' : 'success'}>
        <CpuDrawing spans={spans} pulses={pulses} polls={polls} />
      </PlotStage>
      <Legend items={[['Pulse on the pin', tone.signal], ['Waiting or entry steps', tone.wait, 'band'], ['Handler running', tone.cpu, 'band'], ...(polling ? [['Program looks at the pins', tone.cpu, 'dot']] : [])]} />
      <Segmented label="How the program notices a pulse" value={mode} onChange={setMode} options={[['interrupt', 'Interrupt'], ['polling', 'Polling']]} />
      <ControlGroup title="Timing">
        <Slider name="Handler running time" value={handlerCycles} min={8} max={60} step={4} format={cycles} onChange={setHandlerCycles} />
        <Slider name="Second pulse starts at" value={arrival} min={20} max={100} step={5} format={value => 'cycle ' + value} onChange={setArrival} />
        {polling && <Slider name="Look at the pins every" value={pollCycles} min={4} max={64} step={4} format={cycles} onChange={setPollCycles} />}
      </ControlGroup>
      {!polling && <ControlGroup title="Priority: a smaller number is more urgent">
        <Slider name="Priority of request 1" value={first} min={1} max={4} onChange={setFirst} />
        <Slider name="Priority of request 2" value={second} min={1} max={4} onChange={setSecond} />
      </ControlGroup>}
      <div aria-live="polite">
        <p className="emb-event">{message}</p>
        <Metrics items={[['Pulse 1 waits', waitText(pulses[0].latency)], ['Pulse 2 waits', waitText(waited)]]} />
      </div>
      <p className="lab-caption">Each pulse lasts {pulseCycles} cycles at {interruptClockMHz} MHz. The wait runs from the start of the pulse to the first cycle of its handler. Entering a handler by interrupt takes 12 of those cycles.</p>
    </LabInstrument>
  );
}
