import React, { useState } from 'react';
import { loadDay } from './plant-models.js';
import { c, clock, ControlGroup, count, Curve, dayTicks, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, PlotStage, Slider, StagePair, tone } from './LabParts.jsx';

function PowerView({ day, inputs, hour, top }) {
  const end = Math.min(24, day.start + inputs.processHours);
  const shape = [[0, inputs.baseKw], [day.start, inputs.baseKw], [day.start, day.peakKw], [end, day.peakKw], [end, inputs.baseKw], [24, inputs.baseKw]];
  const done = [[0, 0], ...shape.filter(([h]) => h <= hour), [hour, hour >= day.start && hour < end ? day.peakKw : inputs.baseKw], [hour, 0]];
  return <Drawing height={250} maxWidth={440} label={`Station power through the day. At ${clock(hour)} it is ${count(day.powerAt(hour), 1)} kilowatts.`}>
    {width => <FigurePlot x={42} y={34} w={width - 60} h={160} xDomain={[0, 24]} yDomain={[0, top]} xTicks={dayTicks} yTicks={[0, top / 2, top]} xLabel="Hour of the day" yLabel="Power (kW)">{(px, py) => <>
      <path d={'M' + done.map(([h, p]) => `${px(h)} ${py(p)}`).join('L') + 'Z'} fill={tone.electric} fillOpacity=".34" /><Curve points={shape} px={px} py={py} tone={tone.electric} width={3} />
      <path d={`M${px(hour)} ${py(0)}V${py(top)}`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="4 3" /><circle cx={px(hour)} cy={py(day.powerAt(hour))} r="6" fill={tone.electric} />
    </>}</FigurePlot>}
  </Drawing>;
}

function EnergyView({ day, hour }) {
  const top = [50, 100, 150, 200].find(limit => day.totalKwh <= limit);
  return <Drawing height={250} maxWidth={440} label={`Energy used so far. At ${clock(hour)} it is ${count(day.soFarKwh, 1)} kilowatt-hours.`}>
    {width => <FigurePlot x={44} y={34} w={width - 62} h={160} xDomain={[0, 24]} yDomain={[0, top]} xTicks={dayTicks} yTicks={[0, top / 2, top]} xLabel="Hour of the day" yLabel="Meter reading (kWh)">{(px, py) => <>
      <Curve points={[0, day.start, Math.min(24, day.start + day.length), 24].map(h => [h, day.energyUntil(h)])} px={px} py={py} tone={tone.stored} width={3} />
      <path d={`M${px(0)} ${py(day.soFarKwh)}H${px(hour)}V${py(0)}`} fill="none" stroke={c.ink} strokeWidth="1.6" strokeDasharray="4 3" /><circle cx={px(hour)} cy={py(day.soFarKwh)} r="6" fill={tone.stored} />
      <Mark x={px(hour) + (hour > 12 ? -10 : 10)} y={py(day.soFarKwh) + (hour > 12 ? -10 : -12)} anchor={hour > 12 ? 'end' : 'start'}>{`${count(day.soFarKwh, 1)} kWh`}</Mark>
    </>}</FigurePlot>}
  </Drawing>;
}

export default function LoadLab() {
  const [baseKw, setBase] = useState(2);
  const [processKw, setProcess] = useState(4);
  const [processHours, setHours] = useState(3);
  const [hour, setHour] = useState(15);
  const inputs = { baseKw, processKw, processHours };
  const day = { ...loadDay({ ...inputs, untilHour: hour }), length: processHours };
  const top = day.peakKw <= 8 ? 8 : 16;
  return <Lab caption="The shaded area is the energy used so far, and the meter shows the same number. When the power is high, the area grows quickly and the meter line is steep.">
    <StagePair>
      <PlotStage formula="how fast"><PowerView {...{ day, inputs, hour, top }} /></PlotStage>
      <PlotStage formula="how much so far"><EnergyView day={day} hour={hour} /></PlotStage>
    </StagePair>
    <Legend items={[['Power', tone.electric], ['Energy', tone.stored]]} />
    <ControlGroup title="The day">
      <Slider name="Time of day" value={hour} min={0} max={24} step={0.5} format={clock} onChange={setHour} />
      <Slider name="Base load" value={baseKw} min={0} max={4} step={0.5} format={value => `${count(value, 1)} kW`} onChange={setBase} />
      <Slider name="Treatment power" value={processKw} min={0} max={8} step={0.5} format={value => `${count(value, 1)} kW`} onChange={setProcess} />
      <Slider name="Treatment time" value={processHours} min={0} max={8} step={0.5} format={value => `${count(value, 1)} h`} onChange={setHours} />
    </ControlGroup>
    <Metrics items={[['Energy in the day', `${count(day.totalKwh, 1)} kWh`], ['Highest power', `${count(day.peakKw, 1)} kW`], ['Daily mean', `${count(day.meanKw, 2)} kW`]]} />
  </Lab>;
}
