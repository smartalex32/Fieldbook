import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import { defaultDesign, intervalHours, stationDispatch } from './models.js';

const timeTicks = [0, 3, 6, 9, 12, 15, 18, 21, 24];
const profiles = [
  { label: 'Available generation (solid)', tone: color.lime, value: row => row.pvOutputKw + row.windOutputKw },
  { label: 'Demand (dashed)', tone: color.amber, dash: '9 4', value: row => row.demandKw },
  { label: 'PV (dotted)', tone: color.teal, dash: '2 4', value: row => row.pvOutputKw },
  { label: 'Wind (dash-dot)', tone: color.blue, dash: '8 4 2 4', value: row => row.windOutputKw },
];

const rating = suffix => value => `${value} ${suffix}`;
const asEnergy = value => `${fixed(value, 2)} kWh`;

export default function DispatchLab() {
  const [pvKw, setPv] = useState(defaultDesign.pvKw);
  const [windKw, setWind] = useState(defaultDesign.windKw);
  const [batteryKwh, setBattery] = useState(defaultDesign.batteryKwh);
  const [converterKw, setConverter] = useState(defaultDesign.converterKw);
  const [eveningOutage, setEveningOutage] = useState(false);
  const [shiftLoad, setShiftLoad] = useState(false);
  const totals = stationDispatch({ pvKw, windKw, batteryKwh, converterKw, eveningOutage, shiftLoad });
  const stored = [[0, 0], ...totals.rows.map(row => [row.hour + intervalHours, row.storedKwh])];
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="PV DC nameplate" value={pvKw} min={0} max={12} format={rating('kW')} onChange={setPv} />
      <Slider name="Wind nameplate" value={windKw} min={0} max={8} format={rating('kW')} onChange={setWind} />
      <Slider name="Usable battery energy" value={batteryKwh} min={0} max={30} format={rating('kWh')} onChange={setBattery} />
      <Slider name="Converter power" value={converterKw} min={0} max={8} format={rating('kW')} onChange={setConverter} />
      <label className="lab-toggle">
        <input type="checkbox" checked={eveningOutage} onChange={event => setEveningOutage(event.target.checked)} />
        <span>Evening wind outage</span>
      </label>
      <label className="lab-toggle">
        <input type="checkbox" checked={shiftLoad} onChange={event => setShiftLoad(event.target.checked)} />
        <span>Shift flexible load</span>
      </label>
    </div>
    <Metrics items={[
      ['Total demand', asEnergy(totals.demandKwh)],
      ['Available generation', asEnergy(totals.generationKwh)],
      ['Unserved energy', asEnergy(totals.unservedKwh)],
      ['Curtailed energy', asEnergy(totals.curtailedKwh)],
      ['Battery discharge', asEnergy(totals.dischargeKwh)],
      ['Battery losses', asEnergy(totals.lostKwh)],
      ['End stored energy', asEnergy(totals.endStoredKwh)],
    ]} />
    <Axes responsive label="Station demand and available generation across the eight three-hour blocks"
      xLabel="Hour of day" yLabel="AC power (kW)"
      xTicks={timeTicks} yTicks={[0, 3, 6, 9, 12]} xDomain={[0, 24]} yDomain={[0, 12]}>
      {(x, y) => profiles.map(({ label, tone, dash, value }) => (
        <polyline key={label}
          points={totals.rows.flatMap(row => [
            `${x(row.hour)},${y(value(row))}`, `${x(row.hour + intervalHours)},${y(value(row))}`,
          ]).join(' ')}
          stroke={tone} strokeDasharray={dash} fill="none" strokeWidth="2.5"
        />
      ))}
    </Axes>
    <Legend items={profiles.map(({ label, tone }) => [label, tone])} />
    <Axes responsive label="Usable stored energy above reserve at the start and end of every block"
      xLabel="Hour of day" yLabel="Stored energy (kWh)"
      xTicks={timeTicks} yTicks={[0, 6, 12, 18, 24, 30]} xDomain={[0, 24]} yDomain={[0, 30]}>
      {(x, y) => <polyline
        points={stored.map(([hour, energy]) => `${x(hour)},${y(energy)}`).join(' ')}
        stroke={color.lime} fill="none" strokeWidth="2.5"
      />}
    </Axes>
    <details>
      <summary>Interval results</summary>
      <ul>
        {totals.rows.map(row => <li key={row.hour}>
          <strong>{String(row.hour).padStart(2, '0')}:00–{String(row.hour + intervalHours).padStart(2, '0')}:00</strong>
          {' · '}{fixed(row.demandKw)} kW demand, {fixed(row.pvOutputKw)} kW PV, {fixed(row.windOutputKw)} kW wind,
          {' '}{asEnergy(row.chargeKwh)} charged, {asEnergy(row.dischargeKwh)} discharged,
          {' '}{asEnergy(row.unservedKwh)} unserved, {asEnergy(row.curtailedKwh)} curtailed,
          {' '}{asEnergy(row.storedKwh)} stored at end
        </li>)}
      </ul>
    </details>
  </div>;
}
