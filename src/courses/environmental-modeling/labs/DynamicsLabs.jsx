import React, { useState } from 'react';
import { Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import LinePlot, { number, positiveTicks } from './LinePlot.jsx';
import { airBox, coexistence, energyResponse, interactionRates, logisticCount, predatorPrey } from './dynamics-models.js';

export function EnergyLab() {
  const [forcingWm2, setForcing] = useState(4);
  const [feedbackWm2K, setFeedback] = useState(2);
  const at = years => energyResponse({ forcingWm2, feedbackWm2K, years });
  const result = at(20);
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Added radiative forcing" value={forcingWm2} min={0} max={6} step={0.5} onChange={setForcing} format={v => v + ' W/m²'} />
      <Slider name="Restoring feedback" value={feedbackWm2K} min={0.5} max={3} step={0.25} onChange={setFeedback} format={v => v + ' W/(m² K)'} />
    </div>
    <LinePlot label="Temperature anomaly after a step change in forcing. Dashed line gives the eventual equilibrium."
      xLabel="Time since forcing starts (years)" yLabel="Warming (K)"
      xTicks={[0, 10, 20, 30, 40]} yTicks={positiveTicks(result.equilibriumK)}
      series={[
        { name: 'Equilibrium (dashed)', tone: color.muted, dash: '5 5', data: [[0, result.equilibriumK], [40, result.equilibriumK]] },
        { name: 'Temperature response', tone: color.teal, data: Array.from({ length: 81 }, (_, i) => [i / 2, at(i / 2).warmingK]) },
      ]}
      points={[[20, result.warmingK, color.teal]]} />
    <div aria-live="polite">
      <Metrics items={[
        ['Warming after 20 years', number(result.warmingK) + ' K'],
        ['Equilibrium warming', number(result.equilibriumK) + ' K'],
        ['Imbalance after 20 years', number(result.imbalanceWm2) + ' W/m²'],
      ]} />
    </div>
  </div>;
}

export function AtmosphereLab() {
  const [windMs, setWind] = useState(2);
  const [depthM, setDepth] = useState(100);
  const result = airBox({ windMs, depthM });
  const data = Array.from({ length: 46 }, (_, index) => {
    const depth = 50 + 10 * index;
    return [depth, airBox({ windMs, depthM: depth }).enhancementMicrogramsM3];
  });
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Wind speed" value={windMs} min={0.5} max={8} step={0.5} onChange={setWind} format={v => v + ' m/s'} />
      <Slider name="Mixed layer depth" value={depthM} min={50} max={500} step={25} onChange={setDepth} format={v => v + ' m'} />
    </div>
    <LinePlot label="Steady enhancement across mixed layer depths at the selected wind. The dot marks the selected depth."
      xLabel="Mixed layer depth (m)" yLabel="Added concentration (µg/m³)"
      xTicks={[50, 100, 200, 300, 400, 500]} compactXTicks={[50, 200, 350, 500]}
      yTicks={positiveTicks(data[0][1])}
      series={[{ tone: color.teal, data }]} points={[[depthM, result.enhancementMicrogramsM3, color.lime]]} />
    <div aria-live="polite">
      <Metrics items={[
        ['Volume of clean air passing per second', number(result.ventilationM3s, 0) + ' m³/s'],
        ['Mean concentration enhancement', number(result.enhancementMicrogramsM3, 1) + ' µg/m³'],
      ]} />
    </div>
  </div>;
}

export function PopulationLab() {
  const [initialCount, setCount] = useState(60);
  const [capacity, setCapacity] = useState(120);
  const [growthPerMonth, setGrowth] = useState(0.3);
  const at = months => logisticCount({ initialCount, capacity, growthPerMonth, months });
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Initial population" value={initialCount} min={0} max={240} onChange={setCount} format={v => v + ' individuals'} />
      <Slider name="Carrying capacity" value={capacity} min={60} max={240} onChange={setCapacity} format={v => v + ' individuals'} />
      <Slider name="Low-density growth rate" value={growthPerMonth} min={0} max={0.6} step={0.05} onChange={setGrowth} format={v => number(v) + ' per month'} />
    </div>
    <LinePlot label="Logistic population from the selected initial count. The dashed line marks carrying capacity."
      xLabel="Time (months)" yLabel="Population (individuals)" xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 60, 120, 180, 240]}
      series={[
        { name: 'Carrying capacity (dashed)', tone: color.muted, dash: '5 5', data: [[0, capacity], [24, capacity]] },
        { name: 'Population', tone: color.teal, data: Array.from({ length: 97 }, (_, i) => [i / 4, at(i / 4)]) },
      ]} />
    <div aria-live="polite">
      <Metrics items={[
        ['Initial growth', number(growthPerMonth * initialCount * (1 - initialCount / capacity)) + ' individuals/mo'],
        ['Count at 24 months', number(at(24), 1) + ' individuals'],
      ]} />
    </div>
  </div>;
}

export function PredatorPreyLab() {
  const [initialPrey, setPrey] = useState(20);
  const [initialPredators, setPredators] = useState(15);
  const points = predatorPrey({ initialPrey, initialPredators });
  const rates = interactionRates(initialPrey, initialPredators);
  const peak = Math.max(...points.map(point => Math.max(point.prey, point.predators)));
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Initial prey" value={initialPrey} min={0} max={60} onChange={setPrey} format={v => v + ' individuals'} />
      <Slider name="Initial predators" value={initialPredators} min={0} max={35} onChange={setPredators} format={v => v + ' individuals'} />
    </div>
    <LinePlot label="Prey and predator populations, with a dashed predator line"
      xLabel="Time (months)" yLabel="Population (individuals)" xTicks={[0, 3, 6, 9, 12, 15, 18]}
      compactXTicks={[0, 6, 12, 18]} yTicks={positiveTicks(peak, 20)}
      series={[
        { name: 'Prey', tone: color.teal, data: points.map(point => [point.month, point.prey]) },
        { name: 'Predators (dashed)', tone: color.lime, dash: '5 5', data: points.map(point => [point.month, point.predators]) },
      ]} />
    <div aria-live="polite">
      <Metrics items={[
        ['Positive equilibrium', coexistence.prey + ' prey · ' + coexistence.predators + ' predators'],
        ['Initial prey rate', number(rates.prey) + ' individuals/mo'],
        ['Initial predator rate', number(rates.predators) + ' individuals/mo'],
        ['Prey at 18 months', number(points.at(-1).prey, 1)],
        ['Predators at 18 months', number(points.at(-1).predators, 1)],
      ]} />
    </div>
  </div>;
}
