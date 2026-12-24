import React, { useMemo, useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { Arrow, c, Drawing, Label, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { Chart, tone } from '../../drawing.jsx';
import { normal, randomSource } from '../advanced/numerics.js';
import { magnitude as show, MlLab } from '../parts.jsx';
import { gradientTrace } from './network-models.js';

const scales = { small: 0.5, xavier: 1, he: 2 };
const ticks = [[-9, '10⁻⁹'], [-6, '10⁻⁶'], [-3, '0.001'], [0, '1']];

/** One bar per layer, measured up or down from 1 on a logarithmic scale. */
function LayerBars({ values, top, width, name, colour, depth }) {
  return <Chart box={[52, top, width - 12, top + 116]} xDomain={[0.4, depth + 0.6]} yDomain={[-10, 1.5]} xTicks={[1, Math.round(depth / 2), depth]} yTicks={ticks} yLabel={name}>
    {(x, y) => <>
      {values.map((value, index) => {
        const level = y(Math.log10(Math.max(value, 1e-12)));
        return <rect key={index} x={x(index + 0.62)} y={Math.min(level, y(0)) - 1} width={x(0.76) - x(0)} height={Math.abs(level - y(0)) + 2} fill={colour} fillOpacity=".6" stroke={colour} />;
      })}
      <Wire d={`M${x(0.4)} ${y(0)}H${x(depth + 0.6)}`} tone={c.ink} width={1.6} />
    </>}
  </Chart>;
}

export default function SignalLab() {
  const [depth, setDepth] = useState(20);
  const [scheme, setScheme] = useState('xavier');
  const [residual, setResidual] = useState(false);
  const trace = useMemo(() => {
    const random = randomSource(72);
    return gradientTrace(depth, scales[scheme], residual, () => normal(random));
  }, [depth, scheme, residual]);
  const gradients = trace.activationGradients.map(value => value / trace.activationGradients.at(-1));
  const [arrived, returned] = [trace.forward.at(-1), gradients[0]];
  const message = returned < 0.05 ? `Layer 1 receives ${show(returned)} of the gradient at the last layer, so it would hardly learn.`
    : returned > 5 ? `The gradient grows ${show(returned)} times on its way back. In a deeper stack this could become unstable.`
      : 'The signal and the gradient both keep a usable size all the way through.';
  return <MlLab message={message}
    metrics={[
      ['Spread of values at the last layer', show(arrived)],
      ['Gradient at layer 1, last layer = 1', show(returned)],
      ['Gradient at the input, last layer = 1', show(trace.inputGradient / trace.activationGradients.at(-1))],
    ]}
    caption="One forward and one backward pass through layers of 64 ReLU units with random starting weights and random data. Each shortcut block adds 0.2 of its layer’s output. Nothing is trained here, and real networks often add normalisation as well.">
    <Segmented label="Starting weights (variance)" value={scheme} onChange={setScheme} options={[['small', 'Small, 0.5/n'], ['xavier', 'Xavier, 1/n'], ['he', 'He, 2/n']]} />
    <PlotStage formula="size at every layer" status={returned < 0.05 ? 'Vanishing' : returned > 5 ? 'Growing' : 'Usable'} tone={returned < 0.05 ? 'danger' : returned > 5 ? 'signal' : 'success'}>
      <Drawing height={residual ? 446 : 402} maxWidth={760} label={`Spread of values and size of gradient at each of ${depth} layers. Values end at ${show(arrived)}. The gradient at layer 1 is ${show(returned)} of its size at the last layer.`}>
        {width => {
          const px = layer => 52 + (layer - 0.4) * (width - 64) / (depth + 0.2);
          const shift = residual ? 58 : 14;
          return <>
            <LayerBars values={trace.forward} top={32} width={width} name="spread of the values" colour={tone.model} depth={depth} />
            <Arrow x1={px(1)} y1={184} x2={px(depth)} y2={184} color={tone.model} width={2.6} />
            <Label x={(52 + width) / 2} y={203} size={13} tone={tone.model}>signal goes forward</Label>
            {residual && <>
              {Array.from({ length: depth - 1 }, (_, index) => <path key={index} d={`M${px(index + 1)} 232Q${(px(index + 1) + px(index + 2)) / 2} 212 ${px(index + 2)} 232`} fill="none" stroke={tone.check} strokeWidth="2.4" />)}
              <Label x={(52 + width) / 2} y={248} size={13} tone={tone.check} halo={c.plot}>shortcut around every layer</Label>
            </>}
            <LayerBars values={gradients} top={226 + shift} width={width} name="size of the gradient, last layer = 1" colour={tone.error} depth={depth} />
            <Arrow x1={px(depth)} y1={374 + shift} x2={px(1)} y2={374 + shift} color={tone.error} width={2.6} />
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Values, forward', tone.model, 'band'], ['Gradient, backward', tone.error, 'band'], ['Shortcut', tone.check]]} />
    <ControlGroup title="Network">
      <Slider name="Number of layers" value={depth} min={4} max={30} step={2} onChange={setDepth} />
    </ControlGroup>
    <ChipToggle label="Add shortcuts (residual)" checked={residual} onChange={setResidual} />
  </MlLab>;
}
