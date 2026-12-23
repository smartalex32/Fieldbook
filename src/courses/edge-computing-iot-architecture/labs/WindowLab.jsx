import React from 'react';
import { ControlGroup, LabInstrument, PlaybackBar, PlotStage, Segmented, usePlayhead } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Note, tone } from '../figures/parts.jsx';
import { useSettings } from './controls.jsx';
import { latePolicies, readings, windowState } from './window-model.js';

const start = 20;
const end = 36;
const clockText = minute => `13:${String(Math.floor(minute + 1e-9)).padStart(2, '0')}`;
const perMinute = value => value === null ? '–' : value.toFixed(1) + ' mm/min';

function RailDrawing({ state, now, policy }) {
  const arrived = new Set(state.arrived);
  const label = `At ${clockText(now)} the gateway has ${state.arrived.length} readings. ${state.windows.map(entry => `Window ${clockText(entry.from)} to ${clockText(entry.to)}: ${entry.closedAt === null ? 'open' : perMinute(entry.rate)}`).join('. ')}.`;
  return <Drawing height={312} label={label}>
    {width => {
      const x = minute => 24 + (minute - start) * (width - 42) / (end - start);
      const lateReading = readings.find(reading => reading.arrives - reading.minute > 1);
      return <>
        <Note x={14} y={18} anchor="start">Sorted by the time of measuring</Note>
        {state.windows.map(({ from, to, closedAt, rate, used, revised, late }) => {
          const closed = closedAt !== null;
          const middle = (x(from) + x(to)) / 2 - 1;
          return <g key={from}>
            <rect x={x(from) - 5} y="46" width={x(to) - x(from) - 2} height="38" rx="5" fill={tone.compute} fillOpacity={closed ? 0.2 : 0.05} stroke={tone.compute} strokeWidth={closed ? 2.4 : 1.6} strokeDasharray={closed ? undefined : '5 4'} />
            <Note x={middle} y={104} tone={tone.compute}>{closed ? rate === null ? 'too few' : rate.toFixed(1) : 'open'}</Note>
            <Note x={middle} y={121} weight={500} tone={revised ? tone.decision : late.length ? tone.fault : c.muted}>{revised ? 'revised' : late.length ? policy === 'drop' ? '1 dropped' : '1 set aside' : `${used.length} of 5`}</Note>
          </g>;
        })}
        {state.watermark !== null && state.watermark >= start && <g><path d={`M${x(state.watermark) - 5} 38V92`} stroke={tone.wait} strokeWidth="2.6" strokeDasharray="6 3" />
          <Note x={Math.max(48, x(state.watermark) - 5)} y={36} tone={tone.wait}>watermark</Note></g>}
        {readings.map(reading => <circle key={reading.minute} cx={x(reading.minute) + 2} cy="65" r="5" fill={arrived.has(reading) ? state.late.includes(reading) && policy !== 'correct' ? tone.fault : tone.observation : c.plot}
          stroke={state.late.includes(reading) ? tone.fault : arrived.has(reading) ? tone.observation : c.axis} strokeWidth="2" />)}
        <Note x={14} y={150} anchor="start">On the way to the gateway</Note>
        <path d={`M24 236H${x(end)}`} stroke={c.axis} strokeWidth="1.6" />
        {readings.filter(reading => reading.minute <= now).map(reading => {
          const part = Math.min(1, (now - reading.minute) / (reading.arrives - reading.minute));
          const late = reading === lateReading;
          const toX = x(reading.minute) + 2 + (x(reading.arrives) - x(reading.minute)) * part;
          return <g key={reading.minute}>
            <path d={`M${x(reading.minute) + 2} 162L${toX} ${162 + 74 * part}`} stroke={late ? tone.fault : tone.link} strokeWidth={late ? 2.4 : 1.4} />
            <circle cx={toX} cy={162 + 74 * part} r="4" fill={late ? tone.fault : tone.observation} />
          </g>;
        })}
        <path d={`M${x(now)} 158V240`} stroke={c.ink} strokeWidth="2.2" /><path d={`M${x(now) - 6} 152h12l-6 9Z`} fill={c.ink} />
        <Axis x={x} y={242} ticks={[20, 25, 30, 35]} to={end} format={clockText} unit="gateway clock" />
        <Note x={14} y={304} anchor="start" tone={now >= lateReading.arrives ? tone.fault : c.muted}>{now >= lateReading.arrives ? 'the 13:24 reading came 5 minutes late' : now >= 25 ? 'the 13:24 reading is still on its way' : ' '}</Note>
      </>;
    }}
  </Drawing>;
}

export default function WindowLab(options) {
  const [{ wait, policy }, set] = useSettings({ wait: 2, policy: 'drop' }, options);
  const clock = usePlayhead({ duration: end - start, rate: 1.2, step: 0.6, initial: 6 });
  const now = start + clock.time;
  const state = windowState({ now, wait, policy });
  const first = state.windows[0];
  const message = first.closedAt === null ? 'The first window is still open. Its result comes when the watermark reaches 13:25.'
    : first.revised ? `The late reading changed the first result from ${perMinute(first.firstRate)} to ${perMinute(first.rate)}. It is marked as revised.`
      : first.used.length === 5 ? `The gateway waited long enough. The first result is right the first time, ${perMinute(first.rate)}.`
        : first.late.length ? `The late reading would have raised the first result to 8.0 mm/min. The result still says ${perMinute(first.rate)}.`
          : `The first window closed without the 13:24 reading. It says ${perMinute(first.rate)}.`;
  return (
    <LabInstrument className="system-lab edge-lab">
      <PlotStage formula="rise in each 5-minute window (mm/min)" status={`${state.arrived.length} of 15 arrived`}>
        <RailDrawing state={state} now={now} policy={policy} />
      </PlotStage>
      <Legend items={[['Reading', tone.observation, 'dot'], ['Window', tone.compute, 'band'], ['Watermark', tone.wait, 'dashed'], ['The late reading', tone.fault, 'dot']]} />
      <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="Next step" readout={`Gateway clock ${clockText(now)}`} />
      <ControlGroup title="Rules at the gateway">
        <Slider name="Watermark waits" value={wait} min={0} max={6} format={value => value + ' min'} onChange={value => set('wait', value)} />
        <Segmented label="A late reading" value={policy} onChange={value => set('policy', value)} options={Object.entries(latePolicies)} />
      </ControlGroup>
      <div aria-live={clock.playing ? 'off' : 'polite'}>
        <p className="edge-event">{message}</p>
        <Metrics items={[['Watermark', state.watermark === null ? 'none yet' : state.watermark < start ? 'before 13:20' : clockText(state.watermark)], ['First window closed at', first.closedAt === null ? 'still open' : clockText(first.closedAt)], ['Late readings counted', state.late.length]]} />
      </div>
      <p className="lab-caption">The watermark stays this many minutes behind the newest reading. A longer wait catches more late readings, but every result comes later. The sampler rule in this course reacts above 6 mm/min.</p>
    </LabInstrument>
  );
}
