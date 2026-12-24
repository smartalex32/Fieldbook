import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend } from '../../../components/lab/PlotKit.jsx';
import { Arrow, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Chart, Mark, Note, terrainTone, tone } from '../parts.jsx';
import { Bench, Result, signed } from './bench.jsx';
import { rerunStations } from './delivery-models.js';

const published = rerunStations({ input: 'saved', keepSuspect: false });
const terrainOf = station => station.startsWith('V') ? 'Valley' : 'Ridge';

function RerunDrawing({ result, savedAxis }) {
  const values = result.stations.map(({ meanC }) => meanC);
  const domain = savedAxis ? [16, 28] : [Math.floor(Math.min(...values) * 2) / 2 - 0.5, Math.ceil(Math.max(...values, ...published.stations.map(({ meanC }) => meanC)) * 2) / 2 + 0.5];
  const middle = Math.round((domain[0] + domain[1]) / 2);
  return <Drawing height={280} maxWidth={600} label={result.stations.map(({ station, meanC }) => `${station}: ${meanC.toFixed(1)} degrees`).join(', ')}>
    {width => <Chart x={48} w={width - 90} h={208} xDomain={[0.4, 4.6]} yDomain={domain} yTicks={savedAxis ? [16, 20, 24, 28] : [domain[0], middle, domain[1]]} xTicks={result.stations.map(({ station }, index) => [index + 1, station])} xTitle="station" yTitle="mean temperature (°C)">
      {(px, py) => result.stations.map(({ station, meanC }, index) => {
        const before = published.stations[index].meanC;
        const [x, y, y0] = [px(index + 1), py(meanC), py(before)];
        const moved = Math.abs(meanC - before) > 0.005;
        return <g key={station}><circle cx={x} cy={y0} r="10" fill="none" stroke={tone.reference} strokeWidth="2" strokeDasharray="3 3" />
          {moved && Math.abs(y - y0) > 24 && <Arrow x1={x} y1={y0 + Math.sign(y - y0) * 11} x2={x} y2={y - Math.sign(y - y0) * 9} color={tone.stop} />}
          <Mark x={x} y={y} r={6} tone={moved ? tone.stop : terrainTone[terrainOf(station)]} /><Note x={x + 15} y={y + 5} anchor="start" mono tone={moved ? tone.stop : undefined}>{meanC.toFixed(1)}</Note></g>;
      })}
    </Chart>}
  </Drawing>;
}

export default function RerunLab() {
  const [input, setInput] = useState('live');
  const [keepSuspect, setKeepSuspect] = useState(false);
  const [savedAxis, setSavedAxis] = useState(false);
  const result = rerunStations({ input, keepSuspect: input === 'saved' && keepSuspect });
  const largest = result.stations.map(({ meanC }, index) => meanC - published.stations[index].meanC).reduce((best, value) => Math.abs(value) > Math.abs(best) ? value : best, 0);
  const same = result.count === published.count && Math.abs(largest) < 0.005;
  return <Bench>
    <PlotStage formula="your rerun against the published figure" status={same ? savedAxis ? 'reproduced' : 'numbers match, picture differs' : 'does not match'} tone={same ? savedAxis ? 'success' : 'signal' : 'danger'}><RerunDrawing result={result} savedAxis={savedAxis} /></PlotStage>
    <Legend items={[['Published', tone.reference, 'dashed'], ['Rerun differs', tone.stop, 'marker'], ['Rerun matches: teal valley, orange ridge', tone.valley, 'marker']]} />
    <ControlGroup title="What your rerun uses">
      <Segmented label="Input data" value={input} onChange={setInput} options={[['live', 'Latest feed'], ['saved', 'Saved copy']]} />
      {input === 'saved' && <ChipToggle label="Keep suspect readings" checked={keepSuspect} onChange={setKeepSuspect} />}
      <ChipToggle label="Use the saved axis" checked={savedAxis} onChange={setSavedAxis} />
    </ControlGroup>
    <Result items={[['Rows used', `${result.count}, published ${published.count}`], ['Largest change of a mean', signed(largest) + ' K'], ['Axis', savedAxis ? '16 to 28 °C, as published' : 'chosen by the software']]}>
      {input === 'live' ? 'The feed has grown since publication and one value was corrected. The code is the same, but its input is not. '
        : keepSuspect ? 'The input is right, but the rule for suspect readings is not the published one. One reading of 35 °C lifts station R1. ' : 'Same input and same rule, so every mean matches. '}
      {savedAxis ? 'The axis is the published one, so distances can be compared.' : 'The software picked its own axis, so differences look larger than in the published figure.'}
    </Result>
  </Bench>;
}
