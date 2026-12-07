import React, { useState } from 'react';
import { color, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import LabPlot, { sampleCurve } from './LabPlot.jsx';
import { enclosureHeating, gasExpansion, idealWaterFlow } from './models.js';

export function FluidLab() {
  const [speed, setSpeed] = useState(1);
  const [diameter, setDiameter] = useState(0.75);
  const [elevation, setElevation] = useState(0);
  const result = idealWaterFlow(speed, diameter, elevation);
  const deltaKPa = result.pressureChange / 1000;
  return <div className="extra-lab">
    <Slider name="Inlet speed" value={speed} min={0} max={2} step={0.1} onChange={setSpeed} format={value => `${value} m/s`} />
    <Slider name="Outlet to inlet diameter ratio" value={diameter} min={0.5} max={1.5} step={0.05}
      onChange={setDiameter} format={value => value.toFixed(2)} />
    <Slider name="Outlet elevation relative to inlet" value={elevation} min={-1} max={1} step={0.1}
      onChange={setElevation} format={value => `${value} m`} />
    <LabPlot label="Ideal pressures relative to the inlet at two sections" xLabel="Section (1 inlet, 2 outlet)" yLabel="Relative pressure (kPa)"
      xTicks={[1, 2]} yTicks={[-40, -20, 0, 20]}
      series={[{ data: [[1, 0], [2, deltaKPa]], tone: color.lime, dash: '5 4' }]}
      points={[[1, 0, color.teal], [2, deltaKPa, color.lime]]} />
    <Metrics items={[
      ['Outlet speed', `${result.outletSpeed.toFixed(2)} m/s`],
      ['Outlet minus inlet pressure', `${deltaKPa.toFixed(2)} kPa`],
      ['Outlet to inlet area ratio', (diameter ** 2).toFixed(3)],
    ]} />
    <p className="lab-caption">Uniform section speeds for 1,000 kg/m³ water and steady ideal flow without losses or a pump. The line joins the two known sections. Absolute pressure and vapour margin require an inlet pressure.</p>
  </div>;
}

export function GasLab() {
  const [ratio, setRatio] = useState(2);
  const [pressure, setPressure] = useState(100);
  const [process, setProcess] = useState('isothermal');
  const state = (volume, path) => gasExpansion(pressure * 1000, volume, path);
  const isothermal = sampleCurve(1, ratio, volume => state(volume, 'isothermal').pressure / 1000);
  const adiabatic = sampleCurve(1, ratio, volume => state(volume, 'adiabatic').pressure / 1000);
  const result = state(ratio, process);
  return <div className="extra-lab">
    <label className="lab-control">
      <span>Selected expansion path</span>
      <select value={process} onChange={event => setProcess(event.target.value)}>
        <option value="isothermal">Isothermal</option>
        <option value="adiabatic">Reversible adiabatic</option>
      </select>
    </label>
    <Slider name="Final to starting volume ratio" value={ratio} min={1} max={4} step={0.05}
      onChange={setRatio} format={value => value.toFixed(2)} />
    <Slider name="Starting pressure" value={pressure} min={50} max={150} onChange={setPressure} format={value => `${value} kPa`} />
    <LabPlot label="Pressure–volume curves for isothermal and reversible adiabatic expansion"
      xLabel="Volume (L)" yLabel="Absolute pressure (kPa)" xTicks={[1, 2, 3, 4]} yTicks={[0, 50, 100, 150]}
      series={[
        { data: isothermal, tone: color.lime, name: 'Isothermal' },
        { data: adiabatic, tone: color.teal, name: 'Reversible adiabatic', dash: '5 4' },
      ]}
      points={[[ratio, result.pressure / 1000, color.amber]]} />
    <Metrics items={[
      ['Final absolute pressure', `${(result.pressure / 1000).toFixed(2)} kPa`],
      ['Final temperature', `${result.temperature.toFixed(2)} K`],
      ['Work done by the gas', `${result.work.toFixed(2)} J`],
    ]} />
    <p className="lab-caption">A fixed amount of monatomic ideal gas starts at 1 L and 293.15 K in each run. The paths are quasi-static. The adiabatic path is reversible and exchanges no heat.</p>
  </div>;
}

export function HeatLab() {
  const [power, setPower] = useState(10);
  const [resistance, setResistance] = useState(2);
  const [capacity, setCapacity] = useState(300);
  const [minutes, setMinutes] = useState(10);
  const state = time => enclosureHeating(power, resistance, capacity, time * 60);
  const { rise, steadyRise, timeConstant } = state(minutes);
  return <div className="extra-lab">
    <Slider name="Input power" value={power} min={0} max={15} onChange={setPower} format={value => `${value} W`} />
    <Slider name="Thermal resistance" value={resistance} min={0.5} max={3} step={0.1}
      onChange={setResistance} format={value => `${value.toFixed(1)} K/W`} />
    <Slider name="Heat capacity" value={capacity} min={100} max={1000} step={50}
      onChange={setCapacity} format={value => `${value} J/K`} />
    <Slider name="Time after switch-on" value={minutes} min={0} max={60} onChange={setMinutes} format={value => `${value} min`} />
    <LabPlot label="Enclosure temperature rise following a constant power input" xLabel="Time (min)" yLabel="Temperature rise (K)"
      xTicks={[0, 15, 30, 45, 60]} yTicks={[0, 10, 20, 30, 40, 50]}
      series={[
        { data: [[0, steadyRise], [60, steadyRise]], tone: color.muted, name: 'Steady target', dash: '5 4' },
        { data: sampleCurve(0, 60, time => state(time).rise), tone: color.lime, name: 'Transient rise' },
      ]}
      points={[[minutes, rise, color.amber]]} />
    <Metrics items={[
      ['Rise at selected time', `${rise.toFixed(2)} K`],
      ['Steady rise above ambient', `${steadyRise.toFixed(2)} K`],
      ['Thermal time constant', `${(timeConstant / 60).toFixed(2)} min`],
    ]} />
    <p className="lab-caption">A single uniform node starts at ambient. Input power, ambient temperature and thermal resistance stay constant.</p>
  </div>;
}
