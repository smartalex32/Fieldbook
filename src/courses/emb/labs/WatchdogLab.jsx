import React, { useState } from 'react';
import { ChipToggle, ControlGroup, LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Bar, tone } from '../figures/parts.jsx';
import { watchdogHorizon, watchdogRun, watchdogWindow } from './watchdog-model.js';
import './emb-labs.css';

const [earliest, latest] = watchdogWindow;

function CountDrawing({ run, fault, windowed }) {
  const { refreshes, reset } = run;
  const end = reset?.at ?? watchdogHorizon;
  const healthy = fault === 'none';
  return <Drawing height={300} label={reset ? `The watchdog resets the chip at ${reset.at} milliseconds and the valve closes.` : `The watchdog never resets the chip. ${healthy ? 'The program is working.' : 'The valve is not being checked.'}`}>
    {width => {
      const x = time => 58 + time * (width - 76) / watchdogHorizon;
      const y = count => 150 - count;
      const points = refreshes.filter(time => time !== reset?.at);
      const ramp = [0, ...points].map((start, index) => {
        const stop = points[index] ?? end;
        return `M${x(start)} ${y(0)}L${x(stop)} ${y(stop - start)}${points[index] === undefined ? '' : `V${y(0)}`}`;
      }).join('');
      const peak = end - (points.at(-1) ?? 0);
      return <>
        <rect x={x(0)} y={y(latest)} width={x(watchdogHorizon) - x(0)} height={windowed ? latest - earliest : latest} fill={tone.hardware} fillOpacity=".13" />
        <Label x={x(watchdogHorizon) - 4} y={y(latest) + 16} anchor="end" size={13} tone={tone.hardware}>refresh allowed</Label>
        <line x1={x(0)} x2={x(watchdogHorizon)} y1={y(latest)} y2={y(latest)} stroke={tone.fault} strokeWidth="2.2" strokeDasharray="6 4" />
        <Label x={50} y={y(latest) + 5} anchor="end" size={13} tone={tone.fault}>{latest}</Label>
        {windowed && <>
          <line x1={x(0)} x2={x(watchdogHorizon)} y1={y(earliest)} y2={y(earliest)} stroke={tone.wait} strokeWidth="2" strokeDasharray="6 4" />
          <Label x={50} y={y(earliest) + 5} anchor="end" size={13} tone={tone.wait}>{earliest}</Label>
        </>}
        <line x1={x(0)} x2={x(watchdogHorizon)} y1={y(0)} y2={y(0)} stroke={c.axis} />
        <Label x={50} y={y(0) + 5} anchor="end" size={13} tone={c.muted}>0</Label>
        <Label x={4} y={16} anchor="start" size={13}>Watchdog count (ms)</Label>
        <path d={ramp} fill="none" stroke={tone.hardware} strokeWidth="2.8" strokeLinejoin="round" />
        {points.map((time, index) => <circle key={time} cx={x(time)} cy={y(time - (points[index - 1] ?? 0))} r="4" fill={tone.cpu} />)}
        {reset && <>
          <Cross x={x(reset.at)} y={y(peak)} />
          <line x1={x(reset.at)} x2={x(reset.at)} y1={y(peak) + 10} y2="244" stroke={tone.fault} strokeWidth="1.8" strokeDasharray="4 3" />
        </>}
        <Label x={50} y={184} anchor="end" size={13}>Checks</Label>
        {healthy ? <Bar x={x(0)} y={168} w={x(end) - x(0)} h={24} color={tone.cpu} label={x(end) > 220 ? 'valve checked' : ''} />
          : <Bar x={x(0)} y={168} w={x(end) - x(0)} h={24} color={tone.fault} dash="4 3" label={x(end) - x(0) > 100 ? 'valve not checked' : ''} />}
        <Label x={50} y={218} anchor="end" size={13}>Valve</Label>
        <Bar x={x(0)} y={202} w={x(end) - x(0)} h={24} color={tone.signal} label={x(end) - x(0) > 42 ? 'open' : ''} />
        {reset && <Bar x={x(reset.at)} y={202} w={x(watchdogHorizon) - x(reset.at)} h={24} color={tone.hardware} label="reset, held closed" />}
        <Axis x={x} y={246} ticks={[0, 100, 200, 300, 400]} unit="time (ms)" />
      </>;
    }}
  </Drawing>;
}

export default function WatchdogLab() {
  const [fault, setFault] = useState('none');
  const [refresher, setRefresher] = useState('timer');
  const [every, setEvery] = useState(90);
  const [windowed, setWindowed] = useState(true);
  const run = watchdogRun({ fault, refresher, every, windowed });
  const { reset } = run;
  const healthy = fault === 'none';
  const silent = fault === 'valve' && refresher === 'supervisor';
  // A reset caused only by a wrong period does not count as catching the fault.
  const good = healthy ? !reset : silent || fault === 'runaway' && Boolean(reset);
  const message = fault === 'runaway'
    ? reset ? 'The loop refreshes after 20 ms, long before 70 ms. The window treats that as a fault and resets the chip.' : 'Without the window, refreshes that come too early are accepted. The stuck program is never noticed.'
    : silent ? 'The supervisor sees no new valve check and does not refresh. The count reaches 120 ms and the chip is reset.'
      : reset ? `A refresh every ${every} ms is ${reset.reason === 'early' ? 'too early' : 'too late'}, so ${healthy ? 'a healthy chip is reset' : 'the chip is reset, but only because the period is wrong'}.`
        : healthy ? 'The program works and every refresh comes at an allowed time.' : 'The timer interrupt still refreshes on time. The watchdog is content although nobody checks the valve.';
  return (
    <LabInstrument className="system-lab emb-lab">
      <PlotStage formula="the count must be restarted in time" status={reset ? `Reset at ${reset.at} ms` : healthy ? 'Running' : 'Fault not noticed'} tone={good ? 'success' : 'danger'}>
        <CountDrawing run={run} fault={fault} windowed={windowed} />
      </PlotStage>
      <Legend items={[['Watchdog count', tone.hardware], ['Refresh', tone.cpu, 'dot'], ['Valve open', tone.signal, 'band'], ['Reset (✕)', tone.fault, 'band']]} />
      <ControlGroup title="What goes wrong">
        <Segmented label="Program" value={fault} onChange={setFault} options={[['none', 'Working'], ['valve', 'Valve check stops'], ['runaway', 'Runaway loop']]} />
      </ControlGroup>
      <ControlGroup title="Watchdog">
        {fault !== 'runaway' && <Segmented label="Who refreshes it" value={refresher} onChange={setRefresher} options={[['timer', 'Timer interrupt'], ['supervisor', 'Supervisor']]} />}
        {fault !== 'runaway' && !silent && <Slider name="Refresh every" value={every} min={30} max={150} step={10} format={value => value + ' ms'} onChange={setEvery} />}
        <ChipToggle label="Reject early refreshes (window)" checked={windowed} onChange={setWindowed} />
      </ControlGroup>
      <div aria-live="polite">
        <p className="emb-event">{message}</p>
        <Metrics items={[['Watchdog resets the chip', reset ? `At ${reset.at} ms` : 'Never'], ['Accepted refreshes in 400 ms', run.refreshes.length - (reset?.reason === 'early' ? 1 : 0)]]} />
      </div>
      <p className="lab-caption">The supervisor refreshes only when the valve has been checked since last time. The picture stops the count at the reset and leaves out the restart. The valve needs extra time to move after its current is removed.</p>
    </LabInstrument>
  );
}
