import React from 'react';
import { Arrow, c, Cloud, Column, Curve, Dimension, FigurePlot, Flow, FlowBand, Mark, Note, Person, samples, Sun, tone, Wire, Workshop } from './parts.jsx';

function SlopeBreeze() {
  return <>
    <Sun x={52} y={36} r={14} /><path d="M8 176L150 176Q168 176 184 160L286 60Q300 48 314 62L392 150V196H8Z" fill={tone.land} fillOpacity=".24" stroke={tone.land} strokeWidth="1.8" /><path d="M184 160L286 60" stroke={tone.heat} strokeWidth="5" /><Wire d="M80 48L212 118M76 62L188 142" tone={c.warning} dash="6 5" width={2} />
    <Arrow x1={170} y1={136} x2={250} y2={58} color={tone.heat} width={3.4} /><Mark x={246} y={36} color={tone.heat}>warm air rises</Mark><Arrow x1={60} y1={156} x2={146} y2={156} color={tone.water} width={3.4} /><Mark x={24} y={142} anchor="start" color={tone.water}>cooler air moves in</Mark><Mark x={342} y={138}>shade</Mark><Mark x={262} y={134}>sunny slope</Mark>
  </>;
}

function TwoClocks() {
  const bars = [3, 9, 17, 23, 20, 14, 8, 4, 2];
  return <>
    <FigurePlot x={44} y={56} w={138} h={98} xDomain={[0, 24]} yDomain={[0, 6]} xTicks={[0, 12, 24]} yTicks={[0, 3, 6]} xLabel="Hour tomorrow" yLabel="Rain (mm/h)">{(px, py) => <Curve points={samples(h => 5 * Math.exp(-(((h - 15) / 3) ** 2)), 0, 24)} px={px} py={py} tone={tone.water} width={3} />}</FigurePlot>
    <FigurePlot x={244} y={56} w={138} h={98} xDomain={[0, 90]} yDomain={[0, 26]} xTicks={[0, 45, 90]} yTicks={[0, 10, 20]} xLabel="Wettest day (mm)" yLabel="Years">{(px, py) => bars.map((v, k) => <Column key={k} x={px(k * 10 + 5)} base={py(0)} w={13} h={py(0) - py(v)} color={tone.store} />)}</FigurePlot>
    <Mark x={113} y={16}>weather: one day</Mark><Mark x={313} y={16}>climate: 100 years</Mark>
  </>;
}

function AirColumn() {
  return <>
    {Array.from({ length: 9 }, (_, k) => { const y = 24 + k * 16; return <rect key={k} x="40" y={y} width="84" height="16" fill={tone.water} fillOpacity={0.06 + k * 0.045} />; })}<rect x="40" y="24" width="84" height="144" fill="none" stroke={tone.water} strokeWidth="1.6" strokeDasharray="5 4" /><Mark x={82} y={16}>one column of air</Mark><Wire d="M8 168H392" />
    <path d="M190 168L300 72L392 140V168Z" fill={tone.land} fillOpacity=".25" stroke={tone.land} strokeWidth="1.8" /><Person x={300} ground={72} scale={0.5} /><Person x={164} ground={168} scale={0.5} /><Wire d="M124 72H292" tone={c.muted} dash="5 4" /><Arrow x1={82} y1={44} x2={82} y2={70} color={c.ink} width={3} /><Mark x={136} y={64} anchor="start">less air above</Mark><Arrow x1={82} y1={96} x2={82} y2={164} color={c.ink} width={6} /><Mark x={136} y={106} anchor="start">more above:</Mark><Mark x={136} y={123} anchor="start">higher pressure</Mark>
  </>;
}

function FluxOnASquare() {
  return <>
    <path d="M110 126L200 98L290 126L200 154Z" fill={tone.land} fillOpacity=".3" stroke={tone.land} strokeWidth="2" /><Mark x={200} y={130}>1 m²</Mark><Arrow x1={150} y1={28} x2={170} y2={100} color={c.warning} width={6} /><Mark x={142} y={56} anchor="end">240 joules in</Mark><Mark x={142} y={73} anchor="end">each second</Mark><Arrow x1={232} y1={100} x2={252} y2={28} color={tone.heat} width={5.6} /><Mark x={258} y={56} anchor="start">238 joules out</Mark><Mark x={258} y={73} anchor="start">each second</Mark><Mark x={200} y={178}>240 − 238 = 2 W/m² stays and warms the square</Mark>
  </>;
}

function TopOfAtmosphere() {
  return <>
    <path d="M8 190Q200 128 392 190V210H8Z" fill={tone.water} fillOpacity=".35" stroke={tone.water} strokeWidth="1.8" /><path d="M8 82Q200 24 392 82" fill="none" stroke={c.ink} strokeWidth="2" strokeDasharray="7 5" /><Note x={388} y={106} anchor="end">top of the air</Note><Cloud x={196} y={106} scale={0.9} />
    <FlowBand x1={74} y1={10} x2={104} y2={150} size={34} tone={c.warning} /><FlowBand x1={172} y1={92} x2={184} y2={10} size={10} tone={c.warning} /><FlowBand x1={286} y1={150} x2={304} y2={10} size={23.8} tone={tone.heat} />
    <Mark x={114} y={146} anchor="start">340 from the Sun</Mark><Mark x={196} y={32} anchor="start">100 reflected</Mark><Mark x={310} y={138} anchor="start">238 as heat</Mark><Mark x={200} y={188}>340 − 100 − 238 = 2 W/m² gained</Mark>
  </>;
}

function PressureWithHeight() {
  return <><FigurePlot x={52} y={32} w={146} h={122} xDomain={[0, 1050]} yDomain={[0, 12]} xTicks={[0, 500, 1000]} yTicks={[0, 4, 8, 12]} xLabel="Pressure (hPa)" yLabel="Height (km)">{(px, py) => <Curve points={samples(z => z, 0, 12).map(([z]) => [1013 * Math.exp(-z / 8), z])} px={px} py={py} tone={tone.water} width={3} />}</FigurePlot>
    <path d="M250 154H378M250 44H378" stroke={c.axis} strokeWidth="2" /><rect x="270" y="44" width="88" height="110" fill={tone.water} fillOpacity=".18" /><Dimension x1={262} y1={44} x2={262} y2={154} /><Mark x={314} y={92}>20 m</Mark><Mark x={314} y={109}>of air</Mark><Mark x={314} y={34}>235 Pa lower</Mark><Mark x={314} y={174}>at the bottom</Mark></>;
}

function TemperatureLayers() {
  const t = [[15, 0], [-56, 11], [-56, 20], [-44, 32], [-2, 47]];
  return <FigurePlot x={52} y={32} w={318} h={132} xDomain={[-70, 30]} yDomain={[0, 50]} xTicks={[[-60, '−60'], [-30, '−30'], 0, [30, '30']]} yTicks={[0, 11, 30, 50]} xLabel="Temperature (°C)" yLabel="Height (km)">{(px, py) => <>
    <rect x={px(-70)} y={py(11)} width={px(30) - px(-70)} height={py(0) - py(11)} fill={tone.water} fillOpacity=".18" /><Curve points={t} px={px} py={py} tone={tone.heat} width={3.4} /><Mark x={px(-69)} y={py(1.4)} anchor="start">troposphere: weather</Mark><Mark x={px(-39)} y={py(26)} anchor="start">ozone takes in</Mark><Mark x={px(-39)} y={py(26) + 17} anchor="start">ultraviolet light</Mark><Mark x={px(29)} y={py(38)} anchor="end">stratosphere</Mark>
  </>}</FigurePlot>;
}

function EmissionHeight() {
  // Gas gets thinner with height and goes on past the dashed line.
  const side = (x, title, note, y, amount, w) => <g transform={`translate(${x} 0)`}><Mark x={92} y={18}>{title}</Mark><Note x={92} y={36}>{note}</Note><rect x="16" y="46" width="152" height="130" fill={tone.heat} fillOpacity=".08" />{Array.from({ length: amount }, (_, k) => ({ x: 24 + ((k * 0.755) % 1) * 136, y: 170 + 48 * Math.log(1 - ((k * 0.57) % 1) * 0.92) })).map((d, k) => <circle key={k} cx={d.x} cy={d.y} r="2.6" fill={tone.load} fillOpacity=".7" />)}<Wire d={`M16 ${y}H168`} tone={c.ink} dash="6 4" /><Arrow x1={92} y1={y} x2={92} y2={y - 38} color={tone.heat} width={w} /><Wire d="M10 176H174" tone={tone.land} width={3} /></g>;
  return <>{side(6, 'less gas', 'warmer: more heat', 118, 22, 7)}{side(208, 'more gas', 'colder: less heat', 92, 44, 5)}<Note x={200} y={198}>Heat leaves for space from around the dashed height.</Note></>;
}

function TurningWind() {
  const angle = Array.from({ length: 30 }, (_, k) => k / 29);
  const side = (x, title, curved) => <g transform={`translate(${x} 0)`}><Mark x={92} y={18}>{title}</Mark><circle cx="92" cy="98" r="64" fill={tone.life} fillOpacity=".12" stroke={tone.life} strokeWidth="1.8" /><circle cx="92" cy="98" r="3.5" fill={c.ink} />{curved ? <><path d={'M' + angle.map(s => { const r = s * 58; const a = -Math.PI / 2 + s * 1; return `${92 + r * Math.cos(a)} ${98 + r * Math.sin(a)}`; }).join('L')} fill="none" stroke={tone.water} strokeWidth="3.4" /><Arrow x1={128} y1={63} x2={148} y2={69} color={tone.water} width={3.4} /></> : <><Arrow x1={92} y1={98} x2={92} y2={40} color={tone.water} width={3.4} /><path d="M40 148A72 72 0 0 0 100 170" fill="none" stroke={c.muted} strokeWidth="2.4" /><Arrow x1={92} y1={170} x2={104} y2={170} color={c.muted} width={2.4} /></>}</g>;
  return <>{side(6, 'watched from space', false)}{side(208, 'watched from the ground', true)}<Note x={98} y={194}>The ground turns below.</Note><Note x={300} y={194}>The wind seems to bend.</Note></>;
}

function DayAndNight() {
  const side = (x, night) => <g transform={`translate(${x} 0)`}><rect x="6" y="28" width="178" height="126" fill={night ? tone.store : c.warning} fillOpacity=".08" /><rect x="6" y={night ? 122 : 46} width="178" height={night ? 32 : 108} fill={tone.load} fillOpacity={night ? 0.42 : 0.14} /><Wire d={`M6 ${night ? 122 : 46}H184`} dash="6 4" tone={c.ink} /><path d="M24 154V130H38V154Z" fill={tone.world} /><Mark x={95} y={18}>{night ? 'night: a lid' : 'day: deep mixing'}</Mark>{night ? <><Mark x={104} y={86}>warmer air above</Mark><Mark x={112} y={143}>cool, crowded air</Mark></> : <>{[66, 104, 142].map((px, k) => <path key={px} d={`M${px} 136c-16 -20 16 -34 0 -60`} fill="none" stroke={tone.heat} strokeWidth="2.4" strokeDasharray={k === 1 ? '5 4' : undefined} />)}<Mark x={104} y={66}>stirred by warm ground</Mark></>}<Wire d="M2 154H188" /></g>;
  return <>{side(6, false)}{side(204, true)}<Note x={200} y={176}>The same smoke in less air is more concentrated.</Note></>;
}

function CarryAndSpread() {
  const blob = (x, y, rx, ry, o) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={tone.load} fillOpacity={o} />;
  return <><Mark x={10} y={50} anchor="start">wind only</Mark>{blob(120, 46, 12, 12, 0.7)}{blob(340, 46, 12, 12, 0.7)}<Flow x1={142} y1={46} x2={318} y2={46} width={3} /><Mark x={10} y={106} anchor="start">mixing only</Mark>{blob(120, 102, 12, 12, 0.7)}{blob(120, 102, 30, 24, 0.24)}<Note x={166} y={107} anchor="start">same place, thinner</Note><Mark x={10} y={166} anchor="start">both</Mark>{blob(120, 162, 12, 12, 0.7)}<Flow x1={142} y1={162} x2={296} y2={162} width={3} />{blob(340, 162, 34, 26, 0.24)}</>;
}

function VentilatedBox() {
  return <>
    <path d="M70 66L112 40H340L298 66ZM298 66L340 40V120L298 146ZM70 66H298V146H70Z" fill={tone.load} fillOpacity=".14" stroke={c.axis} strokeWidth="1.8" /><Workshop x={170} y={146} w={40} tone={tone.world} /><Arrow x1={170} y1={120} x2={170} y2={92} color={tone.load} width={3.4} /><Mark x={182} y={96} anchor="start">2 g each second</Mark>{[84, 108, 132].map(y => <Flow key={y} x1={8} y1={y} x2={62} y2={y} width={3} />)}<Mark x={8} y={68} anchor="start">2 m/s</Mark><Arrow x1={322} y1={100} x2={388} y2={100} color={tone.load} width={3.4} /><Mark x={346} y={88} anchor="start">50 µg</Mark><Note x={346} y={120} anchor="start">per m³</Note>
    <Mark x={60} y={164} anchor="start">box: 200 m wide and 100 m deep</Mark><Note x={200} y={186}>40,000 m³ of clean air passes through each second.</Note>
  </>;
}

function ForecastSpread() {
  const member = k => d => 12 + 3 * Math.sin(d * 1.1) + (k - 3) * 0.055 * d ** 1.75 * Math.cos(k * 1.7 + d * 0.5);
  return <FigurePlot x={46} y={32} w={326} h={130} xDomain={[0, 10]} yDomain={[0, 26]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0, 10, 20]} xLabel="Days ahead" yLabel="Temperature (°C)">{(px, py) => <>{Array.from({ length: 7 }, (_, k) => <Curve key={k} points={samples(d => member(k)(d), 0, 10)} px={px} py={py} tone={k === 3 ? c.ink : tone.water} width={k === 3 ? 2.8 : 1.6} />)}<Mark x={px(1.6)} y={py(21)}>runs agree</Mark><Mark x={px(6.1)} y={py(24)}>runs drift apart</Mark></>}</FigurePlot>;
}

function GridInGrid() {
  const ridge = 'M10 150L60 118L96 58L132 104L168 72L192 150Z';
  return <><g><path d={ridge} fill={tone.land} fillOpacity=".22" stroke={tone.land} strokeWidth="1.8" /><rect x="10" y="108" width="182" height="42" fill={tone.water} fillOpacity=".25" stroke={tone.water} strokeWidth="2" /><Mark x={101} y={134}>one flat step</Mark><Mark x={101} y={24}>global grid: 100 km</Mark></g><g transform="translate(198 0)"><path d={ridge} fill={tone.land} fillOpacity=".22" stroke={tone.land} strokeWidth="1.8" />{[8, 22, 40, 66, 84, 62, 52, 70, 62, 22].map((h, k) => <rect key={k} x={10 + k * 18.2} y={150 - h} width="18.2" height={h} fill={tone.water} fillOpacity=".25" stroke={tone.water} strokeWidth="1.4" />)}<Mark x={101} y={24}>regional grid: 10 km</Mark></g><Note x={200} y={176}>The fine grid takes its edge values from the coarse one.</Note></>;
}

function ScenarioFan() {
  const base = (slope, seed) => y => slope * y + 0.17 * Math.sin(y * 0.37 + seed * 5) + 0.12 * Math.sin(y * 0.83 + seed * 9) + 0.09 * Math.sin(y * 1.7 + seed * 3);
  return <FigurePlot x={46} y={32} w={250} h={130} xDomain={[0, 60]} yDomain={[-0.5, 4]} xTicks={[0, 20, 40, 60]} yTicks={[0, 2, 4]} xLabel="Years from now" yLabel="Warming (K)">{(px, py) => <>{[[0.014, tone.water, '1'], [0.052, tone.heat, '2']].map(([slope, color, key]) => <g key={key}>{[0.4, 2.1, 4].map((seed, k) => <Curve key={seed} points={samples(base(slope * (0.88 + k * 0.12), seed), 0, 60, 120)} px={px} py={py} tone={color} width={1.7} />)}</g>)}<Mark x={px(60) + 8} y={py(3.1)} anchor="start" color={tone.heat}>path with</Mark><Mark x={px(60) + 8} y={py(3.1) + 17} anchor="start" color={tone.heat}>high emissions</Mark><Mark x={px(60) + 8} y={py(0.9)} anchor="start" color={tone.water}>path with</Mark><Mark x={px(60) + 8} y={py(0.9) + 17} anchor="start" color={tone.water}>low emissions</Mark><Mark x={px(2)} y={py(2.7)} anchor="start">thin lines: single runs</Mark></>}</FigurePlot>;
}

export default {
  'slope-breeze': [204, SlopeBreeze], 'two-clocks': [202, TwoClocks], 'air-column': [178, AirColumn], 'flux-on-a-square': [188, FluxOnASquare],
  'air-pressure-and-energy': [214, TopOfAtmosphere], 'pressure-with-height': [200, PressureWithHeight], 'temperature-layers': [210, TemperatureLayers], 'emission-height': [210, EmissionHeight],
  'turning-wind': [204, TurningWind], 'day-and-night-mixing': [186, DayAndNight], 'carry-and-spread': [196, CarryAndSpread], 'ventilated-box': [196, VentilatedBox],
  'forecast-spread': [208, ForecastSpread], 'grid-in-grid': [186, GridInGrid], 'scenario-fan': [208, ScenarioFan],
};
