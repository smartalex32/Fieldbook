import React from 'react';
import { chargeHours, chargeProfile, station, stationDispatch, taperSoc } from '../labs/models.js';
import {
  Arrow, Battery, c, Column, Curve, FigurePlot, FlowBand, Ground, Mark, Note, Region, samples, SolarPanel, Tank, tone, Water, WindTurbine, Wire, Workshop,
} from './parts.jsx';

const dayTicks = [0, 6, 12, 18, 24];

function UsableWindow() {
  const base = 146; const k = 5.6;
  return <>
    {[[20, 'new pack', '20'], [18, 'after ageing', '18'], [12.6, '20% to 90%', '12.6'], [11.34, 'at the meter', '11.34']].map(([value, name, text], i) => { const bottom = i === 2 ? base - 18 * 0.2 * k : base; return <g key={name}>
      {i > 0 && i < 3 && <rect x={24 + i * 96} y={base - 20 * k} width="62" height={20 * k} rx="3" fill="none" stroke={tone.world} strokeDasharray="4 4" strokeWidth="1.6" />}{i === 2 && <Column x={55 + i * 96} base={base} w={62} h={18 * k} color={tone.lost} opacity={0.14} />}
      <Column x={55 + i * 96} base={bottom} w={62} h={value * k} color={i === 3 ? tone.electric : tone.stored} /><Mark x={55 + i * 96} y={bottom - value * k / 2 + 5}>{text}</Mark><Note x={55 + i * 96} y={base + 20}>{name}</Note></g>; })}<Mark x={343} y={base - 11.34 * k - 10}>kWh</Mark>
  </>;
}

function EmptyAtRates() {
  return <>{[['0.5C', 2, 5], ['1C', 1, 10], ['2C', 0.5, 20]].map(([name, time, pipe], k) => <g key={name} transform={`translate(${k * 130} 0)`}><Mark x={62} y={18}>{name}</Mark><Tank x={62} y={102} w={76} h={74} level={0.92} color={tone.stored} /><rect x={62 - pipe / 2} y="102" width={pipe} height="34" fill={tone.electric} fillOpacity=".6" /><Mark x={62} y={156}>{time === 1 ? '1 hour' : time === 2 ? '2 hours' : '30 minutes'}</Mark></g>)}<Note x={200} y={180}>Same charge in each cell. Only the current differs.</Note></>;
}

function ChargeTaper() {
  return <FigurePlot x={48} y={30} w={322} h={134} xDomain={[0, 2]} yDomain={[0, 100]} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[[0, '0%'], [50, '50%'], [95, '95%']]} xLabel="Hours of charging" yLabel="Charge held">{(px, py) => <>
    {[[0.5, tone.stored, '7 4'], [1, tone.electric]].map(([rateC, color, dash]) => { const hours = chargeHours({ startSoc: 0.2, rateC }); const bend = taperSoc(rateC); return <g key={rateC}><Curve points={samples(elapsedHours => 100 * chargeProfile({ startSoc: 0.2, rateC, elapsedHours }).soc, 0, hours, 90)} px={px} py={py} tone={color} width={3} dash={dash} /><circle cx={px((bend - 0.2) / rateC)} cy={py(100 * bend)} r="6" fill={c.plot} stroke={color} strokeWidth="2.6" /><circle cx={px(hours)} cy={py(95)} r="5" fill={color} /></g>; })}
    <Mark x={px(0.3)} y={py(72)} anchor="end" color={tone.electric}>1C</Mark><Mark x={px(0.98)} y={py(55)} anchor="start" color={tone.stored}>0.5C</Mark><Note x={px(1.05)} y={py(24)} anchor="start">open dots: the current</Note><Note x={px(1.05)} y={py(24) + 17} anchor="start">starts to fall</Note>
  </>}</FigurePlot>;
}

function MeterRoundTrip() {
  return <>
    <Region x={104} y={24} w={192} h={126} label="storage plant" anchor="middle" /><Battery x={200} y={88} w={46} h={70} level={0.5} /><FlowBand x1={8} y1={88} x2={170} y2={88} size={50} tone={tone.electric} /><Mark x={56} y={84}>20 kWh</Mark><Mark x={56} y={101}>in</Mark><FlowBand x1={230} y1={88} x2={392} y2={88} size={42} tone={tone.electric} /><Mark x={340} y={84}>17 kWh</Mark><Mark x={340} y={101}>out</Mark>
    <FlowBand x1={200} y1={130} x2={200} y2={180} size={8} tone={tone.lost} /><Mark x={214} y={172} anchor="start">3 kWh of heat</Mark><Mark x={24} y={136}>meter</Mark><Mark x={372} y={136}>meter</Mark><Note x={200} y={202}>17 ÷ 20 = 85%, with the pack back where it began</Note>
  </>;
}

function HeatWithoutWarming() {
  return <FigurePlot x={50} y={30} w={322} h={130} xDomain={[0, 60]} yDomain={[20, 90]} xTicks={[0, 20, 40, 60]} yTicks={[30, 60, 90]} xLabel="Heat put into 1,000 kg (kWh)" yLabel="Temperature (°C)">{(px, py) => <>
    <Curve points={[[0, 30], [58, 30 + 58 * 3.6 / 4.18]]} px={px} py={py} tone={tone.flow} width={3} /><Curve points={[[0, 52], [5, 58], [46.7, 58], [51, 63]]} px={px} py={py} tone={tone.stored} width={3} dash="8 4" /><Mark x={px(43)} y={py(76)} anchor="end" color={tone.flow}>water keeps getting hotter</Mark><Mark x={px(27)} y={py(43)} anchor="start" color={tone.stored}>melting wax stays</Mark><Mark x={px(27)} y={py(43) + 17} anchor="start" color={tone.stored}>at one temperature</Mark>
  </>}</FigurePlot>;
}

function ThreeMechanical() {
  return <>
    <Mark x={68} y={18}>spin</Mark><Mark x={200} y={18}>height</Mark><Mark x={332} y={18}>pressure</Mark><ellipse cx="68" cy="84" rx="46" ry="15" fill={tone.stored} fillOpacity=".3" stroke={tone.stored} strokeWidth="2.2" /><path d="M22 84V100A46 15 0 0 0 114 100V84" fill={tone.stored} fillOpacity=".3" stroke={tone.stored} strokeWidth="2.2" /><Wire d="M68 44V84M68 115V134" tone={c.ink} width={5} /><path d="M40 56A34 11 0 0 1 98 56" fill="none" stroke={c.ink} strokeWidth="2.2" /><Arrow x1={96} y1={54} x2={103} y2={60} color={c.ink} width={2.2} />
    <Water x={142} y={52} w={48} h={22} /><Wire d="M142 44V74H190V44" width={2} /><Water x={212} y={118} w={48} h={20} /><Wire d="M212 110V138H260V110" width={2} /><Wire d="M184 74L216 122" tone={tone.flow} width={6} /><Arrow x1={164} y1={128} x2={164} y2={88} color={c.muted} width={2} />
    <Ground y={52} x1={276} x2={390} /><path d="M292 86C292 66 372 66 372 86V124C372 142 292 142 292 124Z" fill={tone.flow} fillOpacity=".3" stroke={tone.world} strokeWidth="2.4" /><Wire d="M332 72V38" tone={c.ink} width={5} />{[[312, 92], [332, 104], [352, 94], [316, 120], [348, 122], [332, 84]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r="3" fill={tone.flow} />)}
    <Note x={68} y={162}>flywheel:</Note><Note x={68} y={179}>seconds to minutes</Note><Note x={200} y={162}>pumped water:</Note><Note x={200} y={179}>hours</Note><Note x={332} y={162}>squeezed air:</Note><Note x={332} y={179}>hours</Note>
  </>;
}

function PowerAndInventory() {
  const plant = (x, tanks, stacks, title, note) => <g transform={`translate(${x} 0)`}><Mark x={94} y={18}>{title}</Mark><Tank x={36} y={124} w={44} h={tanks} level={0.85} color={tone.stored} /><Tank x={152} y={124} w={44} h={tanks} level={0.85} color={tone.flow} />{Array.from({ length: stacks }, (_, k) => <g key={k}><Wire d={`M58 ${112 - k * 24}H74M114 ${112 - k * 24}H130`} tone={c.ink} width={3} /><rect x="74" y={102 - k * 24} width="40" height="20" rx="3" fill={tone.electric} fillOpacity=".4" stroke={tone.electric} strokeWidth="1.8" /></g>)}<Mark x={94} y={148}>{note}</Mark></g>;
  return <>{plant(4, 90, 1, 'larger tanks', '1 MW for 8 hours')}{plant(206, 46, 2, 'more stacks', '2 MW for 2 hours')}<Wire d="M200 26V150" tone={c.grid} width={1.5} /><Note x={200} y={174}>Tanks hold 8 MWh and 4 MWh of deliverable energy.</Note></>;
}

function HydrogenSteps() {
  return <>
    {[[100, 'electricity in', tone.electric], [70, 'made', tone.stored], [63, 'kept', tone.stored], [31.5, 'electricity out', tone.electric]].map(([value, name, color], k) => <g key={name}><Column x={54 + k * 98} base={130} w={60} h={value} color={color} /><Mark x={54 + k * 98} y={k === 0 ? 48 : 122 - value}>{value}</Mark><Note x={54 + k * 98} y={150}>{name}</Note></g>)}{['× 0.70', '× 0.90', '× 0.50'].map((text, k) => <Mark key={text} x={103 + k * 98} y={172}>{text}</Mark>)}<Note x={40} y={18} anchor="start">kWh</Note>
  </>;
}

const net = station.map(row => row.loadKw - 8 * row.pvFraction - 4 * row.windFraction);

function NetLoad() {
  return <FigurePlot x={44} y={30} w={326} h={130} xDomain={[0, 24]} yDomain={[-5, 3]} xTicks={dayTicks} yTicks={[-4, -2, 0, 2]} xLabel="Hour of the day" yLabel="Load minus wind and solar (kW)">{(px, py) => <>
    {net.map((kw, k) => kw !== 0 && <rect key={k} x={px(3 * k)} y={py(Math.max(0, kw))} width={px(3) - px(0)} height={Math.abs(py(kw) - py(0))} fill={kw < 0 ? tone.electric : tone.lost} fillOpacity=".34" stroke={kw < 0 ? tone.electric : tone.lost} strokeWidth="1.8" />)}<Wire d={`M${px(0)} ${py(0)}H${px(24)}`} tone={c.ink} width={2} /><Mark x={px(8.4)} y={py(-3.6)} anchor="end" color={tone.electric}>spare power</Mark><Mark x={px(18)} y={py(1.5)} color={tone.lost}>short by 1 kW</Mark>
  </>}</FigurePlot>;
}

function ForecastMisses() {
  const days = [['day 1', 3, 2, 1], ['day 2', 3, 1, 0]];
  return <FigurePlot x={44} y={34} w={326} h={110} xDomain={[0, 2]} yDomain={[0, 3.6]} xTicks={[]} yTicks={[0, 1, 2, 3]} yLabel="Evening output (kW)">{(px, py) => <>
    {days.map(([name, persist, weather, real], d) => <g key={name}><Mark x={px(d + 0.5)} y={py(0) + 20}>{name}</Mark><Wire d={`M${px(d + 0.12)} ${py(real)}H${px(d + 0.88)}`} tone={c.ink} width={3.4} />{[[0.2, persist, tone.lost], [0.7, weather, tone.electric]].map(([at, value, color]) => <g key={at}><Wire d={`M${px(d + at)} ${py(value)}V${py(real)}`} tone={color} width={3} /><circle cx={px(d + at)} cy={py(value)} r="6" fill={color} /><Mark x={px(d + at) + 10} y={(py(value) + py(real)) / 2 + 5} anchor="start">{`miss ${value - real}`}</Mark></g>)}</g>)}
    <Mark x={px(0.24)} y={py(3.3)} color={tone.lost}>same as noon</Mark><Mark x={px(0.72)} y={py(2.35)} color={tone.electric}>weather model</Mark><Note x={px(1)} y={py(0) + 38}>thick plain line: what really came</Note>
  </>}</FigurePlot>;
}

function ShiftTheWork() {
  const panel = (x, title, noon, evening) => <g><Mark x={x + 84} y={18}>{title}</Mark><Wire d={`M${x} 82H${x + 168}`} tone={c.ink} width={2} /><rect x={x + 22} y="82" width="48" height={noon * 27} fill={tone.electric} fillOpacity=".34" stroke={tone.electric} strokeWidth="1.8" /><rect x={x + 100} y={82 - evening * 27} width="48" height={evening * 27} fill={tone.lost} fillOpacity=".34" stroke={tone.lost} strokeWidth="1.8" /><Mark x={x + 46} y={82 + noon * 13.5 + 5}>{noon}</Mark><Mark x={x + 124} y={evening < 1 ? 82 - evening * 27 - 6 : 82 - evening * 13.5 + 5}>{evening}</Mark><Note x={x + 46} y={74}>noon</Note><Note x={x + 124} y={100}>evening</Note></g>;
  return <>{panel(10, 'before', 2, 1.5)}{panel(222, 'after moving 1 kW', 1, 0.5)}<Arrow x1={184} y1={82} x2={212} y2={82} color={c.muted} width={2.4} /><Note x={200} y={160}>kW. Below the line is spare, above it is missing.</Note></>;
}

function StationIsland() {
  return <>
    <Region x={8} y={22} w={384} h={142} label="the station’s own boundary" tone={tone.electric} /><Ground y={118} x1={20} x2={380} /><SolarPanel x={56} y={92} length={56} tilt={30} ground={118} /><WindTurbine x={142} y={118} h={58} r={28} turn={20} /><Battery x={230} y={88} w={34} h={50} level={0.6} /><Workshop x={328} y={118} w={76} />
    <Wire d="M56 118V142H328V118M142 118V142M230 118V142" tone={tone.electric} width={3} /><Mark x={56} y={60}>solar 8 kW</Mark><Mark x={196} y={50}>wind 4</Mark><Mark x={256} y={92} anchor="start">12</Mark><Mark x={328} y={66}>load 2 to 4 kW</Mark><Note x={200} y={190}>No line to the outside: what is missing stays missing.</Note>
  </>;
}

function TwoLedgers() {
  return <>
    <rect x="186" y="26" width="12" height="118" rx="4" fill={c.ink} /><Mark x={192} y={18}>AC bus</Mark><FlowBand x1={30} y1={82} x2={184} y2={82} size={84} tone={tone.electric} /><Mark x={96} y={78}>generated</Mark><Mark x={96} y={95}>21 kWh</Mark><FlowBand x1={200} y1={58} x2={300} y2={58} size={48} tone={tone.electric} /><Mark x={308} y={63} anchor="start">load 12</Mark><FlowBand x1={200} y1={114} x2={290} y2={114} size={36} tone={tone.stored} /><Mark x={240} y={119}>9 in</Mark><Battery x={312} y={112} w={34} h={46} level={0.67} /><Mark x={336} y={108} anchor="start">8.1</Mark><Mark x={336} y={125} anchor="start">stored</Mark><FlowBand x1={312} y1={138} x2={312} y2={166} size={4} tone={tone.lost} /><Mark x={326} y={160} anchor="start">0.9 heat</Mark><Note x={150} y={170}>21 = 12 + 9 and 9 = 8.1 + 0.9</Note>
  </>;
}

function StateCarry() {
  return <>
    {[[62, 0, '0'], [200, 0.9, '5.40'], [338, 0, '0']].map(([x, level, text], k) => <g key={x}><Mark x={x} y={18}>{['09:00', '11:00', '13:00'][k]}</Mark><Battery x={x} y={72} w={50} h={76} level={level} /><Mark x={x} y={77}>{text}</Mark></g>)}
    {[131, 269].map((x, k) => <g key={x}><Arrow x1={x - 38} y1={72} x2={x + 38} y2={72} color={tone.electric} width={3} /><Mark x={x} y={60}>{k === 0 ? '6 in' : '4.86 out'}</Mark><Note x={x} y={92} color={tone.lost}>{k === 0 ? '0.60 lost' : '0.54 lost'}</Note></g>)}<Note x={131} y={136}>6 kWh to spare</Note><Note x={269} y={136}>6 kWh needed,</Note><Note x={269} y={153}>so 1.14 is missing</Note>
  </>;
}

const sizes = { pv: [4, 6, 8, 10], battery: [0, 6, 12, 18] };
const missing = (pvKw, batteryKwh) => stationDispatch({ pvKw, batteryKwh, windKw: 4, converterKw: 4 }).unservedKwh;

function CandidateGrid() {
  return <>{sizes.pv.map((pv, i) => <Mark key={pv} x={130 + i * 74} y={18}>{`${pv} kW`}</Mark>)}{sizes.battery.map((kwh, j) => <g key={kwh}><Mark x={82} y={46 + j * 36} anchor="end">{`${kwh} kWh`}</Mark>{sizes.pv.map((pv, i) => { const gap = missing(pv, kwh); const ok = gap < 0.005; return <g key={pv}><rect x={96 + i * 74} y={26 + j * 36} width="68" height="30" rx="4" fill={ok ? tone.electric : tone.lost} fillOpacity={ok ? 0.34 : 0.14} stroke={ok ? tone.electric : tone.lost} strokeWidth="1.6" /><Mark x={130 + i * 74} y={46 + j * 36}>{ok ? 'none' : gap.toFixed(1)}</Mark></g>; })}</g>)}<Note x={200} y={186}>Missing energy (kWh) on the day with normal wind</Note></>;
}

export default {
  'usable-window': [178, UsableWindow], 'charge-taper': [212, ChargeTaper], 'empty-at-rates': [190, EmptyAtRates], 'meter-round-trip': [212, MeterRoundTrip],
  'heat-without-warming': [206, HeatWithoutWarming], 'three-mechanical': [190, ThreeMechanical], 'power-and-inventory': [184, PowerAndInventory], 'hydrogen-steps': [184, HydrogenSteps],
  'net-load': [208, NetLoad], 'forecast-misses': [194, ForecastMisses], 'shift-the-work': [170, ShiftTheWork],
  'station-island': [200, StationIsland], 'two-ledgers': [182, TwoLedgers], 'state-carry': [162, StateCarry], 'candidate-grid': [196, CandidateGrid],
};
