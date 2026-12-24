import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { observations } from '../study/cedar-basin.js';
import { Chart, Line, Mark, Note, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';

const limitC = 24;
const stations = ['V1', 'V2', 'R1', 'R2'];
const series = station => observations.filter(row => row.station === station).map(row => [row.hour, row.temperatureC]);
const target = series('R2');
const answer = target.find(([, value]) => value > limitC)[0];
const suspect = observations.find(row => row.quality === 'suspect');
const accepted = station => series(station).map(([at, value]) => [at, station === suspect.station && at === suspect.hour ? null : value]);

function TestDrawing({ design, hour }) {
  const clear = design === 'clear';
  return <Drawing height={270} maxWidth={620} label={clear ? 'Station R2 stands out from the other three. A line marks 24 degrees. One reading of 35 degrees is marked as unresolved.' : 'Four similar lines without a limit line.'}>
    {width => <Chart x={42} w={width - 84} h={192} xDomain={[0.7, 6.3]} yDomain={clear ? [16, 37] : [0, 40]} yTicks={clear ? [16, 20, 24, 28, 32, 36] : [0, 10, 20, 30, 40]} xTicks={[1, 2, 3, 4, 5, 6]} xTitle="hour" yTitle="temperature (°C)" xGrid={!clear}>
      {(px, py, box) => <>
        <rect x={px(hour) - 13} y={box.top} width="26" height={box.bottom - box.top} rx="4" fill={c.ink} fillOpacity=".1" stroke={c.ink} strokeWidth="1.4" />
        {clear ? <>
          <path d={`M${box.left} ${py(limitC)}H${box.right}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" /><Note x={box.right + 5} y={py(limitC) + 5} anchor="start" tone={tone.limit}>limit</Note>
          {stations.filter(station => station !== 'R2').map(station => <g key={station}><Line points={accepted(station)} px={px} py={py} tone={tone.reference} width={1.4} />{accepted(station).map(([at, value]) => value !== null && <Mark key={at} x={px(at)} y={py(value)} r={2.4} tone={tone.reference} />)}</g>)}
          <Mark x={px(suspect.hour)} y={py(suspect.temperatureC)} r={6} shape="ring" tone={tone.stop} /><Note x={px(suspect.hour) - 12} y={py(suspect.temperatureC) + 5} anchor="end" tone={tone.stop}>unresolved</Note>
          <Line points={target} px={px} py={py} tone={tone.ridge} width={3.2} />{target.map(([at, value]) => <Mark key={at} x={px(at)} y={py(value)} tone={tone.ridge} shape="diamond" />)}<Note x={px(6) + 9} y={py(target[5][1]) + 9} anchor="start" weight={700} tone={tone.ridge}>R2</Note>
        </> : stations.map(station => <g key={station}><Line points={series(station)} px={px} py={py} tone={tone.data} width={2} />{series(station).map(([at, value]) => value !== null && <Mark key={at} x={px(at)} y={py(value)} r={3.5} tone={tone.data} />)}</g>)}
      </>}
    </Chart>}
  </Drawing>;
}

export default function ReaderTestLab() {
  const [design, setDesign] = useState('crowded');
  const [hour, setHour] = useState(1);
  const value = target[hour - 1][1];
  const right = hour === answer;
  return <Bench>
    <PlotStage formula="when does station R2 first exceed 24 °C?" status={right ? 'right answer' : 'not this hour'} tone={right ? 'success' : 'danger'}><TestDrawing design={design} hour={hour} /></PlotStage>
    {design === 'clear' && <Legend items={[['Station R2', tone.ridge], ['Other stations', tone.reference], ['Limit 24 °C', tone.limit, 'dashed'], ['Suspect reading, not resolved', tone.stop, 'marker']]} />}
    <ControlGroup title="Be the test reader">
      <Segmented label="Chart design" value={design} onChange={setDesign} options={[['crowded', 'First draft'], ['clear', 'Redesign']]} />
      <Slider name="Your answer" min={1} max={6} value={hour} format={at => 'hour ' + at} onChange={setHour} />
    </ControlGroup>
    <Result items={[['Your answer', 'hour ' + hour], ['Station R2 at that hour', value + ' °C'], ['Limit', limitC + ' °C']]}>
      {right ? `Hour ${answer} is right. R2 reaches ${value} °C there for the first time above the limit.`
        : value === limitC ? 'R2 is exactly at 24 °C here, and that is not above the limit. A good test checks such border cases.'
          : hour === 3 ? 'R2 is at 23 °C here. The other ridge station crosses in hour 3, so a reader who mixes up the lines gives this answer.' : `R2 is at ${value} °C here, which is not above the limit.`}
      {' '}{design === 'crowded' ? 'The first draft names no line, starts the axis at zero and leaves out the limit.' : 'The redesign highlights one station and draws the limit, so the task becomes a glance.'}
    </Result>
  </Bench>;
}
