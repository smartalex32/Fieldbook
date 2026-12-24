import React, { useMemo, useState } from 'react';
import { ControlGroup, PlotStage } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../../components/lab/SystemFigure.jsx';
import { Chart, tone } from '../../drawing.jsx';
import { fixed, MlLab, percent } from '../parts.jsx';
import { compressField, sensorField } from './foundation-models.js';

function Table({ x, y, size, values, peak }) {
  const cell = size / values.length;
  return <g>
    <rect x={x} y={y} width={size} height={size} fill={c.plot} />
    {values.flatMap((row, i) => row.map((value, j) => <rect key={i + ':' + j} x={x + j * cell} y={y + i * cell} width={cell} height={cell}
      fill={value >= 0 ? tone.model : tone.limit} fillOpacity={Math.min(1, Math.abs(value) / peak).toFixed(3)} />))}
    <rect x={x} y={y} width={size} height={size} fill="none" stroke={c.axis} />
  </g>;
}

export default function CompressionLab() {
  const [rank, setRank] = useState(1);
  const [noise, setNoise] = useState(0.1);
  const field = useMemo(() => sensorField(noise), [noise]);
  const { approximation, singularValues, relativeError } = useMemo(() => compressField(field, rank), [field, rank]);
  const missing = field.data.map((row, i) => row.map((value, j) => value - approximation[i][j]));
  const peak = Math.max(...field.data.flat().map(Math.abs));
  const stored = rank * 33;
  return <MlLab
    message={`${rank === 1 ? 'One pattern rebuilds' : rank + ' patterns rebuild'} the table with ${percent(relativeError, 1)} relative error, using ${stored} stored numbers. The table itself has 256${stored > 256 ? ', so this saves nothing' : ''}.`}
    metrics={[
      ['Relative error', percent(relativeError, 2)],
      ['Numbers stored', `${stored} of 256`],
      ['Two largest singular values', singularValues.slice(0, 2).map(value => fixed(value)).join(' and ')],
    ]}
    caption="The invented table has two real patterns of strength 10 and 3, plus random noise. Each kept pattern stores 16 row numbers, 16 column numbers and one strength, so keeping more than seven takes more space than the table itself.">
    <PlotStage formula="kept + missing = original" status={`rank ${rank}`}>
      <Drawing height={width => (width - 32) / 3 + 40} maxWidth={620}
        label={`Original 16 by 16 table, Rank ${rank} approximation, and what is missing. Relative error ${percent(relativeError, 1)}.`}>
        {width => {
          const size = (width - 32) / 3;
          return [['Original', field.data], ['Kept', approximation], ['Missing', missing]].map(([name, values], index) => <g key={name}>
            <Label x={8 + index * (size + 8) + size / 2} y={20} size={13}>{name}</Label>
            <Table x={8 + index * (size + 8)} y={30} size={size} values={values} peak={peak} />
          </g>);
        }}
      </Drawing>
    </PlotStage>
    <PlotStage formula="strength of each pattern">
      <Drawing height={190} maxWidth={620} label={`Singular values from largest to smallest: ${singularValues.map(value => fixed(value, 1)).join(', ')}. The first ${rank} are kept.`}>
        {width => <Chart box={[36, 30, width - 10, 144]} xDomain={[0.4, 16.6]} yDomain={[0, 13]} xTicks={[1, 4, 8, 12, 16]} yTicks={[0, 5, 10]} xLabel="pattern number" yLabel="singular value">
          {(x, y) => singularValues.map((value, index) => <rect key={index} x={x(index + 0.65)} y={y(value)} width={x(0.7) - x(0)} height={y(0) - y(value)}
            fill={c.ink} fillOpacity={index < rank ? 0.4 : 0} stroke={index < rank ? c.ink : c.axis} strokeWidth="1.4" />)}
        </Chart>}
      </Drawing>
    </PlotStage>
    <Legend items={[['Positive entry', tone.model, 'band'], ['Negative entry', tone.limit, 'band'], ['Pattern kept', c.ink, 'band'], ['Pattern dropped', c.axis, 'band']]} />
    <ControlGroup title="Compression">
      <Slider name="Truncation rank" value={rank} min={1} max={16} onChange={setRank} />
      <Slider name="Noise standard deviation" value={noise} min={0} max={1} step={0.05} format={value => fixed(value)} onChange={setNoise} />
    </ControlGroup>
  </MlLab>;
}
