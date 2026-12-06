import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { storageDuty, thermalStorage } from './storage-models.js';

const kwh = value => value.toFixed(2) + ' kWh';
const hours = value => value + ' h';
const percent = value => value + '%';

export function ThermalStorageLab() {
  const [medium, setMedium] = useState('water');
  const [massKg, setMassKg] = useState(1000);
  const [temperatureSwingK, setTemperatureSwingK] = useState(30);
  const [holdPercent, setHoldPercent] = useState(80);
  const result = thermalStorage({ medium, massKg, temperatureSwingK, holdRetention: holdPercent / 100 });

  return <div className="extra-lab">
    <label className="lab-control">
      <span>Storage medium</span>
      <select value={medium} onChange={event => setMedium(event.target.value)}>
        <option value="water">Sensible hot water</option>
        <option value="phase-change">Illustrative phase-change material</option>
      </select>
    </label>
    <Slider name="Medium mass" value={massKg} min={0} max={2000} step={100} format={value => value + ' kg'} onChange={setMassKg} />
    {medium === 'water' && <Slider name="Usable temperature swing" value={temperatureSwingK} min={0} max={70} step={5}
      format={value => value + ' K'} onChange={setTemperatureSwingK} />}
    <Slider name="Heat retained through storage" value={holdPercent} min={0} max={100} step={5} format={percent} onChange={setHoldPercent} />
    <Metrics items={[
      ['Initial thermal inventory', kwh(result.storedKwh)],
      ['Direct heat delivered', kwh(result.heatKwh)],
      ['Electricity in place of direct heat', kwh(result.electricityKwh)],
    ]} />
    <p className="lab-caption">The phase-change case credits 150 kJ/kg over the usable transition. The electricity route sends the same recovered heat through a hypothetical 30% power cycle. Choose one output route for the ledger.</p>
  </div>;
}

export function StorageDurationLab() {
  const [inventoryKwh, setInventoryKwh] = useState(150);
  const [retentionPercent, setRetentionPercent] = useState(80);
  const [dischargeKw, setDischargeKw] = useState(4);
  const [outageHours, setOutageHours] = useState(4);
  const [rechargeHours, setRechargeHours] = useState(8);
  const result = storageDuty({ inventoryKwh, retention: retentionPercent / 100, dischargeKw, outageHours, rechargeHours });

  return <div className="extra-lab">
    <Slider name="Starting internal energy" value={inventoryKwh} min={0} max={400} step={10} format={value => value + ' kWh'} onChange={setInventoryKwh} />
    <Slider name="Inventory retained before outage" value={retentionPercent} min={0} max={100} step={5} format={percent} onChange={setRetentionPercent} />
    <Slider name="AC discharge limit" value={dischargeKw} min={0} max={10} step={0.5} format={value => value + ' kW'} onChange={setDischargeKw} />
    <Slider name="Outage duration" value={outageHours} min={0} max={72} step={4} format={hours} onChange={setOutageHours} />
    <Slider name="Recharge window" value={rechargeHours} min={0} max={24} format={hours} onChange={setRechargeHours} />
    <Metrics items={[
      ['Outage demand', kwh(result.demandKwh)],
      ['Delivered during outage', kwh(result.deliveredKwh)],
      ['Outage shortfall', kwh(result.shortageKwh)],
      ['Internal hold loss', kwh(result.heldLossKwh)],
      ['Internal energy after outage', kwh(result.endingKwh)],
      ['AC energy used to recharge', kwh(result.rechargeAcKwh)],
      ['Internal gap to full after recharge', kwh(result.refillGapKwh)],
    ]} />
    <p className="lab-caption">The outage load stays at 4 kW. Discharge efficiency is 80%. The recharge interval supplies at most 10 kW AC at 90% charge efficiency. The initial store is assumed full before hold losses.</p>
  </div>;
}
