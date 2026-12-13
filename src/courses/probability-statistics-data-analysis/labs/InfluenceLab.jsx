import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Bench, Label, Schematic, Trace, tone } from '../../../components/lab/Apparatus.jsx';
import { baseline, baselineFit, calibrationInfluence, predict } from './models.js';

const fixed = value => (Math.abs(value) < 0.005 ? 0 : value).toFixed(2);

function Gaps({ offset, residual, leverage }) {
  const rows = [['Original offset', offset, tone.blue], ['After refitting', residual, tone.lime]];
  return <Schematic width={340} height={258} label={'Refitting absorbs ' + (100 * leverage).toFixed(1) + '% of the offset.'}>
    {rows.map(([name, value, ink], i) => {
      const y = 60 + 86 * i;
      return <g key={name}>
        <Label x={18} y={y - 22} anchor="start" size={16}>{name}</Label>
        <Label x={322} y={y - 22} anchor="end" size={16}>{fixed(value)} mV</Label>
        <path d={'M30 ' + y + 'h280'} stroke={tone.grid} strokeWidth="10" />
        <path d={'M170 ' + y + 'h' + value * 20} stroke={ink} strokeWidth="10" />
        <path d={'M170 ' + (y - 12) + 'v24'} stroke={tone.ink} strokeWidth="2" />
      </g>;
    })}
    {[-7, 0, 7].map(v => <Label key={v} x={170 + v * 20} y={182} size={15}>{v}</Label>)}
    <Label x={170} y={222} size={17}>Residual ≈ offset × {fixed(1 - leverage)}</Label>
  </Schematic>;
}

export default function InfluenceLab() {
  const [load, setLoad] = useState(3);
  const [offset, setOffset] = useState(5);
  const { updated, reading, residual, leverage, slopeChange } = calibrationInfluence(load, offset);
  const right = Math.max(5, load);
  const line = (fit, end) => [[1, predict(fit, 1)], [end, predict(fit, end)]];
  return <Bench controls={<>
      <Slider name="Added load (N)" value={load} min={2} max={10} onChange={setLoad} />
      <Slider name="Offset from baseline fit (mV)" value={offset} min={-5} max={7} onChange={setOffset} />
    </>}
    metrics={[
      ['Baseline slope', fixed(baselineFit.slope) + ' mV/N'], ['Updated slope', fixed(updated.slope) + ' mV/N'],
      ['Added reading', fixed(reading) + ' mV'], ['Added residual', fixed(residual) + ' mV'],
    ]}
    takeaway={offset === 0 ? 'The added point lies on the baseline fit. The two lines coincide.' :
      load === 3 ? 'At the original mean load of 3 N, the new point shifts the intercept but leaves the slope unchanged.' :
        'The slope changes by ' + fixed(slopeChange) + ' mV/N. Farther from 3 N the point pulls the fit closer, leaving a smaller residual for the same offset.'}
    notes="Leverage is the fraction of this point’s original offset absorbed by refitting. Both fits use unweighted least squares with an intercept. Each line ends at its observed limits.">
    <StagePair>
      <PlotStage formula="Output vs load" status={load + ' N'} captionLeft="The diamond marks the added reading. Its vertical gap to the solid fit is the residual.">
        <Trace label="Five calibration observations, the added observation and both fitted lines"
          xLabel="Load (N)" yLabel="Output (mV)" xRange={[0, 11]} xTicks={[0, 2, 4, 6, 8, 10]} compactXTicks={[0, 3, 5, 10]}
          yRange={[-2, 32]} yTicks={[0, 8, 16, 24, 32]}
          lines={[{ name: 'Updated', tone: tone.lime, data: line(updated, right), width: 3.5 },
            { name: 'Baseline', tone: tone.blue, pattern: 'dashed', data: line(baselineFit, 5) }]}
          limits={[{ value: 3, vertical: true, pattern: 'dotted', tone: tone.muted, name: 'Baseline mean' }]}
          overlay={(x, y) => <g>
            {baseline.map(([a, b]) => <circle key={a} cx={x(a)} cy={y(b)} r="4" fill={tone.blue} />)}
            <path d={'M' + x(load) + ' ' + y(reading) + 'V' + y(reading - residual)} stroke={tone.ink} strokeWidth="2" />
            <path d={'M' + x(load) + ' ' + (y(reading) - 7) + 'l7 7-7 7-7-7Z'} fill={tone.plot} stroke={tone.ink} strokeWidth="2" />
          </g>} />
      </PlotStage>
      <PlotStage formula="Added point" status={'Leverage ' + (100 * leverage).toFixed(1) + '%'}
        captionLeft="Both gaps use the same scale in millivolts.">
        <Gaps offset={offset} residual={residual} leverage={leverage} />
      </PlotStage>
    </StagePair>
  </Bench>;
}
