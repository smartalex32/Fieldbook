import React from 'react';
import { ControlGroup, LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Axes, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Device, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Ledger } from '../../../components/lab/SystemPlot.jsx';
import { Axis, Bar, Battery, Note, tone } from '../figures/parts.jsx';
import { niceMax, quantity, useSettings } from './controls.jsx';
import { flashLifetime, gatewayPower, nodeEnergy } from './models.js';

const views = { node: NodeBudget, gateway: GatewayBudget, flash: FlashBudget };

/** Each lesson opens one budget, because the other two use ideas that it does not teach. */
export default function ResourceLab({ view = 'node', ...options }) {
  const Budget = views[view];
  return <LabInstrument className="system-lab edge-lab"><Budget {...options} /></LabInstrument>;
}

const milliamps = value => quantity(value, 'mA', 3);
// 10,400 mAh divided by the 43,830 hours in five years.
const fiveYearCurrent = 10_400 / 43_830;

function PulseDrawing({ settings, result, showStorm }) {
  const rows = [['Normal weather', settings.sampleSeconds, settings.uplinkSeconds], ...(showStorm ? [['Storm mode', 10, settings.stormUplinkSeconds]] : [])];
  const parts = [['sensing', tone.observation], ['transmit', tone.link], ['receive', tone.link], ['sleep', tone.idle]]
    .map(([key, color]) => [key, color, result.normal[key] * (1 - settings.stormShare) + result.storm[key] * settings.stormShare]);
  const bars = 34 + rows.length * 74;
  return <Drawing height={bars + 142} label={`${rows.map(([name, sample, uplink]) => `${name}: a sample every ${sample} seconds and an upload every ${uplink} seconds`).join('. ')}. Average current ${milliamps(result.average)}.`}>
    {width => {
      const x = second => 14 + second * (width - 34) / 600;
      const max = Math.max(1, niceMax(result.average));
      const px = ma => 14 + ma * (width - 34) / max;
      let start = 0;
      return <>
        {rows.map(([name, sample, uplink], row) => {
          const base = 74 + row * 74;
          return <g key={name}>
            <Note x={14} y={base - 50} anchor="start">{name}</Note>
            <path d={`M${x(0)} ${base}H${x(600)}`} stroke={tone.idle} strokeWidth="2.4" />
            <path d={Array.from({ length: Math.ceil(600 / sample) }, (_, index) => `M${x(index * sample).toFixed(1)} ${base}v-14`).join('')} stroke={tone.observation} strokeWidth="2.2" />
            <path d={Array.from({ length: Math.floor(600 / uplink) }, (_, index) => `M${x((index + 1) * uplink - 2).toFixed(1)} ${base}v-38`).join('')} stroke={tone.link} strokeWidth="3" />
          </g>;
        })}
        <Axis x={x} y={bars - 26} ticks={[0, 150, 300, 450, 600]} />
        <Note x={14} y={bars + 17} anchor="start">Average current</Note>
        {parts.map(([key, color, value]) => {
          const from = start;
          start += value;
          return <Bar key={key} x={px(from)} y={bars + 48} w={Math.max(1, px(start) - px(from))} h={28} color={color} dash={key === 'receive' ? '3 2' : undefined} />;
        })}
        <line x1={px(fiveYearCurrent)} x2={px(fiveYearCurrent)} y1={bars + 40} y2={bars + 86} stroke={tone.wait} strokeWidth="2.4" strokeDasharray="6 4" />
        <Note x={px(fiveYearCurrent) + 8} y={bars + 40} anchor="start" tone={tone.wait}>five-year limit</Note>
        <Axis x={px} y={bars + 84} ticks={[0, 0.25, 0.5, 0.75, 1].map(part => part * max)} format={value => String(Number(value.toFixed(3)))} unit="mA" />
      </>;
    }}
  </Drawing>;
}

function NodeBudget({ showStorm = true, ...options }) {
  const [settings, set] = useSettings({ sampleSeconds: 60, uplinkSeconds: 300, stormShare: 0, stormUplinkSeconds: 60 }, options);
  const result = nodeEnergy(settings);
  const enough = result.years >= 5;
  const shown = Math.min(20, result.years);
  const color = enough ? tone.decision : tone.fault;
  const largest = ['sensing', 'transmit', 'receive', 'sleep'].map(key => [key, result.normal[key] * (1 - settings.stormShare) + result.storm[key] * settings.stormShare]).toSorted((a, b) => b[1] - a[1])[0];
  const everySeconds = value => value + ' s';
  return <>
    <PlotStage formula="ten minutes of a node’s life" status={milliamps(result.average) + ' on average'} tone={enough ? 'success' : 'danger'}>
      <PulseDrawing settings={settings} result={result} showStorm={showStorm} />
    </PlotStage>
    <Legend items={[['Measure', tone.observation], ['Send', tone.link], ['Listen', tone.link, 'dashed'], ['Sleep', tone.idle, 'band']]} />
    <PlotStage formula="the battery over the years" status={`${result.years.toFixed(1)} years`} tone={enough ? 'success' : 'danger'}>
      <Axes fitContainer height={200} label={`The battery lasts ${result.years.toFixed(1)} years.`} xLabel="Years in the field" yUnit="Usable charge left (Ah)"
        xDomain={[0, 20]} yDomain={[0, 12]} xTicks={[0, 5, 10, 15, 20]} yTicks={[0, 5, 10]}>
        {(x, y, top, bottom) => <g>
          <path d={`M${x(0)} ${bottom}V${y(10.4)}L${x(shown)} ${y(10.4 * (1 - shown / result.years))}V${bottom}Z`} fill={color} fillOpacity=".2" />
          <path d={`M${x(0)} ${y(10.4)}L${x(shown)} ${y(10.4 * (1 - shown / result.years))}`} stroke={color} strokeWidth="3" />
          <line x1={x(5)} x2={x(5)} y1={top} y2={bottom} stroke={tone.wait} strokeWidth="2.4" strokeDasharray="6 4" />
        </g>}
      </Axes>
    </PlotStage>
    <ControlGroup title={showStorm ? 'Normal weather' : 'How often the node wakes'}>
      <Slider name="Normal sample interval" value={settings.sampleSeconds} min={10} max={120} step={10} format={everySeconds} onChange={value => set('sampleSeconds', value)} />
      <Slider name="Normal upload interval" value={settings.uplinkSeconds} min={60} max={600} step={60} format={everySeconds} onChange={value => set('uplinkSeconds', value)} />
    </ControlGroup>
    {showStorm && <ControlGroup title="Storm mode, every 10 s">
      <Slider name="Time in storm mode" value={Math.round(settings.stormShare * 100)} min={0} max={100} format={value => value + ' %'} onChange={value => set('stormShare', value / 100)} />
      <Slider name="Storm upload interval" value={settings.stormUplinkSeconds} min={10} max={300} step={10} format={everySeconds} onChange={value => set('stormUplinkSeconds', value)} />
    </ControlGroup>}
    <div aria-live="polite">
      <p className="edge-event">{`${{ sensing: 'Measuring', transmit: 'Sending', receive: 'Listening', sleep: 'Sleeping' }[largest[0]]} uses the largest share, ${Math.round(100 * largest[1] / result.average)} %. ${enough ? 'The battery reaches five years.' : 'The battery is empty before five years are over.'}`}</p>
      <Metrics items={[['Average current', milliamps(result.average)], ['Limit for five years', milliamps(fiveYearCurrent)], ['Ideal battery life', quantity(result.years, 'years', 1)]]} />
    </div>
    <p className="lab-caption">The dashed line marks five years. The pulses are drawn wider than they are. In reality the node sleeps for most of the time.</p>
  </>;
}

const inferenceEnergy = { cpu: 3.22, npu: 0.0135 };
const wattHours = value => quantity(value, 'Wh', 1).replace('-', '−');

function EnergyFlow({ result, settings }) {
  const thick = value => value <= 0 ? 0 : 1.2 + Math.sqrt(value) * 0.26;
  const spare = result.balanceWh >= 0;
  return <Drawing height={204} maxWidth={560} label={`The panel delivers ${wattHours(result.generationWh)} a day and the gateway uses ${wattHours(result.loadWh)}.`}>
    {width => {
      const mid = width / 2;
      const w = 74;
      const sun = 6 + settings.sunHours;
      const base = 144;
      const scale = (width - 28) / Math.max(300, result.loadWh);
      return <>
        <circle cx="36" cy="32" r={sun} fill={tone.wait} fillOpacity=".45" stroke={tone.wait} strokeWidth="2" />
        <path d={`M20 ${96 - settings.panelW * 0.12}H66L56 104H10Z`} fill={tone.link} fillOpacity=".25" stroke={tone.link} strokeWidth="2" /><Note x={36} y={122}>panel</Note>
        {result.generationWh > 0 && <Arrow x1={78} y1={84} x2={mid - w / 2 - 6} y2={84} color={tone.decision} width={thick(result.generationWh)} head={9 + thick(result.generationWh) * 0.7} />}
        <Note x={(72 + mid - w / 2) / 2} y={62} tone={tone.decision}>{Math.round(result.generationWh)}</Note>
        <Battery x={mid - w / 2} y={62} w={w} h={44} level={spare ? 1 : 0.5} color={spare ? tone.decision : tone.fault} /><Note x={mid} y={122}>battery</Note>
        <Arrow x1={mid + w / 2 + 8} y1={84} x2={width - 60} y2={84} color={tone.compute} width={thick(result.loadWh)} head={9 + thick(result.loadWh) * 0.7} />
        <Note x={(mid + w / 2 + width - 56) / 2} y={62} tone={tone.compute}>{Math.round(result.loadWh)}</Note>
        <Device kind="gateway" x={width - 36} y={84} tone={tone.compute} label="gateway" size={13} labelY={38} />
        <Note x={mid} y={22} tone={spare ? tone.decision : tone.fault}>{`${wattHours(Math.abs(result.balanceWh))} ${spare ? 'to spare' : 'missing'} each day`}</Note>
        <Note x={14} y={156} anchor="start">What the gateway uses in a day</Note>
        <Bar x={14} y={164} w={base * scale} h={26} color={tone.idle} />
        <Bar x={14 + base * scale} y={164} w={Math.max(1.5, result.inferenceW * 24 * scale)} h={26} color={tone.compute} strong />
      </>;
    }}
  </Drawing>;
}

function GatewayBudget(options) {
  const [settings, set] = useSettings({ panelW: 60, sunHours: 3, inferencesPerHour: 60, processor: 'cpu' }, options);
  const result = gatewayPower({ ...settings, inferenceJ: inferenceEnergy[settings.processor] });
  const spare = result.balanceWh >= 0;
  const end = spare ? 60 : Math.min(60, result.daysToEmpty);
  const left = spare ? result.usableWh : result.usableWh + result.balanceWh * end;
  const color = spare ? tone.decision : tone.fault;
  return <>
    <PlotStage formula="energy in and out, Wh a day" status={spare ? 'Covered' : 'Not covered'} tone={spare ? 'success' : 'danger'}>
      <EnergyFlow result={result} settings={settings} />
    </PlotStage>
    <Legend items={[['From the panel', tone.decision], ['Smoke model', tone.compute, 'band'], ['Computer and modem', tone.idle, 'band']]} />
    <PlotStage formula="the battery if every day is like this" status={spare ? 'stays full' : `empty after ${quantity(result.daysToEmpty, 'days', 1)}`} tone={spare ? 'success' : 'danger'}>
      <Axes fitContainer height={200} label={spare ? 'The battery stays full.' : `The battery is empty after ${quantity(result.daysToEmpty, 'days', 1)}.`} xLabel="Days" yUnit="Usable energy left (Wh)"
        xDomain={[0, 60]} yDomain={[0, 700]} xTicks={[0, 15, 30, 45, 60]} yTicks={[0, 300, 600]}>
        {(x, y, top, bottom) => <g>
          <path d={`M${x(0)} ${bottom}V${y(result.usableWh)}L${x(end)} ${y(left)}V${bottom}Z`} fill={color} fillOpacity=".2" />
          <path d={`M${x(0)} ${y(result.usableWh)}L${x(end)} ${y(left)}`} stroke={color} strokeWidth="3" />
        </g>}
      </Axes>
    </PlotStage>
    <ControlGroup title="Smoke model">
      <Segmented label="Processor" value={settings.processor} onChange={value => set('processor', value)} options={[['cpu', 'CPU, 3.22 J'], ['npu', 'NPU, 0.0135 J']]} />
      <Slider name="Inferences per hour" value={settings.inferencesPerHour} min={0} max={7200} step={60} format={value => value.toLocaleString('en')} onChange={value => set('inferencesPerHour', value)} />
    </ControlGroup>
    <ControlGroup title="Sun">
      <Slider name="Panel rating" value={settings.panelW} min={0} max={240} step={10} format={value => value + ' W'} onChange={value => set('panelW', value)} />
      <Slider name="Peak-sun hours per day" value={settings.sunHours} min={0} max={10} step={0.5} format={value => value.toFixed(1) + ' h'} onChange={value => set('sunHours', value)} />
    </ControlGroup>
    <div aria-live="polite">
      <p className="edge-event">{spare ? 'The panel covers the load on a day like this.' : 'The battery pays the difference until it is empty.'} {`The smoke model uses ${wattHours(result.inferenceW * 24)} of the ${wattHours(result.loadWh)} a day.`}</p>
      <Metrics items={[['Daily balance', wattHours(result.balanceWh)], ['Autonomy with no sun at all', quantity(result.autonomyDays, 'days', 1)]]} />
    </div>
    <p className="lab-caption">The computer and modem draw 6 W all day. The battery starts full with 600 Wh usable, and a quarter of the panel’s energy is lost on the way.</p>
  </>;
}

const enduranceTb = 30;

function FlashDrawing({ settings, result }) {
  const wornTb = Math.min(enduranceTb, result.physicalGbPerDay * 5 * 365.25 / 1000);
  return <Drawing height={246} maxWidth={560} label={`Each application write becomes ${settings.amplification} writes on the flash. After five years ${wornTb.toFixed(1)} of ${enduranceTb} terabytes are used.`}>
    {width => {
      const cell = Math.min(34, (width - 110) / 10);
      const full = width - 28;
      return <>
        <Note x={14} y={20} anchor="start">The application writes</Note><rect x="14" y="30" width={cell - 3} height="26" fill={tone.link} fillOpacity=".5" stroke={tone.link} strokeWidth="1.6" /><Note x={14 + cell + 6} y={48} anchor="start">one block</Note>
        <Arrow x1={14 + cell / 2} y1={60} x2={14 + cell / 2} y2={82} color={tone.link} />
        <Note x={14 + cell + 6} y={78} anchor="start">The flash writes</Note>
        {Array.from({ length: settings.amplification }, (_, index) => <rect key={index} x={14 + index * cell} y="88" width={cell - 3} height="26" fill={index ? tone.wait : tone.link} fillOpacity=".5" stroke={index ? tone.wait : tone.link} strokeWidth="1.6" />)}
        <Note x={14 + settings.amplification * cell + 6} y={106} anchor="start">{`× ${settings.amplification}`}</Note>
        <Note x={14} y={154} anchor="start">Wear after five years</Note>
        <rect x="14" y="164" width={full} height="30" rx="3" fill={c.plot} stroke={c.axis} strokeWidth="1.8" />
        {wornTb > 0 && <rect x="14" y="164" width={full * wornTb / enduranceTb} height="30" rx="3" fill={wornTb >= enduranceTb ? tone.fault : tone.wait} fillOpacity=".45" />}
        <Note x={width / 2} y={184} tone={wornTb >= enduranceTb ? tone.fault : c.ink}>{wornTb >= enduranceTb ? 'worn out' : `${wornTb.toFixed(1)} of ${enduranceTb} TB`}</Note>
        <Axis x={tb => 14 + tb * full / enduranceTb} y={196} ticks={[0, 10, 20, 30]} unit="written to the flash (TB)" />
      </>;
    }}
  </Drawing>;
}

function FlashBudget(options) {
  const [settings, set] = useSettings({ writeGbPerDay: 2, amplification: 3 }, options);
  const result = flashLifetime(settings);
  const lasts = result.years === null || result.years >= 5;
  return <>
    <PlotStage formula="how writes wear out the flash" status={result.years === null ? 'No writes' : quantity(result.years, 'years', 1)} tone={lasts ? 'success' : 'danger'}>
      <FlashDrawing settings={settings} result={result} />
    </PlotStage>
    <Legend items={[['Data from the application', tone.link, 'band'], ['Extra writes and wear', tone.wait, 'band']]} />
    <ControlGroup title="Writes">
      <Slider name="Application write rate" value={settings.writeGbPerDay} min={0} max={100} format={value => value + ' GB/day'} onChange={value => set('writeGbPerDay', value)} />
      <Slider name="Write amplification" value={settings.amplification} min={1} max={10} format={value => value + ' ×'} onChange={value => set('amplification', value)} />
    </ControlGroup>
    <div aria-live="polite">
      <Metrics items={[['Written to the flash', quantity(result.physicalGbPerDay, 'GB/day', 0)], ['Lifetime from writes', result.years === null ? 'No wear from writes' : quantity(result.years, 'years', 1)]]} />
    </div>
    <Ledger label="Read the calculation" columns={['Quantity', 'Value']} rows={[['Rated for', `${enduranceTb} TB of writes`], ['Application writes', `${settings.writeGbPerDay} GB/day`], ['Writes to the flash', `${result.physicalGbPerDay} GB/day`], ['Lifetime', result.days === null ? 'No writes' : quantity(result.days, 'days', 0)]]} />
    <p className="lab-caption">The flash is rated for 30 TB of physical writes. Only wear from writing is counted here.</p>
  </>;
}
