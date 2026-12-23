import React from 'react';
import { ChipToggle, ControlGroup, LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Axes, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../figures/parts.jsx';
import { percent, polyline, quantity, Select, useSettings } from './controls.jsx';
import { filterPolicies, filterSeries } from './models.js';

const clockTime = minute => `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
const views = { calm: { from: 360, low: 405, high: 445 }, rise: { from: 780, low: 500, high: 620 }, peak: { from: 825, low: 700, high: 810 } };
const span = 30;

const heldLine = (values, from, to) => Array.from({ length: to - from }, (_, index) => from + index)
  .flatMap(minute => [[minute, values[minute]], [minute + 1, values[minute]]]);

/** Thirty minutes up close: every reading, the messages sent and what the receiver believes. */
function CloseUp({ result, settings, view }) {
  const { from, low, high } = views[view];
  const sent = new Map(result.sent.map(item => [item.minute, item]));
  const windowed = settings.policy === 'window';
  return <Axes fitContainer height={250} label={`Readings and received values from ${clockTime(from)} to ${clockTime(from + span)}`} xLabel={`Minutes after ${clockTime(from)}`} yUnit="Water level (mm)"
    xDomain={[0, span]} yDomain={[low, high]} xTicks={[0, 10, 20, 30]} yTicks={[low, (low + high) / 2, high]}>
    {(px, y, top, bottom) => { const x = minute => px(minute - from); return <g>
      {settings.policy === 'deadband' && settings.deadband > 0 && Array.from({ length: span }, (_, index) => {
        const held = result.reconstructed[from + index];
        const upper = Math.max(top, y(held + settings.deadband));
        const lower = Math.min(bottom, y(held - settings.deadband));
        return lower > upper && <rect key={index} x={x(from + index)} y={upper} width={x(from + 1) - x(from) + 0.4} height={lower - upper} fill={tone.wait} fillOpacity=".18" />;
      })}
      {windowed && Array.from({ length: span + 1 }, (_, index) => from + index).filter(minute => minute % settings.window === 0)
        .map(minute => <line key={minute} x1={x(minute)} x2={x(minute)} y1={top} y2={bottom} stroke={c.axis} strokeDasharray="4 4" />)}
      <polyline points={polyline(heldLine(result.reconstructed, from, from + span), x, y)} fill="none" stroke={windowed ? tone.compute : tone.link} strokeWidth="3" />
      {result.series.slice(from, from + span).map((mm, index) => {
        const filled = !windowed && sent.has(from + index);
        return <circle key={index} cx={x(from + index)} cy={y(mm)} r={filled ? 4.6 : 3} fill={filled ? tone.observation : c.plot} stroke={tone.observation} strokeWidth="1.8" />;
      })}
      {windowed && settings.includeMax && result.sent.filter(item => item.minute >= from && item.minute < from + span && item.max >= low && item.max <= high).map(item => {
        const start = Math.max(from, item.minute + 1 - settings.window);
        return <line key={item.minute} x1={x(start)} x2={x(item.minute + 1)} y1={y(item.max)} y2={y(item.max)} stroke={tone.decision} strokeWidth="2.6" strokeDasharray="6 4" />;
      })}
    </g>; }}
  </Axes>;
}

function WholeDay({ result, view }) {
  const from = views[view].from;
  return <Axes fitContainer height={250} label={`The whole day with ${result.messages} messages. Reported peak ${quantity(result.reportedPeak, 'mm', 0)}, true peak ${quantity(result.truePeak, 'mm', 0)}.`} xLabel="Hour of the day" yUnit="Water level (mm)"
    xDomain={[0, 24]} yDomain={[340, 820]} xTicks={[0, 6, 12, 18, 24]} yTicks={[400, 600, 800]}>
    {(hours, y, top, bottom) => { const x = minute => hours(minute / 60); return <g>
      <rect x={x(from)} y={top} width={Math.max(3, x(from + span) - x(from))} height={bottom - top} fill={c.ink} fillOpacity=".1" />
      <polyline points={polyline(result.series.map((mm, minute) => [minute, mm]).filter(([minute]) => minute % 4 === 0), x, y)} fill="none" stroke={tone.observation} strokeWidth="2" />
      <path d={result.sent.map(({ minute }) => `M${x(minute).toFixed(1)} ${bottom - 24}v20`).join('')} stroke={tone.link} strokeWidth="1.4" />
      <line x1={x(620)} x2={x(1060)} y1={y(result.reportedPeak)} y2={y(result.reportedPeak)} stroke={result.peakError > 1 ? tone.fault : tone.decision} strokeWidth="2.4" strokeDasharray="6 4" />
    </g>; }}
  </Axes>;
}

export default function FilteringLab(options) {
  const [settings, set] = useSettings({ policy: 'deadband', deadband: 5, heartbeat: 60, window: 15, includeMax: true, view: 'rise' }, options);
  const result = filterSeries(settings);
  const windowed = settings.policy === 'window';
  const kept = result.peakError <= 1;
  return (
    <LabInstrument className="system-lab edge-lab">
      <PlotStage formula={`${clockTime(views[settings.view].from)} to ${clockTime(views[settings.view].from + span)}, up close`} status={windowed ? `one summary per ${settings.window} min` : 'filled dots are sent'}>
        <CloseUp result={result} settings={settings} view={settings.view} />
      </PlotStage>
      <Legend items={[['Reading', tone.observation, 'dot'], windowed ? ['Window mean', tone.compute] : ['What the receiver believes', tone.link],
        ...(windowed && settings.includeMax ? [['Window maximum', tone.decision, 'dashed']] : []), ...(settings.policy === 'deadband' ? [['Too small a change to send', tone.wait, 'band']] : [])]} />
      <Segmented label="Look closely at" value={settings.view} onChange={value => set('view', value)} options={[['calm', 'Calm'], ['rise', 'The rise'], ['peak', 'The peak']]} />
      <PlotStage formula="the whole day" status={kept ? 'Peak kept' : 'Peak too low'} tone={kept ? 'success' : 'danger'}>
        <WholeDay result={result} view={settings.view} />
      </PlotStage>
      <Legend items={[['Each message', tone.link], ['Highest value reported', kept ? tone.decision : tone.fault, 'dashed'], ['Shown up close', c.muted, 'band']]} />
      <ControlGroup title="What the node sends">
        <Select name="Reporting policy" options={filterPolicies} value={settings.policy} onChange={value => set('policy', value)} />
        {settings.policy === 'deadband' && <>
          <Slider name="Deadband" value={settings.deadband} min={0} max={50} format={value => value + ' mm'} onChange={value => set('deadband', value)} />
          <Slider name="Heartbeat interval" value={settings.heartbeat} min={5} max={120} step={5} format={value => value + ' min'} onChange={value => set('heartbeat', value)} />
        </>}
        {windowed && <>
          <Slider name="Window length" value={settings.window} min={5} max={60} step={5} format={value => value + ' min'} onChange={value => set('window', value)} />
          <ChipToggle label="Include window maximum" checked={settings.includeMax} onChange={value => set('includeMax', value)} />
        </>}
      </ControlGroup>
      <div aria-live="polite">
        <p className="edge-event">{`${result.messages.toLocaleString('en')} messages instead of 1,440. ${kept ? 'The flood peak arrives in full.' : `The reported peak is ${quantity(result.peakError, 'mm', 1)} too low.`}`}</p>
        <Metrics items={[['Messages saved', percent(result.reduction)], [windowed ? 'Largest distance from the mean' : 'Largest error at the receiver', quantity(result.maxError, 'mm', 1)], ['True peak', quantity(result.truePeak, 'mm', 1)], ['Reported peak', quantity(result.reportedPeak, 'mm', 1)]]} />
      </div>
    </LabInstrument>
  );
}
