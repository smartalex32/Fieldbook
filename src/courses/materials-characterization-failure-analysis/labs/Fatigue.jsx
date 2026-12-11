import React, { useState } from 'react';
import { Lab, Plot, Select, primary, warning } from './LabParts.jsx';
import { fatigueSummary } from './models.js';

export default function Fatigue({ amplitude = 120 }) {
  const [load, setLoad] = useState(amplitude === 180 ? '180' : '120');
  const { rows, failures, median, omitted } = fatigueSummary(Number(load));
  return <Lab controls={<Select label="Stress amplitude" value={load} change={setLoad}
    choices={[[ '120', '120 MPa' ], [ '180', '180 MPa' ]]} />}
    metrics={[
      ['Specimens / recorded failures', rows.length + ' / ' + failures],
      ['Omitted invalid records', omitted],
      ['Sample median of failure lives', median == null ? 'Unresolved' : median.toLocaleString('en-US') + ' cycles'],
    ]}
    status={median == null ? 'Runouts bound the life but leave the median unresolved in this group.' : undefined}
    headers={['Specimen', 'Amplitude (MPa)', 'Cycles', 'Outcome', 'Stress ratio']}
    rows={rows.map(record => [record.id, load, record.cycles.toLocaleString('en-US'),
      record.status === 'runout' ? 'Runout · survived through stop' : 'Recorded failure', '0.1'])}
    interpretation="Both synthetic groups use a stress ratio of 0.1 in dry air at 23 °C and 10 Hz. A filled dot marks failure. A circle and arrow mark survival through the stop. The lab calculates a sample median only when all included lives end in recorded failures. Other cohorts with runouts can support a survival median if the estimated survival falls to one half. Neither teaching group establishes an endurance limit or a production lifetime.">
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
  </Lab>;
}
