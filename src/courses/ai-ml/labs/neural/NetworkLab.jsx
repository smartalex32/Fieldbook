import React, { useMemo, useState } from 'react';
import { ControlGroup, PlotStage, Segmented, StagePair } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { Chart, Curve, groupTones, sample, tone } from '../../drawing.jsx';
import { randomSource } from '../advanced/numerics.js';
import { fixed, MlLab } from '../parts.jsx';
import { fitNetwork, target } from './network-models.js';

const dashes = [undefined, '7 4', '2 4'];
const steps = 160;

/** The network as circles and lines. Wide layers show eight units and say how many there are. */
function NetworkSketch({ width: units, depth }) {
  const shown = Math.min(8, units);
  const layers = [1, ...Array(depth).fill(shown), 1];
  return <Drawing height={212} maxWidth={760} label={`Network with one input, ${depth} hidden ${depth === 1 ? 'layer' : 'layers'} of ${units} units and one output.`}>
    {width => {
      const px = layer => 30 + layer * (width - 60) / (layers.length - 1);
      const py = (index, count) => 98 + (index - (count - 1) / 2) * 20;
      return <>
        {layers.slice(1).map((count, layer) => Array.from({ length: layers[layer] * count }, (_, link) => {
          const [from, to] = [Math.floor(link / count), link % count];
          return <line key={layer + ':' + link} x1={px(layer)} y1={py(from, layers[layer])} x2={px(layer + 1)} y2={py(to, count)} stroke={c.axis} strokeOpacity=".55" strokeWidth="1" />;
        }))}
        {layers.map((count, layer) => Array.from({ length: count }, (_, index) => <circle key={layer + ':' + index} cx={px(layer)} cy={py(index, count)} r="7.5"
          fill={layer === 0 ? tone.data : layer === layers.length - 1 ? tone.model : layer === depth ? groupTones[index % 6] : c.plot}
          stroke={layer === 0 ? tone.data : tone.model} strokeWidth="1.6" />))}
        <Label x={px(0)} y={76} size={13}>x</Label>
        <Label x={px(depth + 1)} y={76} size={13}>output</Label>
        <Label x={width / 2} y={202} size={13} tone={c.muted}>{units > shown ? `8 of ${units} units drawn in each layer` : `${units} units in each hidden layer`}</Label>
      </>;
    }}
  </Drawing>;
}

export default function NetworkLab() {
  const [units, setUnits] = useState(8);
  const [depth, setDepth] = useState(1);
  const [kind, setKind] = useState('ReLU');
  const network = useMemo(() => fitNetwork(units, depth, kind, randomSource(17)), [units, depth, kind]);
  const inputs = useMemo(() => sample(x => ({ output: network.forward(x), parts: network.contributions(x) }), -1, 1, steps), [network]);
  const reach = Math.max(1, Math.ceil(Math.max(...inputs.flatMap(([, { parts }]) => parts.map(Math.abs)))));
  const { mse } = network;
  return <MlLab
    message={network.steps < 2000 ? `A network this large gets only ${network.steps} update steps here, so it may stop before it has finished learning.`
      : mse > 0.2 ? depth === 1 ? 'There are too few bends to follow the target, so the network settles for the broad shape.'
        : 'Training got stuck from this starting point, so the network settles for a broad shape. Wider layers or another start could do better.'
      : mse > 0.03 ? 'The network follows most of the target. Look for wiggles that have no bend near them.'
        : 'The bends add up to a close match on these 100 training points.'}
    metrics={[
      ['Trainable numbers', network.parameters.toLocaleString('en-GB')],
      ['Training error (MSE)', fixed(mse, 4)],
      ['Update steps', network.steps.toLocaleString('en-GB')],
      ['Constant added at the end', fixed(network.bias)],
    ]}
    caption="The network trains here with Adam on 100 invented points and one fixed starting point, so a larger network does not always score better. Very wide networks get fewer steps to keep the page quick. The error is on the training points only.">
    <Segmented label="Bend (activation)" value={kind} onChange={setKind} options={[['ReLU', 'ReLU'], ['GELU', 'GELU'], ['Tanh', 'Tanh']]} />
    <PlotStage formula="the network"><NetworkSketch width={units} depth={depth} /></PlotStage>
    <StagePair>
      <PlotStage formula="what each last-layer unit adds">
        <Drawing height={254} maxWidth={460} label={`Curves added by the ${units} units of the last hidden layer. They reach up to ${reach} in size.`}>
          {width => <Chart box={[38, 32, width - 12, 210]} xDomain={[-1, 1]} yDomain={[-reach, reach]} xTicks={[-1, 0, 1]} yTicks={[-reach, 0, reach]} xLabel="input x" yLabel="added to the output">
            {(x, y) => <>
              <Wire d={`M${x(-1)} ${y(0)}H${x(1)}`} />
              {Array.from({ length: units }, (_, unit) => <Curve key={unit} points={inputs.map(([at, { parts }]) => [at, parts[unit]])} x={x} y={y}
                stroke={groupTones[unit % 6]} dash={dashes[Math.floor(unit / 6) % 3]} width={units > 24 ? 1.2 : 2} />)}
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
      <PlotStage formula="all of them added together">
        <Drawing height={254} maxWidth={460} label={`Network output against the target. Training error ${fixed(mse, 4)}.`}>
          {width => <Chart box={[34, 32, width - 12, 210]} xDomain={[-1, 1]} yDomain={[-2, 2]} xTicks={[-1, 0, 1]} yTicks={[-2, -1, 0, 1, 2]} xLabel="input x" yLabel="output">
            {(x, y) => <>
              <Curve points={sample(target, -1, 1, steps)} x={x} y={y} stroke={tone.check} dash="7 4" width={2.8} />
              <Curve points={inputs.map(([at, { output }]) => [at, output])} x={x} y={y} width={3} />
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Target', tone.check, 'dashed'], ['Network output', tone.model]]} />
    <ControlGroup title="Size">
      <Slider name="Hidden units per layer" value={units} min={2} max={64} step={2} onChange={setUnits} />
      <Slider name="Hidden layers" value={depth} min={1} max={4} onChange={setDepth} />
    </ControlGroup>
  </MlLab>;
}
