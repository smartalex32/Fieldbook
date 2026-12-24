import React from 'react';
import {
  Arrow, Box, c, Column, Curve, FigurePlot, FlowBand, Ground, Mark, Note, samples, Tag, tone, Water, Wheel, WindTurbine, Wire,
} from './parts.jsx';

function ThreeFoundations() {
  return <>
    <Water x={134} y={104} w={258} h={98} /><path d="M8 104H134Q140 178 262 182Q276 200 392 202V214H8Z" fill={c.plot} /><path d="M8 104H134Q140 178 262 182Q276 200 392 202V214H8Z" fill={tone.world} fillOpacity=".28" stroke={tone.world} strokeWidth="1.8" />
    <WindTurbine x={66} y={104} h={62} r={34} turn={20} /><rect x="50" y="104" width="32" height="12" fill={tone.world} /><WindTurbine x={204} y={104} h={62} r={34} turn={44} /><Wire d="M204 104V206" tone={c.ink} width={7} />
    <WindTurbine x={334} y={98} h={56} r={34} turn={8} /><path d="M306 98H362L354 114H314Z" fill={tone.sun} fillOpacity=".8" stroke={c.ink} strokeWidth="2" /><Wire d="M312 114Q300 170 286 200M356 114Q368 170 382 202" tone={c.ink} width={2} /><Wire d="M334 114C330 150 350 158 342 202" tone={tone.electric} width={2.6} />
    <Mark x={66} y={134}>concrete</Mark><Mark x={66} y={151}>base</Mark><Mark x={212} y={150} anchor="start">steel pile</Mark>
    <Mark x={66} y={232}>on land</Mark><Mark x={204} y={232}>fixed to the bed</Mark><Mark x={334} y={232}>floating</Mark>
  </>;
}

function FarmFromAbove() {
  const farm = (x, title, vertical) => <g transform={`translate(${x} 0)`}><Mark x={94} y={18}>{title}</Mark>
    {[0, 1, 2].map(k => { const [tx, ty] = [38 + k * 56, 92]; return <g key={k}><path d={vertical ? `M${tx - 16} ${ty}L${tx - 26} 168H${tx + 26}L${tx + 16} ${ty}Z` : `M${tx} ${ty - 16}L186 ${ty - 16 - (186 - tx) * 0.14}V${ty + 16 + (186 - tx) * 0.14}L${tx} ${ty + 16}Z`} fill={tone.lost} fillOpacity=".12" /></g>; })}
    {[0, 1, 2].map(k => <g key={k}><path d={vertical ? `M${22 + k * 56} 92h32` : `M${38 + k * 56} 76v32`} stroke={tone.electric} strokeWidth="5" strokeLinecap="round" /><circle cx={38 + k * 56} cy="92" r="4" fill={c.ink} /></g>)}
    {vertical ? [38, 94, 150].map(ax => <Arrow key={ax} x1={ax} y1={36} x2={ax} y2={70} color={tone.flow} width={2.8} />) : [76, 92, 108].map(ay => <Arrow key={ay} x1={2} y1={ay} x2={24} y2={ay} color={tone.flow} width={2.8} />)}</g>;
  return <>{farm(4, 'wind along the row', false)}{farm(206, 'wind across the row', true)}<Note x={98} y={186}>two sit in wakes</Note><Note x={300} y={186}>all meet clean air</Note></>;
}

function FarmLosses() {
  const stages = [['gross', 60], ['wakes', 55.8], ['repairs', 53.01], ['cables', 51.95]];
  const y = value => 30 + (60 - value) * 8.5;
  return <>{stages.map(([name, value], k) => <g key={name}><rect x={22 + k * 94} y={y(value)} width="74" height={132 - y(value)} fill={tone.electric} fillOpacity=".34" stroke={tone.electric} strokeWidth="1.8" />{k > 0 && <><rect x={22 + k * 94} y={y(stages[k - 1][1])} width="74" height={y(value) - y(stages[k - 1][1])} fill={tone.lost} fillOpacity=".5" /><Wire d={`M${2 + k * 94} ${y(stages[k - 1][1])}H${22 + k * 94}`} tone={c.muted} dash="3 3" width={1.4} /></>}<Mark x={59 + k * 94} y={y(value) + 19}>{value.toFixed(1).replace('.0', '')}</Mark><Mark x={59 + k * 94} y={154}>{name}</Mark><Note x={59 + k * 94} y={171}>{['', '× 0.93', '× 0.95', '× 0.98'][k]}</Note></g>)}<Note x={200} y={18}>GWh per year. The columns are cut off at the bottom.</Note></>;
}

function MoreButLate() {
  const a = h => 14 + 6 * Math.cos(2 * Math.PI * (h - 3) / 24);
  const b = h => 9 + 4 * Math.cos(2 * Math.PI * (h - 18) / 24);
  return <FigurePlot x={46} y={30} w={324} h={122} xDomain={[0, 24]} yDomain={[0, 24]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 10, 20]} xLabel="Hour of the day" yLabel="Mean output (MW)">{(px, py) => <>
    <rect x={px(16)} y={py(24)} width={px(20) - px(16)} height={py(0) - py(24)} fill={tone.sun} fillOpacity=".18" /><Mark x={px(18)} y={py(21.4)}>demand peak</Mark><Curve points={samples(a, 0, 24)} px={px} py={py} tone={tone.flow} width={3} /><Curve points={samples(b, 0, 24)} px={px} py={py} tone={tone.electric} width={3} dash="8 4" />
    <Mark x={px(6.6)} y={py(19.4)} anchor="start" color={tone.flow}>A: more energy</Mark><Mark x={px(8.6)} y={py(1.6)} color={tone.electric}>B: more at the peak</Mark>
  </>}</FigurePlot>;
}

function RiverBypass() {
  return <>
    <path d="M8 44C70 40 80 60 128 60C210 60 190 164 270 164C330 164 340 150 392 154V186C340 184 330 196 262 196C160 196 176 92 120 92C80 92 70 76 8 78Z" fill={tone.flow} fillOpacity=".3" stroke={tone.flow} strokeWidth="1.8" /><path d="M116 50L108 100" stroke={c.ink} strokeWidth="6" /><Mark x={104} y={38} anchor="end">weir</Mark>
    <Wire d="M112 48C180 20 240 30 296 118" tone={c.ink} width={9} /><Wire d="M112 48C180 20 240 30 296 118" tone={tone.flow} width={5} /><rect x="278" y="112" width="48" height="36" rx="4" fill={c.plot} stroke={c.ink} strokeWidth="2" /><Wheel x={302} y={130} r={12} color={tone.electric} />
    <Mark x={222} y={28} anchor="start">penstock to the turbine</Mark><Mark x={154} y={128} anchor="end">bypass reach</Mark><Note x={154} y={145} anchor="end">keeps its own water</Note><Arrow x1={20} y1={61} x2={62} y2={63} color={tone.flow} width={2.8} /><Arrow x1={336} y1={171} x2={380} y2={170} color={tone.flow} width={2.8} /><Mark x={336} y={134} anchor="start">turbine</Mark>
  </>;
}

function DurationCurve() {
  return <FigurePlot x={48} y={30} w={322} h={134} xDomain={[0, 100]} yDomain={[0, 3.5]} xTicks={[[0, '0%'], [60, '60%'], [100, '100%']]} yTicks={[0, 1, 2, 3]} xLabel="Share of the hours" yLabel="River flow (m³/s)">{(px, py) => {
    const block = (from, to, low, high, color, opacity) => <rect x={px(from)} y={py(high)} width={px(to) - px(from)} height={py(low) - py(high)} fill={color} fillOpacity={opacity} stroke={color} strokeWidth="1.6" />;
    return <>{block(0, 60, 0, 0.5, tone.world, 0.4)}{block(60, 100, 0, 0.5, tone.world, 0.4)}{block(0, 60, 0.5, 2.5, tone.electric, 0.34)}{block(60, 100, 0.5, 0.8, tone.electric, 0.34)}{block(0, 60, 2.5, 3, tone.lost, 0.3)}
      <Mark x={px(30)} y={py(2.75) + 5}>0.5 too much for the turbine</Mark><Mark x={px(30)} y={py(1.5) + 5}>2.0 through the turbine</Mark><Mark x={px(30)} y={py(0.25) + 5}>0.5 stays in the river</Mark><Mark x={px(80)} y={py(1.6)}>only 0.3</Mark><Mark x={px(80)} y={py(1.6) + 17}>for the turbine</Mark></>;
  }}</FigurePlot>;
}

function RiverYear() {
  const flow = [2.2, 2.4, 3.4, 4.6, 4.2, 2.6, 1.4, 0.9, 0.8, 1.2, 1.8, 2.1];
  const need = [0.6, 0.6, 1.2, 1.6, 1.6, 1, 0.7, 0.7, 0.7, 1, 1, 0.6];
  return <FigurePlot x={44} y={30} w={330} h={120} xDomain={[0, 12]} yDomain={[0, 5]} xTicks={[[0.5, 'Jan'], [3.5, 'Apr'], [6.5, 'Jul'], [9.5, 'Oct']]} yTicks={[0, 2, 4]} yLabel="Flow (m³/s)">{(px, py) => <>
    {flow.map((q, k) => <g key={k}><rect x={px(k) + 3} y={py(q)} width={px(1) - px(0) - 6} height={py(need[k]) - py(q)} fill={tone.electric} fillOpacity=".34" /><rect x={px(k) + 3} y={py(need[k])} width={px(1) - px(0) - 6} height={py(0) - py(need[k])} fill={tone.flow} fillOpacity=".6" /></g>)}
    <Mark x={px(5.7)} y={py(4.4)} anchor="start" color={tone.electric}>could be used</Mark><Mark x={px(5.7)} y={py(3.5)} anchor="start" color={tone.flow}>must stay in the river</Mark>
  </>}</FigurePlot>;
}

function SpringNeap() {
  const speed = d => (1.6 + 0.6 * Math.cos(2 * Math.PI * d / 14.77)) * Math.abs(Math.cos(2 * Math.PI * d * 24 / 12.42));
  return <FigurePlot x={50} y={30} w={322} h={116} xDomain={[0, 15]} yDomain={[0, 5.5]} xTicks={[0, 5, 10, 15]} yTicks={[0, 2.5, 5]} xLabel="Days" yLabel="Power in each m² of flow (kW)">{(px, py) => <>
    <Curve points={samples(d => 0.5125 * speed(d) ** 3, 0, 15, 900)} px={px} py={py} tone={tone.flow} width={1.5} /><Mark x={px(2.6)} y={py(4.6)} anchor="start">strong tides</Mark><Mark x={px(7.4)} y={py(1.6)}>weak tides</Mark>
  </>}</FigurePlot>;
}

function WaveStates() {
  return <FigurePlot x={48} y={30} w={322} h={130} xDomain={[0, 100]} yDomain={[0, 100]} xTicks={[[0, '0%'], [60, '60%'], [85, '85%'], [100, '100%']]} yTicks={[0, 30, 90]} xLabel="Share of the month" yLabel="Device output (kW)">{(px, py) => <>
    <rect x={px(0)} y={py(30)} width={px(60) - px(0)} height={py(0) - py(30)} fill={tone.flow} fillOpacity=".34" stroke={tone.flow} strokeWidth="1.8" /><rect x={px(60)} y={py(90)} width={px(25) - px(0)} height={py(0) - py(90)} fill={tone.electric} fillOpacity=".34" stroke={tone.electric} strokeWidth="1.8" /><Mark x={px(30)} y={py(15) + 5}>moderate: adds 18</Mark><Mark x={px(72.5)} y={py(74)}>energetic:</Mark><Mark x={px(72.5)} y={py(74) + 17}>adds 22.5</Mark><Wire d={`M${px(0)} ${py(40.5)}H${px(100)}`} tone={tone.lost} dash="7 4" width={2.4} /><Mark x={px(2)} y={py(47)} anchor="start" color={tone.lost}>mean 40.5 kW</Mark><Mark x={px(93)} y={py(8)}>zero</Mark>
  </>}</FigurePlot>;
}

function OceanEngine() {
  return <>
    <Wire d="M8 74H78" tone={tone.heat} width={9} /><Wire d="M8 176H78" tone={tone.flow} width={9} /><Mark x={42} y={51}>warm water</Mark><Mark x={42} y={200}>cold water</Mark><Wheel x={42} y={74} r={12} color={tone.lost} /><Wheel x={42} y={176} r={12} color={tone.lost} />
    <Box x={80} y={52} w={78} h={44} lines={['boil', 'ammonia']} tone={tone.heat} size={13} /><Box x={80} y={154} w={78} h={44} lines={['condense']} tone={tone.flow} size={13} /><Wire d="M160 74H192V106M192 144V176H160" tone={tone.stored} width={4} /><Wheel x={192} y={125} r={18} color={tone.electric} /><Wire d="M100 154V96" tone={tone.stored} width={4} />
    <FlowBand x1={214} y1={125} x2={274} y2={125} size={40} tone={tone.electric} /><Mark x={240} y={88}>makes 100</Mark><FlowBand x1={278} y1={134} x2={330} y2={176} size={12} tone={tone.lost} /><Mark x={336} y={182} anchor="start">30 runs</Mark><Mark x={336} y={199} anchor="start">pumps</Mark><FlowBand x1={278} y1={120} x2={332} y2={104} size={28} tone={tone.electric} /><Mark x={340} y={100} anchor="start">70 to</Mark><Mark x={340} y={117} anchor="start">sell</Mark><Note x={260} y={24}>example shares of the turbine output</Note>
  </>;
}

function ThreeWells() {
  const x0 = [70, 200, 330];
  return <><Ground y={40} /><rect x="8" y="118" width="384" height="86" fill={tone.heat} fillOpacity=".16" />
    {x0.map((x, k) => <g key={x}><Mark x={x} y={22}>{['natural', 'made', 'closed loop'][k]}</Mark>{k < 2 ? <><Wire d={`M${x - 34} 40V170M${x + 34} 40V170`} tone={c.ink} width={4} /><Arrow x1={x - 26} y1={58} x2={x - 26} y2={92} color={tone.flow} width={2.4} /><Arrow x1={x + 26} y1={92} x2={x + 26} y2={58} color={tone.heat} width={2.4} /></> : <><Wire d={`M${x - 34} 40V178H${x + 34}V40`} tone={c.ink} width={4} /><Arrow x1={x - 26} y1={58} x2={x - 26} y2={92} color={tone.flow} width={2.4} /><Arrow x1={x + 26} y1={92} x2={x + 26} y2={58} color={tone.heat} width={2.4} /></>}
      {k === 0 && Array.from({ length: 15 }, (_, d) => <circle key={d} cx={x - 40 + (d % 5) * 20} cy={146 + Math.floor(d / 5) * 18} r="4" fill={tone.flow} fillOpacity=".7" />)}{k === 1 && <path d={`M${x - 34} 150l16 -8l14 10l18 -9l20 7M${x - 34} 164l20 6l16 -10l14 9l18 -5`} fill="none" stroke={tone.flow} strokeWidth="2.6" />}</g>)}
    <Note x={70} y={224}>rock already</Note><Note x={70} y={241}>holds hot water</Note><Note x={200} y={224}>cracks opened</Note><Note x={200} y={241}>in hot dry rock</Note><Note x={330} y={224}>fluid never</Note><Note x={330} y={241}>leaves the pipe</Note></>;
}

function HeatCascade() {
  const steps = [['power plant', '150 °C', 'electricity'], ['drying shed', '90 °C', 'dry timber'], ['homes', '60 °C', 'warm rooms']];
  return <>{steps.map(([name, t, use], k) => { const [x, y] = [12 + k * 130, 40 + k * 44]; return <g key={name}>
    <Wire d={k === 0 ? `M${x + 40} 12V${y - 8}` : `M${x - 24} ${y - 26}H${x + 40}V${y - 8}`} tone={tone.heat} width={9 - k * 2} /><Arrow x1={x + 40} y1={y - 14} x2={x + 40} y2={y - 1} color={tone.heat} width={3} /><Mark x={x + 52} y={y - (k === 0 ? 14 : 12)} anchor="start">{t}</Mark>
    <Box x={x} y={y} w={104} h={36} lines={[name]} tone={tone.world} size={13} /><Note x={x + 40} y={y + 56}>{use}</Note></g>; })}</>;
}

function WellLedger() {
  return <>
    <FlowBand x1={8} y1={64} x2={116} y2={64} size={84} tone={tone.heat} /><Mark x={56} y={60}>well heat</Mark><Mark x={56} y={77}>3.76 MW</Mark><Box x={118} y={14} w={62} h={104} lines={['power', 'plant']} tone={tone.world} size={13} /><FlowBand x1={150} y1={122} x2={150} y2={184} size={70} tone={tone.lost} /><Mark x={204} y={162} anchor="start">3.31 MW is not converted</Mark>
    <FlowBand x1={184} y1={52} x2={248} y2={52} size={10} tone={tone.electric} /><Mark x={214} y={36}>451 kW</Mark><Wire d="M252 52H270V94" tone={tone.lost} width={2.6} /><Arrow x1={270} y1={80} x2={270} y2={100} color={tone.lost} width={2.6} /><Mark x={280} y={102} anchor="start">100 kW for pumps</Mark><FlowBand x1={276} y1={52} x2={330} y2={52} size={8} tone={tone.electric} /><Mark x={338} y={57} anchor="start">351 kW</Mark><Note x={338} y={36} anchor="start">sold</Note>
  </>;
}

function AirForFuel() {
  const vessels = [['digestion', 0, 'no air', ['biogas'], tone.electric, 0.16], ['pyrolysis', 1, 'almost none', ['char, oil', 'and gas'], tone.heat, 0.14], ['gasification', 2, 'a little air', ['fuel gas'], tone.heat, 0.3], ['combustion', 5, 'plenty of air', ['heat'], tone.heat, 0.55]];
  return <>{vessels.map(([name, air, label, product, color, fill], k) => { const x = 50 + k * 100; return <g key={name}>
    {product.map((line, row) => <Mark key={line} x={x} y={(product.length === 1 ? 33 : 17) + row * 17}>{line}</Mark>)}<Arrow x1={x} y1={64} x2={x} y2={42} color={color} width={3} />
    <rect x={x - 32} y="66" width="64" height="58" rx="10" fill={color} fillOpacity={fill} stroke={color} strokeWidth="2.2" />
    {k === 0 ? [[-18, 84], [-4, 98], [12, 82], [18, 106], [-14, 110], [4, 112]].map(([dx, y]) => <circle key={dx} cx={x + dx} cy={y} r="3.2" fill={tone.electric} />) : Array.from({ length: k }, (_, flame) => { const [fx, h] = [x + (flame - (k - 1) / 2) * 18, 16 + 6 * k]; return <path key={flame} d={`M${fx} ${120 - h}Q${fx + 9} ${120 - h * 0.4} ${fx} 120Q${fx - 9} ${120 - h * 0.4} ${fx} ${120 - h}Z`} fill={tone.heat} fillOpacity=".75" />; })}
    {Array.from({ length: air }, (_, n) => { const ax = x + (n - (air - 1) / 2) * 13; return <Arrow key={n} x1={ax} y1={156} x2={ax} y2={129} color={tone.flow} width={air === 1 ? 1.4 : 2.4} dashed={air === 1 ? '3 3' : undefined} />; })}
    <Note x={x} y={175}>{label}</Note><Mark x={x} y={198}>{name}</Mark></g>; })}</>;
}

function HeatHours() {
  const need = [0, 0, 0, 20, 60, 60, 60, 30, 0, 0, 0, 0];
  return <FigurePlot x={46} y={30} w={324} h={112} xDomain={[0, 24]} yDomain={[0, 80]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 40, 80]} xLabel="Hour of the day" yLabel="Heat (kW)">{(px, py) => <>
    <rect x={px(0)} y={py(50)} width={px(24) - px(0)} height={py(0) - py(50)} fill={tone.lost} fillOpacity=".16" />{need.map((kw, k) => <g key={k}><rect x={px(2 * k)} y={py(Math.min(kw, 50))} width={px(2) - px(0)} height={py(0) - py(Math.min(kw, 50))} fill={tone.electric} fillOpacity=".5" />{kw > 0 && <Wire d={`M${px(2 * k)} ${py(kw)}H${px(2 * k + 2)}`} tone={c.ink} width={2.6} />}</g>)}
    <Wire d={`M${px(0)} ${py(50)}H${px(24)}`} tone={tone.lost} width={2.4} dash="7 4" /><Mark x={px(18.4)} y={py(56)} anchor="start" color={tone.lost}>recovered</Mark><Mark x={px(11)} y={py(67)}>needed by the dairy</Mark><Mark x={px(11)} y={py(20)}>useful</Mark><Mark x={px(20)} y={py(20)}>wasted</Mark>
  </>}</FigurePlot>;
}

function FeedstockChain() {
  const steps = [['10 t', 'arrives wet', 100, tone.flow], ['4 t', 'dry matter', 40, tone.stored], ['8 MWh', 'fuel', 80, tone.heat], ['2.4 MWh', 'electricity', 24, tone.electric]];
  return <>{steps.map(([value, name, h, color], k) => <g key={name}><Column x={54 + k * 98} base={132} w={58} h={h} color={color} /><Mark x={54 + k * 98} y={124 - h}>{value}</Mark><Mark x={54 + k * 98} y={152}>{name}</Mark>{k < 3 && <Arrow x1={88 + k * 98} y1={122} x2={118 + k * 98} y2={122} color={c.muted} />}</g>)}<Note x={103} y={176}>40% is dry</Note><Note x={201} y={176}>2 MWh each</Note><Note x={299} y={176}>30%</Note><Wire d="M201 20V160" tone={c.grid} dash="3 4" width={1.4} /></>;
}

function WithAndWithout() {
  const k = 4.2; const left = 14;
  const bar = (y, from, to, color, dash) => <rect x={left + from * k} y={y} width={(to - from) * k} height="36" fill={color} fillOpacity={dash ? 0.08 : 0.36} stroke={color} strokeWidth="1.8" strokeDasharray={dash} />;
  return <>
    <Tag x={left} y={18}>WITHOUT THE PROJECT: 85</Tag>{bar(28, 0, 60, tone.lost)}{bar(28, 60, 85, tone.world)}<Mark x={left + 30 * k} y={51}>methane from the store 60</Mark><Mark x={left + 72.5 * k} y={51}>grid 25</Mark>
    <Tag x={left} y={92}>WITH THE PROJECT: 18</Tag>{bar(102, 0, 12, tone.lost)}{bar(102, 12, 18, tone.world)}{bar(102, 18, 85, tone.electric, '6 4')}<Mark x={left + 51.5 * k} y={125}>avoided: 85 − 18 = 67</Mark>
    <Wire d={`M${left + 6 * k} 138V150`} tone={c.muted} width={1.4} /><Wire d={`M${left + 15 * k} 138V143H112V150`} tone={c.muted} width={1.4} /><Note x={left} y={165} anchor="start">leaks 12</Note><Note x={96} y={165} anchor="start">trucks 6</Note><Note x={386} y={165} anchor="end">tonnes of CO₂e a year</Note>
  </>;
}

export default {
  'three-foundations': [242, ThreeFoundations], 'farm-from-above': [196, FarmFromAbove], 'farm-losses': [180, FarmLosses], 'more-but-late': [200, MoreButLate],
  'river-bypass': [204, RiverBypass], 'duration-curve': [212, DurationCurve], 'river-year': [180, RiverYear],
  'spring-neap': [194, SpringNeap], 'wave-states': [208, WaveStates], 'ocean-engine': [212, OceanEngine],
  'three-wells': [250, ThreeWells], 'heat-cascade': [194, HeatCascade], 'well-ledger': [194, WellLedger],
  'air-for-fuel': [208, AirForFuel], 'heat-hours': [190, HeatHours], 'feedstock-chain': [186, FeedstockChain], 'with-and-without': [176, WithAndWithout],
};
