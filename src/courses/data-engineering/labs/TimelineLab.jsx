import React, { useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { sensorTimeline, timelineTimes } from './models.js';

const rowHeight = 34;
const top = 62;

function ArrivalDrawing({ step, trace }) {
  const active = trace[step - 1];
  const mark = active.priorWatermark;
  const bottom = top + timelineTimes.length * rowHeight;
  return <Drawing height={bottom + 44} maxWidth={600} label={`Arrival ${step} was measured at ${active.eventTime} s. The watermark before it is ${mark === null ? 'not set' : mark + ' s'}.`}>
    {width => {
      const px = second => 40 + second * (width - 56) / 20;
      return <>
        {[0, 10].map(start => {
          const closed = mark !== null && start + 10 <= mark;
          const count = trace.slice(0, step).filter(row => row.windowStart === start && !row.late).length;
          return <g key={start}>
            <rect x={px(start) + 2} y="28" width={px(10) - px(0) - 4} height={bottom - 28} fill={closed ? tone.rest : tone.reading} fillOpacity={closed ? 0.16 : 0.08} stroke={closed ? tone.rest : tone.reading} strokeDasharray={closed ? '4 3' : undefined} />
            <Label x={px(start + 5)} y={18} size={13} weight={700}>[{start}, {start + 10}) s</Label>
            <Label x={px(start + 5)} y={48} size={13} tone={closed ? c.muted : tone.reading}>{closed ? 'closed' : 'open'} · {count}</Label>
          </g>;
        })}
        {mark !== null && mark >= 0 && <line x1={px(mark)} x2={px(mark)} y1={top - 6} y2={bottom} stroke={tone.lookup} strokeWidth="2.8" strokeDasharray="7 4" />}
        {mark !== null && mark < 0 && <Label x={px(0) + 8} y={bottom - 12} anchor="start" size={13} mono tone={tone.lookup}>◂ {String(mark).replace('-', '−')} s</Label>}
        {timelineTimes.map((second, index) => {
          const y = top + (index + 0.5) * rowHeight;
          const arrived = index < step;
          const current = index === step - 1;
          return <g key={index}>
            {current && <rect x="2" y={y - rowHeight / 2 + 1} width={width - 4} height={rowHeight - 2} rx="4" fill="none" stroke={c.ink} strokeWidth="1.4" />}
            <Label x={16} y={y + 5} size={13} mono weight={current ? 700 : 500} tone={current ? c.ink : c.muted}>{index + 1}</Label>
            {arrived && trace[index].late ? <Cross x={px(second)} y={y} />
              : <circle cx={px(second)} cy={y} r="6.5" fill={arrived ? tone.source : c.plot} stroke={arrived ? c.plot : tone.source} strokeWidth="1.5" strokeDasharray={arrived ? undefined : '2 2'} />}
            {arrived && <Label x={px(second) + (second > 15 ? -12 : 12)} y={y + 5} anchor={second > 15 ? 'end' : 'start'} size={13} mono>{second}</Label>}
          </g>;
        })}
        {[0, 5, 10, 15, 20].map(second => <Label key={second} x={px(second)} y={bottom + 18} size={13} mono tone={c.muted}>{second}</Label>)}
        <Label x={px(10)} y={bottom + 36} size={13} tone={c.muted}>measured at (s)</Label>
      </>;
    }}
  </Drawing>;
}

export default function TimelineLab() {
  const [step, setStep] = useState(5);
  const [delay, setDelay] = useState(5);
  const trace = sensorTimeline(timelineTimes, delay);
  const { eventTime, windowStart, windowEnd, priorWatermark, late } = trace[step - 1];
  const watermarkText = priorWatermark === null ? 'None' : String(priorWatermark).replace('-', '−') + ' s';
  return <Bench>
    <PlotStage formula="top to bottom: order of arrival" status={late ? 'Too late' : 'In time'} tone={late ? 'danger' : 'success'}>
      <ArrivalDrawing step={step} trace={trace} />
    </PlotStage>
    <Legend items={[['Accepted', tone.source, 'marker'], ['Watermark before this arrival', tone.lookup, 'dashed']]} />
    <ControlGroup title="Arrivals and patience">
      <Slider name="Arrival step" value={step} min={1} max={timelineTimes.length} onChange={setStep} />
      {step > 1 && <Slider name="Watermark delay" value={delay} min={0} max={20} format={value => value + ' s'} onChange={setDelay} />}
    </ControlGroup>
    <Result items={[
      ['Event time', eventTime + ' s'], ['Window', `[${windowStart}, ${windowEnd}) s`],
      ['Watermark before', watermarkText], ['Disposition', late ? 'Correction' : 'Accepted'],
    ]}>
      {priorWatermark === null ? 'This is the first arrival, so there is no watermark yet.'
        : late ? `The window ends at ${windowEnd} s and the watermark is already at ${watermarkText}. The reading goes to correction.`
          : `The watermark is at ${watermarkText} and has not reached the end of the window at ${windowEnd} s. The reading counts.`}
    </Result>
    <p className="lab-caption">A window closes when the watermark reaches or passes its end. The number beside “open” or “closed” counts the accepted readings. A watermark below 0 s lies beyond the left edge, shown by a small arrow.</p>
  </Bench>;
}
