import React, { useState } from 'react';
import { ControlGroup, LabInstrument, PlaybackBar, PlotStage, usePlayhead } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Axis, levels, tone } from '../figures/parts.jsx';
import { gpioPwm } from './gpio-model.js';
import './emb-labs.css';

const windowTicks = 120;

function CounterDrawing({ period, compare, highTicks, tick }) {
  const count = tick % period;
  const starts = Array.from({ length: Math.ceil(windowTicks / period) }, (_, index) => index * period);
  const edges = starts.flatMap(start => highTicks === 0 ? [[start, 0]] : highTicks === period ? [[start, 1]] : [[start, 1], [start + highTicks, 0]])
    .filter(([time]) => time < windowTicks);
  return <Drawing height={284} label={`The count is ${count}. It is ${count < compare ? 'below' : 'not below'} the compare value ${compare}, so the output is ${count < compare ? 'high' : 'low'}.`}>
    {width => {
      const x = time => 58 + time * (width - 74) / windowTicks;
      const y = value => 152 - value * 2;
      // One stair per count: the counter holds each value for a whole tick.
      const stairs = Array.from({ length: windowTicks }, (_, time) => `${time ? 'V' : `M${x(0)} `}${y(time % period)}H${x(time + 1)}`).join('');
      return <>
        <Label x={50} y={96} anchor="end" size={13}>Count</Label>
        {starts.map(start => highTicks > 0 && <rect key={start} x={x(start)} y="26" width={x(Math.min(windowTicks, start + highTicks)) - x(start)} height="194" fill={tone.cpu} fillOpacity=".1" />)}
        <path d={stairs} fill="none" stroke={tone.hardware} strokeWidth="2.4" />
        <line x1={x(0)} x2={x(windowTicks)} y1={y(compare)} y2={y(compare)} stroke={tone.wait} strokeWidth="2.2" strokeDasharray="6 4" />
        <Label x={50} y={y(compare) + (compare > 20 && compare < 32 ? (compare < 26 ? 16 : -6) : 5)} anchor="end" size={13} tone={tone.wait}>{compare}</Label>
        <line x1={x(0)} x2={x(windowTicks)} y1="152" y2="152" stroke={c.axis} />
        <Label x={50} y={204} anchor="end" size={13}>Output</Label>
        <path d={levels(edges, windowTicks, x, 182, 212)} fill="none" stroke={tone.cpu} strokeWidth="2.8" />
        <line x1={x(tick)} x2={x(tick)} y1="26" y2="222" stroke={tone.signal} strokeWidth="2" />
        <circle cx={x(tick)} cy={y(count)} r="6" fill={tone.signal} stroke={c.plot} strokeWidth="2" />
        <Label x={Math.min(Math.max(x(tick), 90), width - 60)} y={16} size={13} tone={tone.signal}>{`count ${count}`}</Label>
        <Axis x={x} y={232} ticks={[0, 40, 80, 120]} unit="timer ticks" />
      </>;
    }}
  </Drawing>;
}

export default function TimerLab() {
  const [period, setPeriod] = useState(40);
  const [compare, setCompare] = useState(10);
  const clock = usePlayhead({ duration: windowTicks - 1, rate: 12, step: 1, initial: 6 });
  const tick = Math.floor(clock.time + 1e-6);
  const { duty, highTicks } = gpioPwm({ modeBit: true, outputBit: true, periodTicks: period, compareTicks: compare });
  const count = tick % period;
  const high = count < compare;
  return (
    <LabInstrument className="system-lab emb-lab">
      <PlotStage formula="high while count < compare" status={high ? 'Output high' : 'Output low'} tone={high ? 'primary' : 'signal'}>
        <CounterDrawing period={period} compare={compare} highTicks={highTicks} tick={tick} />
      </PlotStage>
      <Legend items={[['Counter', tone.hardware], ['Compare value', tone.wait, 'dashed'], ['Output pin', tone.cpu], ['Now', tone.signal, 'dot']]} />
      <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="Next tick" readout={`Tick ${tick}`} />
      <ControlGroup title="Timer settings">
        <Slider name="Counts in one period" value={period} min={10} max={60} format={value => value + ' counts'} onChange={setPeriod} />
        <Slider name="Compare value" value={compare} min={0} max={60} onChange={setCompare} />
      </ControlGroup>
      <div aria-live={clock.playing ? 'off' : 'polite'}>
        <p className="emb-event">{highTicks === 0 ? 'No count is below 0, so the output never goes high.'
          : highTicks === period ? `Every count from 0 to ${period - 1} is below ${compare}, so the output never goes low.`
            : `Count ${count} is ${high ? 'below' : 'not below'} ${compare}, so the output is ${high ? 'high' : 'low'}.`}</p>
        <Metrics items={[['High in each period', `${highTicks} of ${period} counts`], ['Duty cycle', (100 * duty).toFixed(1) + '%']]} />
      </div>
      <p className="lab-caption">Duty cycle is the share of each period that the output is high. A shorter period repeats more often, while the compare value sets how long each pulse lasts.</p>
    </LabInstrument>
  );
}
