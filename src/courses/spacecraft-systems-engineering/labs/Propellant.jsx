import React, { useState } from 'react';
import { Lab, Select, Slider, Trace, color, fixed, format, percent, samplesBetween } from './LabParts.jsx';
import { PROPULSION_CLASSES, propellantMass } from './models.js';

const classes = Object.entries(PROPULSION_CLASSES);
const lineStyle = [[color.teal, '2 3'], [color.lime, '6 4'], ['var(--chart-violet)', '9 3 2 3']];
const kilograms = format('kg', 2);

export default function Propellant() {
  const [key, setClass] = useState('monopropellant');
  const [initialMassKg, setMass] = useState(95);
  const [deltaV, setDelta] = useState(50);
  const [budgetKg, setBudget] = useState(3);
  const calculate = (specificImpulseS, change) => propellantMass({ specificImpulseS, initialMassKg, deltaV: change });
  const value = calculate(PROPULSION_CLASSES[key].specificImpulseS, deltaV);
  const lines = classes.map(([classKey, { label, specificImpulseS }], index) => ({
    name: ['Dotted', 'Dashed', 'Dash-dot'][index] + ' · ' + label,
    data: samplesBetween(0, 250).map(change => [change, calculate(specificImpulseS, change)]),
    tone: lineStyle[index][0], dash: lineStyle[index][1],
    marker: classKey === key ? [deltaV, value] : undefined,
  }));
  const maximum = Math.ceil(Math.max(budgetKg, ...lines.map(line => line.data.at(-1)[1])) / 5) * 5;
  return <Lab scope="Input: supplied civilian mission delta-v and illustrative technology classes. Model: ideal rocket equation. Limit: allocated propellant mass."
    controls={<>
      <Slider name="Initial wet mass" min={10} max={110} value={initialMassKg} onChange={setMass} format={format('kg')} />
      <Slider name="Supplied mission delta-v" min={0} max={250} step={5} value={deltaV} onChange={setDelta} format={format('m/s')} />
      <Slider name="Propellant allocation" min={0.5} max={8} step={0.5} value={budgetKg} onChange={setBudget} format={kilograms} />
      <Select name="Illustrative propulsion class" value={key} onChange={setClass} choices={classes.map(([option, info]) => [option, info.label])} />
    </>}
    metrics={[
      ['Ideal propellant', kilograms(value)], ['Ideal wet mass fraction', percent(value / initialMassKg)],
      ['Mass after this ideal budget', kilograms(initialMassKg - value)],
      ['Propellant decision', value <= budgetKg ? 'Within selected allocation' : 'Allocation exceeded'],
    ]}
    assumptions="The three curves use fixed illustrative specific impulses. The estimate omits tanks, power processing, integration mass, manoeuvre duration and trajectory losses. Compare class feasibility against civilian mission timing and installed spacecraft resources."
    headers={['Illustrative class', 'Propellant (kg)', 'Propellant fraction']}
    rows={classes.map(([, item]) => {
      const mass = calculate(item.specificImpulseS, deltaV);
      return [item.label, fixed(mass, 3), percent(mass / initialMassKg)];
    })}>
    <Trace label="Ideal propellant mass versus supplied delta-v for three illustrative civilian technology classes"
      xLabel="Mission delta-v (m/s)" yLabel="Propellant (kg)" xRange={[0, 250]} yRange={[0, maximum]}
      xTicks={[0, 50, 100, 150, 200, 250]} yTicks={samplesBetween(0, maximum, 4).map(tick => Number(fixed(tick, 1)))}
      lines={lines} limits={[{ name: 'Dash-dot · propellant allocation', value: budgetKg }]} />
  </Lab>;
}
