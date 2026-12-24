import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { irregularSamples, resample } from './models.js';

function SeriesDrawing({ windows, minimum, invented }) {
  const py = kelvins => 196 - (kelvins - 290) * 23;
  return <Drawing height={312} maxWidth={640} label={windows.map(({ from, to, count, mean }) => `Minutes ${from} to ${to}: ${count} readings, ${mean === null ? 'left empty' : mean.toFixed(1) + ' K'}`).join('. ')}>
    {width => {
      const px = minute => 38 + minute * (width - 50) / 120;
      const last = irregularSamples.findIndex(([minute]) => minute === 27);
      const [from, to] = [irregularSamples[last], irregularSamples[last + 1]];
      return <>
        <Label x={4} y={16} anchor="start" size={13} tone={c.muted}>temperature (K)</Label>
        {[290, 292, 294, 296].map(kelvins => <g key={kelvins}><line x1="38" x2={px(120)} y1={py(kelvins)} y2={py(kelvins)} stroke={c.grid} /><Label x={33} y={py(kelvins) + 5} anchor="end" size={13} mono tone={c.muted}>{kelvins}</Label></g>)}
        {windows.map(({ from: start, to: stop, count, mean }) => <g key={start}>
          <line x1={px(start)} x2={px(start)} y1="28" y2="206" stroke={c.grid} strokeDasharray="3 3" />
          {mean === null ? <rect x={px(start) + 1.5} y="34" width={px(stop) - px(start) - 3} height="172" fill={tone.limit} fillOpacity=".1" stroke={tone.limit} strokeDasharray="4 3" />
            : <line x1={px(start) + 2} x2={px(stop) - 2} y1={py(mean)} y2={py(mean)} stroke={tone.good} strokeWidth="5" />}
          {Array.from({ length: minimum }, (_, index) => <rect key={index} x={(px(start) + px(stop)) / 2 - 7} y={236 - index * 8} width="14" height="6" fill={index < count ? tone.reading : 'none'} stroke={index < count ? tone.reading : tone.limit} />)}
          <Label x={(px(start) + px(stop)) / 2} y={260} size={13} mono tone={mean === null ? tone.limit : c.ink}>{count}</Label>
        </g>)}
        {invented && <line x1={px(from[0])} y1={py(from[1])} x2={px(to[0])} y2={py(to[1])} stroke={tone.stop} strokeWidth="2.6" strokeDasharray="6 4" />}
        {irregularSamples.map(([minute, kelvins]) => <circle key={minute} cx={px(minute)} cy={py(kelvins)} r="4.5" fill={tone.reading} stroke={c.plot} strokeWidth="1.2" />)}
        {[0, 30, 60, 90, 120].map(minute => <Label key={minute} x={px(minute) - (minute === 120 ? 8 : 0)} y={282} size={13} mono tone={c.muted}>{minute}</Label>)}
        <Label x={px(60)} y={303} size={13} tone={c.muted}>minute (readings per window above)</Label>
      </>;
    }}
  </Drawing>;
}

export default function ResampleLab() {
  const [width, setWidth] = useState('20');
  const [minimum, setMinimum] = useState(1);
  const [invented, setInvented] = useState(false);
  const windows = resample(Number(width), minimum);
  const empty = windows.filter(({ mean }) => mean === null);
  const thin = empty.filter(({ count }) => count > 0).length;
  return <Bench>
    <PlotStage formula="11 readings in 120 minutes" status={`${empty.length} of ${windows.length} left empty`} tone={invented ? 'danger' : empty.length ? 'signal' : 'success'}>
      <SeriesDrawing windows={windows} minimum={minimum} invented={invented} />
    </PlotStage>
    <Legend items={[['Reading', tone.reading, 'marker'], ['Mean of the window', tone.good], ['Left empty', tone.limit, 'band'], ...(invented ? [['Invented', tone.stop, 'dashed']] : [])]} />
    <ControlGroup title="From uneven to even steps">
      <Segmented label="Window width (minutes)" value={width} onChange={setWidth} options={[['10', '10'], ['20', '20'], ['30', '30'], ['60', '60']]} />
      <Slider name="Readings needed per window" min={1} max={4} value={minimum} onChange={setMinimum} />
      <ChipToggle label="Draw a line across the gap" checked={invented} onChange={setInvented} />
    </ControlGroup>
    <Result items={[['Windows with a value', windows.length - empty.length], ['No reading at all', empty.length - thin], ['Too few readings', thin]]}>
      {invented ? 'The dashed line looks convincing, but nobody measured anything there. If you must fill a gap, mark the values as estimated.'
        : !empty.length ? 'Every window has a value. The wide windows hide that nothing arrived for 44 minutes.'
          : empty.length === windows.length ? 'No window has enough readings, so all of them stay empty. Use wider windows or ask for fewer readings.'
          : 'The empty windows say openly that there was not enough data. The count tells readers how far to trust each mean.'}
    </Result>
    <p className="lab-caption">Each thick bar is the mean of the readings in its window. The small boxes below are the readings needed, blue once they are there. Publish the count beside the mean.</p>
  </Bench>;
}
