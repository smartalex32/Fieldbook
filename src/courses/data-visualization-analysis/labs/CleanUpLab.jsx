import React, { useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Bar, Chart, Note, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { compareForecasts } from './models.js';

const error = (model, regime) => compareForecasts(model, regime, 0).maeK;
const steps = [
  ['the draft', 'The new bar looks almost empty, because the axis starts at 1.4. The frame, stripes and shadows compete with the data, and nothing says what the numbers are.'],
  ['axis from zero', 'With an axis from zero, the bars have honest lengths: 2.5 against 1.5.'],
  ['decoration removed', 'Stripes, shadows and the heavy frame are gone. No information went with them.'],
  ['names and values at the bars', 'Names and values stand at the bars. Nobody has to look back and forth to a key.'],
  ['quantity, unit and number of cases', 'Now the chart says what is measured, in which unit and on how many cases. The claim can be checked.'],
  ['weather groups', 'The groups show what the average hid. The new version is worse in calm air.'],
];

function BarsDrawing({ step }) {
  const groups = step >= 5 ? ['All', 'Calm', 'Windy'] : ['All'];
  const low = step === 0 ? 1.4 : 0;
  const top = step >= 5 ? 4.6 : 3;
  return <Drawing height={300} maxWidth={560} label={`Step ${step}: ${steps[step][0]}. Old error 2.5 kelvin, new error 1.5 kelvin.`}>
    {width => <Chart x={44} y={40} w={width - 64} h={204} xDomain={[0, groups.length]} yDomain={[low, top]} yTicks={step === 0 ? [1.4, 1.8, 2.2, 2.6, 3] : step >= 5 ? [0, 1, 2, 3, 4] : [0, 1, 2, 3]} yTitle={step >= 4 ? 'mean absolute error (K)' : undefined}>
      {(px, py, box) => {
        const barWidth = Math.min(70, (px(1) - px(0)) * 0.36);
        return <>
          {step < 2 && <><rect x={box.left} y={box.top} width={box.right - box.left} height={box.bottom - box.top} fill={c.muted} fillOpacity=".16" stroke={c.ink} strokeWidth="4" />{Array.from({ length: 12 }, (_, index) => <path key={index} d={`M${box.left + index * (box.right - box.left) / 12} ${box.top}V${box.bottom}`} stroke={c.muted} strokeOpacity=".6" />)}</>}
          {groups.map((regime, group) => ['baseline', 'candidate'].map((model, side) => {
            const value = error(model, regime);
            const x = px(group + 0.5) + (side ? 4 : -barWidth - 4);
            const colour = side ? tone.model : tone.reference;
            return <g key={regime + model}>
              {step < 2 && <rect x={x + 7} y={py(value) - 7} width={barWidth} height={py(low) - py(value) + 7} fill={c.ink} fillOpacity=".45" />}
              <Bar x={x} w={barWidth} from={py(low)} to={py(value)} tone={colour} fill={step < 2 ? 0.95 : 0.4} />
              {step >= 3 && <><Note x={x + barWidth / 2} y={py(value) - 7} mono weight={700}>{value.toFixed(1)}</Note><Note x={x + barWidth / 2} y={box.bottom - 9}>{side ? 'new' : 'old'}</Note></>}
            </g>;
          }))}
          {step >= 5 && groups.map((name, index) => <Note key={name} x={px(index + 0.5)} y={box.bottom + 20}>{name === 'All' ? 'all' : name.toLowerCase()}</Note>)}
          {step >= 4 && <Note x={(box.left + box.right) / 2} y={box.bottom + (step >= 5 ? 42 : 24)} tone={c.muted}>{step >= 5 ? '4 calm and 4 windy cases' : '8 cases, same for both'}</Note>}
          {step < 3 && <><rect x={box.right - 60} y="8" width="11" height="11" fill={tone.reference} /><Note x={box.right - 45} y={18} anchor="start">A</Note><rect x={box.right - 28} y="8" width="11" height="11" fill={tone.model} /><Note x={box.right - 13} y={18} anchor="start">B</Note></>}
        </>;
      }}
    </Chart>}
  </Drawing>;
}

export default function CleanUpLab() {
  const [step, setStep] = useState(0);
  return <Bench>
    <PlotStage formula={steps[step][0]} status={step === 0 ? 'bad example' : `${step} of 5 changes`} tone={step === 0 ? 'danger' : step === 5 ? 'success' : 'primary'}><BarsDrawing step={step} /></PlotStage>
    <ControlGroup title="Improve one thing at a time"><Slider name="Changes made" min={0} max={5} value={step} format={value => value + ' of 5'} onChange={setStep} /></ControlGroup>
    <Result items={[['Old version', error('baseline', 'All').toFixed(1) + ' K'], ['New version', error('candidate', 'All').toFixed(1) + ' K'], ['Data changed', 'never']]}>{steps[step][1]}</Result>
  </Bench>;
}
