import React from 'react';
import { Metrics, color } from '../../../components/lab/PlotKit.jsx';
import { Breakdown, DataTable, Range, Scope, Select, percent, quantity, useSettings } from './controls.jsx';
import { flashLifetime, gatewayPower, nodeCurrents, nodeEnergy } from './models.js';

const views = { node: 'Field node battery', gateway: 'Gateway solar power', flash: 'Local flash endurance' };

export default function ResourceLab(options) {
  const [settings, set] = useSettings({
    view: 'node', sampleSeconds: 60, uplinkSeconds: 300, stormShare: 0, stormUplinkSeconds: 60,
    panelW: 60, sunHours: 3, inferencesPerHour: 60, processor: 'cpu', writeGbPerDay: 2, amplification: 3,
  }, options);
  return <>
    <div className="lab-controls">
      <Select name="Resource budget" options={views} value={settings.view} onChange={value => set('view', value)} />
    </div>
    {settings.view === 'node' && <NodeBudget settings={settings} set={set} />}
    {settings.view === 'gateway' && <GatewayBudget settings={settings} set={set} />}
    {settings.view === 'flash' && <FlashBudget settings={settings} set={set} />}
  </>;
}

function NodeBudget({ settings, set }) {
  const result = nodeEnergy(settings);
  const activities = [
    ['Sensing', 'sensing', color.teal], ['Transmit', 'transmit', color.blue],
    ['Receive', 'receive', color.amber], ['Sleep state', 'sleep', color.muted],
  ];
  const current = value => quantity(value, 'mA', 4);
  return <>
    <Scope input={`Synthetic ${nodeCurrents.sleepMa} mA current during sleep, sensing and radio currents, and 10,400 mAh usable capacity.`}
      model="The sleep state contributes current only during the time left after sensing, transmit and receive. Weight the normal and storm averages by time. The ±15% life range varies usable capacity and excludes retries."
      choice="Adjust upload intervals until life has enough margin for field conditions." />
    <div className="lab-controls">
      <Range name="Normal sample interval" min={10} max={120} step={10} unit="s" value={settings.sampleSeconds} onChange={value => set('sampleSeconds', value)} />
      <Range name="Normal upload interval" min={60} max={600} step={60} unit="s" value={settings.uplinkSeconds} onChange={value => set('uplinkSeconds', value)} />
      <Range name="Storm upload interval" min={10} max={300} step={10} unit="s" value={settings.stormUplinkSeconds} onChange={value => set('stormUplinkSeconds', value)} />
      <Range name="Time in storm mode" min={0} max={100} unit="%" value={Math.round(settings.stormShare * 100)} onChange={value => set('stormShare', value / 100)} />
    </div>
    <Metrics items={[
      ['Model · average current', current(result.average)],
      ['Model · ideal life', quantity(result.years, 'years')],
      ['Model · life under capacity sensitivity', `${(result.years * 0.85).toFixed(2)} to ${quantity(result.years * 1.15, 'years')}`],
      ['Decision · five-year target', result.years >= 5 ? 'Meets at nominal capacity' : 'Misses at nominal capacity'],
    ]} />
    <Breakdown title={`Modelled current share with ${percent(settings.stormShare)} time in storms`}
      items={activities.map(([title, key, tone]) => {
        const value = result.normal[key] * (1 - settings.stormShare) + result.storm[key] * settings.stormShare;
        return [title, value, current(value), tone];
      })} />
    <DataTable title="Inspect normal and storm current"
      headers={['Activity', 'Normal', 'Storm']}
      rows={[...activities, ['Total', 'total']].map(([title, key]) => [title, current(result.normal[key]), current(result.storm[key])])} />
  </>;
}

function GatewayBudget({ settings, set }) {
  const inferenceJ = settings.processor === 'cpu' ? 3.22 : 0.0135;
  const result = gatewayPower({ ...settings, inferenceJ });
  return <>
    <Scope input="Synthetic 6 W base and modem load, 75% panel derating and 600 Wh usable battery."
      model="The daily balance uses equivalent peak-sun hours. Weather, charge efficiency and battery temperature can change the result."
      choice="Check whether the selected panel and inference load can cover the season’s low-sun days." />
    <div className="lab-controls">
      <Select name="Processor energy per inference" options={{ cpu: 'CPU FP32 · 3.22 J', npu: 'NPU INT8 · 0.0135 J' }}
        value={settings.processor} onChange={value => set('processor', value)} />
      <Range name="Inferences per hour" min={0} max={7200} step={60} value={settings.inferencesPerHour} onChange={value => set('inferencesPerHour', value)} />
      <Range name="Panel rating" min={0} max={240} step={10} unit="W" value={settings.panelW} onChange={value => set('panelW', value)} />
      <Range name="Peak-sun hours per day" min={0} max={10} step={0.5} unit="h" digits={1} value={settings.sunHours} onChange={value => set('sunHours', value)} />
    </div>
    <Metrics items={[
      ['Model · daily load', quantity(result.loadWh, 'Wh')],
      ['Model · daily generation', quantity(result.generationWh, 'Wh')],
      ['Model · daily balance', quantity(result.balanceWh, 'Wh')],
      ['Decision · solar budget', result.balanceWh >= 0 ? 'Covers modelled load' : 'Daily deficit'],
    ]} />
    <Breakdown title="Compare daily gateway energy"
      items={[
        ['Daily load', result.loadWh, quantity(result.loadWh, 'Wh'), color.blue],
        ['Daily generation', result.generationWh, quantity(result.generationWh, 'Wh'), color.teal],
      ]} />
    <DataTable title="Inspect the gateway energy budget"
      headers={['Quantity', 'Model result']}
      rows={[
        ['Inference power', quantity(result.inferenceW, 'W', 4)], ['Total load', quantity(result.loadW, 'W')],
        ['Usable reserve', quantity(result.usableWh, 'Wh')], ['Autonomy with zero generation', result.autonomyDays === null ? 'No modelled load' : quantity(result.autonomyDays, 'days')],
        ['Time to exhaust reserve at this balance', result.daysToEmpty === null ? 'No modelled deficit' : quantity(result.daysToEmpty, 'days')],
      ]} />
  </>;
}

function FlashBudget({ settings, set }) {
  const result = flashLifetime(settings);
  return <>
    <Scope input="A synthetic endurance budget of 30 TB of physical writes and the chosen logical write rate."
      model="Multiply by write amplification, then project lifetime from constant writes. The result covers wear from writes alone."
      choice="Set retention and replacement timing using measurements from the actual storage stack." />
    <div className="lab-controls">
      <Range name="Application write rate" min={0} max={100} unit="GB/day" value={settings.writeGbPerDay} onChange={value => set('writeGbPerDay', value)} />
      <Range name="Write amplification" min={1} max={10} unit="×" value={settings.amplification} onChange={value => set('amplification', value)} />
    </div>
    <Metrics items={[
      ['Model · physical writes', quantity(result.physicalGbPerDay, 'GB/day')],
      ['Model · wear lifetime', result.years === null ? 'No write wear in this model' : quantity(result.years, 'years')],
    ]} />
    <Breakdown title="What makes up daily physical writes"
      items={[
        ['Application writes', settings.writeGbPerDay, quantity(settings.writeGbPerDay, 'GB/day'), color.teal],
        ['Additional physical writes', result.physicalGbPerDay - settings.writeGbPerDay, quantity(result.physicalGbPerDay - settings.writeGbPerDay, 'GB/day'), color.amber],
      ]} />
    <DataTable title="Inspect flash endurance assumptions"
      headers={['Quantity', 'Value']}
      rows={[
        ['Physical endurance budget', '30 TB'], ['Application writes', quantity(settings.writeGbPerDay, 'GB/day')],
        ['Physical writes', quantity(result.physicalGbPerDay, 'GB/day')], ['Write lifetime', result.days === null ? 'No writes' : quantity(result.days, 'days')],
      ]} />
  </>;
}
