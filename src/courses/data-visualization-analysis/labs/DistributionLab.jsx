import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Ledger } from '../../../components/lab/SystemPlot.jsx';
import { Bar, Chart, Line, Mark, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { distribution, distributionDomain, distributionValues, flaggedValue, kernelDensity } from './models.js';

const [lower, upper] = distributionDomain;
const grid = Array.from({ length: 145 }, (_, index) => 14 + index * 24 / 144);

function ShapeDrawing({ values, height, bins, bandwidthK, meanC, medianC }) {
  const count = height === 'count';
  const top = count ? 12.5 : 0.26;
  return <Drawing height={330} maxWidth={620} label={`Temperature readings from 18 to ${Math.max(...values)} degrees Celsius. Mean ${meanC.toFixed(2)}, median ${medianC.toFixed(2)}.`}>
    {width => <Chart x={46} w={width - 62} h={190} xDomain={[14, 38]} yDomain={[0, top]} yTicks={count ? [0, 4, 8, 12] : [0, 0.1, 0.2]} yTitle={count ? 'readings in the bin' : 'density (1/K)'}>
      {(px, py, box) => <>
        {height === 'curve' ? <>
          {values.map((value, index) => <Line key={index} points={grid.map(at => [at, kernelDensity([value], bandwidthK, at) / values.length])} px={px} py={py} width={1.2} dash="4 3" />)}
          <Line points={grid.map(at => [at, kernelDensity(values, bandwidthK, at)])} px={px} py={py} width={3} />
        </> : bins.map(bin => bin.count > 0 && <Bar key={bin.left} x={px(bin.left)} w={px(bin.right) - px(bin.left)} from={py(0)} to={py(bin[height])} />)}
        <path d={`M${px(meanC)} ${box.top}V${box.bottom}`} stroke={c.ink} strokeWidth="2" strokeDasharray="7 4" />
        <path d={`M${px(medianC)} ${box.top}V${box.bottom}`} stroke={tone.reference} strokeWidth="2.4" strokeDasharray="2 4" />
        {values.map((value, index) => <Mark key={index} x={px(value)} y={box.bottom + 14 + (index - values.indexOf(value)) * 11} r={4.5} tone={value === flaggedValue ? tone.stop : tone.data} />)}
        {[15, 20, 25, 30, 35].map(value => <text key={value} x={px(value)} y={box.bottom + 54} textAnchor="middle" fontSize="13" fontFamily="var(--mono)" fill={c.muted}>{value}</text>)}
        <text x={(box.left + box.right) / 2} y={box.bottom + 74} textAnchor="middle" fontSize="13" fontWeight="550" fill={c.muted}>temperature (°C)</text>
      </>}
    </Chart>}
  </Drawing>;
}

export default function DistributionLab() {
  const [height, setHeight] = useState('count');
  const [binCount, setBinCount] = useState(6);
  const [bandwidthK, setBandwidthK] = useState(1);
  const [includeFlagged, setIncludeFlagged] = useState(true);
  const edges = Array.from({ length: binCount + 1 }, (_, index) => lower + index * (upper - lower) / binCount);
  const values = includeFlagged ? [...distributionValues, flaggedValue] : distributionValues;
  const { bins, count, mean, median } = distribution(values, edges);
  const curve = height === 'curve';
  const widthK = ((upper - lower) / binCount).toFixed(1).replace('.0', '');
  return <Bench>
    <PlotStage formula={curve ? `one bump per reading, width ${bandwidthK} K` : `${binCount} bins of ${widthK} K`} status={count + ' readings'}>
      <ShapeDrawing values={values} height={height} bins={bins} bandwidthK={bandwidthK} meanC={mean} medianC={median} />
    </PlotStage>
    <Legend items={[['Mean', c.ink, 'dashed'], ['Median', tone.reference, 'dotted'], ...(includeFlagged ? [['Flagged reading', tone.stop, 'marker']] : [])]} />
    <ControlGroup title="Draw the shape">
      <Segmented label="Height shows" value={height} onChange={setHeight} options={[['count', 'Count'], ['density', 'Density'], ['curve', 'Smooth curve']]} />
      {curve ? <Slider name="Bandwidth" min={0.5} max={5} step={0.25} value={bandwidthK} format={value => value + ' K'} onChange={setBandwidthK} />
        : <Slider name="Number of bins" value={binCount} min={2} max={9} onChange={setBinCount} />}
      <ChipToggle label="Include flagged 35 °C reading" checked={includeFlagged} onChange={setIncludeFlagged} />
    </ControlGroup>
    <Result items={[['Mean', mean.toFixed(2) + ' °C'], ['Median', median.toFixed(2) + ' °C'], ['Highest − lowest', Math.max(...values) - Math.min(...values) + ' K'], ...(height === 'density' ? [['Area of all bars', bins.reduce((sum, bin) => sum + bin.density * (bin.right - bin.left), 0).toFixed(2)]] : [])]}>
      {curve ? bandwidthK <= 0.75 ? 'Narrow bumps show every small cluster, including ones that may be chance.' : bandwidthK >= 3 ? 'Wide bumps melt the readings into one hill and spread it over temperatures that nobody measured.' : 'The curve follows the crowd of readings around 20 °C.'
        : binCount <= 3 ? 'With so few bins, most readings fall into one bar and the shape is lost.'
          : height === 'density' ? 'Each bar’s area is its share of the readings. The areas add up to 1.' : 'Each bar counts the dots below it. Change the number of bins and the outline changes, although the dots stay put.'}
      {' '}{includeFlagged ? 'One flagged reading pulls the mean above the median.' : 'Without the flagged reading, mean and median move closer together.'}
    </Result>
    {!curve && <Ledger label="Read bin boundaries and heights" columns={['Bin (°C)', 'Count', 'Density (1/K)']} rows={bins.map((bin, index) => [
      `${Number(bin.left.toFixed(2))} to ${index === bins.length - 1 ? '' : 'below '}${Number(bin.right.toFixed(2))}`, bin.count, bin.density.toFixed(3)])} />}
  </Bench>;
}
