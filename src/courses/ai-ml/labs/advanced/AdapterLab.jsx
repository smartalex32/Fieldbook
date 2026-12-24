import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented, StagePair } from '../../../../components/lab/LabBench.jsx';
import { Legend } from '../../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { tone } from '../../drawing.jsx';
import { fixed, MlLab, StepSlider } from '../parts.jsx';
import { adapterBudget } from './generative-models.js';

const scale = { '7B': [32, 24, 8], '13B': [48, 24, 12], '70B': [176, 80, 40] };

export default function AdapterLab() {
  const [model, setModel] = useState('7B');
  const [rank, setRank] = useState(16);
  const [everywhere, setEverywhere] = useState(true);
  const [fourBit, setFourBit] = useState(false);
  const { width: side, trainable, baseParameters, baseGB, adapterGB, optimizerGB, totalGB } = adapterBudget(model, rank, everywhere, fourBit);
  const [most, device, tick] = scale[model];
  const perMatrix = 2 * rank * side;
  const fits = totalGB <= device;
  return <MlLab
    message={fits ? `The stored parts need ${fixed(totalGB, 1)} GB, which leaves ${fixed(device - Number(totalGB.toFixed(1)), 1)} GB of ${device} GB for activations and working space.`
      : `The stored parts alone need ${fixed(totalGB, 1)} GB, more than the ${device} GB marked in the drawing.`}
    metrics={[
      ['Trained in this matrix', perMatrix.toLocaleString('en-GB') + ' of ' + (side ** 2).toLocaleString('en-GB')],
      ['Trained in the model', fixed(trainable / 1e6, 1) + ' million'],
      ['Share of the model trained', fixed(100 * trainable / baseParameters) + '%'],
      ['Weights, gradients and optimiser', fixed(totalGB, 1) + ' GB'],
    ]}
    caption="Every adapted matrix is treated as square. Each trained number is given 16 bytes, including an optional precise copy. The 4-bit weights use 0.55 bytes each to allow for their scales. Activations and working space come on top.">
    <StagePair>
      <PlotStage formula="one weight matrix" status={`Rank ${rank}`}>
        <Drawing height={238} maxWidth={400} label={`A frozen ${side} by ${side} matrix and two thin matrices of rank ${rank}. The adapter has ${perMatrix} numbers.`}>
          {width => {
            // Rank 128 of 4,096 is a quarter of the box here, the widest that B and A ever get.
            const box = Math.min(128, (width - 60) / 2.25);
            const thin = 8 * rank / side * box;
            const left = (width - 2.25 * box - 44) / 2;
            const gap = left + box + 24;
            const [top, middle] = [96 - box / 2, 96];
            return <>
              <Label x={left + box / 2} y={top - 12} size={13}>frozen</Label>
              <rect x={left} y={top} width={box} height={box} fill={c.axis} fillOpacity=".1" stroke={c.axis} strokeWidth="1.6" strokeDasharray="5 4" />
              <Label x={left + box / 2} y={101} size={13} mono>{side.toLocaleString('en-GB')}</Label>
              <Label x={left + box + 12} y={102} size={18}>+</Label>
              <Label x={gap + thin / 2} y={top - 12} size={13} tone={tone.model}>B</Label>
              <rect x={gap} y={top} width={thin} height={box} fill={tone.model} fillOpacity=".5" stroke={tone.model} />
              <Label x={gap + thin + 10} y={102} size={16}>×</Label>
              <rect x={gap + thin + 20} y={middle - thin / 2} width={box} height={thin} fill={tone.model} fillOpacity=".5" stroke={tone.model} />
              <Label x={gap + thin + 20 + box / 2} y={middle - 10 - thin / 2} size={13} tone={tone.model}>A</Label>
              <Label x={width / 2} y={190} size={13}>{fixed(100 * perMatrix / side ** 2)}% as many numbers to train</Label>
              <Label x={width / 2} y={212} size={13} tone={c.muted}>thin side drawn 8 times wider</Label>
            </>;
          }}
        </Drawing>
      </PlotStage>
      <PlotStage formula="memory before activations" status={fits ? `Within ${device} GB` : `Over ${device} GB`} tone={fits ? 'success' : 'danger'}>
        <Drawing height={238} maxWidth={440} label={`Frozen weights ${fixed(baseGB, 1)} GB, adapter ${fixed(adapterGB + optimizerGB, 1)} GB, in total ${fixed(totalGB, 1)} GB.`}>
          {width => {
            const px = gb => 12 + gb * (width - 30) / most;
            let from = 0;
            return <>
              <Label x={12} y={22} anchor="start" size={13}>stored for the {model} model</Label>
              <rect x="12" y="62" width={px(most) - 12} height="52" fill="none" stroke={c.grid} strokeWidth="1.4" />
              {[[baseGB, c.axis], [adapterGB, tone.model], [optimizerGB, tone.limit]].map(([gb, colour], index) => {
                const start = from;
                from += gb;
                return <rect key={index} x={px(start)} y="62" width={Math.max(1, px(from) - px(start))} height="52" fill={colour} fillOpacity=".45" stroke={colour} strokeWidth="1.4" />;
              })}
              <Wire d={`M${px(device)} 50V124`} tone={tone.error} width={2.8} dash="6 4" />
              <Label x={px(device)} y={43} anchor={px(device) > width - 60 ? 'end' : 'middle'} size={13} tone={tone.error}>{device} GB device</Label>
              {Array.from({ length: Math.floor(most / tick) + 1 }, (_, index) => index * tick).map(gb => <g key={gb}>
                <Wire d={`M${px(gb)} 114V120`} width={1.4} /><Label x={px(gb)} y={138} size={13} mono tone={c.muted}>{gb}</Label>
              </g>)}
              <Label x={width / 2} y={160} size={13} tone={c.muted}>GB</Label>
              <Label x={12} y={190} anchor="start" size={13}>frozen weights {fixed(baseGB, 1)} GB</Label>
              <Label x={12} y={212} anchor="start" size={13}>adapter with its extras {fixed(adapterGB + optimizerGB, 1)} GB</Label>
            </>;
          }}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Frozen weights', c.axis, 'band'], ['Adapter and gradients', tone.model, 'band'], ['Optimiser for the adapter', tone.limit, 'band']]} />
    <ControlGroup title="Adapter">
      <StepSlider name="Rank" values={[4, 8, 16, 32, 64, 128]} value={rank} onChange={setRank} />
      <Segmented label="Layers with an adapter" value={everywhere} onChange={setEverywhere} options={[[false, 'Query and value'], [true, 'Every linear layer']]} />
    </ControlGroup>
    <ControlGroup title="Base model">
      <Segmented label="Parameters" value={model} onChange={setModel} options={[['7B', '7 billion'], ['13B', '13 billion'], ['70B', '70 billion']]} />
      <Segmented label="Storage for each frozen weight" value={fourBit} onChange={setFourBit} options={[[false, '16 bits'], [true, '4 bits']]} />
    </ControlGroup>
  </MlLab>;
}
