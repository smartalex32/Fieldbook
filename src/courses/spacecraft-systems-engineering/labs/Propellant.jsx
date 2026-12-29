import React, { useId, useState } from 'react';
import {
  DualStage, HaloLabel, Lab, PlotStage, Schematic, Select, Slider, Trace, fixed, format, niceScale, percent, samplesBetween, tone,
} from './LabParts.jsx';
import { PROPULSION_CLASSES, STANDARD_GRAVITY, propellantMass } from './models.js';

const classes = Object.entries(PROPULSION_CLASSES);
const classTones = [tone.teal, tone.blue, tone.violet];
const comparisonPatterns = ['dotted', 'dashed', 'dashdot'];
const shortNames = { coldGas: 'Cold gas', monopropellant: 'Monoprop.', electric: 'Electric' };
const kilograms = format('kg', 2);

function TankGauge({ fractions, selected, budgetFraction, masses, initialMassKg }) {
  const clip = useId().replace(/:/g, '');
  const scale = niceScale(0, Math.max(budgetFraction, ...fractions) * 100 * 1.12 || 1, 4);
  const top = 34;
  const bottom = 186;
  const y = value => bottom - (bottom - top) * value * 100 / scale.domain[1];
  const budgetY = y(budgetFraction);
  return <Schematic width={320} height={278}
    label={`Propellant share of a ${initialMassKg} kg wet spacecraft for three propulsion classes against a ${percent(budgetFraction)} allocation`}>
    <HaloLabel x={12} y={18} anchor="start" size={11.5} weight={600} fill={tone.ink}>Propellant share of wet mass, mₚ / m₀</HaloLabel>
    {scale.ticks.map(tick => <g key={tick}>
      <line x1={50} x2={308} y1={y(tick / 100)} y2={y(tick / 100)} stroke={tone.grid} />
      <HaloLabel x={44} y={y(tick / 100) + 4} anchor="end" size={10.5} weight={500} mono fill={tone.muted}>{tick + '%'}</HaloLabel>
    </g>)}
    {classes.map(([key], index) => {
      const cx = 96 + index * 86;
      const fill = Math.max(0, bottom - y(fractions[index]));
      const over = fractions[index] > budgetFraction;
      const active = key === selected;
      return <g key={key}>
        <rect x={cx - 26} y={top - 6} width="52" height={bottom - top + 6} rx="18" fill={tone.card}
          stroke={active ? tone.ink : tone.axis} strokeWidth={active ? 2.4 : 1.4} />
        <clipPath id={clip + key}>
          <rect x={cx - 26} y={top - 6} width="52" height={bottom - top + 6} rx="18" />
        </clipPath>
        <rect x={cx - 26} y={bottom - fill} width="52" height={fill} fill={over ? tone.danger : classTones[index]}
          fillOpacity={active ? 0.85 : 0.5} clipPath={`url(#${clip + key})`} />
        <HaloLabel x={cx} y={bottom + 20} size={12.5} weight={active ? 750 : 600} fill={active ? tone.ink : tone.muted}>{shortNames[key]}</HaloLabel>
        <HaloLabel x={cx} y={bottom + 36} size={11} mono fill={over ? tone.danger : classTones[index]}>{fixed(masses[index], 2) + ' kg'}</HaloLabel>
        <HaloLabel x={cx} y={bottom + 51} size={10.5} weight={500} mono fill={tone.muted}>{percent(fractions[index])}</HaloLabel>
      </g>;
    })}
    <line x1={50} x2={308} y1={budgetY} y2={budgetY} stroke={tone.amber} strokeWidth="2" strokeDasharray="8 3 2 3" />
    <line x1={56} x2={96} y1={260} y2={260} stroke={tone.amber} strokeWidth="2" strokeDasharray="8 3 2 3" />
    <HaloLabel x={106} y={264} anchor="start" size={12} mono fill={tone.signal}>{'allocation ' + percent(budgetFraction)}</HaloLabel>
  </Schematic>;
}

export default function Propellant() {
  const [key, setClass] = useState('monopropellant');
  const [initialMassKg, setMass] = useState(95);
  const [deltaV, setDelta] = useState(50);
  const [budgetKg, setBudget] = useState(3);
  const calculate = (specificImpulseS, change) => propellantMass({ specificImpulseS, initialMassKg, deltaV: change });
  const value = calculate(PROPULSION_CLASSES[key].specificImpulseS, deltaV);
  const masses = classes.map(([, info]) => calculate(info.specificImpulseS, deltaV));
  const selectedIndex = classes.findIndex(([classKey]) => classKey === key);
  const lines = classes.map(([classKey, { label, specificImpulseS }], index) => {
    const active = classKey === key;
    return {
      name: label,
      data: samplesBetween(0, 250).map(change => [change, calculate(specificImpulseS, change)]),
      tone: classTones[index], pattern: active ? 'solid' : comparisonPatterns[index],
      width: active ? 3 : 1.8, opacity: active ? 1 : 0.8,
      marker: active ? [deltaV, value] : undefined,
    };
  });
  const y = niceScale(0, Math.max(budgetKg, ...lines.map(line => line.data.at(-1)[1])) * 1.04, 5);
  const allocationDeltaV = budgetKg < initialMassKg
    ? PROPULSION_CLASSES[key].specificImpulseS * STANDARD_GRAVITY * Math.log(initialMassKg / (initialMassKg - budgetKg))
    : Infinity;
  const within = value <= budgetKg;
  return <Lab scope="Compare the propellant needed for the same change in velocity with three example engines."
    controls={<>
      <Slider name="Initial wet mass" min={10} max={110} value={initialMassKg} onChange={setMass} format={format('kg')} />
      <Slider name="Supplied mission delta-v" min={0} max={250} step={5} value={deltaV} onChange={setDelta} format={format('m/s')} />
      <Slider name="Propellant allocation" min={0.5} max={8} step={0.5} value={budgetKg} onChange={setBudget} format={kilograms} />
      <Select name="Illustrative propulsion class" value={key} onChange={setClass} choices={classes.map(([option, info]) => [option, info.label])} />
    </>}
    metrics={[
      ['Ideal propellant', kilograms(value), within ? 'success' : 'danger'], ['Ideal wet mass fraction', percent(value / initialMassKg)],
      ['Mass after this ideal budget', kilograms(initialMassKg - value)],
      ['Propellant decision', within ? 'Within selected allocation' : 'Allocation exceeded', within ? 'success' : 'danger'],
    ]}
    assumptions="Each example engine has a fixed specific impulse. Both vertical scales adjust to the mass and allocation. The estimate omits tanks, power processing, integration mass, manoeuvre duration and trajectory losses. Compare class feasibility against civilian mission timing and installed spacecraft resources."
    headers={['Illustrative class', 'Propellant (kg)', 'Propellant fraction']}
    rows={classes.map(([, item]) => {
      const mass = calculate(item.specificImpulseS, deltaV);
      return [item.label, fixed(mass, 3), percent(mass / initialMassKg)];
    })}>
    <DualStage>
      <PlotStage formula="Ideal propellant mass" status={(within ? 'WITHIN ALLOCATION · ' : 'OVER ALLOCATION · ') + kilograms(value)}
        tone={within ? 'success' : 'danger'}
        captionLeft={Number.isFinite(allocationDeltaV) ? 'Allocation used up at ' + fixed(allocationDeltaV, 0) + ' m/s for ' + shortNames[key] : 'Allocation covers the whole wet mass'}>
        <Trace label="Ideal propellant mass versus supplied delta-v for three illustrative civilian technology classes"
          xLabel="Mission delta-v (m/s)" yLabel="Propellant (kg)" xRange={[0, 250]} yRange={y.domain}
          xTicks={[0, 50, 100, 150, 200, 250]} compactXTicks={[0, 125, 250]} yTicks={y.ticks} cursor={deltaV}
          lines={lines} limits={[
            { name: 'Propellant allocation', value: budgetKg },
            ...(allocationDeltaV <= 250 ? [{ name: 'Allocation used up (selected class)', value: allocationDeltaV, vertical: true, tone: tone.danger, pattern: 'dotted' }] : []),
          ]} />
      </PlotStage>
      <PlotStage formula="Propellant share" status={shortNames[key].toUpperCase() + ' · ' + percent(value / initialMassKg)}
        tone={within ? 'primary' : 'danger'} captionLeft={'Mass after burn ' + kilograms(initialMassKg - masses[selectedIndex])}>
        <TankGauge fractions={masses.map(mass => mass / initialMassKg)} masses={masses} selected={key}
          budgetFraction={budgetKg / initialMassKg} initialMassKg={initialMassKg} />
      </PlotStage>
    </DualStage>
  </Lab>;
}
