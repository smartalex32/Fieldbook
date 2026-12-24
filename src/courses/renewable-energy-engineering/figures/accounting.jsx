import React from 'react';
import {
  Arrow, Battery, Box, c, Column, Curve, FigurePlot, FlowBand, House, Mark, Note, PanelFace, Region, samples, tone, Wheel, Wire, Workshop,
} from './parts.jsx';

const load = [2, 2, 3, 4, 3, 4, 3, 2];
const hours = [[0, '00:00'], [6, '06:00'], [12, '12:00'], [18, '18:00'], [24, '24:00']];

function TwoLoads() {
  return <FigurePlot x={44} y={30} w={330} h={118} xDomain={[0, 10]} yDomain={[0, 5]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0, 2, 4]} xLabel="Hours" yLabel="Power (kW)">{(px, py) => <>
    <rect x={px(0.5)} y={py(4)} width={px(1) - px(0.5)} height={py(0) - py(4)} fill={tone.electric} fillOpacity=".4" stroke={tone.electric} strokeWidth="2" />
    <rect x={px(1.8)} y={py(0.5)} width={px(9.8) - px(1.8)} height={py(0) - py(0.5)} fill={tone.flow} fillOpacity=".4" stroke={tone.flow} strokeWidth="2" />
    <Mark x={px(1.25)} y={py(3.5)} anchor="start">4 kW for half an hour</Mark><Mark x={px(1.25)} y={py(3.5) + 18} anchor="start" color={tone.electric}>uses 2 kWh</Mark>
    <Mark x={px(5.8)} y={py(1.45)}>0.5 kW for 8 hours</Mark><Mark x={px(5.8)} y={py(0.75)} color={tone.flow}>uses 4 kWh</Mark>
  </>}</FigurePlot>;
}

function StationDay() {
  return <FigurePlot x={44} y={30} w={324} h={130} xDomain={[0, 24]} yDomain={[0, 5]} xTicks={hours} yTicks={[0, 2, 4]} yLabel="Mean load (kW)">{(px, py) => <>
    {load.map((kw, k) => <g key={k}><rect x={px(3 * k)} y={py(kw)} width={px(3) - px(0)} height={py(0) - py(kw)} fill={tone.electric} fillOpacity=".28" stroke={tone.electric} strokeWidth="1.6" /><Mark x={px(3 * k + 1.5)} y={py(kw / 2) + 5}>{kw * 3}</Mark></g>)}
    <Wire d={`M${px(0)} ${py(2.875)}H${px(24)}`} tone={tone.lost} dash="7 4" width={2.2} /><Mark x={px(12)} y={py(4.45)}>largest block: 4 kW</Mark>
  </>}</FigurePlot>;
}

function HiddenPeak() {
  const spikes = [[0, 3], [0.6, 3], [0.6, 3.6], [1.2, 3.6], [1.2, 7], [1.5, 7], [1.5, 3.8], [2.4, 3.8], [2.4, 4.6], [3, 4.6]];
  return <FigurePlot x={44} y={30} w={210} h={130} xDomain={[0, 3]} yDomain={[0, 8]} xTicks={[[0, '09:00'], [3, '12:00']]} yTicks={[0, 4, 8]} yLabel="Load (kW)">{(px, py) => <>
    <rect x={px(0)} y={py(4.02)} width={px(3) - px(0)} height={py(0) - py(4.02)} fill={tone.electric} fillOpacity=".2" stroke={tone.electric} strokeWidth="2" />
    <Curve points={spikes} px={px} py={py} tone={tone.lost} width={2.8} />
    <Mark x={px(3) + 12} y={py(7) + 5} anchor="start" color={tone.lost}>real peak: 7 kW</Mark><Mark x={px(3) + 12} y={py(4) - 2} anchor="start" color={tone.electric}>recorded mean:</Mark><Mark x={px(3) + 12} y={py(4) + 16} anchor="start" color={tone.electric}>4 kW</Mark>
  </>}</FigurePlot>;
}

function MeterBoundary() {
  return <>
    <Region x={10} y={26} w={250} h={146} label="plant" tone={tone.electric} />
    <PanelFace x={24} y={46} w={58} h={44} cols={3} rows={2} /><Mark x={53} y={108}>panels 10</Mark><Battery x={53} y={140} w={26} h={34} level={0.5} /><Mark x={74} y={145} anchor="start">battery</Mark>
    <FlowBand x1={88} y1={68} x2={196} y2={68} size={20} tone={tone.electric} /><Wheel x={158} y={128} r={15} color={tone.lost} /><Arrow x1={158} y1={80} x2={158} y2={110} color={tone.lost} width={2.4} /><Mark x={180} y={126} anchor="start">fans and</Mark><Mark x={180} y={142} anchor="start">heater 1</Mark>
    <FlowBand x1={204} y1={68} x2={318} y2={68} size={18} tone={tone.electric} /><rect x="242" y="50" width="36" height="36" rx="18" fill={c.plot} stroke={c.ink} strokeWidth="2" /><Mark x={260} y={73}>kWh</Mark>
    <Workshop x={354} y={92} w={58} /><Mark x={354} y={112}>gets 9</Mark><Note x={326} y={150}>The export meter</Note><Note x={326} y={167}>never sees the 1.</Note>
  </>;
}

function SteadyBalance() {
  return <>
    <rect x="140" y="34" width="110" height="92" rx="8" fill={c.plot} stroke={tone.world} strokeWidth="2.4" /><Mark x={195} y={76}>machine</Mark><Note x={195} y={94}>stores nothing</Note>
    <FlowBand x1={20} y1={80} x2={136} y2={80} size={50} tone={tone.heat} /><Mark x={72} y={85}>100 kW in</Mark>
    <FlowBand x1={254} y1={66} x2={384} y2={66} size={40} tone={tone.electric} /><Mark x={314} y={71}>80 kW useful</Mark>
    <FlowBand x1={195} y1={130} x2={195} y2={176} size={10} tone={tone.lost} /><Mark x={214} y={160} anchor="start">20 kW leaves as heat</Mark>
  </>;
}

function PlantChain() {
  return <>
    <Region x={104} y={22} w={196} h={118} label="plant boundary" anchor="middle" />
    <FlowBand x1={8} y1={76} x2={116} y2={76} size={60} tone={tone.heat} /><Mark x={52} y={72}>heat</Mark><Mark x={52} y={89}>100 kW</Mark>
    <Box x={118} y={44} w={62} h={64} lines={['engine', '35%']} tone={tone.world} size={13} /><FlowBand x1={182} y1={62} x2={232} y2={62} size={21} tone={tone.flow} /><Mark x={207} y={90}>shaft</Mark><Mark x={207} y={106}>35 kW</Mark>
    <Box x={234} y={44} w={58} h={64} lines={['gen.', '90%']} tone={tone.world} size={13} /><FlowBand x1={296} y1={62} x2={392} y2={62} size={19} tone={tone.electric} /><Mark x={340} y={67}>31.5 kW</Mark><Note x={346} y={42}>electricity</Note>
    <FlowBand x1={149} y1={110} x2={149} y2={186} size={39} tone={tone.lost} /><Mark x={149} y={160}>65</Mark><FlowBand x1={263} y1={110} x2={263} y2={186} size={3} tone={tone.lost} /><Mark x={276} y={160} anchor="start">3.5</Mark><Note x={210} y={206}>68.5 kW of heat leaves the plant</Note>
  </>;
}

function CarnotCurve() {
  return <FigurePlot x={48} y={30} w={326} h={130} xDomain={[300, 1200]} yDomain={[0, 100]} xTicks={[300, 600, 900, 1200]} yTicks={[[0, '0%'], [50, '50%'], [100, '100%']]} xLabel="Hot side (K), with the cold side at 300 K" yLabel="Best possible work share">{(px, py) => <>
    <path d={`M${px(300)} ${py(100)}H${px(1200)}V${py(75)}` + samples(t => 100 * (1 - 300 / t), 1200, 300, 60).map(([x, y]) => `L${px(x)} ${py(y)}`).join('') + 'Z'} fill={tone.lost} fillOpacity=".12" />
    <Curve points={samples(t => 100 * (1 - 300 / t), 300, 1200)} px={px} py={py} tone={tone.electric} width={3.2} />
    <circle cx={px(600)} cy={py(50)} r="5.5" fill={tone.electric} /><Mark x={px(600) + 8} y={py(50) + 20} anchor="start">600 K: 50%</Mark><Mark x={px(560)} y={py(84)} color={tone.lost}>no engine can work here</Mark>
  </>}</FigurePlot>;
}

function HeatPump() {
  return <>
    <Mark x={62} y={20}>outdoor air</Mark><rect x="12" y="30" width="100" height="96" rx="8" fill={tone.flow} fillOpacity=".12" stroke={tone.flow} strokeWidth="1.6" /><Note x={62} y={68}>cool, but</Note><Note x={62} y={85}>still has heat</Note>
    <FlowBand x1={114} y1={88} x2={172} y2={88} size={32} tone={tone.heat} /><Mark x={138} y={93}>8 kW</Mark><rect x="174" y="46" width="64" height="84" rx="8" fill={c.plot} stroke={tone.world} strokeWidth="2.4" /><Mark x={206} y={84}>heat</Mark><Mark x={206} y={101}>pump</Mark>
    <FlowBand x1={206} y1={176} x2={206} y2={134} size={16} tone={tone.electric} /><Mark x={224} y={166} anchor="start">4 kW of electricity</Mark>
    <FlowBand x1={240} y1={88} x2={322} y2={88} size={48} tone={tone.heat} /><Mark x={274} y={93}>12 kW</Mark><House x={356} y={120} w={48} /><Mark x={356} y={20}>warm room</Mark>
  </>;
}

function CapacityAvailability() {
  const bar = (y, share, color, title, text) => <g><Mark x={14} y={y - 8} anchor="start">{title}</Mark><rect x="14" y={y} width="372" height="26" rx="3" fill={c.plot} stroke={tone.world} strokeWidth="1.6" strokeDasharray="5 4" /><rect x="14" y={y} width={372 * share} height="26" rx="3" fill={color} fillOpacity=".38" /><Mark x={share > 0.5 ? 200 : 14 + 372 * share + 10} y={y + 18} anchor={share > 0.5 ? 'middle' : 'start'}>{text}</Mark></g>;
  return <>{bar(28, 0.95, tone.flow, 'Ready to run', '8,322 of 8,760 hours: 95%')}{bar(92, 0.25, tone.electric, 'Energy delivered', '2,190 of 8,760 MWh: 25%')}
    <Note x={200} y={146}>The dashed box is a 1 MW turbine at full power all year.</Note></>;
}

// The site is 100,000 m², so 316 m wide. The rotor is 56 m across.
function PowerDensity() {
  const scale = 140 / 316;
  return <>
    <rect x="14" y="14" width="140" height="140" rx="3" fill={tone.flow} fillOpacity=".16" stroke={tone.flow} strokeWidth="1.8" /><circle cx="84" cy="54" r={28 * scale} fill={tone.electric} fillOpacity=".5" stroke={tone.electric} strokeWidth="2" /><Wire d="M100 54H176" tone={c.muted} width={1.4} /><Wire d="M154 116H176" tone={c.muted} width={1.4} />
    <Mark x={184} y={42} anchor="start" color={tone.electric}>blade circle: 2,460 m²</Mark><Mark x={184} y={62} anchor="start">about 100 W on each m²</Mark><Mark x={184} y={108} anchor="start" color={tone.flow}>whole site: 100,000 m²</Mark><Mark x={184} y={128} anchor="start">2.5 W on each m²</Mark><Note x={200} y={178}>The same mean output of 250 kW, shared two ways</Note>
  </>;
}

function OrderMatters() {
  const row = (y, title, calm, note, color) => <g><Mark x={14} y={y - 9} anchor="start">{title}</Mark>{Array.from({ length: 12 }, (_, k) => <rect key={k} x={14 + k * 31} y={calm.includes(k) ? y + 30 : y} width="27" height={calm.includes(k) ? 4 : 34} rx="2" fill={calm.includes(k) ? tone.lost : tone.flow} fillOpacity={calm.includes(k) ? 0.9 : 0.36} />)}<Mark x={200} y={y + 54} color={color}>{note}</Mark></g>;
  return <>{row(30, 'Calm days scattered', [1, 4, 7, 10], 'longest gap: 1 day', c.ink)}{row(122, 'Calm days together', [4, 5, 6, 7], 'longest gap: 4 days', tone.lost)}</>;
}

function ShrinkingPotential() {
  const steps = [['all the wind over the region', 372], ['places that can be built on', 286], ['what turbines can capture', 206], ['worth the cost', 134], ['accepted', 76]];
  return <>{steps.map(([name, w], k) => <g key={name}><rect x={200 - w / 2} y={12 + k * 34} width={w} height="28" rx="4" fill={k === 4 ? tone.electric : tone.flow} fillOpacity={0.14 + k * 0.05} stroke={k === 4 ? tone.electric : tone.flow} strokeWidth="1.6" /><Mark x={200} y={31 + k * 34}>{name}</Mark></g>)}</>;
}

function EnergyReturn() {
  return <>
    <Column x={76} base={130} w={62} h={10} color={tone.lost} /><Mark x={76} y={150}>10 GWh</Mark><Note x={76} y={167}>to make and run it</Note>
    <Column x={214} base={130} w={62} h={100} color={tone.electric} /><Mark x={214} y={150}>100 GWh</Mark><Note x={214} y={167}>delivered over its life</Note>
    <Arrow x1={112} y1={118} x2={176} y2={84} color={tone.world} /><Mark x={264} y={74} anchor="start">100 ÷ 10 = 10</Mark><Note x={264} y={94} anchor="start">The EROI is 10.</Note>
  </>;
}

export default {
  'two-loads': [192, TwoLoads], 'energy-power': [190, StationDay], 'hidden-peak': [188, HiddenPeak], 'meter-boundary': [184, MeterBoundary],
  'steady-balance': [186, SteadyBalance], 'conversion-limits': [214, PlantChain], 'carnot-curve': [204, CarnotCurve], 'heat-pump-flows': [184, HeatPump],
  'capacity-availability': [156, CapacityAvailability], 'order-matters': [186, OrderMatters], 'power-density': [188, PowerDensity], 'shrinking-potential': [184, ShrinkingPotential], 'energy-return': [178, EnergyReturn],
};
