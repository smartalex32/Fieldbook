import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented, StagePair } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { Arrow, c, Drawing, Label, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { Cells, Chart, Curve, sample, tone } from '../../drawing.jsx';
import { fixed, MlLab, StepSlider } from '../parts.jsx';
import { ropeSimilarity, transformerBudget } from './generative-models.js';

const layers = 32;
const blocks = 64;
const speeds = [['fast', 1], ['slower', 0.1], ['slowest', 0.01]];
const matchCurve = sample(ropeSimilarity, 0, 64, 192);

function Dials({ width, place, distance }) {
  return <>{speeds.map(([name, speed], index) => {
    const [x, y, r] = [width * (index + 0.5) / 3, 44, 34];
    return <g key={name}>
      <circle cx={x} cy={y} r={r} fill="none" stroke={c.axis} strokeWidth="1.5" />
      {[[place, tone.data, r - 2], [place + distance, tone.positive, r - 9]].map(([at, colour, length]) =>
        <Arrow key={colour} x1={x} y1={y} x2={x + Math.cos(at * speed) * length} y2={y - Math.sin(at * speed) * length} color={colour} width={3} />)}
      <Label x={x} y={96} size={13}>{name}</Label>
      <Label x={x} y={114} size={13} mono tone={tone.check}>{fixed(Math.cos(distance * speed))}</Label>
    </g>;
  })}</>;
}

export default function PositionLab() {
  const [place, setPlace] = useState(3);
  const [distance, setDistance] = useState(2);
  const [heads, setHeads] = useState(8);
  const [context, setContext] = useState(8192);
  const [batch, setBatch] = useState(8);
  const { weightsGiB, cacheGiB } = transformerBudget(layers, heads, context, batch);
  const match = ropeSimilarity(distance);
  const weightBlocks = Math.round(weightsGiB);
  const cacheBlocks = Math.ceil(cacheGiB);
  const over = weightsGiB + cacheGiB > blocks;
  return <MlLab
    message={<>Words {distance} {distance === 1 ? 'place' : 'places'} apart match by {fixed(match)}, wherever they stand in the text. {over ? 'The weights and cache no longer fit in 64 GiB.' : `The cache takes ${fixed(cacheGiB, cacheGiB < 1 ? 2 : 1)} GiB on top of the weights.`}</>}
    metrics={[
      ['Average match over all 64 pairs', fixed(match, 3)],
      ['Cache for each token', fixed(4 * layers * heads * 128 / 1024, 0) + ' KiB'],
      ['Whole cache', fixed(cacheGiB) + ' GiB'],
      ['Weights', fixed(weightsGiB) + ' GiB'],
    ]}
    caption="The query and key start out equal, so only their places make them differ. The memory sum uses 32 layers, 128 numbers per head and 2 bytes per number. It leaves out embeddings, working space and shared prompts.">
    <StagePair>
      <PlotStage formula="place turns the arrows" status={`${distance} apart`}>
        <Drawing height={300} maxWidth={440} label={`Three pairs of arrows for words at places ${place} and ${place + distance}. The average match over 64 pairs is ${fixed(match)}.`}>
          {width => <>
            <Dials width={width} place={place} distance={distance} />
            <Chart box={[42, 158, width - 14, 254]} xDomain={[0, 64]} yDomain={[-0.1, 1.05]} xTicks={[0, 16, 32, 48, 64]} yTicks={[0, 0.5, 1]} xLabel="places between the words" yLabel="average match">
              {(x, y) => <>
                <Curve points={matchCurve} x={x} y={y} stroke={tone.check} />
                <circle cx={x(distance)} cy={y(match)} r="6.5" fill={tone.check} stroke={c.plot} strokeWidth="2" />
              </>}
            </Chart>
          </>}
        </Drawing>
      </PlotStage>
      <PlotStage formula="what the cache stores" status={over ? 'Over 64 GiB' : 'Fits in 64 GiB'} tone={over ? 'danger' : 'success'}>
        <Drawing height={300} maxWidth={440} label={`32 query heads share ${heads} key and value heads. The cache needs ${fixed(cacheGiB)} GiB and the weights ${fixed(weightsGiB)} GiB.`}>
          {width => {
            const step = (width - 20) / 32;
            const block = (width - 20) / 16;
            return <>
              <Label x={10} y={16} anchor="start" size={13} tone={tone.positive}>32 query heads</Label>
              {Array.from({ length: 32 }, (_, index) => <g key={index}>
                <Wire d={`M${10 + (index + 0.5) * step} 34L${10 + (Math.floor(index * heads / 32) + 0.5) * (width - 20) / heads} 78`} tone={c.axis} width={1.1} />
                <circle cx={10 + (index + 0.5) * step} cy="30" r={Math.min(4.5, step / 2 - 0.6)} fill={tone.positive} />
              </g>)}
              {Array.from({ length: heads }, (_, index) => <rect key={index} x={10 + (index + 0.5) * (width - 20) / heads - 3.2} y="78" width="6.4" height="20" rx="1.5" fill={tone.check} />)}
              <Label x={10} y={118} anchor="start" size={13} tone={tone.check}>{heads} key/value {heads === 1 ? 'head' : 'heads'} stored</Label>
              <Label x={10} y={158} anchor="start" size={13}>memory, one block = 1 GiB</Label>
              <Cells x={10} y={168} count={blocks} columns={16} size={block - 2} gap={2} toneAt={index => index < weightBlocks ? [tone.model] : index < weightBlocks + cacheBlocks ? [tone.check] : [c.grid, false]} />
              {over && <Label x={10} y={168 + block * 4 + 20} anchor="start" size={13} tone={tone.error}>{Math.ceil(weightsGiB + cacheGiB - blocks).toLocaleString('en-GB')} GiB more needed</Label>}
            </>;
          }}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['First word (key)', tone.data], ['Later word (query)', tone.positive], ['Match, cache', tone.check], ['Weights', tone.model, 'band']]} />
    <ControlGroup title="Places in the text">
      <Slider name="First word’s place" value={place} min={0} max={60} onChange={setPlace} />
      <Slider name="Places between the words" value={distance} min={0} max={64} onChange={setDistance} />
    </ControlGroup>
    <ControlGroup title="Cache">
      <Segmented label="Key/value heads" value={heads} onChange={setHeads} options={[1, 4, 8, 32].map(count => [count, String(count)])} />
      <StepSlider name="Tokens in each text" values={[1024, 2048, 4096, 8192, 16384, 32768, 65536, 131072]} value={context} format={value => value.toLocaleString('en-GB')} onChange={setContext} />
      <Slider name="Texts at once" value={batch} min={1} max={16} onChange={setBatch} />
    </ControlGroup>
  </MlLab>;
}
