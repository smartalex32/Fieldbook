import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Page, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { traceRun } from './models.js';

const lastSecond = 9;

function TraceDrawing({ spans, selected, fault }) {
  return <Drawing height={292} maxWidth={600} label={`${spans.length} operations. Selected: ${spans[selected - 1].name}, ${spans[selected - 1].outcome}.`}>
    {width => {
      const left = 104;
      const px = second => left + second * (width - left - 12) / lastSecond;
      const { start, end, name, outcome } = spans[selected - 1];
      const colour = selected === fault ? tone.stop : tone.first;
      return <>
        {[0, 3, 6, 9].map(second => <g key={second}><path d={`M${px(second)} 6V172`} stroke={c.grid} /><Label x={px(second)} y={188} size={13} mono tone={c.muted}>{second}</Label></g>)}
        <Label x={px(4.5)} y={205} size={13} tone={c.muted}>seconds</Label>
        {spans.map((span, index) => {
          const active = index + 1 === selected;
          return <g key={span.name}>
            {active && <rect x="2" y={8 + index * 33} width={width - 4} height="30" rx="3" fill={colour} fillOpacity=".1" />}
            <Label x={left - 6} y={28 + index * 33} anchor="end" size={13} weight={active ? 700 : 550}>{span.name}</Label>
            <rect x={px(span.start) + 1} y={12 + index * 33} width={px(span.end) - px(span.start) - 2} height="22" rx="3" fill={active ? colour : tone.code} fillOpacity={active ? 0.45 : 0.25} stroke={active ? colour : tone.code} strokeWidth={active ? 2.4 : 1.4} />
          </g>;
        })}
        <Page x={4} y={218} w={width - 8} h={68} tone={colour} strong title={name} lines={[outcome, `from ${start} s to ${end} s`]} gap={19} />
      </>;
    }}
  </Drawing>;
}

const notes = {
  'Load brief': 'The brief asks for a test of patch B on fixture v4.',
  'Check request': 'The request for the fixture was complete and allowed.',
  'Read fixture': 'Fixture v4 was read, as the brief asked.',
  'Run test': 'Patch B was tested on the three rows of the fixture.',
};

function explain(id, { spans, fault }, selected) {
  const { name } = spans[selected - 1];
  if (id === 'revision' && selected === fault) return 'Here is the fault. The test ran on patch A, while the brief asked for patch B.';
  if (id === 'skipped' && selected === fault) return 'Here is the fault. The request had no fixture identifier and was refused, so the fixture was never read.';
  if (id === 'skipped' && name === 'Run test') return 'A test without rows cannot fail. This is a result of the earlier refusal, so keep reading back.';
  if (name === 'Report') return id === 'sound' ? 'The report says “passed”. The operations above support it.' : 'The report says “passed”. The message alone does not show what was tested.';
  return notes[name];
}

export default function TraceLab() {
  const [id, setId] = useState('sound');
  const [selected, setSelected] = useState(traceRun('sound').spans.length);
  const run = traceRun(id);
  const { spans, fault } = run;
  const index = Math.min(selected, spans.length);
  const span = spans[index - 1];
  const supported = !fault && span.name === 'Report';
  return <Bench>
    <PlotStage formula="brief: test patch B on fixture v4" status={index === fault ? 'Fault found' : supported ? 'Supported by the trace' : 'Report says “passed”'} tone={index === fault ? 'danger' : supported ? 'success' : 'signal'}>
      <TraceDrawing spans={spans} selected={index} fault={fault} />
    </PlotStage>
    <ControlGroup title="The trace">
      <Segmented label="Run" value={id} onChange={value => { setId(value); setSelected(traceRun(value).spans.length); }} options={[['sound', 'Run 1'], ['revision', 'Run 2'], ['skipped', 'Run 3']]} />
      <Slider name="Trace operation" min={1} max={spans.length} value={index} format={value => `${value} of ${spans.length}`} onChange={setSelected} />
    </ControlGroup>
    <Result items={[['Operation', span.name], ['Took', `${span.end - span.start} s`], ['Recorded outcome', span.outcome]]}>{explain(id, run, index)}</Result>
    <p className="lab-caption">The runs and times are invented. A new run opens at its last operation, so that you can read it backwards.</p>
  </Bench>;
}
