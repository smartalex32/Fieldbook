import React, { useState } from 'react';
import StaticFigure from '../../../components/StaticFigure.jsx';
import { Axes, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { divider, ohmicLoad } from './models.js';

const ohms = value => value + ' Ω';
const volts = value => value.toFixed(2) + ' V';
const milliamps = value => (value * 1000).toFixed(3) + ' mA';

export function OhmLab() {
  const [voltage, setVoltage] = useState(5);
  const [resistance, setResistance] = useState(1000);
  const { current, power } = ohmicLoad(voltage, resistance);
  const maximumCurrent = ohmicLoad(5, resistance).current * 1000;
  return <div className="extra-lab">
    <Slider name="Source voltage" value={voltage} min={0} max={5} step={0.1} format={volts} onChange={setVoltage} />
    <Slider name="Resistance" value={resistance} min={100} max={2000} step={100} format={ohms} onChange={setResistance} />
    <Axes responsive label="Resistor current versus voltage with the selected operating point" xLabel="Voltage (V)" yLabel="Current (mA)"
      xTicks={[0, 1, 2, 3, 4, 5]} yTicks={[0, 10, 20, 30, 40, 50]} xDomain={[0, 5]} yDomain={[0, 52]}>
      {(x, y) => <>
        <path d={`M${x(0)} ${y(0)}L${x(5)} ${y(maximumCurrent)}`} stroke={color.lime} strokeWidth="3" />
        <circle cx={x(voltage)} cy={y(current * 1000)} r="5" fill={color.teal} />
      </>}
    </Axes>
    <Metrics items={[['Current', milliamps(current)], ['Power', (power * 1000).toFixed(2) + ' mW']]} />
    <p className="lab-caption">Ideal voltage source and linear resistor. The dot marks the selected voltage on the current–voltage line.</p>
  </div>;
}

export function DividerLab({ initialLoad = 10, initiallyConnected = false }) {
  const [voltage, setVoltage] = useState(5);
  const [lowerResistance, setLowerResistance] = useState(10);
  const [loadResistance, setLoadResistance] = useState(initialLoad);
  const [connected, setConnected] = useState(initiallyConnected);
  const result = divider(voltage, 10_000, lowerResistance * 1000, connected ? loadResistance * 1000 : null);
  return <div className="extra-lab">
    <Slider name="Source voltage" value={voltage} min={0} max={5} step={0.1} format={volts} onChange={setVoltage} />
    <Slider name="Lower leg" value={lowerResistance} min={5} max={20} step={1} format={value => value + ' kΩ'} onChange={setLowerResistance} />
    <Slider name="Load resistance" value={loadResistance} min={5} max={1000} step={5} format={value => value + ' kΩ'} onChange={setLoadResistance} />
    <label className="lab-toggle"><input type="checkbox" checked={connected} onChange={event => setConnected(event.target.checked)} /> Connect load</label>
    <StaticFigure title="Divider circuit" viewBox="0 0 440 250" caption="The load adds a branch from the output to the same 0 V return.">
      <g stroke="currentColor" strokeWidth="2.5" fill="none">
        <path d="M62 106V40H124M185 40H240V92M240 142V195H62V146M240 40H366M366 142V195H240" />
        <rect x="124" y="30" width="61" height="20" />
        <rect x="230" y="92" width="20" height="50" />
        <circle cx="62" cy="126" r="20" />
        <circle cx="240" cy="40" r="4" fill={color.lime} />
        <path d={connected ? 'M366 40V92' : 'M366 40v10l14 25 M366 82V92'} stroke={color.teal} />
        <rect x="356" y="92" width="20" height="50" stroke={color.teal} />
        <path d="M54 122h16m-8-8v16m-8 8h16" />
      </g>
      <g fill="currentColor" fontSize="17" textAnchor="middle">
        <text x="154" y="22">10 kΩ</text>
        <text x="62" y="175">{volts(voltage)}</text>
        <text x="238" y="71">{volts(result.outputVoltage)}</text>
        <text x="205" y="123">{lowerResistance} kΩ</text>
        <text x="362" y="22">{connected ? 'Connected' : 'Open'}</text>
        <text x="362" y="165">{loadResistance} kΩ</text>
        <text x="240" y="220">0 V return</text>
      </g>
    </StaticFigure>
    <Metrics items={[
      ['Output voltage', volts(result.outputVoltage)],
      ['Supply current', milliamps(result.sourceCurrent)],
      ['Lower-leg current', milliamps(result.lowerCurrent)],
      ['Load current', milliamps(result.loadCurrent)],
      ['Open-circuit output', volts(result.openVoltage)],
    ]} />
    <p className="lab-caption">Ideal source, wires and resistors. The two lower currents add to the supply current.</p>
  </div>;
}
