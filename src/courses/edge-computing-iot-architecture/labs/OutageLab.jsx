import React from 'react';
import { ControlGroup, LabInstrument, PlaybackBar, PlotStage, Segmented, usePlayhead } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Ledger } from '../../../components/lab/SystemPlot.jsx';
import { Axis, Note, plot, tone } from '../figures/parts.jsx';
import { niceMax, quantity, useSettings } from './controls.jsx';
import { spoolClasses } from './models.js';
import { spoolContents } from './recovery-model.js';

const mb = bytes => quantity(bytes / 1e6, 'MB', 1);
const minutes = seconds => seconds < 90 ? quantity(seconds, 's', 0) : quantity(seconds / 60, 'min', 0);

/** The clock runs from 0 to 1 through the outage and from 1 to 2 through the time after it. */
function SpoolDrawing({ settings, contents, position, afterSpan }) {
  const { outageHours } = settings;
  const { plan } = contents;
  const hour = Math.min(1, position) * outageHours;
  const topMb = niceMax(Math.max(plan.capacity, 1e6) / 1e6);
  return <Drawing height={348} label={`The store holds ${mb(contents.backlog)} of ${mb(plan.capacity)}. ${mb(contents.lostBytes)} are lost.`}>
    {width => {
      const x = value => 14 + value * (width - 34) / outageHours;
      const row = (y, name, strip) => <g>
        <Note x={14} y={y - 6} anchor="start">{name}</Note>
        <rect x={x(0)} y={y} width={x(outageHours) - x(0)} height="24" fill={c.plot} stroke={tone.idle} strokeWidth="1.2" strokeDasharray="3 3" />
        <rect x={x(0)} y={y} width={x(hour) - x(0)} height="24" fill={tone.fault} fillOpacity=".12" stroke={tone.fault} strokeWidth="1.4" strokeDasharray="4 3" />
        {strip && <rect x={x(strip.from)} y={y} width={x(strip.to) - x(strip.from)} height="24" fill={c.plot} />}
        {strip && <rect x={x(strip.from)} y={y} width={x(strip.to) - x(strip.from)} height="24" fill={tone.observation} fillOpacity=".5" stroke={tone.observation} strokeWidth="1.6" />}
        {strip && strip.sent > strip.from && <rect x={x(strip.from)} y={y} width={x(strip.sent) - x(strip.from)} height="24" fill={c.plot} />}
        {strip && strip.sent > strip.from && <rect x={x(strip.from)} y={y} width={x(strip.sent) - x(strip.from)} height="24" fill={tone.decision} fillOpacity=".35" stroke={tone.decision} strokeWidth="1.6" />}
      </g>;
      const left = 44;
      const middle = left + (width - left - 14) * 0.6;
      const right = width - 16;
      const y = megabytes => 300 - megabytes * 100 / topMb;
      const beforeX = part => left + part * (middle - 10 - left);
      const afterX = part => middle + 10 + part * (right - middle - 10);
      const full = plan.fillSeconds === null ? 1 : plan.fillSeconds / 3600 / outageHours;
      const steps = [0, 0.25, 0.5, 0.75, 1];
      const cursor = position <= 1 ? beforeX(position) : afterX(position - 1);
      return <>
        {row(24, 'Alerts and readings', contents.urgent)}{row(74, 'Images', contents.image)}
        <Axis x={x} y={104} ticks={[0, 0.5, 1].map(part => part * outageHours)} format={value => String(Number(value.toFixed(1)))} unit="recorded at this hour of the outage" />
        <Note x={14} y={178} anchor="start">Store level (MB)</Note>
        {[0, topMb / 2, topMb].map(value => <Note key={value} x={left - 6} y={y(value) + 5} anchor="end" mono weight={500} tone={c.muted}>{value}</Note>)}
        <rect x={left} y="196" width={middle - 10 - left} height="104" fill={tone.fault} fillOpacity=".06" />
        <path d={`M${left} 196V300H${middle - 10}M${middle + 10} 196V300H${right}`} fill="none" stroke={c.axis} strokeWidth="1.4" />
        <path d={`M${left} ${y(plan.capacity / 1e6)}H${right}`} stroke={tone.wait} strokeWidth="2" strokeDasharray="6 4" />
        <path d={plot([[beforeX(0), y(0)], [beforeX(full), y(plan.storedBytes / 1e6)], [beforeX(1), y(plan.storedBytes / 1e6)]])} fill="none" stroke={tone.link} strokeWidth="2.6" />
        <path d={plot(steps.concat(0.1, 0.9, 0.87).toSorted((a, b) => a - b).map(part => [afterX(part), y(Math.max(0, Math.min(plan.capacity, plan.storedBytes - plan.spare * part * afterSpan)) / 1e6)]))} fill="none" stroke={tone.link} strokeWidth="2.6" />
        <path d={`M${cursor} 190V304`} stroke={c.ink} strokeWidth="2" /><circle cx={cursor} cy={y(contents.backlog / 1e6)} r="5.5" fill={tone.link} stroke={c.plot} strokeWidth="1.5" />
        {position < 1 && position >= full && full < 1 && <Cross x={cursor} y={y(plan.capacity / 1e6) - 1} size={5} />}
        {[[beforeX(0), '0', 'start'], [beforeX(1), `${outageHours} h`, 'end'], [afterX(0), '0', 'start'], [right, minutes(afterSpan), 'end']].map(([at, text, anchor], index) => <Note key={index} x={at} y={318} anchor={anchor} mono weight={500} tone={c.muted}>{text}</Note>)}
        <Note x={(left + middle) / 2 - 5} y={338} tone={tone.fault}>link down</Note><Note x={(middle + right) / 2 + 5} y={338} tone={tone.decision}>link back</Note>
      </>;
    }}
  </Drawing>;
}

export default function OutageLab(options) {
  const [settings, set] = useSettings({ outageHours: 12, spoolMb: 64, linkKbps: 256, overflow: 'newest', order: 'priority' }, options);
  const clock = usePlayhead({ duration: 2, rate: 0.25, step: 0.1, initial: 1 });
  const position = Number(clock.time.toFixed(4));
  const { plan } = spoolContents(settings);
  const afterSpan = plan.drainSeconds ? plan.drainSeconds * 1.15 : 3600;
  const contents = spoolContents(settings, { hour: Math.min(1, position) * settings.outageHours, after: Math.max(0, position - 1) * afterSpan });
  const whole = { ...contents, plan };
  const kept = plan.retainedWindows;
  const lossText = plan.lostBytes === 0 ? 'Nothing is lost. The store is large enough for this outage.'
    : settings.overflow === 'newest' ? 'The store is full, so the end of the outage is missing.'
      : settings.overflow === 'oldest' ? 'Old records made room for new ones, so the start of the outage is missing.'
        : plan.lost.reading > 0 ? 'Even without images, the store is too small for the readings.' : 'Only images are missing. Every alert and every reading is still there.';
  const readout = position <= 1 ? `${(position * settings.outageHours).toFixed(1)} h into the outage` : `${minutes((position - 1) * afterSpan)} after the link returned`;
  return (
    <LabInstrument className="system-lab edge-lab">
      <PlotStage formula="one camera gateway" status={position < 1 ? 'Link down' : contents.backlog < 1 ? 'Store is empty' : `${mb(contents.backlog)} waiting`} tone={position < 1 ? 'danger' : contents.backlog < 1 ? 'success' : 'warning'}>
        <SpoolDrawing settings={settings} contents={whole} position={position} afterSpan={afterSpan} />
      </PlotStage>
      <Legend items={[['In the store', tone.observation, 'band'], ['Sent', tone.decision, 'band'], ['Lost', tone.fault, 'dashed'], ['Store level', tone.link], ['Store is full', tone.wait, 'dashed']]} />
      <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="Next step" readout={readout} />
      <ControlGroup title="Rules at the gateway">
        <Segmented label="When the store is full" value={settings.overflow} onChange={value => set('overflow', value)} options={[['newest', 'Drop newest'], ['oldest', 'Drop oldest'], ['images', 'Images first']]} />
        <Segmented label="Send first" value={settings.order} onChange={value => set('order', value)} options={[['priority', 'Alerts, readings'], ['fifo', 'Oldest']]} />
      </ControlGroup>
      <ControlGroup title="Outage and equipment">
        <Slider name="Outage duration" value={settings.outageHours} min={2} max={36} format={value => value + ' h'} onChange={value => set('outageHours', value)} />
        <Slider name="Spool capacity" value={settings.spoolMb} min={8} max={256} step={4} format={value => value + ' MB'} onChange={value => set('spoolMb', value)} />
        <Slider name="Restored link rate" value={settings.linkKbps} min={16} max={1024} step={16} format={value => value + ' kbit/s'} onChange={value => set('linkKbps', value)} />
      </ControlGroup>
      <div aria-live={clock.playing ? 'off' : 'polite'}>
        <p className="edge-event">{lossText}{plan.drainSeconds === null ? ' The link is no faster than the new data, so the store never empties.' : ''}</p>
        <Metrics items={[['Lost in the outage', mb(plan.lostBytes)], ['Store empty after', plan.drainSeconds === null ? 'never' : minutes(plan.drainSeconds)], ['Saved readings sent after', plan.urgentSeconds === null ? 'never' : minutes(plan.urgentSeconds)]]} />
      </div>
      <Ledger label="Read each kind of data as a table" columns={['Data', 'Arrives at', 'In the outage', 'Kept', 'Lost', 'Hours kept']}
        rows={Object.entries(spoolClasses).map(([id, entry]) => [entry.title, quantity(entry.rate, 'B/s'), quantity(plan.arrived[id] / 1e6, 'MB', 3), quantity(plan.stored[id] / 1e6, 'MB', 3), quantity(plan.lost[id] / 1e6, 'MB', 3), kept[id] ? `${kept[id][0].toFixed(1)} to ${kept[id][1].toFixed(1)}` : 'none'])} />
      <p className="lab-caption">Images make up almost all of the data. The two parts of the lower chart use different time scales. New data keep coming after the link returns.</p>
    </LabInstrument>
  );
}
