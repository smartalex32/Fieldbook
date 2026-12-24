import React, { useState } from 'react';
import { unitCost } from './plant-models.js';
import { ControlGroup, count, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, percent, PlotStage, samples, Slider, StagePair, tone } from './LabParts.jsx';

const capital = 10000;

function Years({ result, yearlyKwh, years }) {
  return <Drawing height={256} maxWidth={440} label={`Energy of each year, shrunk to today’s value. After ${years} years the total is ${count(result.presentKwh)} kilowatt-hours.`}>
    {width => <FigurePlot x={58} y={34} w={width - 76} h={166} xDomain={[0, 30]} yDomain={[0, 10000]} xTicks={[0, 10, 20, 30]} yTicks={[[0, '0'], [5000, '5,000'], [10000, '10,000']]} xLabel="Year" yLabel="Energy (kWh)">{(px, py) => result.rows.map(row => <g key={row.year}><rect x={px(row.year - 1) + 0.8} y={py(yearlyKwh)} width={px(1) - px(0) - 1.6} height={py(0) - py(yearlyKwh)} fill={tone.world} fillOpacity=".18" /><rect x={px(row.year - 1) + 0.8} y={py(row.energyKwh)} width={px(1) - px(0) - 1.6} height={py(0) - py(row.energyKwh)} fill={tone.electric} fillOpacity=".55" /></g>)}</FigurePlot>}
  </Drawing>;
}

function PerKwh({ inputs, result }) {
  const at = rate => unitCost({ ...inputs, rate: rate / 100 }).perKwh;
  const top = [0.5, 1, 2, 8].find(limit => at(15) <= limit);
  return <Drawing height={256} maxWidth={440} label={`Cost of each kilowatt-hour against the discount rate. At ${percent(inputs.rate)} it is ${count(result.perKwh, 3)} credits.`}>
    {width => <FigurePlot x={52} y={34} w={width - 70} h={166} xDomain={[0, 15]} yDomain={[0, top]} xTicks={[[0, '0%'], [5, '5%'], [10, '10%'], [15, '15%']]} yTicks={[0, top / 2, top]} xLabel="Discount rate" yLabel="Credits per kWh">{(px, py) => <><Curve points={samples(at, 0, 15, 45)} px={px} py={py} tone={tone.stored} width={3} /><circle cx={px(inputs.rate * 100)} cy={py(result.perKwh)} r="6.5" fill={tone.stored} /><Mark x={inputs.rate > 0.075 ? px(inputs.rate * 100) - 10 : px(inputs.rate * 100) + 10} y={py(result.perKwh) + (inputs.rate > 0.075 ? -12 : 22)} anchor={inputs.rate > 0.075 ? 'end' : 'start'}>{count(result.perKwh, 3)}</Mark></>}</FigurePlot>}
  </Drawing>;
}

export default function CostLab() {
  const [rate, setRate] = useState(0.05);
  const [years, setYears] = useState(20);
  const [yearlyKwh, setEnergy] = useState(6000);
  const [upkeep, setUpkeep] = useState(200);
  const inputs = { capital, upkeep, yearlyKwh, years, rate };
  const result = unitCost(inputs);
  return <Lab caption="The project costs 10,000 credits today. The faded bars are the energy of each year, and the solid part is what that energy counts for today. A higher discount rate shrinks the later years, so the same project looks more expensive for each kWh.">
    <StagePair>
      <PlotStage formula="each year in today’s value"><Years {...{ result, yearlyKwh, years }} /></PlotStage>
      <PlotStage formula="cost per kWh"><PerKwh {...{ inputs, result }} /></PlotStage>
    </StagePair>
    <Legend items={[['Energy delivered', tone.world], ['Its value today', tone.electric], ['Unit cost', tone.stored]]} />
    <ControlGroup title="Project">
      <Slider name="Discount rate" value={rate} min={0} max={0.15} step={0.01} format={value => percent(value)} onChange={setRate} />
      <Slider name="Lifetime" value={years} min={5} max={30} format={value => `${value} years`} onChange={setYears} />
      <Slider name="Energy each year" value={yearlyKwh} min={1000} max={10000} step={500} format={value => `${count(value)} kWh`} onChange={setEnergy} />
      <Slider name="Upkeep each year" value={upkeep} min={0} max={1000} step={50} format={value => `${count(value)} credits`} onChange={setUpkeep} />
    </ControlGroup>
    <Metrics items={[['Costs in today’s value', `${count(result.presentCost)} credits`], ['Energy in today’s value', `${count(result.presentKwh)} kWh`], ['Unit cost (LCOE)', `${count(result.perKwh, 3)} credits/kWh`]]} />
  </Lab>;
}
