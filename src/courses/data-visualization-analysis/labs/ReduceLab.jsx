import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Chart, Line, Note, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { reduceReadings, spikeC, streamGap, streamLength, streamReadings } from './delivery-models.js';

export default function ReduceLab() {
  const [size, setSize] = useState(8);
  const [method, setMethod] = useState('skip');
  const [spikeAt, setSpikeAt] = useState(37);
  const values = streamReadings(spikeAt);
  const points = reduceReadings(values, size, method);
  const drawn = points.filter(([, value]) => value !== null);
  const highest = Math.max(...drawn.map(([, value]) => value));
  const kept = highest === spikeC;
  const measured = values.filter(value => value !== null).length;
  return <Bench>
    <PlotStage formula={`${measured} readings, ${drawn.length} points drawn`} status={kept ? 'spike kept' : 'spike lost'} tone={kept ? 'success' : 'danger'}>
      <Drawing height={290} maxWidth={680} label={`Reduced series with ${drawn.length} points. The highest point is ${highest.toFixed(1)} degrees and the real peak is ${spikeC}.`}>
        {width => <Chart x={42} w={width - 58} h={212} xDomain={[-1, streamLength]} yDomain={[17, 34]} yTicks={[20, 25, 30]} xTicks={[0, 30, 60, 90]} xTitle="time (s)" yTitle="temperature (°C)">
          {(px, py, box) => <>
            {Array.from({ length: Math.ceil(streamLength / size) + 1 }, (_, index) => <path key={index} d={`M${px(Math.min(streamLength, index * size) - 0.5)} ${box.top}V${box.bottom}`} stroke={c.axis} strokeOpacity=".5" strokeDasharray="2 4" />)}
            <rect x={px(streamGap[0] - 0.5)} y={box.top} width={px(streamGap[1] + 0.5) - px(streamGap[0] - 0.5)} height={box.bottom - box.top} fill={tone.stop} fillOpacity=".1" /><Note x={px((streamGap[0] + streamGap[1]) / 2)} y={box.top + 16} tone={tone.stop}>gap</Note>
            <Line points={values.map((value, index) => [index, value])} px={px} py={py} tone={tone.reference} width={1.2} />
            <Line points={points} px={px} py={py} width={2.6} />{drawn.map(([at, value]) => <circle key={at} cx={px(at)} cy={py(value)} r="3.6" fill={tone.data} />)}
          </>}
        </Chart>}
      </Drawing>
    </PlotStage>
    <Legend items={[['All readings', tone.reference], ['Drawn', tone.data], ['Bucket borders', c.axis, 'dotted']]} />
    <ControlGroup title="Draw fewer points">
      <Segmented label="Keep from each bucket" value={method} onChange={setMethod} options={[['skip', 'First reading'], ['mean', 'Mean'], ['extremes', 'Lowest and highest']]} />
      <Slider name="Bucket size" min={2} max={12} value={size} format={value => value + ' readings'} onChange={setSize} />
      <Slider name="Spike arrives at" min={32} max={48} value={spikeAt} format={value => value + ' s'} onChange={setSpikeAt} />
    </ControlGroup>
    <Result items={[['Points drawn', drawn.length], ['Highest reading', spikeC.toFixed(1) + ' °C'], ['Highest point drawn', highest.toFixed(1) + ' °C']]}>
      {method === 'skip' ? kept ? 'The spike survives only by luck, because it is the first reading of its bucket. Move it by one second and it is gone.' : 'The spike falls between the kept readings. The chart looks calm although 32 °C was measured.'
        : method === 'mean' ? `The spike is averaged with its neighbours. The chart shows at most ${highest.toFixed(1)} °C.` : 'Each bucket keeps its lowest and highest reading at their real times. The spike stays, wherever it falls.'}
      {' '}The line stays broken wherever readings are missing.
    </Result>
  </Bench>;
}
