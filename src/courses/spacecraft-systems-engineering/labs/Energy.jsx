import React, { useState } from 'react';
import { Lab, Slider, Trace, eclipseIntervals, fixed, format, percent } from './LabParts.jsx';
import { energyTimeline } from './models.js';

const periodMin = 95.6;
const orbits = 3;
const watts = format('W');

export default function Energy() {
  const [arrayPowerW, setArray] = useState(115);
  const [sunLoadW, setSun] = useState(53);
  const [eclipseLoadW, setEclipseLoad] = useState(48);
  const [capacityWh, setCapacity] = useState(120);
  const [eclipseMin, setEclipseMin] = useState(35.6);
  const params = { periodMin, eclipseMin, arrayPowerW, sunLoadW, eclipseLoadW, capacityWh, orbits };
  const nominal = energyTimeline(params);
  const low = energyTimeline({ ...params, chargeEfficiency: 0.85, dischargeEfficiency: 0.85 });
  const high = energyTimeline({ ...params, chargeEfficiency: 0.95, dischargeEfficiency: 0.95 });
  const asPercent = result => result.samples.map(([time, soc]) => [time, soc * 100]);
  return <Lab scope="Input: phase durations, available power and battery capacity. Model: charge trace with efficiency sensitivity. Limit: 30% allowed discharge."
    controls={<>
      <Slider name="Available array power" min={0} max={150} value={arrayPowerW} onChange={setArray} format={watts} />
      <Slider name="Sunlit load" min={15} max={80} value={sunLoadW} onChange={setSun} format={watts} />
      <Slider name="Eclipse load" min={0} max={75} value={eclipseLoadW} onChange={setEclipseLoad} format={watts} />
      <Slider name="Nameplate capacity" min={35} max={200} value={capacityWh} onChange={setCapacity} format={format('Wh')} />
      <Slider name="Eclipse duration" min={0} max={45} step={0.1} value={eclipseMin} onChange={setEclipseMin} format={format('min', 1)} />
    </>}
    metrics={[
      ['Minimum charge', percent(nominal.minSoc)], ['Maximum depth of discharge', percent(nominal.maxDepthOfDischarge)],
      ['Unused array energy', fixed(nominal.shuntedWh, 2) + ' Wh'],
      ['Recharge check', eclipseMin === 0 ? 'Full sun' : nominal.recharges ? 'Recovered by final sunlight exit' : 'Below full at final sunlight exit'],
      ['Decision', nominal.depleted ? 'Battery supply exhausted' : nominal.minSoc < 0.70 ? 'Discharge limit exceeded' : 'Discharge limit met'],
    ]}
    assumptions="Charge and discharge efficiencies are both 90% nominal. The band tests 85% and 95%. The model omits ageing, temperature and charge-rate limits. An exhausted result means some load was unserved."
    headers={['Stage', 'Nominal charge', '85% efficiency', '95% efficiency']}
    rows={[
      ...nominal.sunEndSoc.map((soc, index) => ['Sunlight exit ' + (index + 1), percent(soc), percent(low.sunEndSoc[index]), percent(high.sunEndSoc[index])]),
      ['Minimum charge', percent(nominal.minSoc), percent(low.minSoc), percent(high.minSoc)],
      ['Final charge', percent(nominal.finalSoc), percent(low.finalSoc), percent(high.finalSoc)],
    ]}>
    <Trace label="Battery state of charge, eclipse intervals and minimum charge limit" xLabel="Time (min)" yLabel="Charge (%)"
      xRange={[0, periodMin * orbits]} yRange={[0, 100]} xTicks={[0, 95.6, 191.2, 286.8]} yTicks={[0, 25, 50, 75, 100]}
      lines={[{ name: 'Dashed · 90% efficiency', data: asPercent(nominal) }]}
      limits={[{ name: 'Dash-dot · 70% minimum charge', value: 70 }]}
      band={{ label: 'Shaded · 85–95% efficiency cases', lower: asPercent(low), upper: asPercent(high) }}
      intervals={eclipseIntervals(periodMin, periodMin - eclipseMin, orbits)} />
  </Lab>;
}
