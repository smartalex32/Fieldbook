import React from 'react';
import { ChipToggle, ControlGroup, LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Drawing, exchangeTone } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Note, tone } from '../figures/parts.jsx';
import { quantity, useSettings } from './controls.jsx';
import { answerSeconds, exchange, keepAliveSeconds, listenSeconds, maxTries, modes, radioPerHour, sendSeconds } from './exchange-model.js';

function TimelineDrawing({ mode, run, clock }) {
  const outcome = run.delivered ? 'The gateway gets the reading.' : run.knows ? 'All five tries are lost and the node gives up.' : 'The reading is lost and the node does not know.';
  return <Drawing height={258} label={`${run.tries.length} ${run.tries.length === 1 ? 'try' : 'tries'}. ${outcome}`}>
    {width => {
      const x = second => 16 + second * (width - 38) / clock;
      const wide = seconds => Math.max(5, seconds * (width - 38) / clock);
      return <>
        <Note x={14} y={18} anchor="start">Node</Note><Note x={width - 14} y={18} anchor="end" tone={c.muted}>grey line: asleep</Note>
        <path d={`M${x(0)} 60H${x(clock)}`} stroke={tone.idle} strokeWidth="3" />
        <Note x={14} y={196} anchor="start">Gateway</Note><path d={`M${x(0)} 172H${x(clock)}`} stroke={c.axis} strokeWidth="1.8" />
        {run.tries.map((attempt, index) => {
          const from = x(attempt.at);
          const send = wide(sendSeconds);
          const listen = mode === 'once' ? 0 : wide(attempt.arrives ? answerSeconds : listenSeconds);
          const next = attempt.at + attempt.wait;
          return <g key={index}>
            <rect x={from} y="32" width={send} height="28" fill={exchangeTone.request} fillOpacity=".6" stroke={exchangeTone.request} strokeWidth="1.5" />
            {listen > 0 && <rect x={from + send} y="40" width={listen} height="20" fill={exchangeTone.reply} fillOpacity=".15" stroke={exchangeTone.reply} strokeWidth="1.5" strokeDasharray="3 2" />}
            {attempt.arrives ? <Arrow x1={from + send / 2} y1={66} x2={from + send / 2 + 4} y2={168} color={exchangeTone.request} width={2.6} />
              : <><Arrow x1={from + send / 2} y1={66} x2={from + send / 2 + 2} y2={110} color={tone.fault} width={2.2} dashed="5 4" /><Cross x={from + send / 2 + 3} y={122} size={5} /></>}
            {attempt.arrives && mode !== 'once' && <Arrow x1={from + send + listen / 2 + 4} y1={168} x2={from + send + listen / 2 + 6} y2={66} color={exchangeTone.reply} width={2.6} />}
            {!attempt.arrives && attempt.wait !== null && next <= clock && <>
              <path d={`M${from} 76v6H${x(next) - 3}v-6`} fill="none" stroke={tone.wait} strokeWidth="1.6" />
              {x(next) - from > 34 && <Note x={(from + x(next)) / 2 + 5} y={98} tone={tone.wait}>{attempt.wait + ' s'}</Note>}</>}
          </g>;
        })}
        {mode === 'connection' && <g>
          <rect x={x(keepAliveSeconds)} y="32" width="6" height="28" fill={tone.wait} fillOpacity=".7" stroke={tone.wait} /><Arrow x1={x(keepAliveSeconds) + 3} y1={66} x2={x(keepAliveSeconds) + 3} y2={168} color={tone.wait} width={2} />
          <Note x={x(keepAliveSeconds) + 6} y={136} anchor="end" tone={tone.wait}>still here?</Note>
        </g>}
        <Note x={width - 14} y={196} anchor="end" tone={run.delivered ? tone.decision : tone.fault}>{run.delivered ? 'reading received' : 'nothing received'}</Note>
        <Axis x={x} y={208} ticks={[0, 0.25, 0.5, 0.75, 1].map(part => part * clock)} format={value => String(Number(value.toFixed(2)))} unit="time since the reading (s)" />
      </>;
    }}
  </Drawing>;
}

function HourDrawing({ mode, lost, readingsPerHour }) {
  const rows = Object.entries(modes).map(([id, name]) => [id, name, radioPerHour({ mode: id, lost: id === 'once' ? Math.min(1, lost) : lost, readingsPerHour })]);
  const max = 120;
  return <Drawing height={204} label={rows.map(([, name, { readings, keepAlives }]) => `${name}: ${(readings + keepAlives).toFixed(0)} seconds of radio time an hour`).join('. ')}>
    {width => {
      const x = seconds => 14 + Math.min(seconds, max) * (width - 40) / max;
      return <>
        {rows.map(([id, name, { readings, keepAlives }], index) => {
          const y = 16 + index * 46;
          const chosen = id === mode;
          return <g key={id}>
            <Note x={14} y={y} anchor="start" weight={chosen ? 750 : 550}>{name}</Note><Note x={width - 14} y={y} anchor="end" weight={chosen ? 750 : 550}>{quantity(readings + keepAlives, 's', 0)}</Note>
            <rect x={x(0)} y={y + 7} width={x(readings) - x(0)} height="18" fill={exchangeTone.request} fillOpacity={chosen ? 0.6 : 0.3} stroke={exchangeTone.request} strokeWidth={chosen ? 2.4 : 1.2} />
            {keepAlives > 0 && <rect x={x(readings)} y={y + 7} width={x(readings + keepAlives) - x(readings)} height="18" fill={tone.wait} fillOpacity={chosen ? 0.6 : 0.3} stroke={tone.wait} strokeWidth={chosen ? 2.4 : 1.2} />}
          </g>;
        })}
        <Axis x={x} y={154} ticks={[0, 30, 60, 90, 120]} unit="radio on (seconds in an hour)" />
      </>;
    }}
  </Drawing>;
}

export default function ExchangeLab(options) {
  const [{ mode, lost, minutes }, set] = useSettings({ mode: 'receipt', lost: 1, minutes: 5 }, options);
  const run = exchange({ mode, lost });
  const clock = mode === 'connection' ? 80 : [4, 8, 16, 32, 80].find(limit => limit >= run.finish);
  return (
    <LabInstrument className="system-lab edge-lab">
      <PlotStage formula="one reading from a sleeping node" status={run.delivered ? 'Delivered' : 'Lost'} tone={run.delivered ? 'success' : 'danger'}>
        <TimelineDrawing mode={mode} run={run} clock={clock} />
      </PlotStage>
      <Legend items={[['Send', exchangeTone.request, 'band'], ...(mode === 'once' ? [] : [['Listen, and the receipt', exchangeTone.reply, 'dashed'], [mode === 'connection' ? 'Waiting, and keep-alive' : 'Waiting for the timer', tone.wait]]), ['Lost', tone.fault, 'dashed']]} />
      <Segmented label="How the node sends" value={mode} onChange={value => set('mode', value)} options={Object.entries(modes)} />
      <PlotStage formula="the same choice for a whole hour" status={`${60 / minutes} readings`}>
        <HourDrawing mode={mode} lost={lost} readingsPerHour={60 / minutes} />
      </PlotStage>
      <ControlGroup title="Radio conditions and rhythm">
        {mode === 'once' ? <ChipToggle label="The message gets lost" checked={lost > 0} onChange={value => set('lost', value ? 1 : 0)} />
          : <Slider name="Tries lost each time" value={lost} min={0} max={maxTries} format={value => value === maxTries ? 'all 5' : String(value)} onChange={value => set('lost', value)} />}
        <Segmented label="Minutes between readings" value={minutes} onChange={value => set('minutes', value)} options={[[1, '1'], [5, '5'], [15, '15']]} />
      </ControlGroup>
      <div aria-live="polite">
        <p className="edge-event">{run.delivered ? mode === 'once' ? 'The reading arrives, but the node never finds out.' : `Try ${run.tries.length} arrives, and the node gets a receipt.` : run.knows ? 'The node gives up after five tries. It knows that it must keep the reading.' : 'The reading is gone, and the node does not know it.'}</p>
        <Metrics items={[['Radio on for this reading', quantity(run.radioSeconds, 's', 1)], ['Finished after', quantity(run.finish, 's', 1)], ['Tries', run.tries.length]]} />
      </div>
      <p className="lab-caption">The first wait is 2 s and doubles after each try. The node listens only briefly and sleeps for the rest of the wait. An open connection also needs a sign of life in every minute without a reading.</p>
    </LabInstrument>
  );
}
