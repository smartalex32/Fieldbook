import React, { useState } from 'react';
import { Lab, Select, Slider, Trace, color, fixed, format, percent, samplesBetween } from './LabParts.jsx';
import { redundancyModel } from './models.js';

const schemes = [
  { label: 'Single unit', units: 1, needed: 1, tone: color.blue, dash: '2 3' },
  { label: 'One of two', units: 2, needed: 1, tone: color.lime, dash: '6 4' },
  { label: 'Two of three', units: 3, needed: 2, tone: color.teal, dash: '8 3 2 3' },
];

export default function Redundancy() {
  const [years, setYears] = useState(5);
  const [rate, setRate] = useState(4);
  const [commonRate, setCommon] = useState(1);
  const [selected, setSelected] = useState('1');
  const model = (scheme, time) => redundancyModel({
    years: time, commonCauseFitsPerHour: commonRate * 1e-6,
    functions: [{ units: scheme.units, needed: scheme.needed, failureRatePerHour: rate * 1e-6 }],
  });
  const results = schemes.map(scheme => model(scheme, years));
  const chosen = results[Number(selected)];
  const goal = 95;
  const times = samplesBetween(0, 10);
  const lines = schemes.map((scheme, index) => ({
    name: ['Dotted', 'Dashed', 'Dash-dot'][index] + ' · ' + scheme.label,
    data: times.map(time => [time, model(scheme, time).reliability * 100]),
    tone: scheme.tone, dash: scheme.dash,
    marker: index === Number(selected) ? [years, results[index].reliability * 100] : undefined,
  }));
  const bottom = Math.floor(Math.min(90, ...lines.map(line => line.data.at(-1)[1])) / 10) * 10;
  return <Lab scope="Input: synthetic failure rates and mission duration. Model: independent units plus shared cause. Limit: illustrative 95% mission reliability."
    controls={<>
      <Slider name="Mission duration" min={0} max={10} step={0.5} value={years} onChange={setYears} format={format('years', 1)} />
      <Slider name="Unit failure rate" min={0} max={15} value={rate} onChange={setRate} format={format('per million h')} />
      <Slider name="Common-cause failure rate" min={0} max={10} value={commonRate} onChange={setCommon} format={format('per million h')} />
      <Select name="Selected success rule" value={selected} onChange={setSelected} choices={schemes.map((scheme, index) => [String(index), scheme.label])} />
    </>}
    metrics={[
      ['Single unit survival', percent(chosen.rows[0].unitReliability)],
      ['Shared path survival', percent(chosen.commonCause)],
      ['Selected mission estimate', percent(chosen.reliability)],
      ['Reliability decision', chosen.reliability * 100 >= goal ? 'Meets illustrative goal' : 'Below illustrative goal'],
    ]}
    assumptions="The assumptions are constant synthetic rates, identical independent units within each success rule, a separate common-cause path and perfect switching. Operational and environmental changes may invalidate these estimates."
    headers={['Scheme', 'Independent group', 'With common cause']}
    rows={schemes.map((scheme, index) => [scheme.label, fixed(results[index].rows[0].reliability * 100, 3) + '%', fixed(results[index].reliability * 100, 3) + '%'])}>
    <Trace label="Mission reliability estimates with alternative success rules and a shared failure path"
      xLabel="Mission duration (years)" yLabel="Survival (%)" xRange={[0, 10]} yRange={[bottom, 100]}
      xTicks={[0, 2, 4, 6, 8, 10]} yTicks={samplesBetween(bottom, 100, 4).map(value => Math.round(value))}
      lines={lines} limits={[{ name: 'Amber dash-dot · illustrative goal', value: goal }]} />
  </Lab>;
}
