import React from 'react';
import { Arrow, Box, c, Column, Curve, Dimension, FigurePlot, Flow, House, Mark, Note, Person, Rain, Reeds, Cloud, samples, Tank, tone, Wire } from './parts.jsx';

function WetlandBoundary() {
  return <>
    <Cloud x={196} y={26} scale={0.9} /><Rain x={180} y={42} w={44} h={48} count={9} /><Mark x={232} y={62} anchor="start">rain</Mark>
    <path d="M8 124H76Q92 170 200 170T322 128H392V204H8Z" fill={tone.land} fillOpacity=".22" stroke={tone.land} strokeWidth="1.8" /><path d="M79 128Q96 168 200 168T319 128Z" fill={tone.water} fillOpacity=".34" /><Wire d="M79 128H320" tone={tone.water} />
    <Reeds x={112} y={132} h={24} /><path d="M250 118H306M256 118V152M298 118V138" stroke={c.ink} strokeWidth="3.4" /><Mark x={278} y={108}>boardwalk</Mark>
    <Flow x1={10} y1={116} x2={70} y2={116} width={3.4} /><Mark x={10} y={104} anchor="start">creek in</Mark><Flow x1={328} y1={120} x2={388} y2={120} width={3.4} /><Mark x={390} y={108} anchor="end">outlet</Mark>
    <Flow x1={140} y1={124} x2={140} y2={76} width={2.4} dash="5 4" /><Mark x={136} y={68}>evaporation</Mark><Mark x={200} y={154}>stored water</Mark>
    <rect x="76" y="80" width="248" height="106" rx="12" fill="none" stroke={c.ink} strokeWidth="2" strokeDasharray="7 5" /><Note x={200} y={204}>dashed line: the boundary of the ledger</Note>
  </>;
}

function StockAndFlow() {
  return <>
    <Tank x={200} y={176} w={120} h={122} level={0.6} color={tone.store} /><Mark x={200} y={128}>stock</Mark><Mark x={200} y={146}>12,000 m³</Mark>
    <Wire d="M40 34H160V54" tone={c.axis} width={9} /><Wire d="M160 58V100" tone={tone.water} width={5} /><Mark x={40} y={22} anchor="start">flow in, m³ each second</Mark>
    <Wire d="M262 164H330V170" tone={c.axis} width={9} /><Wire d="M330 174V204" tone={tone.water} width={5} /><Mark x={272} y={146} anchor="start">flow out,</Mark>
    <Note x={344} y={192} anchor="start">m³/s</Note><Note x={8} y={118} anchor="start">You can read</Note><Note x={8} y={135} anchor="start">a stock in a</Note><Note x={8} y={152} anchor="start">photograph.</Note>
    <Note x={274} y={70} anchor="start">A flow needs</Note><Note x={274} y={87} anchor="start">a clock.</Note>
  </>;
}

function AreaUnderRate() {
  const rate = t => 0.1 + 0.3 * Math.sin(Math.PI * t) ** 2;
  const plot = (x, label, inside) => <FigurePlot x={x} y={40} w={140} h={104} xDomain={[0, 1]} yDomain={[0, 0.5]} xTicks={[[0, '0'], [1, '1 h']]} yTicks={x < 100 ? [0, 0.3] : [0, 0.4]} yLabel={label}>{inside}</FigurePlot>;
  return <>{plot(46, 'Flow (m³/s)', (px, py) => <><rect x={px(0)} y={py(0.3)} width={px(1) - px(0)} height={py(0) - py(0.3)} fill={tone.water} fillOpacity=".3" stroke={tone.water} strokeWidth="2" /><Mark x={px(0.5)} y={py(0.17)}>0.3 × 3,600 s</Mark><Mark x={px(0.5)} y={py(0.17) + 18}>= 1,080 m³</Mark></>)}
    {plot(244, 'Flow (m³/s)', (px, py) => <>{Array.from({ length: 6 }, (_, k) => <rect key={k} x={px(k / 6)} y={py(rate((k + 0.5) / 6))} width={px(1 / 6) - px(0)} height={py(0) - py(rate((k + 0.5) / 6))} fill={tone.water} fillOpacity=".3" stroke={tone.water} strokeWidth="1.2" />)}<Curve points={samples(rate, 0, 1)} px={px} py={py} tone={c.ink} /></>)}
    <Note x={116} y={186}>steady: one block</Note><Note x={314} y={186}>changing: add six</Note></>;
}

function SlopeAndEuler() {
  const s = t => 500 + 400 * Math.exp(-0.45 * t);
  return <FigurePlot x={52} y={34} w={310} h={132} xDomain={[0, 6]} yDomain={[400, 950]} xTicks={[0, 2, 4, 6]} yTicks={[500, 700, 900]} xLabel="Time (h)" yLabel="Storage (m³)">{(px, py) => <>
    <Curve points={samples(s, 0, 6)} px={px} py={py} tone={tone.water} width={3} /><Wire d={`M${px(0)} ${py(900)}L${px(2)} ${py(540)}`} tone={tone.heat} width={2.4} dash="6 4" /><circle cx={px(0)} cy={py(900)} r="5" fill={c.ink} /><circle cx={px(2)} cy={py(540)} r="5" fill={tone.heat} /><circle cx={px(2)} cy={py(s(2))} r="5" fill={tone.water} />
    <Mark x={px(0.5)} y={py(880)} anchor="start">slope at the start: −180 m³ per hour</Mark><Mark x={px(2) + 10} y={py(s(2)) - 8} anchor="start" color={tone.water}>true storage after 2 h</Mark><Mark x={px(2) + 6} y={py(450)} anchor="start" color={tone.heat}>one 2 h step falls too far</Mark>
  </>}</FigurePlot>;
}

function OneMillimetre() {
  return <>
    <path d="M14 112L114 74L214 112L114 150Z" fill={tone.land} fillOpacity=".2" stroke={tone.land} strokeWidth="1.8" /><path d="M14 108L114 70L214 108L114 146Z" fill={tone.water} fillOpacity=".3" stroke={tone.water} strokeWidth="1.8" /><Mark x={114} y={112}>1 mm of rain</Mark><Mark x={44} y={146}>1 km</Mark><Mark x={186} y={146}>1 km</Mark>
    <Arrow x1={222} y1={108} x2={250} y2={108} color={c.axis} width={2.6} />
    <path d="M268 84L318 66L366 84V152L316 170L268 152Z" fill={tone.water} fillOpacity=".3" stroke={tone.water} strokeWidth="1.8" /><path d="M268 84L316 102L366 84M316 102V170" fill="none" stroke={tone.water} strokeWidth="1.8" /><Mark x={318} y={54}>a block 10 m high</Mark><Person x={384} ground={170} scale={0.24} /><Mark x={318} y={194}>1,000 m³</Mark><Note x={114} y={194}>spread very thin</Note>
  </>;
}

function HourLedger() {
  const y = v => 156 - v * 0.105;
  const col = (x, name, from, to, text, color) => <g><rect x={x - 28} y={y(Math.max(from, to))} width="56" height={Math.abs(y(from) - y(to))} fill={color} fillOpacity=".34" stroke={color} strokeWidth="1.8" /><Mark x={x} y={175}>{name}</Mark><Mark x={x} y={y(Math.max(from, to)) - 7}>{text}</Mark></g>;
  return <><Wire d="M10 156H390" />{col(50, 'came in', 0, 1080, '1,080', tone.water)}{col(144, 'went out', 1080, 288, '792', tone.heat)}{col(238, 'should gain', 0, 288, '288', tone.store)}{col(332, 'level says', 0, 250, '250', tone.life)}
    <Wire d={`M78 ${y(1080)}H116M172 ${y(288)}H210`} dash="4 3" tone={c.muted} width={1.6} /><Note x={285} y={62}>38 m³ is not</Note><Note x={285} y={79}>explained yet</Note><Note x={10} y={196} anchor="start">m³ during one hour</Note></>;
}

function TwoPools() {
  return <>
    <rect x="50" y="30" width="300" height="122" rx="12" fill="none" stroke={c.ink} strokeWidth="2" strokeDasharray="7 5" /><Tank x={124} y={134} w={86} h={80} level={0.65} color={tone.water} /><Tank x={276} y={134} w={86} h={80} level={0.4} color={tone.water} /><Mark x={124} y={48}>wetland</Mark><Mark x={276} y={48}>pond</Mark>
    <Flow x1={170} y1={106} x2={230} y2={106} width={3.4} /><Mark x={200} y={94}>50 m³</Mark><Mark x={124} y={110}>−50</Mark><Mark x={276} y={124}>+50</Mark><Note x={200} y={174}>Total inside the dashed line: no change.</Note><Flow x1={6} y1={100} x2={48} y2={100} dash="4 4" color={c.muted} width={2} /><Flow x1={352} y1={100} x2={394} y2={100} dash="4 4" color={c.muted} width={2} />
  </>;
}

function OutletRating() {
  const q = h => 1.4 * h ** 1.5;
  return <>
    <path d="M10 160H116V94H128V160H176V176H10Z" fill={tone.world} fillOpacity=".4" stroke={tone.world} strokeWidth="1.6" /><rect x="10" y="74" width="106" height="86" fill={tone.water} fillOpacity=".3" /><Wire d="M10 74H112Q132 76 140 100T150 158" tone={tone.water} width={3} /><Dimension x1={62} y1={94} x2={62} y2={74} /><Wire d="M44 94H116" dash="4 3" tone={c.muted} width={1.4} /><Mark x={56} y={89} anchor="end">level</Mark><Mark x={156} y={92} anchor="start">flow</Mark><Note x={92} y={196}>the outlet wall</Note>
    <FigurePlot x={246} y={40} w={130} h={104} xDomain={[0, 0.6]} yDomain={[0, 0.7]} xTicks={[0, 0.3, 0.6]} yTicks={[0, 0.3, 0.6]} xLabel="Level (m)" yLabel="Flow (m³/s)">{(px, py) => <Curve points={samples(q, 0, 0.6)} px={px} py={py} tone={tone.water} width={3} />}</FigurePlot>
  </>;
}

function BowlAndHill() {
  return <>
    <Wire d="M20 62Q100 206 180 62" tone={tone.water} width={3} /><circle cx="100" cy="123" r="11" fill={tone.life} /><circle cx="146" cy="96" r="11" fill="none" stroke={tone.life} strokeWidth="2.2" strokeDasharray="4 3" /><path d="M134 112Q126 120 117 124" fill="none" stroke={c.ink} strokeWidth="2.2" /><Arrow x1={126} y1={119} x2={115} y2={125} color={c.ink} width={2.2} /><Mark x={100} y={168}>stable: rolls back</Mark><Note x={100} y={186}>more water, more release</Note>
    <Wire d="M220 142Q300 -2 380 142" tone={tone.water} width={3} /><circle cx="300" cy="58" r="11" fill={tone.load} /><circle cx="340" cy="78" r="11" fill="none" stroke={tone.load} strokeWidth="2.2" strokeDasharray="4 3" /><Arrow x1={352} y1={88} x2={368} y2={112} color={c.ink} width={2.2} /><Mark x={300} y={168}>unstable: rolls away</Mark><Note x={300} y={186}>more water, less release</Note>
  </>;
}

function GaugeAndPixel() {
  const rain = [[18, 21, 24, 23], [20, 25, 29, 27], [19, 24, 31, 28], [17, 21, 25, 26]];
  return <>{rain.flatMap((row, j) => row.map((mm, k) => <g key={`${j}-${k}`}><rect x={24 + k * 44} y={26 + j * 36} width="43" height="35" fill={tone.water} fillOpacity={(mm - 12) / 42} stroke={c.grid} /><Mark x={45.5 + k * 44} y={48 + j * 36}>{mm}</Mark></g>))}
    <Note x={112} y={190}>each square: the mean of 1 km²</Note><path d="M286 146V96M274 96H298L292 118H280Z" fill={tone.store} fillOpacity=".35" stroke={tone.store} strokeWidth="2.4" /><Rain x={266} y={44} w={40} h={46} count={7} /><Mark x={312} y={104} anchor="start">33 mm</Mark><Wire d="M262 146H310" /><Note x={296} y={166}>a gauge: one spot</Note><Note x={296} y={183}>as wide as a plate</Note></>;
}

function BurstAndMean() {
  const mm = [6, 30, 66, 24, 12, 6];
  return <FigurePlot x={52} y={34} w={316} h={128} xDomain={[0, 60]} yDomain={[0, 80]} xTicks={[0, 20, 40, 60]} yTicks={[0, 24, 60]} xLabel="Minutes" yLabel="Rain intensity (mm/h)">{(px, py) => <>
    {mm.map((v, k) => <Column key={k} x={px(k * 10 + 5)} base={py(0)} w={px(10) - px(0) - 4} h={py(0) - py(v)} color={tone.water} />)}<Wire d={`M${px(0)} ${py(24)}H${px(60)}`} tone={c.ink} width={2.4} dash="7 4" /><Mark x={px(60)} y={py(24) - 7} anchor="end">hourly mean 24</Mark><Wire d={`M${px(0)} ${py(45)}H${px(60)}`} tone={tone.load} width={2.4} /><Mark x={px(60)} y={py(45) - 7} anchor="end" color={tone.load}>the drain copes up to 45</Mark>
  </>}</FigurePlot>;
}

function BiasAndScatter() {
  const row = (y, name, dots, color) => <g key={name}><Wire d={`M130 ${y}H384`} tone={c.grid} width={2} />{dots.map((v, k) => <circle key={k} cx={250 + v * 13} cy={y - (k % 2) * 3} r="5" fill={color} fillOpacity=".7" />)}<Mark x={122} y={y + 5} anchor="end">{name}</Mark></g>;
  return <><Wire d="M250 36V166" dash="5 4" tone={c.ink} /><Mark x={250} y={26}>true rain</Mark>{row(60, 'good', [-0.6, -0.2, 0.1, 0.4, 0.7], tone.life)}{row(104, 'bias', [3.3, 3.7, 4, 4.4, 4.8], tone.load)}{row(148, 'random error', [-5, -2.4, 0.4, 2.6, 5.6], tone.water)}<Note x={258} y={186}>each dot is one reading</Note></>;
}

function TownAndRidge() {
  return <>
    <path d="M10 170L90 60Q110 44 132 66L190 126L262 146L390 150V182H10Z" fill={tone.land} fillOpacity=".24" stroke={tone.land} strokeWidth="1.8" />{[[108, 54, '19 ± 1 mm', 'ridge gauge'], [306, 148, '31 ± 1 mm', 'town gauge']].map(([x, y, value, name]) => <g key={name}><path d={`M${x} ${y}v-14M${x - 8} ${y - 28}h16l-4 14h-8Z`} fill={tone.store} fillOpacity=".4" stroke={tone.store} strokeWidth="2.2" /><Mark x={x + 16} y={y - 22} anchor="start">{value}</Mark><Note x={x + 16} y={y - 6} anchor="start">{name}</Note></g>)}
    <House x={264} y={146} w={28} /><Wire d="M180 88H392" dash="7 4" tone={tone.water} width={2.4} /><Mark x={390} y={79} anchor="end" color={tone.water}>model: 24 mm over the basin</Mark><Note x={200} y={202}>Two honest gauges disagree by 12 mm.</Note>
  </>;
}

function HandOverOnce() {
  const side = (x, title, extra) => <g transform={`translate(${x} 0)`}><Mark x={92} y={18}>{title}</Mark><Box x={36} y={32} w={112} h={42} lines={['soil −12']} tone={tone.land} /><Box x={36} y={122} w={112} h={42} lines={[extra ? 'aquifer +24' : 'aquifer +12']} tone={tone.water} /><Flow x1={92} y1={78} x2={92} y2={118} width={3.2} /><Mark x={102} y={103} anchor="start">12 m³</Mark>{extra && <><Flow x1={2} y1={143} x2={33} y2={143} color={tone.load} width={3.2} /><Mark x={2} y={132} anchor="start" color={tone.load}>+12</Mark></>}<Note x={92} y={186}>{extra ? '12 m³ from nowhere' : 'total unchanged'}</Note></g>;
  return <>{side(4, 'handed over once', false)}{side(206, 'counted twice', true)}<Wire d="M198 12V190" tone={c.grid} /></>;
}

export default {
  'what-crosses-the-boundary': [214, WetlandBoundary], 'stock-and-flow': [212, StockAndFlow], 'area-under-rate': [196, AreaUnderRate], 'slope-and-euler': [212, SlopeAndEuler], 'one-millimetre': [204, OneMillimetre],
  'hour-ledger': [206, HourLedger], 'two-pools': [186, TwoPools], 'outlet-rating': [206, OutletRating], 'bowl-and-hill': [198, BowlAndHill],
  'gauge-and-pixel': [202, GaugeAndPixel], 'burst-and-mean': [208, BurstAndMean], 'bias-and-scatter': [198, BiasAndScatter], 'town-and-ridge': [212, TownAndRidge], 'hand-over-once': [198, HandOverOnce],
};
