import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Chart, EmptySlot, Line, Mark, Note, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { handleGaps, mean } from './models.js';

function SeriesDrawing({ points, meanC }) {
  const empty = points.filter(({ valueC }) => valueC === null).map(({ hour }) => hour);
  return <Drawing height={290} maxWidth={620} label={points.map(({ hour, valueC, made }) => `Hour ${hour}: ${valueC === null ? 'no value' : valueC.toFixed(1) + (made ? ' made up' : ' measured')}`).join('. ')}>
    {width => <Chart x={42} w={width - 64} h={204} xDomain={[0.6, 6.4]} yDomain={[0, 38]} yTicks={[0, 10, 20, 30]} xTicks={[1, 2, 3, 4, 5, 6]} xTitle="hour" yTitle="station R1 (°C)">
      {(px, py) => <>
        <path d={`M${px(0.6)} ${py(meanC)}H${px(6.4)}`} stroke={c.ink} strokeWidth="1.8" strokeDasharray="7 5" />
        <Line points={points.map(({ hour, valueC }) => [hour, valueC])} px={px} py={py} width={1.6} dash="4 4" tone={tone.stop} />
        <Line points={points.map(({ hour, valueC, made }) => [hour, made ? null : valueC])} px={px} py={py} tone={tone.ridge} />
        {points.map(({ hour, valueC, made, suspect }) => valueC === null ? <EmptySlot key={hour} x={px(hour)} y={py(8)} size={12} />
          : <g key={hour}><Mark x={px(hour)} y={py(valueC)} r={6} shape={made ? 'ring' : 'dot'} tone={made || suspect ? tone.stop : tone.ridge} />
            <Note x={px(hour)} y={py(valueC) + (valueC < meanC && valueC ? 24 : -12)} mono tone={made || suspect ? tone.stop : c.ink}>{Number(valueC.toFixed(1))}</Note></g>)}
        {empty.length > 0 && <Note x={px(mean(empty))} y={py(8) + 28} tone={tone.stop}>empty</Note>}
      </>}
    </Chart>}
  </Drawing>;
}

export default function GapLab() {
  const [rule, setRule] = useState('gap');
  const [keepSuspect, setKeepSuspect] = useState(true);
  const { points, measured, meanC, deviationK } = handleGaps(rule, keepSuspect);
  const made = points.filter(point => point.made).length;
  const meanText = meanC.toFixed(1) + ' °C';
  return <Bench>
    <PlotStage formula="6 expected hours at station R1" status={made ? `${made} made-up ${made === 1 ? 'value' : 'values'}` : `${measured} of 6 measured`} tone={made ? 'danger' : 'primary'}>
      <SeriesDrawing points={points} meanC={meanC} />
    </PlotStage>
    <Legend items={[['Measured', tone.ridge, 'marker'], [made ? 'Suspect or made up' : 'Suspect or empty', tone.stop, 'marker'], ['Mean of plotted values', c.ink, 'dashed']]} />
    <ControlGroup title="Choose a rule">
      <Segmented label="Hours without a usable value" value={rule} onChange={setRule} options={[['gap', 'Leave a gap'], ['join', 'Join across'], ['mean', 'Use the mean'], ['zero', 'Draw as zero']]} />
      <ChipToggle label="Keep the suspect 35 °C" checked={keepSuspect} onChange={setKeepSuspect} />
    </ControlGroup>
    <Result items={[['Measured hours used', measured + ' of 6'], ['Mean of plotted values', meanText], ['Average distance from that mean', deviationK.toFixed(1) + ' K']]}>
      {{
        gap: `The line stops where nothing usable was measured. The mean of ${meanText} rests on ${measured} hours, and the chart says so.`,
        join: 'The dashed line passes through hours that nobody measured. It looks like evidence, but it only repeats what the neighbours say.',
        mean: 'The filled hours sit exactly on the mean, so the day looks calmer than the measured hours were.',
        zero: `Zero is a real temperature. The chart now reports a frost that never happened, and the mean falls to ${meanText}.`,
      }[rule]}
    </Result>
  </Bench>;
}
