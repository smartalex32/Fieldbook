import React, { useState } from 'react';
import { defaultDesign, intervalHours, stationDispatch } from './models.js';
import { Battery, c, ChipToggle, clock, ControlGroup, count, dayTicks, Drawing, FigurePlot, FlowBand, Lab, Legend, Mark, Metrics, Note, PlotStage, Slider, SolarPanel, StagePair, tone, WindTurbine, Wire, Workshop } from './LabParts.jsx';

const kwh = value => `${value.toFixed(2)} kWh`;

function Station({ row, batteryKwh }) {
  const [pv, wind, load] = [row.pvOutputKw, row.windOutputKw, row.demandKw];
  const store = (row.chargeKwh - row.dischargeKwh) / intervalHours;
  const missing = row.unservedKwh / intervalHours; const unused = row.curtailedKwh / intervalHours;
  const size = kw => Math.max(3, kw * 4);
  return <Drawing height={286} maxWidth={440} label={`From ${clock(row.hour)} solar makes ${count(pv, 1)} kilowatts, wind ${count(wind, 1)}, and the load takes ${count(load, 1)}. ${missing > 0 ? `${count(missing, 1)} kilowatts are missing.` : ''}`}>
    {width => { const bus = width / 2; const right = width - 44; return <>
      <Wire d={`M${bus} 34V216`} tone={c.ink} width={6} /><Mark x={bus} y={22}>AC bus</Mark><SolarPanel x={40} y={70} length={58} tilt={24} /><Mark x={40} y={112}>{`solar ${count(pv, 1)}`}</Mark>{pv > 0 && <FlowBand x1={76} y1={72} x2={bus - 5} y2={72} size={size(pv)} tone={tone.sun} />}
      <WindTurbine x={40} y={204} h={50} r={26} turn={16} /><Mark x={40} y={224}>{`wind ${count(wind, 1)}`}</Mark>{wind > 0 && <FlowBand x1={76} y1={168} x2={bus - 5} y2={168} size={size(wind)} tone={tone.flow} />}
      <Workshop x={right} y={90} w={62} /><Mark x={right} y={112}>{`load ${count(load, 1)}`}</Mark>{load - missing > 0.005 && <FlowBand x1={bus + 5} y1={72} x2={right - 36} y2={72} size={size(load - missing)} tone={tone.electric} />}
      <Battery x={right} y={168} w={40} h={62} level={batteryKwh > 0 ? row.storedKwh / batteryKwh : 0} tone={tone.stored} />{Math.abs(store) > 0.005 && <FlowBand x1={store > 0 ? bus + 5 : right - 26} y1={168} x2={store > 0 ? right - 26 : bus + 5} y2={168} size={size(Math.abs(store))} tone={tone.stored} />}<Mark x={right} y={224}>{`${count(row.storedKwh, 1)} kWh`}</Mark>
      <Mark x={width / 2} y={252} color={missing > 0.005 ? tone.lost : c.ink}>{missing > 0.005 ? `${count(missing, 1)} kW is missing` : unused > 0.005 ? `${count(unused, 1)} kW cannot be used` : 'everything is in balance'}</Mark><Note x={width / 2} y={274}>kW, mean of three hours</Note>
    </>; }}
  </Drawing>;
}

function Day({ totals, batteryKwh, hour }) {
  return <>
    <Drawing height={160} maxWidth={440} label="Demand and generation through the day in three-hour blocks.">
      {width => <FigurePlot x={44} y={28} w={width - 62} h={100} xDomain={[0, 24]} yDomain={[0, 14]} xTicks={dayTicks} yTicks={[0, 7, 14]} yLabel="Power (kW)">{(px, py) => <>
        <rect x={px(hour)} y={py(14)} width={px(3) - px(0)} height={py(0) - py(14)} fill={c.ink} fillOpacity=".08" />{totals.rows.map(row => { const w = px(3) - px(0); return <g key={row.hour}><rect x={px(row.hour)} y={py(row.windOutputKw)} width={w} height={py(0) - py(row.windOutputKw)} fill={tone.flow} fillOpacity=".42" /><rect x={px(row.hour)} y={py(row.windOutputKw + row.pvOutputKw)} width={w} height={py(0) - py(row.pvOutputKw)} fill={tone.sun} fillOpacity=".42" /></g>; })}
        <path d={totals.rows.map((row, k) => `${k ? 'L' : 'M'}${px(row.hour)} ${py(row.demandKw)}H${px(row.hour + 3)}`).join('')} fill="none" stroke={tone.electric} strokeWidth="3" />{totals.rows.map(row => row.unservedKwh > 0.005 && <rect key={row.hour} x={px(row.hour)} y={py(row.demandKw)} width={px(3) - px(0)} height={py(0) - py(row.unservedKwh / 3)} fill={tone.lost} fillOpacity=".6" />)}
      </>}</FigurePlot>}
    </Drawing>
    <Drawing height={126} maxWidth={440} label="Energy in the battery through the day.">
      {width => { const top = Math.max(12, batteryKwh); return <FigurePlot x={44} y={26} w={width - 62} h={70} xDomain={[0, 24]} yDomain={[0, top]} xTicks={dayTicks} yTicks={[0, top]} yLabel="Stored (kWh)">{(px, py) => <><rect x={px(hour)} y={py(top)} width={px(3) - px(0)} height={py(0) - py(top)} fill={c.ink} fillOpacity=".08" /><path d={`M${px(0)} ${py(0)}` + totals.rows.map(row => `L${px(row.hour + 3)} ${py(row.storedKwh)}`).join('')} fill="none" stroke={tone.stored} strokeWidth="3" />{batteryKwh > 0 && <path d={`M${px(0)} ${py(batteryKwh)}H${px(24)}`} stroke={tone.stored} strokeWidth="1.6" strokeDasharray="4 4" />}</>}</FigurePlot>; }}
    </Drawing>
  </>;
}

export default function DispatchLab({ view = 'sizing' }) {
  const [design, setDesign] = useState(defaultDesign);
  const [eveningOutage, setOutage] = useState(view === 'shift');
  const [shiftLoad, setShift] = useState(false);
  const [hour, setHour] = useState(view === 'shift' ? 18 : 9);
  const set = key => value => setDesign(old => ({ ...old, [key]: value }));
  const totals = stationDispatch({ ...design, eveningOutage, shiftLoad });
  const row = totals.rows.find(item => item.hour === hour);
  return <Lab caption="The first drawing shows one block of three hours, and the battery level is the one at its end. The second shows the whole day with that block shaded. There, the blocks are generation, the line is demand, and the blocks marked Missing in the legend are demand that nobody could serve. Of each kWh sent to the battery, 0.9 is stored. Of each kWh drawn from it, 0.9 reaches the load.">
    <StagePair>
      <PlotStage formula={`${clock(hour)} to ${clock(hour + 3)}`}><Station row={row} batteryKwh={design.batteryKwh} /></PlotStage>
      <PlotStage formula="the whole day (hours)"><Day {...{ totals, hour }} batteryKwh={design.batteryKwh} /></PlotStage>
    </StagePair>
    <Legend items={[['Solar', tone.sun], ['Wind', tone.flow], ['Demand', tone.electric], ['Battery', tone.stored], ['Missing', tone.lost]]} />
    <ControlGroup title="Time and events">
      <Slider name="Block starts at" value={hour} min={0} max={21} step={3} format={clock} onChange={setHour} />
      <ChipToggle label="Evening wind outage" checked={eveningOutage} onChange={setOutage} />
      {view === 'shift' && <ChipToggle label="Shift flexible load" checked={shiftLoad} onChange={setShift} />}
    </ControlGroup>
    {view === 'sizing' && <ControlGroup title="Sizes">
      <Slider name="Solar panels" value={design.pvKw} min={0} max={12} format={value => `${value} kW`} onChange={set('pvKw')} />
      <Slider name="Wind turbine" value={design.windKw} min={0} max={8} format={value => `${value} kW`} onChange={set('windKw')} />
      <Slider name="Battery energy" value={design.batteryKwh} min={0} max={30} format={value => `${value} kWh`} onChange={set('batteryKwh')} />
      <Slider name="Converter power" value={design.converterKw} min={0} max={8} format={value => `${value} kW`} onChange={set('converterKw')} />
    </ControlGroup>}
    <Metrics items={[['Total demand', kwh(totals.demandKwh)], ['Unserved energy', kwh(totals.unservedKwh)], ['Curtailed energy', kwh(totals.curtailedKwh)], ['Battery losses', kwh(totals.lostKwh)], ['End stored energy', kwh(totals.endStoredKwh)]]} />
  </Lab>;
}
