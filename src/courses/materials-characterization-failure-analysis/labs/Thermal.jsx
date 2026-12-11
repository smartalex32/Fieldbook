import React, { useState } from 'react';
import { Lab, Plot, Select, number, secondary } from './LabParts.jsx';
import { thermalScan } from './models.js';

const sharedAxes = { xLabel: 'Temperature (°C)', xDomain: [20, 220], xTicks: [20, 70, 120, 170, 220] };

export default function Thermal({ scan = 'first' }) {
  const [view, setView] = useState(scan === 'second' ? 'second' : 'first');
  const { rows, rate, featureEnergy, loss } = thermalScan(view === 'second');
  return <Lab controls={<Select label="Heating record" value={view} change={setView}
    choices={[[ 'first', 'First heating' ], [ 'second', 'Second heating after cooling' ]]} />}
    metrics={[
      ['Average oven ramp', rate + ' °C/min'],
      ['Atmosphere', 'Unspecified'],
      ['Heat absorbed from 80 to 120 °C', number(featureEnergy) + ' J/g'],
      ['Mass loss in this scan', number(loss) + '%'],
    ]}
    headers={['Temperature (°C)', 'Elapsed (s)', 'Corrected flow (mW)', 'Mass (mg)']}
    rows={rows.map(row => [row.tempC, row.timeS, row.flowMw, row.massMg])}
    interpretation="These synthetic teaching records align heat flow and mass for film N-04 on one temperature programme. The 80–120 °C feature has no resolved mass loss. A higher-temperature heat-flow feature coincides with mass loss. Identifying the material that left would need a separate measurement.">
    <div className="characterization-pair">
      <Plot axes={{ ...sharedAxes, label: 'Synthetic baseline-corrected differential heat flow',
        yLabel: 'Heat flow (mW)', yDomain: [-1, 7], yTicks: [0, 2, 4, 6] }}
        series={[{ name: 'Corrected flow', values: rows.map(({ tempC, flowMw }) => [tempC, flowMw]) }]}
        caption="Positive heat flow is absorption. The 80–120 °C area is divided by starting mass." />
      <Plot axes={{ ...sharedAxes, label: 'Synthetic mass during the same temperature programme',
        yLabel: 'Mass (mg)', yDomain: [7.5, 10.5], yTicks: [8, 9, 10] }}
        series={[{ name: 'Mass', tone: secondary, values: rows.map(({ tempC, massMg }) => [tempC, massMg]) }]}
        caption="Mass readings in mg. The percentage uses the starting mass for the selected run." />
    </div>
  </Lab>;
}
