import React from 'react';
import { multiYearExceedance, routeStorm } from '../labs/water-models.js';
import { Arrow, c, Cloud, Column, Curve, Dimension, FigurePlot, Flow, FlowBand, House, Mark, Note, Rain, samples, Stream, tone, Tree, Wheel, Wire } from './parts.jsx';

function Watershed() {
  return <>
    <path d="M40 104Q34 40 104 26Q180 8 250 30Q330 44 336 104Q338 160 262 176Q160 196 92 170Q46 152 40 104Z" fill={tone.life} fillOpacity=".14" stroke={tone.land} strokeWidth="3" strokeDasharray="9 5" />
    <Stream d="M94 60Q136 92 178 98T300 126L372 138" width={8} /><Stream d="M82 142Q130 130 178 100" width={5} /><Stream d="M214 48Q226 84 244 110" width={5} /><Stream d="M250 158Q266 142 270 118" width={4} />
    {[[70, 86, 96, 78], [146, 40, 150, 72], [286, 66, 262, 90], [170, 166, 176, 124]].map(([x1, y1, x2, y2]) => <Flow key={x1} x1={x1} y1={y1} x2={x2} y2={y2} color={tone.land} width={2.2} />)}
    <circle cx="336" cy="132" r="7" fill={c.plot} stroke={c.ink} strokeWidth="2.6" /><Mark x={346} y={118} anchor="start">outlet</Mark><House x={208} y={152} w={24} /><Mark x={208} y={168}>town</Mark><Mark x={352} y={40}>divide</Mark><Wire d="M330 42L302 50" tone={c.muted} width={1.6} /><Note x={200} y={208}>Rain inside the dashed line can reach the outlet.</Note>
  </>;
}

function SlowPaths() {
  return <>
    <Cloud x={62} y={24} scale={0.8} /><Rain x={36} y={38} w={54} h={30} count={7} />
    <path d="M8 84L170 92L286 126H330L392 112V200H8Z" fill={tone.land} fillOpacity=".2" /><Wire d="M8 84L170 92L286 126M330 126L392 112" tone={tone.land} width={2} /><path d="M8 146Q180 142 286 132V136H330V130L392 134V200H8Z" fill={tone.water} fillOpacity=".22" /><Wire d="M8 146Q180 142 286 132M330 130L392 134" tone={tone.water} dash="6 4" width={1.8} /><path d="M286 128H330V142H286Z" fill={tone.water} fillOpacity=".5" />
    <Tree x={128} y={91} h={44} /><Flow x1={156} y1={56} x2={156} y2={24} width={2.4} dash="5 4" /><Mark x={166} y={36} anchor="start">back to the air</Mark>
    <Flow x1={184} y1={88} x2={272} y2={114} width={3.6} /><Mark x={222} y={84} anchor="start">fast: over the land</Mark><Flow x1={62} y1={90} x2={62} y2={134} width={2.6} /><Mark x={70} y={114} anchor="start">soaks in</Mark>
    <Flow x1={90} y1={176} x2={272} y2={158} width={2.6} /><Mark x={104} y={194} anchor="start">slow: through the ground</Mark><Mark x={334} y={104} anchor="start">stream</Mark>
  </>;
}

function MonthInMillimetres() {
  const base = 150; const y = mm => base - mm * 1.25;
  const bar = (x, from, to, name, text, color) => <g><rect x={x - 32} y={y(Math.max(from, to))} width="64" height={Math.abs(from - to) * 1.25} fill={color} fillOpacity=".34" stroke={color} strokeWidth="1.8" /><Mark x={x} y={(y(from) + y(to)) / 2 + 5}>{text}</Mark><Mark x={x} y={169}>{name}</Mark></g>;
  return <><Wire d={`M10 ${base}H390`} />{bar(54, 0, 80, 'rain', '80 mm', tone.water)}{bar(150, 80, 50, 'to the air', '−30', tone.heat)}{bar(246, 50, 22, 'outlet', '−28', tone.life)}{bar(342, 0, 22, 'stored', '+22', tone.store)}<Wire d={`M86 ${y(80)}H118M182 ${y(50)}H214M278 ${y(22)}H310`} dash="4 3" tone={c.muted} width={1.5} /><Note x={200} y={194}>22 mm over 2 km² is 44,000 m³ more in storage.</Note></>;
}

function TwoWaysToRunOff() {
  const side = (x, title, fill, note1, note2) => <g transform={`translate(${x} 0)`}><Mark x={92} y={18}>{title}</Mark><Rain x={34} y={28} w={116} h={36} count={fill ? 7 : 18} /><rect x="22" y="86" width="140" height="66" fill={tone.land} fillOpacity=".25" stroke={tone.land} strokeWidth="1.6" /><rect x="22" y={fill ? 86 : 134} width="140" height={fill ? 66 : 18} fill={tone.water} fillOpacity=".34" /><Flow x1={104} y1={76} x2={176} y2={76} width={3.6} />{fill ? <Mark x={92} y={124}>soil is full</Mark> : <><Flow x1={62} y1={88} x2={62} y2={112} width={2.2} /><Mark x={76} y={114} anchor="start">soaks slowly</Mark></>}<Note x={92} y={172}>{note1}</Note><Note x={92} y={189}>{note2}</Note></g>;
  return <>{side(4, 'heavy burst', false, 'falls faster than', 'the soil can drink')}{side(206, 'long wet spell', true, 'no room left,', 'even in light rain')}</>;
}

function RoadAndMeadow() {
  const cell = (x, name, kept, off, color) => <g transform={`translate(${x} 0)`}><Rain x={20} y={8} w={140} h={34} count={12} /><rect x="12" y="98" width="156" height="50" fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.8" /><Mark x={90} y={167}>{name}</Mark><rect x="12" y={98 - off * 2.4} width="156" height={off * 2.4} fill={tone.water} fillOpacity=".42" /><Mark x={90} y={98 - off * 1.2 + 5}>{`${off} mm runs off`}</Mark><Mark x={90} y={128}>{kept ? `${kept} mm stays` : 'nothing soaks in'}</Mark></g>;
  return <>{cell(10, 'sealed road', 0, 20, tone.world)}{cell(210, 'meadow', 12, 8, tone.land)}<Note x={200} y={190}>The same 20 mm of rain on each</Note></>;
}

function SameTotalTwoStorms() {
  const plot = (x, values, name) => <g><FigurePlot x={x} y={36} w={142} h={104} xDomain={[0, 8]} yDomain={[0, 28]} xTicks={[0, 4, 8]} yTicks={x < 100 ? [0, 10, 20] : []} xLabel="Hours" yLabel={x < 100 ? 'Rain (mm/h)' : undefined}>{(px, py) => <>{values.map((v, k) => v > 0 && <Column key={k} x={px(k + 0.5)} base={py(0)} w={14} h={py(0) - py(v)} color={tone.water} />)}<Mark x={px(4.4)} y={py(25.6)}>{name}</Mark></>}</FigurePlot></g>;
  return <>{plot(46, [5, 5, 5, 5, 5, 5, 5, 5], 'steady: 40 mm')}{plot(236, [0, 4, 20, 12, 4, 0, 0, 0], '')}<Mark x={286} y={42} anchor="start">burst: 40 mm</Mark></>;
}

function HeadNotDepth() {
  return <>
    <path d="M8 34Q90 28 150 62T392 116V190H8Z" fill={tone.land} fillOpacity=".2" stroke={tone.land} strokeWidth="1.8" /><path d="M8 102L392 144V190H8Z" fill={tone.water} fillOpacity=".25" /><Wire d="M8 102L392 144" tone={tone.water} dash="6 4" />
    {[[84, 36, 110.3], [316, 105, 135.7]].map(([x, top, level]) => <g key={x}><rect x={x - 6} y={top - 12} width="12" height={186 - top} fill={c.plot} stroke={c.ink} strokeWidth="2" /><rect x={x - 5} y={level} width="10" height={172 - level} fill={tone.water} fillOpacity=".7" /></g>)}
    <Dimension x1={60} y1={36} x2={60} y2={110} /><Mark x={52} y={78} anchor="end">deep</Mark><Mark x={98} y={104} anchor="start">104 m</Mark><Mark x={330} y={130} anchor="start">100 m</Mark><Mark x={302} y={104} anchor="end">shallow</Mark><Flow x1={150} y1={160} x2={260} y2={172} width={3.6} /><Mark x={204} y={152}>groundwater flows</Mark>
    <Note x={200} y={208}>Compare heights above one level, not depths.</Note>
  </>;
}

function FluxAndPores() {
  const grains = [[62, 58], [98, 50], [134, 62], [74, 92], [112, 88], [148, 98], [58, 126], [94, 124], [130, 130], [160, 66], [164, 132]];
  return <>
    <rect x="42" y="34" width="138" height="112" rx="4" fill={tone.water} fillOpacity=".24" stroke={c.axis} strokeWidth="2" />{grains.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={14} fill={tone.land} fillOpacity=".75" stroke={c.plot} strokeWidth="1" />)}<path d="M44 74Q62 78 80 72T116 70 152 80 178 82" fill="none" stroke={c.ink} strokeWidth="2.4" /><Arrow x1={164} y1={82} x2={182} y2={82} color={c.ink} width={2.4} />
    <Mark x={111} y={166}>water has to go round</Mark><Note x={111} y={184}>a quarter is open space</Note><Note x={111} y={201}>(grains not to scale)</Note>
    <Mark x={224} y={56} anchor="start">averaged over everything</Mark><rect x="224" y="64" width="38" height="18" fill={tone.water} fillOpacity=".5" stroke={tone.water} /><Mark x={272} y={78} anchor="start">0.08 m a day</Mark><Mark x={224} y={112} anchor="start">real speed in the gaps</Mark><rect x="224" y="120" width="152" height="18" fill={tone.water} fillOpacity=".5" stroke={tone.water} /><Mark x={300} y={134}>0.32 m a day</Mark>
  </>;
}

function GainingLosing() {
  const side = (x, title, bank, stream, dir, note) => <g transform={`translate(${x} 0)`}><Mark x={92} y={18}>{title}</Mark><path d="M4 62H54L74 118H112L132 62H182V158H4Z" fill={tone.land} fillOpacity=".2" stroke={tone.land} strokeWidth="1.6" /><path d={`M4 ${bank}Q50 ${bank} ${stream === 104 ? 69 : 60} ${stream}L74 118H112L${stream === 104 ? 117 : 126} ${stream}Q136 ${bank} 182 ${bank}V158H4Z`} fill={tone.water} fillOpacity=".25" /><path d={stream === 104 ? 'M69 104H117L112 118H74Z' : 'M60 78H126L112 118H74Z'} fill={tone.water} fillOpacity=".6" /><Flow x1={dir > 0 ? 18 : 62} y1={136} x2={dir > 0 ? 62 : 18} y2={136} width={3} /><Flow x1={dir > 0 ? 168 : 124} y1={136} x2={dir > 0 ? 124 : 168} y2={136} width={3} /><Note x={92} y={178}>{note}</Note></g>;
  return <>{side(6, 'dry weather', 80, 104, 1, 'the ground feeds the stream')}{side(208, 'flood', 120, 78, -1, 'the stream feeds the ground')}</>;
}

function PumpingCone() {
  return <><rect x="8" y="50" width="384" height="126" fill={tone.land} fillOpacity=".18" /><Wire d="M8 50H392" tone={tone.land} width={2} /><path d="M8 82Q130 86 186 146H214Q270 86 392 82V176H8Z" fill={tone.water} fillOpacity=".28" stroke={tone.water} strokeWidth="1.8" /><Wire d="M8 82H392" tone={c.muted} dash="6 4" /><rect x="193" y="30" width="14" height="136" fill={c.plot} stroke={c.ink} strokeWidth="2" /><Wheel x={200} y={26} r={13} /><Flow x1={214} y1={26} x2={262} y2={26} width={3} /><Flow x1={70} y1={120} x2={136} y2={138} width={2.8} /><Flow x1={330} y1={120} x2={264} y2={138} width={2.8} /><Mark x={16} y={74} anchor="start">level before pumping</Mark><Note x={200} y={196}>The level is lowest at the well, so water flows to it.</Note></>;
}

function ReadHydrograph() {
  const q = t => 0.6 + (t > 2 ? 4.4 * ((t - 2) / 4) ** 1.6 * Math.exp(1.6 * (1 - (t - 2) / 4)) : 0);
  return <FigurePlot x={46} y={32} w={328} h={132} xDomain={[0, 24]} yDomain={[0, 6]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 2, 4, 6]} xLabel="Hours" yLabel="Flow (m³/s)">{(px, py) => <>
    <path d={'M' + samples(q, 0, 24, 120).map(([a, b]) => `${px(a)} ${py(b)}`).join('L') + `L${px(24)} ${py(0.6)}L${px(0)} ${py(0.6)}Z`} fill={tone.water} fillOpacity=".25" /><rect x={px(0)} y={py(0.6)} width={px(24) - px(0)} height={py(0) - py(0.6)} fill={tone.store} fillOpacity=".3" /><Curve points={samples(q, 0, 24, 120)} px={px} py={py} tone={tone.water} width={3} />
    <circle cx={px(6)} cy={py(5)} r="5" fill={tone.load} /><Mark x={px(6) + 10} y={py(5) - 6} anchor="start">peak: how fast at the worst</Mark><Mark x={px(4.1)} y={py(1.5)} anchor="start">area: water</Mark><Mark x={px(19)} y={py(0.3) + 5}>baseflow</Mark><Mark x={px(3)} y={py(3.2)} anchor="end">rise</Mark><Mark x={px(13)} y={py(3.4)} anchor="start">slow fall</Mark>
  </>}</FigurePlot>;
}

function RatingCurve() {
  const q = h => 6 * (h - 0.2) ** 1.7;
  const seen = [[0.4, 1.06], [0.6, 0.94], [0.8, 1.05], [1, 0.96], [1.2, 1.03]];
  return <FigurePlot x={50} y={32} w={320} h={132} xDomain={[0.2, 2]} yDomain={[0, 18]} xTicks={[0.5, 1, 1.5, 2]} yTicks={[0, 5, 10, 15]} xLabel="Stage, the water height (m)" yLabel="Discharge (m³/s)">{(px, py) => <>
    <Curve points={samples(q, 0.2, 1.2)} px={px} py={py} tone={tone.water} width={3} /><Curve points={samples(q, 1.2, 2)} px={px} py={py} tone={tone.water} width={2.4} dash="6 5" />{seen.map(([h, f]) => <circle key={h} cx={px(h)} cy={py(q(h) * f)} r="5" fill={tone.store} />)}<Mark x={px(0.3)} y={py(13)} anchor="start" color={tone.store}>dots: flows measured by hand</Mark><Mark x={px(1.52)} y={py(3)}>no measurements here</Mark>
  </>}</FigurePlot>;
}

const pulse = (peak, at, width) => t => (Math.abs(t - at) < width ? peak * (1 - Math.abs(t - at) / width) : 0);
function TwoTributaries() {
  const a = pulse(4, 5, 4); const b = pulse(3, 9, 4);
  return <FigurePlot x={46} y={32} w={326} h={130} xDomain={[0, 14]} yDomain={[0, 8]} xTicks={[1, 5, 9, 13]} yTicks={[0, 4, 7]} xLabel="Hours" yLabel="Flow (m³/s)">{(px, py) => <>
    <Curve points={samples(t => a(t) + b(t), 0, 14, 140)} px={px} py={py} tone={c.ink} width={3.2} /><Curve points={samples(a, 1, 9, 80)} px={px} py={py} tone={tone.water} width={2.4} /><Curve points={samples(b, 5, 13, 80)} px={px} py={py} tone={tone.life} dash="6 4" width={2.4} /><Wire d={`M${px(0)} ${py(7)}H${px(14)}`} dash="4 4" tone={tone.load} /><Mark x={px(14)} y={py(7) - 7} anchor="end" color={tone.load}>4 + 3 = 7 never happens</Mark><Mark x={px(5.3)} y={py(4.5)} anchor="start">together below the junction</Mark><Mark x={px(1.4)} y={py(2.9)} anchor="end" color={tone.water}>A</Mark><Mark x={px(12)} y={py(1.6)} anchor="start" color={tone.life}>B</Mark>
  </>}</FigurePlot>;
}

function SameAreaTwoPeaks() {
  const run = hours => routeStorm({ rainMm: 40, imperviousFraction: 0.3, perviousLossMm: 12, routingHours: hours }).points.map(p => [p.hour, p.dischargeM3s]);
  return <FigurePlot x={46} y={32} w={328} h={130} xDomain={[0, 24]} yDomain={[0, 4.6]} xTicks={[0, 4, 12, 24]} yTicks={[0, 2, 4]} xLabel="Hours since rain began" yLabel="Outlet flow (m³/s)">{(px, py) => <>
    <rect x={px(0)} y={py(4.6)} width={px(4) - px(0)} height={py(0) - py(4.6)} fill={tone.water} fillOpacity=".12" /><Curve points={run(2)} px={px} py={py} tone={tone.water} width={3} /><Curve points={run(8)} px={px} py={py} tone={tone.store} width={3} dash="8 4" /><Mark x={px(2)} y={py(0.3)}>rain</Mark><Mark x={px(4.8)} y={py(3.9)} anchor="start" color={tone.water}>fast basin, routing time 2 h</Mark><Mark x={px(9.4)} y={py(1.35)} anchor="start" color={tone.store}>slow basin, 8 h</Mark>
  </>}</FigurePlot>;
}

function ThirtyYears() {
  return <>
    {Array.from({ length: 30 }, (_, k) => <rect key={k} x={14 + (k % 6) * 24} y={34 + Math.floor(k / 6) * 24} width="21" height="21" rx="3" fill={k === 16 ? tone.load : tone.water} fillOpacity={k === 16 ? 0.7 : 0.2} stroke={k === 16 ? tone.load : tone.water} strokeWidth="1.4" />)}<Mark x={86} y={24}>30 years, one box each</Mark><Note x={86} y={176}>each has a 1% chance</Note>
    <FigurePlot x={236} y={38} w={140} h={100} xDomain={[0, 100]} yDomain={[0, 1]} xTicks={[0, 30, 100]} yTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]} xLabel="Years" yLabel="At least one flood">{(px, py) => <><Curve points={samples(n => multiYearExceedance(0.01, n), 0, 100)} px={px} py={py} tone={tone.load} width={3} /><circle cx={px(30)} cy={py(0.26)} r="5" fill={tone.load} /><Mark x={px(34)} y={py(0.14)} anchor="start">26%</Mark></>}</FigurePlot>
  </>;
}

function ReservoirHour() {
  return <>
    <path d="M120 40V166H296V40" fill="none" stroke={c.axis} strokeWidth="6" /><rect x="123" y="112" width="170" height="51" fill={tone.water} fillOpacity=".45" /><rect x="123" y="58" width="170" height="54" fill={tone.store} fillOpacity=".25" stroke={tone.store} strokeDasharray="5 4" /><Mark x={208} y={90}>room for 1,500</Mark><Mark x={208} y={142}>already full</Mark>
    <FlowBand x1={6} y1={50} x2={116} y2={50} size={46} tone={tone.water} /><Mark x={52} y={55}>in 2,300</Mark><FlowBand x1={300} y1={146} x2={392} y2={146} size={12} tone={tone.life} /><Mark x={342} y={126}>release 600</Mark><FlowBand x1={300} y1={48} x2={392} y2={48} size={4} tone={tone.load} /><Mark x={342} y={30} color={tone.load}>spill 200</Mark><Note x={200} y={192}>m³ in one hour: 2,300 − 600 − 1,500 leaves 200 to spill</Note>
  </>;
}

function ReservoirShares() {
  const layer = (y, h, color, name, note) => <g><rect x="24" y={y} width="150" height={h} fill={color} fillOpacity=".34" stroke={color} strokeWidth="1.6" /><Mark x={99} y={y + h / 2 + 5}>{name}</Mark><Mark x={196} y={y + h / 2 + 5} anchor="start">{note}</Mark></g>;
  return <>{layer(20, 48, tone.store, 'kept empty', 'room for the next flood')}{layer(68, 62, tone.water, 'supply', 'for dry months and the town')}{layer(130, 32, tone.life, 'river share', 'the creek must never stop')}<Wire d="M22 12V164H176V12" tone={c.axis} width={5} /><Note x={200} y={188}>More of one layer means less of another.</Note></>;
}

export default {
  'follow-the-water': [218, Watershed], 'slow-paths': [208, SlowPaths],
  'month-in-millimetres': [204, MonthInMillimetres], 'two-ways-to-run-off': [200, TwoWaysToRunOff], 'road-and-meadow': [200, RoadAndMeadow], 'same-total-two-storms': [190, SameTotalTwoStorms],
  'head-not-depth': [218, HeadNotDepth], 'flux-and-pores': [212, FluxAndPores], 'gaining-losing': [188, GainingLosing], 'pumping-cone': [206, PumpingCone],
  'read-a-hydrograph': [210, ReadHydrograph], 'rating-curve': [210, RatingCurve], 'two-tributaries': [208, TwoTributaries], 'same-area-two-peaks': [208, SameAreaTwoPeaks],
  'thirty-years': [186, ThirtyYears], 'reservoir-hour': [202, ReservoirHour], 'reservoir-shares': [198, ReservoirShares],
};
