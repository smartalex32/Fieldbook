import React, { useState } from 'react';
import { Arrow, DualStage, Lab, Plot, PlotStage, Schematic, Select, Text, number, primary, secondary, tone, warning } from './LabParts.jsx';
import { cycleExtremes, fatigueSummary } from './models.js';

// The stress ratio fixes both extrema. The waveform between them is illustrative.
function LoadingCycle({ amplitude }) {
  const { high, mean, low } = cycleExtremes(amplitude);
  const y = stress => 210 - stress * 0.38;
  const points = Array.from({ length: 121 }, (_, index) =>
    [94 + 2 * index, y(mean - amplitude * Math.cos(Math.PI * index / 30))].join(','));
  return <Schematic height={258} label={`Illustrative tension cycles at 10 Hz, alternating between ${number(low, 1)} and ${number(high, 1)} MPa.`}>
    <Text x={20} y={24} anchor="start">Stress (MPa)</Text>
    <Text x={334} y={24} anchor="end" fill={tone.muted}>10 Hz · R = 0.1</Text>
    <path d="M94 42V210H334" fill="none" stroke={tone.axis} strokeWidth="1.5" />
    {[high, mean, low].map((value, index) => <g key={value}>
      <path d={`M94 ${y(value)}H334`} stroke={index === 1 ? secondary : tone.axis} strokeWidth="1.5" strokeDasharray={index === 1 ? '6 4' : '2 4'} />
      <Text x={86} y={y(value) + 4} anchor="end" fill={index === 1 ? secondary : tone.muted}>
        {['max', 'mean', 'min'][index]} {number(value, 1)}
      </Text>
    </g>)}
    <polyline points={points.join(' ')} fill="none" stroke={primary} strokeWidth="3" />
    <Arrow x1={214} x2={214} y1={y(high)} y2={y(mean)} doubleEnded color={tone.ink} width={1.5} />
    <Text x={214} y={y(mean + amplitude / 2) + 4} mono>{amplitude}</Text>
    {[0, 100, 200].map(time => <Text key={time} x={94 + 1.2 * time} y={228} mono>{time}</Text>)}
    <Text x={214} y={250}>Time (ms)</Text>
  </Schematic>;
}

export default function Fatigue({ amplitude = 120 }) {
  const [load, setLoad] = useState(amplitude === 180 ? '180' : '120');
  const { rows, failures, median, omitted } = fatigueSummary(Number(load));
  return <Lab controls={<Select label="Stress amplitude" value={load} change={setLoad}
    choices={[[ '120', '120 MPa' ], [ '180', '180 MPa' ]]} />}
    metrics={[
      ['Specimens / recorded failures', rows.length + ' / ' + failures],
      ['Maximum stress', number(cycleExtremes(Number(load)).high) + ' MPa'],
      ['Omitted invalid records', omitted],
      ['Sample median of failure lives', median == null ? 'Unresolved' : median.toLocaleString('en-US') + ' cycles'],
    ]}
    status={median == null ? 'Runouts bound the life but leave the median unresolved in this group.' : undefined}
    headers={['Specimen', 'Amplitude (MPa)', 'Cycles', 'Outcome', 'Stress ratio']}
    rows={rows.map(record => [record.id, load, record.cycles.toLocaleString('en-US'),
      record.status === 'runout' ? 'Runout · survived through stop' : 'Recorded failure', '0.1'])}
    interpretation="Both synthetic groups use a stress ratio of 0.1 in dry air at 23 °C and 10 Hz. A filled dot marks failure. A circle and arrow mark survival through the stop. The lab calculates a sample median only when all included lives end in recorded failures. Other cohorts with runouts can support a survival median if the estimated survival falls to one half. Neither teaching group establishes an endurance limit or a production lifetime.">
    <DualStage>
      <PlotStage formula="Amplitude = (max − min) ÷ 2" status={load + ' MPa'}
        captionLeft="Two illustrative cycles. The load stays tensile even at its minimum.">
        <LoadingCycle amplitude={Number(load)} />
      </PlotStage>
      <PlotStage formula="Cycles to failure or stop" status={rows.length - failures + ' runouts'} tone={median == null ? 'signal' : 'primary'}>
        <Plot axes={{ label: 'Fatigue observations at ' + load + ' MPa by specimen and log base 10 cycles',
          xLabel: 'log₁₀(cycles)', yLabel: 'Specimen row', xDomain: [5, 6.25], yDomain: [0.5, 3.5],
          xTicks: [5, 5.5, 6], yTicks: [1, 2, 3] }}
          caption="A step of 1 on the horizontal axis multiplies cycles by 10. Rows keep equal-cycle runouts distinct.">
          {(x, y) => rows.map((record, index) => {
            const cx = x(Math.log10(record.cycles));
            const cy = y(index + 1);
            return record.status === 'runout'
              ? <g key={record.id} data-outcome="runout">
                <circle cx={cx} cy={cy} r="5" fill="var(--plot)" stroke={warning} strokeWidth="2" />
                <path d={`M${cx + 6} ${cy}h17m-5-4 5 4-5 4`} fill="none" stroke={warning} strokeWidth="2" />
              </g>
              : <circle key={record.id} data-outcome="failure" cx={cx} cy={cy} r="5" fill={primary} />;
          })}
        </Plot>
      </PlotStage>
    </DualStage>
  </Lab>;
}
