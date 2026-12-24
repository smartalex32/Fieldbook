import React from 'react';
import { c, Column, Cross, Curve, FigurePlot, Fish, Flow, Mark, Note, Person, samples, tone, Water, Wire } from './parts.jsx';

function LoadStores() {
  return <><path d="M8 78L130 92L176 136H308L336 108L392 104V186H8Z" fill={tone.land} fillOpacity=".22" stroke={tone.land} strokeWidth="1.8" /><path d="M158 118H326L308 136H176Z" fill={tone.water} fillOpacity=".4" /><rect x="176" y="136" width="132" height="16" fill={tone.store} fillOpacity=".4" />
    <Mark x={50} y={66}>field</Mark><Flow x1={80} y1={80} x2={152} y2={110} color={tone.load} width={3.2} /><Mark x={130} y={82} anchor="start">runoff</Mark><Flow x1={26} y1={52} x2={62} y2={22} color={tone.load} width={2.4} dash="5 4" /><Mark x={70} y={24} anchor="start">dust</Mark><Flow x1={236} y1={26} x2={250} y2={108} color={tone.load} width={2.4} dash="5 4" /><Mark x={256} y={56} anchor="start">falls from the air</Mark>
    <Flow x1={214} y1={122} x2={214} y2={144} color={tone.load} width={2.6} /><Flow x1={272} y1={146} x2={272} y2={122} color={tone.load} width={2.6} /><Mark x={204} y={170}>settles</Mark><Mark x={284} y={170}>stirred up</Mark><Flow x1={334} y1={96} x2={388} y2={92} color={tone.load} width={3.2} /><Mark x={392} y={80} anchor="end">downstream</Mark></>;
}

function ThinAndStrong() {
  const side = (x, title, w, dots, note, load) => <g transform={`translate(${x} 0)`}><Mark x={92} y={18}>{title}</Mark><rect x="6" y={80 - w / 2} width="172" height={w} fill={tone.water} fillOpacity=".25" stroke={tone.water} strokeWidth="1.6" />{Array.from({ length: dots }, (_, k) => <circle key={k} cx={14 + ((k + 0.5) / dots) * 156} cy={80 + (((k * 0.57 + 0.2) % 1) - 0.5) * (w - 9)} r="3.2" fill={tone.load} />)}<Mark x={92} y={142}>{note}</Mark><Mark x={92} y={160} color={tone.load}>{load}</Mark></g>;
  return <>{side(6, 'trickle', 18, 12, '20 mg/L × 0.01 m³/s', '0.2 g each second')}{side(208, 'river', 92, 30, '2 mg/L × 1 m³/s', '2 g each second')}<Note x={200} y={186}>The weaker water carries ten times more.</Note></>;
}

function LoadProduct() {
  return <FigurePlot x={58} y={32} w={210} h={124} xDomain={[0, 0.5]} yDomain={[0, 4]} xTicks={[0, 0.25, 0.5]} yTicks={[0, 2, 4]} xLabel="Flow (m³/s)" yLabel="Concentration (g/m³)">{(px, py) => <><rect x={px(0)} y={py(2)} width={px(0.25) - px(0)} height={py(0) - py(2)} fill={tone.load} fillOpacity=".3" stroke={tone.load} strokeWidth="2" /><Mark x={px(0.125)} y={py(1) - 3}>area: 0.5 g</Mark><Mark x={px(0.125)} y={py(1) + 14}>each second</Mark><Mark x={px(0.5) + 14} y={py(3)} anchor="start">2 mg/L is</Mark><Mark x={px(0.5) + 14} y={py(3) + 17} anchor="start">2 g/m³.</Mark><Mark x={px(0.5) + 14} y={py(1.3)} anchor="start">In one hour:</Mark><Mark x={px(0.5) + 14} y={py(1.3) + 17} anchor="start">1.8 kg</Mark></>}</FigurePlot>;
}

function MixedChamber() {
  return <><rect x="122" y="40" width="156" height="102" rx="4" fill={tone.water} fillOpacity=".26" stroke={c.axis} strokeWidth="2.4" />{Array.from({ length: 22 }, (_, k) => <circle key={k} cx={132 + ((k * 0.755) % 1) * 136} cy={50 + ((k * 0.57) % 1) * 82} r="3" fill={tone.load} fillOpacity=".7" />)}<Mark x={200} y={96}>+0.2 kg</Mark><Flow x1={24} y1={62} x2={116} y2={62} color={tone.load} width={5} /><Mark x={60} y={50}>in 2.4 kg</Mark><Flow x1={284} y1={62} x2={376} y2={62} color={tone.load} width={4} /><Mark x={334} y={50}>out 1.8 kg</Mark><Flow x1={200} y1={128} x2={200} y2={172} color={tone.load} width={2.6} /><Mark x={210} y={166} anchor="start">settled 0.4 kg</Mark><Note x={326} y={84}>same strength</Note><Note x={326} y={101}>as inside</Note><Note x={62} y={84}>its own</Note><Note x={62} y={101}>strength</Note></>;
}

function AirWaterSoil() {
  const cube = (x, color, name, unit, note) => <g><path d={`M${x - 36} 66L${x} 50L${x + 36} 66V110L${x} 126L${x - 36} 110Z`} fill={color} fillOpacity=".24" stroke={color} strokeWidth="1.8" /><path d={`M${x - 36} 66L${x} 82L${x + 36} 66M${x} 82V126`} fill="none" stroke={color} strokeWidth="1.6" />{[[-20, 88], [12, 98], [22, 82]].map(([dx, y]) => <circle key={dx} cx={x + dx} cy={y} r="3.4" fill={tone.load} />)}<Mark x={x} y={32}>{name}</Mark><Mark x={x} y={148}>{unit}</Mark><Note x={x} y={166}>{note}</Note></g>;
  return <>{cube(66, tone.water, 'water', 'mg per litre', 'per volume')}{cube(200, tone.world, 'air', 'µg per m³', 'per volume')}{cube(334, tone.land, 'soil', 'mg per kg', 'per dry mass')}</>;
}

function DriftAndSpread() {
  const g = (x, m, s, a) => a * Math.exp(-(((x - m) / s) ** 2) / 2);
  const row = (y, title, m, s, a) => <g><Wire d={`M100 ${y}H390`} /><path d={'M' + samples(x => g(x, 170, 9, 34), 100, 230, 60).map(([x, v]) => `${x} ${y - v}`).join('L') + 'Z'} fill={tone.world} fillOpacity=".34" /><path d={'M' + samples(x => g(x, m, s, a), 100, 390, 120).map(([x, v]) => `${x} ${y - v}`).join('L') + 'Z'} fill={tone.load} fillOpacity=".34" stroke={tone.load} strokeWidth="2" /><Mark x={8} y={y - 10} anchor="start">{title}</Mark></g>;
  return <>{row(58, 'current', 310, 9, 34)}{row(116, 'mixing', 170, 22, 13.9)}{row(174, 'both', 310, 22, 13.9)}<Note x={245} y={196}>Grey: start. Red: later. The areas are equal.</Note></>;
}

function Breakthrough() {
  const curve = (s, k) => t => k * 3.6 / s * Math.exp(-(((t - 6) / s) ** 2) / 2);
  return <><FigurePlot x={46} y={34} w={326} h={124} xDomain={[0, 14]} yDomain={[0, 4.4]} xTicks={[0, 3, 6, 9, 12]} yTicks={[0, 2, 4]} xLabel="Hours after the spill" yLabel="Concentration at the bridge (mg/L)">{(px, py) => <><Curve points={samples(curve(0.9, 1), 0, 14, 140)} px={px} py={py} tone={tone.world} width={2.6} dash="6 4" /><Curve points={samples(curve(1.9, 1), 0, 14, 140)} px={px} py={py} tone={tone.load} width={3} /><Curve points={samples(curve(1.9, 0.5), 0, 14, 140)} px={px} py={py} tone={tone.store} width={3} dash="3 4" /><Mark x={px(7.2)} y={py(3.6)} anchor="start">little mixing: sharp</Mark><Mark x={px(8.2)} y={py(1.75)} anchor="start" color={tone.load}>more mixing: wide</Mark><Mark x={px(9.7)} y={py(0.95)} anchor="start" color={tone.store}>and decay: smaller</Mark></>}</FigurePlot></>;
}

function OneFace() {
  return <><rect x="60" y="40" width="136" height="84" fill={tone.water} fillOpacity=".22" stroke={tone.water} strokeWidth="2" /><rect x="204" y="40" width="136" height="84" fill={tone.water} fillOpacity=".22" stroke={tone.water} strokeWidth="2" /><Mark x={106} y={28}>cell 4</Mark><Mark x={294} y={28}>cell 5</Mark><Flow x1={156} y1={82} x2={244} y2={82} color={tone.load} width={5} /><Mark x={200} y={24}>0.05 kg</Mark><Mark x={106} y={104}>−0.05</Mark><Mark x={294} y={104}>+0.05</Mark><Wire d="M200 34V134" tone={c.ink} width={3} /><Mark x={200} y={152}>one shared face</Mark><Note x={200} y={172}>What one cell loses, the next cell gains.</Note></>;
}

function HalfLife() {
  return <FigurePlot x={46} y={32} w={328} h={128} xDomain={[0, 4]} yDomain={[0, 1.1]} xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 0.5, 1]} xLabel="Half-lives that have passed" yLabel="Share left">{(px, py) => <><Curve points={samples(t => 2 ** -t, 0, 4)} px={px} py={py} tone={tone.load} width={3} />{[0, 1, 2, 3].map(t => <g key={t}><Column x={px(t) + 9} base={py(0)} w={18} h={py(0) - py(2 ** -t)} color={tone.load} /><Mark x={px(t) + 24} y={py(2 ** -t) + (t === 0 ? 4 : -2)} anchor="start">{['all', 'half', 'a quarter', 'an eighth'][t]}</Mark></g>)}</>}</FigurePlot>;
}

function FilteredBottle() {
  const bottle = (x, dots, grains, name) => <g><path d={`M${x - 14} 28V46Q${x - 32} 56 ${x - 32} 72V142H${x + 32}V72Q${x + 32} 56 ${x + 14} 46V28Z`} fill={c.plot} stroke={c.axis} strokeWidth="2.2" /><rect x={x - 30} y="76" width="60" height="64" fill={tone.water} fillOpacity=".25" />{dots && Array.from({ length: 10 }, (_, k) => <circle key={k} cx={x - 24 + ((k * 0.755) % 1) * 48} cy={82 + ((k * 0.57) % 1) * 52} r="2.4" fill={tone.load} />)}{grains && Array.from({ length: 7 }, (_, k) => <path key={k} d={`M${x - 22 + ((k * 0.755 + 0.3) % 1) * 40} ${86 + ((k * 0.57 + 0.4) % 1) * 46}l6 -3l5 4l-3 6l-7 -1Z`} fill={tone.land} stroke={tone.load} strokeWidth="1.4" />)}<Mark x={x} y={162}>{name}</Mark></g>;
  return <>{bottle(56, true, true, 'total')}<Mark x={122} y={106}>=</Mark>{bottle(188, true, false, 'dissolved')}<Mark x={262} y={106}>+</Mark>{bottle(336, false, true, 'on particles')}<Note x={188} y={180}>passes a fine filter</Note><Note x={336} y={180}>stays on it</Note></>;
}

function WaterAndBed() {
  return <><rect x="80" y="34" width="240" height="68" fill={tone.water} fillOpacity=".28" stroke={tone.water} strokeWidth="1.8" /><rect x="80" y="110" width="240" height="50" fill={tone.land} fillOpacity=".34" stroke={tone.land} strokeWidth="1.8" /><Mark x={200} y={54}>water: +2 kg</Mark><Mark x={200} y={150}>bed: +2 kg</Mark><Flow x1={8} y1={66} x2={74} y2={66} color={tone.load} width={5} /><Mark x={40} y={54}>6 in</Mark><Flow x1={326} y1={66} x2={392} y2={66} color={tone.load} width={2.8} /><Mark x={358} y={54}>2 out</Mark><Flow x1={140} y1={78} x2={140} y2={132} color={tone.load} width={3.8} /><Mark x={130} y={94} anchor="end">3 settle</Mark><Flow x1={262} y1={132} x2={262} y2={78} color={tone.load} width={2.2} /><Mark x={272} y={94} anchor="start">1 lifted</Mark><Note x={200} y={182}>Together: 6 − 2 = 4 kg more in the wetland</Note></>;
}

function OxygenDay() {
  // Lowest at hour 6 and highest at hour 16.
  const o = h => 8 - 2.4 * Math.cos(Math.PI * (h >= 6 && h <= 16 ? (h - 6) / 10 : 1 + ((h + 8) % 24) / 14));
  return <FigurePlot x={46} y={32} w={328} h={128} xDomain={[0, 24]} yDomain={[0, 12]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 4, 8, 12]} xLabel="Hour of the day" yLabel="Oxygen in the water (mg/L)">{(px, py) => <>{[[0, 6], [18, 24]].map(([a, b]) => <rect key={a} x={px(a)} y={py(12)} width={px(b) - px(a)} height={py(0) - py(12)} fill={tone.store} fillOpacity=".14" />)}<Curve points={samples(o, 0, 24)} px={px} py={py} tone={tone.water} width={3.2} /><circle cx={px(6)} cy={py(5.6)} r="5" fill={tone.load} /><Mark x={px(6)} y={py(3.2)}>lowest near dawn</Mark><Mark x={px(15)} y={py(6.4)}>plants add oxygen</Mark><Mark x={px(15)} y={py(6.4) + 17}>in daylight</Mark><Fish x={px(20.6)} y={py(2)} scale={0.9} /></>}</FigurePlot>;
}

function SourcePathContact() {
  return <><rect x="14" y="58" width="58" height="46" rx="4" fill={tone.load} fillOpacity=".3" stroke={tone.load} strokeWidth="2" /><Mark x={43} y={86}>source</Mark><Flow x1={78} y1={82} x2={132} y2={82} color={tone.load} width={3.4} /><Water x={138} y={70} w={92} h={34} /><Mark x={184} y={94}>pathway</Mark><Flow x1={236} y1={82} x2={290} y2={82} color={tone.load} width={3.4} /><Person x={324} ground={110} scale={1.05} /><Mark x={324} y={46}>receptor</Mark><Mark x={43} y={132}>old deposit</Mark><Mark x={184} y={132}>creek water</Mark><Mark x={324} y={132}>wades and touches</Mark><Cross x={105} y={82} size={9} /><Note x={200} y={166}>Break any link and the contact stops.</Note></>;
}

function ThreeRemedies() {
  const cell = (x, kind, title, note) => <g transform={`translate(${x} 0)`}><Mark x={62} y={18}>{title}</Mark><rect x="6" y="30" width="112" height="46" fill={tone.water} fillOpacity=".25" /><rect x="6" y="76" width="112" height="64" fill={tone.land} fillOpacity=".25" />{kind !== 'dig' && <ellipse cx="62" cy={kind === 'cap' ? 104 : 116} rx="36" ry="13" fill={tone.load} fillOpacity=".5" />}{kind === 'cap' && <path d="M12 86Q62 66 112 86V94Q62 74 12 94Z" fill={tone.world} fillOpacity=".9" />}{kind === 'dig' && <><path d="M22 76Q62 126 102 76Z" fill={c.plot} stroke={tone.land} strokeDasharray="4 3" /><path d="M22 76Q62 126 102 76Z" fill={tone.water} fillOpacity=".25" /><Flow x1={62} y1={92} x2={62} y2={36} color={tone.load} width={3.4} /></>}{kind === 'bury' && [82, 90, 98].map(y => <Wire key={y} d={`M10 ${y}H114`} tone={tone.land} width={2} />)}<Note x={62} y={158}>{note}</Note></g>;
  return <>{cell(2, 'cap', 'cover it', 'still there')}{cell(138, 'dig', 'take it away', 'goes elsewhere')}{cell(274, 'bury', 'let mud bury it', 'slow: keep checking')}</>;
}

function CapInFlood() {
  const side = (x, flood) => <g transform={`translate(${x} 0)`}><Mark x={92} y={18}>{flood ? 'in a flood' : 'most days'}</Mark><rect x="6" y={flood ? 28 : 52} width="172" height={flood ? 66 : 42} fill={tone.water} fillOpacity=".26" /><rect x="6" y="94" width="172" height="50" fill={tone.land} fillOpacity=".25" /><ellipse cx="92" cy="118" rx="56" ry="14" fill={tone.load} fillOpacity=".5" />{flood ? <><path d="M10 94H66V102H10ZM130 94H174V102H130Z" fill={tone.world} /><Flow x1={78} y1={106} x2={128} y2={62} color={tone.load} width={3} /><Flow x1={14} y1={48} x2={104} y2={48} width={4.6} /></> : <><path d="M10 94H174V102H10Z" fill={tone.world} /><Flow x1={50} y1={74} x2={92} y2={74} width={2.2} /></>}<Note x={92} y={164}>{flood ? 'fast water can break it' : 'the cover holds'}</Note></g>;
  return <>{side(6, false)}{side(208, true)}</>;
}

export default {
  'where-did-the-load-go': [198, LoadStores], 'thin-and-strong': [196, ThinAndStrong], 'load-product': [202, LoadProduct], 'mixed-chamber': [184, MixedChamber], 'air-water-soil': [176, AirWaterSoil],
  'drift-and-spread': [206, DriftAndSpread], 'breakthrough': [204, Breakthrough], 'one-face': [182, OneFace], 'half-life': [206, HalfLife],
  'filtered-bottle': [190, FilteredBottle], 'water-and-bed': [192, WaterAndBed], 'oxygen-day': [206, OxygenDay],
  'source-path-contact': [176, SourcePathContact], 'three-remedies': [168, ThreeRemedies], 'cap-in-flood': [174, CapInFlood],
};
