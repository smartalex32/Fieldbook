import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented, StagePair } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Bar, Chart, Line, Mark, tone } from '../parts.jsx';
import { Bench, Result, signed } from './bench.jsx';
import { distribution, fitLine, lagPairs, mean, readingsInOrder } from './models.js';

const edges = [18, 18.5, 19, 19.5, 20, 20.5, 21, 21.5, 22];
const orders = {
  mixed: 'The readings wander around one level.', drift: 'The readings climb from start to end, so the mean describes no particular time.',
  step: 'The level jumps halfway. Look for something that changed at that moment.', wave: 'The readings swing up and down every eight steps.',
};

export default function OrderLab() {
  const [order, setOrder] = useState('mixed');
  const [lag, setLag] = useState(1);
  const values = readingsInOrder(order);
  const pairs = lagPairs(values, lag);
  const { correlation } = fitLine(pairs);
  const { bins } = distribution(values, edges);
  const later = lag === 1 ? 'one step later' : lag + ' steps later';
  const resemblance = correlation > 0.35 ? `The lag dots rise together: ${later}, a warm reading is usually followed by another warm one.`
    : correlation < -0.35 ? `The lag dots fall: ${later}, a warm reading is usually followed by a cool one.` : `The lag dots form a loose cloud: a reading says little about the ${lag === 1 ? 'next one' : 'one ' + later}.`;
  return <Bench>
    <StagePair>
      <PlotStage formula="in the order of time">
        <Drawing height={236} label={'Readings in time order: ' + values.join(', ')}>
          {width => <Chart x={42} w={width - 56} h={158} xDomain={[0, 25]} yDomain={[18, 22]} yTicks={[18, 20, 22]} xTicks={[1, 8, 16, 24]} xTitle="reading number" yTitle="°C">
            {(px, py) => <><path d={`M${px(0)} ${py(mean(values))}H${px(25)}`} stroke={c.ink} strokeDasharray="6 4" strokeWidth="1.6" /><Line points={values.map((value, index) => [index + 1, value])} px={px} py={py} width={1.6} />{values.map((value, index) => <Mark key={index} x={px(index + 1)} y={py(value)} r={4} />)}</>}
          </Chart>}
        </Drawing>
      </PlotStage>
      <PlotStage formula={`each reading and the one ${lag} later`} status={'r = ' + signed(correlation, 2)}>
        <Drawing height={236} label={`${pairs.length} pairs, correlation ${correlation.toFixed(2)}`}>
          {width => <Chart x={42} w={width - 56} h={158} xDomain={[18, 22]} yDomain={[18, 22]} yTicks={[18, 20, 22]} xTicks={[18, 20, 22]} xTitle="earlier reading (°C)" yTitle="later (°C)">
            {(px, py) => <><Line points={[[18, 18], [22, 22]]} px={px} py={py} tone={tone.reference} width={1.4} dash="4 4" />{pairs.map(([before, after], index) => <Mark key={index} x={px(before)} y={py(after)} tone={tone.data} />)}</>}
          </Chart>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <PlotStage formula="the histogram ignores the order" status="always the same">
      <Drawing height={170} maxWidth={560} label={'Histogram counts: ' + bins.map(bin => bin.count).join(', ')}>
        {width => <Chart x={42} w={width - 56} h={92} xDomain={[18, 22]} yDomain={[0, 7]} yTicks={[0, 3, 6]} xTicks={[18, 19, 20, 21, 22]} xTitle="temperature (°C)" yTitle="readings">
          {(px, py) => bins.map(bin => bin.count > 0 && <Bar key={bin.left} x={px(bin.left)} w={px(bin.right) - px(bin.left)} from={py(0)} to={py(bin.count)} />)}
        </Chart>}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Same 24 readings">
      <Segmented label="Order in time" value={order} onChange={setOrder} options={[['mixed', 'Mixed'], ['drift', 'Drift'], ['step', 'Step'], ['wave', 'Wave']]} />
      <Slider name="Lag" min={1} max={8} value={lag} format={value => value + (value === 1 ? ' step' : ' steps')} onChange={setLag} />
    </ControlGroup>
    <Result items={[['Mean', mean(values).toFixed(2) + ' °C'], ['Pairs in the lag plot', pairs.length], ['Correlation r of the pairs', signed(correlation, 2)]]}>{orders[order]} {resemblance}</Result>
  </Bench>;
}
