import React, { useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Device, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { feedSignals } from './models.js';

const faults = [['source', 'Station went silent'], ['worker', 'Worker is stuck'], ['stopped', 'Worker has stopped'], ['check', 'Check holds the release'], ['none', 'Nothing is wrong']];
const ageLimit = 15;

function PipelineDrawing({ fault, minutes, signals }) {
  const { alive, sent, waiting, heldBack, age } = signals;
  return <Drawing height={292} maxWidth={600} label={`Worker ${alive ? 'answers' : 'does not answer'}. ${waiting} readings wait in the queue, ${heldBack} are held at the check. The newest reading is ${age} minutes old.`}>
    {width => {
      const x = [30, width * 0.34, width * 0.64, width - 34];
      const gaugeLeft = Math.min(130, width * 0.36);
      const px = value => gaugeLeft + value * (width - gaugeLeft - 34) / 60;
      const pile = (left, count) => Array.from({ length: Math.ceil(count / 5) }, (_, index) => <rect key={index} x={left - 17 + index % 3 * 12} y={24 - Math.floor(index / 3) * 7} width="10" height="5" fill={tone.source} fillOpacity=".8" />);
      const cross = { source: (x[0] + x[1]) / 2, worker: x[2] - 26, stopped: x[2] - 26, check: (x[2] + x[3]) / 2 }[fault];
      const gauges = [['sent', sent, tone.source], ['waiting', waiting, tone.stop], ['held', heldBack, tone.stop], ['age (min)', age, age > ageLimit ? tone.stop : tone.good]];
      return <>
        <line x1={x[0]} x2={x[3]} y1="62" y2="62" stroke={c.axis} strokeWidth="2" />
        <Device kind="sensor" x={x[0]} y={64} tone={tone.source} label="station" size={13} />
        <Device kind="server" x={x[1]} y={62} tone={tone.lookup} label="queue" size={13} labelY={36} />
        <Device kind="chip" x={x[2]} y={62} tone={alive ? tone.reading : tone.stop} label="worker" size={13} labelY={36} />
        <Device kind="database" x={x[3]} y={62} tone={tone.good} label="table" size={13} labelY={36} />
        {pile(x[1], waiting)}{pile((x[2] + x[3]) / 2 + 4, heldBack)}
        {cross && <Cross x={cross} y={62} size={7} />}
        <Label x={4} y={134} anchor="start" size={13} weight={700}>answers?</Label>
        {alive ? <Tick x={gaugeLeft + 8} y={129} /> : <Cross x={gaugeLeft + 8} y={129} />}
        {gauges.map(([name, value, colour], index) => {
          const y = 152 + index * 32;
          return <g key={name}>
            <Label x={4} y={y + 15} anchor="start" size={13} weight={700}>{name}</Label>
            <rect x={gaugeLeft} y={y} width={px(60) - gaugeLeft} height="20" fill={c.axis} fillOpacity=".06" stroke={c.grid} />
            {value > 0 && <rect x={gaugeLeft} y={y} width={px(value) - gaugeLeft} height="20" fill={colour} fillOpacity=".4" stroke={colour} strokeWidth="1.6" />}
            <Label x={width - 4} y={y + 15} anchor="end" size={13} mono>{value}</Label>
          </g>;
        })}
        <line x1={px(ageLimit)} x2={px(ageLimit)} y1="244" y2="272" stroke={tone.limit} strokeWidth="2.8" />
        <Label x={px(ageLimit)} y={287} size={13} tone={tone.limit}>limit 15</Label>
        <Label x={width - 4} y={134} anchor="end" size={13} tone={c.muted}>after {minutes} min</Label>
      </>;
    }}
  </Drawing>;
}

const advice = {
  source: 'Everything looks calm: the worker answers and nothing waits. Only the count of sent readings shows that the station is silent.',
  worker: 'The worker still answers, but the queue grows by one reading each minute. Look for a stuck partition or too little capacity.',
  stopped: 'The worker no longer answers and the queue grows. This is the only case a liveness check can find.',
  check: 'Station, queue and worker look fine. The readings pile up behind the check and wait to be published.',
  none: 'Readings are sent, processed and published, so the table stays fresh.',
};

export default function SignalsLab() {
  const [fault, setFault] = useState('source');
  const [minutes, setMinutes] = useState(60);
  const signals = feedSignals(fault, minutes);
  const stale = signals.age > ageLimit;
  return <Bench>
    <PlotStage formula="one reading due per minute" status={stale ? 'Table is too old' : 'Table is fresh'} tone={stale ? 'danger' : 'success'}>
      <PipelineDrawing fault={fault} minutes={minutes} signals={signals} />
    </PlotStage>
    <ControlGroup title="What happened?">
      <Select name="Cause" value={fault} onChange={setFault} options={faults} />
      <Slider name="Time since then" min={5} max={60} step={5} value={minutes} format={value => value + ' min'} onChange={setMinutes} />
    </ControlGroup>
    <Result items={[['Worker answers', signals.alive ? 'Yes' : 'No'], ['Waiting in the queue', signals.waiting], ['Held at the check', signals.heldBack], ['Newest reading', signals.age + ' min old']]}>{advice[fault]}{fault !== 'none' && !stale && ` After ${minutes} min the table is still within the limit of ${ageLimit}, so an alert on its age has not fired yet.`}</Result>
    <p className="lab-caption">Each small bar in a pile stands for five readings.</p>
  </Bench>;
}
