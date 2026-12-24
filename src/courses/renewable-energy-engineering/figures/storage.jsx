import React from 'react';
import {
  Arrow, Box, c, Column, Curve, Dimension, FigurePlot, FlowBand, Ground, Mark, Note, samples, Tank, tone, Water, Wheel, Wire,
} from './parts.jsx';

function CellWeights() {
  const x = value => 104 + value * 0.98;
  const rows = [['lead–acid', 30, 50], ['LFP', 90, 180], ['NMC', 150, 270]];
  return <>{rows.map(([name, from, to], k) => <g key={name}><Mark x={94} y={41 + k * 38} anchor="end">{name}</Mark><rect x={x(from)} y={24 + k * 38} width={x(to) - x(from)} height="26" rx="4" fill={tone.stored} fillOpacity={0.2 + 0.1 * k} stroke={tone.stored} strokeWidth="1.8" /></g>)}<Wire d={`M${x(0)} 136H${x(290)}`} width={1.6} />{[0, 100, 200].map(t => <g key={t}><Wire d={`M${x(t)} 136v6`} width={1.6} /><Mark x={x(t)} y={157}>{t}</Mark></g>)}<Mark x={x(140)} y={178}>Wh stored in each kg of cell, rough range</Mark></>;
}

function SodiumTwoWays() {
  return <>
    <Mark x={98} y={18}>sodium-ion</Mark><Mark x={302} y={18}>sodium–sulfur</Mark><rect x="52" y="34" width="92" height="84" rx="5" fill={tone.flow} fillOpacity=".1" stroke={tone.world} strokeWidth="2" /><rect x="52" y="34" width="20" height="84" fill={c.axis} fillOpacity=".4" /><rect x="124" y="34" width="20" height="84" fill={tone.stored} fillOpacity=".4" />{[56, 78, 100].map((y, k) => <g key={y}><circle cx={84 + k * 7} cy={y} r="6" fill={tone.heat} /><Arrow x1={92 + k * 7} y1={y} x2={108 + k * 6} y2={y} color={tone.heat} width={2} /></g>)}
    <rect x="236" y="30" width="132" height="92" rx="8" fill={tone.world} fillOpacity=".28" stroke={tone.world} strokeWidth="2" /><rect x="254" y="44" width="96" height="64" rx="4" fill={c.plot} stroke={c.ink} strokeWidth="1.8" /><rect x="254" y="44" width="48" height="64" fill={tone.heat} fillOpacity=".45" /><rect x="302" y="44" width="48" height="64" fill={tone.sun} fillOpacity=".5" /><Mark x={278} y={80}>Na</Mark><Mark x={326} y={80}>S</Mark>
    <Note x={98} y={142}>works near</Note><Note x={98} y={159}>room temperature</Note><Note x={302} y={142}>molten, above 300 °C,</Note><Note x={302} y={159}>inside thick insulation</Note><Mark x={302} y={184} color={tone.lost}>may need heat while idle</Mark>
  </>;
}

function AgedSizing() {
  const base = 138; const k = 1.62;
  return <>{[[66.7, 'buy', '66.7', tone.stored], [50, 'when old', '50', tone.stored], [40, 'usable', '40', tone.stored], [36, 'delivered', '36', tone.electric]].map(([value, name, text, color], i) => <g key={name}><rect x={24 + i * 98} y={base - 66.7 * k} width="60" height={66.7 * k} rx="3" fill="none" stroke={tone.world} strokeDasharray="4 4" strokeWidth="1.4" /><Column x={54 + i * 98} base={base} w={60} h={value * k} color={color} /><Mark x={54 + i * 98} y={base - value * k / 2 + 5}>{text}</Mark><Note x={54 + i * 98 + (i === 3 ? -6 : 0)} y={158}>{name}</Note></g>)}{['× 0.75', '× 0.80', '× 0.90'].map((text, i) => <Mark key={text} x={103 + i * 98} y={180}>{text}</Mark>)}<Note x={24} y={20} anchor="start">kWh</Note></>;
}

function FlowPlant() {
  return <>
    <Tank x={58} y={150} w={82} h={104} level={0.85} color={tone.stored} /><Tank x={342} y={150} w={82} h={104} level={0.85} color={tone.flow} /><rect x="158" y="46" width="40" height="84" fill={tone.stored} fillOpacity=".28" stroke={tone.stored} strokeWidth="1.8" /><rect x="202" y="46" width="40" height="84" fill={tone.flow} fillOpacity=".28" stroke={tone.flow} strokeWidth="1.8" /><Wire d="M200 40V136" tone={c.ink} dash="4 3" width={2.4} />
    <Wire d="M100 60H158" tone={tone.stored} width={7} /><Wire d="M158 120H100" tone={tone.stored} width={7} /><Wire d="M300 60H242" tone={tone.flow} width={7} /><Wire d="M242 120H300" tone={tone.flow} width={7} /><Wheel x={128} y={120} r={12} /><Wheel x={272} y={120} r={12} /><Arrow x1={142} y1={60} x2={112} y2={60} color={c.plot} width={2} /><Arrow x1={258} y1={60} x2={288} y2={60} color={c.plot} width={2} />
    <Wire d="M178 46V24H222V46" tone={tone.electric} width={3} /><Mark x={234} y={24} anchor="start" color={tone.electric}>to the converter</Mark><Mark x={58} y={106}>liquid A</Mark><Mark x={342} y={106}>liquid B</Mark><Mark x={200} y={156}>stack</Mark><Mark x={128} y={156}>pump</Mark><Mark x={272} y={156}>pump</Mark><Note x={200} y={182}>Ions cross the dashed membrane. The liquids stay apart.</Note>
  </>;
}

function PumpShare() {
  return <>
    <FlowBand x1={8} y1={70} x2={122} y2={70} size={75} tone={tone.electric} /><Mark x={58} y={66}>stack</Mark><Mark x={58} y={83}>250 kW DC</Mark><Box x={124} y={36} w={78} h={68} lines={['converter', '96%']} tone={tone.world} size={13} /><FlowBand x1={204} y1={70} x2={262} y2={70} size={72} tone={tone.electric} /><Mark x={226} y={75}>240</Mark><FlowBand x1={266} y1={68} x2={336} y2={68} size={68} tone={tone.electric} /><Mark x={294} y={73}>228</Mark><Mark x={342} y={64} anchor="start">to the</Mark><Mark x={342} y={81} anchor="start">grid</Mark>
    <FlowBand x1={163} y1={108} x2={163} y2={150} size={3} tone={tone.lost} /><Mark x={163} y={168}>10 lost</Mark><FlowBand x1={264} y1={112} x2={264} y2={150} size={4} tone={tone.lost} /><Mark x={264} y={168}>12 to pumps</Mark>
  </>;
}

function BreathingIron() {
  const cell = (x, title, out) => <g transform={`translate(${x} 0)`}><Mark x={94} y={18}>{title}</Mark><rect x="30" y="38" width="52" height="84" rx="3" fill={out ? tone.heat : tone.world} fillOpacity=".4" stroke={out ? tone.heat : tone.world} strokeWidth="2" /><rect x="82" y="38" width="26" height="84" fill={tone.flow} fillOpacity=".2" /><path d="M108 38V122" stroke={c.ink} strokeWidth="5" strokeDasharray="6 5" /><Mark x={56} y={76}>iron</Mark><Mark x={56} y={93}>{out ? '→ rust' : '← rust'}</Mark><Arrow x1={out ? 168 : 116} y1={80} x2={out ? 116 : 168} y2={80} color={tone.flow} width={3.2} /><Mark x={146} y={68}>oxygen</Mark><Mark x={94} y={146} color={tone.electric}>{out ? 'gives electricity' : 'takes electricity'}</Mark></g>;
  return <>{cell(0, 'discharge: breathe in', true)}{cell(206, 'charge: breathe out', false)}<Wire d="M202 26V152" tone={c.grid} width={1.5} /></>;
}

function LoopKinds() {
  const plant = (x, title, river) => <g transform={`translate(${x} 0)`}><Mark x={94} y={18}>{title}</Mark><Water x={16} y={42} w={56} h={20} /><Wire d="M16 34V62H72V34" width={2} /><Wire d="M62 62L110 124" tone={tone.flow} width={6} /><Wheel x={88} y={96} r={11} color={tone.electric} />{river ? <><path d="M104 122Q146 112 186 126V146Q146 132 104 142Z" fill={tone.flow} fillOpacity=".34" stroke={tone.flow} strokeWidth="1.8" /><Arrow x1={136} y1={128} x2={172} y2={133} color={tone.flow} width={2.6} /></> : <><Water x={108} y={124} w={62} h={18} /><Wire d="M108 116V142H170V116" width={2} /></>}<Note x={94} y={164}>{river ? 'joined to a river' : 'two pools of its own'}</Note></g>;
  return <>{plant(4, 'open loop', true)}{plant(206, 'closed loop', false)}<Wire d="M202 26V166" tone={c.grid} width={1.5} /></>;
}

function WeightAndWheel() {
  return <>
    <Mark x={92} y={18}>raised weight</Mark><Mark x={298} y={18}>flywheel speed window</Mark><Wire d="M40 150V34H132V150M40 34H132" width={5} /><Wire d="M86 34V62" tone={c.ink} width={2} /><rect x="64" y="62" width="44" height="26" fill={tone.stored} fillOpacity=".45" stroke={tone.stored} strokeWidth="2" /><Ground y={150} x1={16} x2={186} /><rect x="64" y="124" width="44" height="26" fill="none" stroke={tone.stored} strokeDasharray="4 3" strokeWidth="1.8" /><Dimension x1={120} x2={120} y1={88} y2={150} /><Mark x={142} y={116} anchor="start">100 m</Mark><Note x={92} y={174}>100 tonnes: about 27 kWh</Note>
    <FigurePlot x={236} y={36} w={140} h={98} xDomain={[0, 100]} yDomain={[0, 100]} xTicks={[[0, '0'], [50, 'half'], [100, 'full']]} yTicks={[[25, '25%'], [100, '100%']]}>{(px, py) => <><path d={'M' + samples(s => s * s / 100, 50, 100, 30).map(([a, b]) => `${px(a)} ${py(b)}`).join('L') + `V${py(25)}H${px(50)}Z`} fill={tone.stored} fillOpacity=".34" /><Curve points={samples(s => s * s / 100, 0, 100)} px={px} py={py} tone={tone.stored} width={3} /><Mark x={px(12)} y={py(74)} anchor="start">usable</Mark><Mark x={px(12)} y={py(74) + 17} anchor="start">75%</Mark><Arrow x1={px(44)} y1={py(66)} x2={px(82)} y2={py(48)} color={c.muted} width={1.6} /></>}</FigurePlot>
    <Note x={300} y={174}>energy left, by speed</Note>
  </>;
}

function VoltageWindow() {
  return <FigurePlot x={52} y={30} w={318} h={122} xDomain={[0, 100]} yDomain={[0, 100]} xTicks={[[0, '0'], [50, '50'], [80, '80'], [100, '100']]} yTicks={[[0, '0%'], [25, '25%'], [64, '64%'], [100, '100%']]} xLabel="Voltage (% of full)" yLabel="Energy still stored">{(px, py) => <>
    <path d={'M' + samples(v => v * v / 100, 50, 100, 40).map(([a, b]) => `${px(a)} ${py(b)}`).join('L') + `V${py(0)}H${px(50)}Z`} fill={tone.stored} fillOpacity=".22" /><Curve points={samples(v => v * v / 100, 0, 100)} px={px} py={py} tone={tone.stored} width={3.2} />{[50, 80, 100].map(v => <circle key={v} cx={px(v)} cy={py(v * v / 100)} r="5" fill={tone.stored} />)}<Mark x={px(4)} y={py(80)} anchor="start">The first 20 points of voltage</Mark><Mark x={px(4)} y={py(80) + 17} anchor="start">give up 36% of the energy.</Mark><Mark x={px(25)} y={py(34)} color={tone.lost}>too low to use</Mark>
  </>}</FigurePlot>;
}

function AirCavern() {
  return <>
    <Ground y={104} depth={106} /><path d="M126 150C126 118 274 118 274 150V178C274 206 126 206 126 178Z" fill={c.plot} stroke={tone.world} strokeWidth="2.4" /><path d="M126 150C126 118 274 118 274 150V178C274 206 126 206 126 178Z" fill={tone.flow} fillOpacity=".34" /><Mark x={200} y={158}>air under pressure</Mark><Mark x={200} y={175}>in a cavern</Mark>
    <Box x={92} y={44} w={92} h={38} lines={['compressor']} tone={tone.electric} size={13} /><Box x={216} y={44} w={84} h={38} lines={['turbine']} tone={tone.electric} size={13} /><Wire d="M160 82V126M240 126V82" tone={tone.flow} width={6} /><Arrow x1={160} y1={90} x2={160} y2={112} color={c.plot} width={2} /><Arrow x1={240} y1={114} x2={240} y2={92} color={c.plot} width={2} /><Arrow x1={52} y1={64} x2={88} y2={64} color={tone.electric} width={3} /><Mark x={48} y={60} anchor="end">power</Mark><Mark x={48} y={77} anchor="end">in</Mark><Arrow x1={302} y1={64} x2={338} y2={64} color={tone.electric} width={3} /><Mark x={344} y={60} anchor="start">power</Mark><Mark x={344} y={77} anchor="start">out</Mark>
    <path d="M130 42Q140 14 196 16Q252 14 258 40" fill="none" stroke={tone.heat} strokeWidth="3" strokeDasharray="6 4" /><Arrow x1={252} y1={26} x2={258} y2={42} color={tone.heat} width={3} /><Mark x={272} y={22} anchor="start" color={tone.heat}>keep this heat</Mark>
  </>;
}

function LiquidAir() {
  const box = (x, y, lines, color) => <Box x={x} y={y} w={88} h={42} lines={lines} tone={color} size={13} />;
  return <>{box(8, 40, ['cool air', 'to liquid'], tone.electric)}<Tank x={200} y={92} w={84} h={62} level={0.75} color={tone.flow} /><Mark x={200} y={66}>−194 °C</Mark><Mark x={200} y={18}>insulated tank</Mark>{box(304, 40, ['pump and', 'warm it'], tone.heat)}{box(304, 122, ['turbine'], tone.electric)}<Arrow x1={98} y1={61} x2={154} y2={61} color={tone.flow} width={3} /><Arrow x1={244} y1={61} x2={300} y2={61} color={tone.flow} width={3} /><Arrow x1={348} y1={84} x2={348} y2={118} color={tone.flow} width={3} /><Mark x={338} y={117} anchor="end">about 700 times the volume</Mark>
    <Arrow x1={302} y1={143} x2={250} y2={143} color={tone.electric} width={3} /><Mark x={242} y={148} anchor="end">electricity</Mark><Wire d="M330 84V96H52V88" tone={tone.stored} width={2.4} dash="5 4" /><Arrow x1={52} y1={98} x2={52} y2={85} color={tone.stored} width={2.4} /><Mark x={8} y={116} anchor="start" color={tone.stored}>save the cold</Mark></>;
}

function TwoInputs() {
  return <>
    <FlowBand x1={8} y1={58} x2={150} y2={58} size={70} tone={tone.electric} /><Mark x={72} y={54}>electricity</Mark><Mark x={72} y={71}>100 MWh</Mark><FlowBand x1={8} y1={124} x2={150} y2={124} size={28} tone={tone.heat} /><Mark x={72} y={129}>fuel 40 MWh</Mark><rect x="154" y="18" width="56" height="128" rx="6" fill={c.plot} stroke={tone.world} strokeWidth="2.2" /><Mark x={182} y={86}>plant</Mark><FlowBand x1={214} y1={82} x2={290} y2={82} size={49} tone={tone.electric} /><Mark x={246} y={87}>70</Mark>
    <Mark x={300} y={56} anchor="start">70 ÷ 100</Mark><Mark x={300} y={73} anchor="start">= 70%</Mark><Mark x={300} y={104} anchor="start">70 ÷ 140</Mark><Mark x={300} y={121} anchor="start">= 50%</Mark><Note x={200} y={170}>The second figure counts everything that went in.</Note>
  </>;
}

function LayeredTank() {
  return <>
    {[['70 °C', 0.42], ['50 °C', 0.26], ['30 °C', 0.12]].map(([t, opacity], k) => <g key={t}><rect x="60" y={30 + k * 42} width="110" height="42" fill={tone.heat} fillOpacity={opacity} /><Mark x={115} y={56 + k * 42}>{t}</Mark></g>)}<rect x="60" y="30" width="110" height="126" rx="8" fill="none" stroke={tone.world} strokeWidth="3" /><Wire d="M170 42H232" tone={tone.heat} width={7} /><Arrow x1={218} y1={42} x2={244} y2={42} color={tone.heat} width={3} /><Wire d="M170 146H232" tone={tone.flow} width={7} /><Arrow x1={234} y1={146} x2={184} y2={146} color={c.plot} width={2} />
    <Mark x={252} y={38} anchor="start">70 °C goes out</Mark><Note x={252} y={55} anchor="start">fine for a 60 °C job</Note><Mark x={252} y={100} anchor="start">mean: only 50 °C</Mark><Mark x={242} y={151} anchor="start">cool water returns</Mark>
  </>;
}

function IceAtNight() {
  const normal = [2, 2, 2, 3, 6, 9, 10, 7, 3, 2, 2, 2]; const ice = [7, 7, 7, 3, 3, 3, 3, 3, 3, 2, 2, 7];
  const step = (list, px, py) => list.map((v, k) => `${k ? 'L' : 'M'}${px(2 * k)} ${py(v)}L${px(2 * k + 2)} ${py(v)}`).join('');
  return <FigurePlot x={44} y={30} w={326} h={118} xDomain={[0, 24]} yDomain={[0, 12]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 5, 10]} xLabel="Hour of the day" yLabel="Chiller power (kW)">{(px, py) => <><path d={step(normal, px, py)} fill="none" stroke={tone.lost} strokeWidth="2.8" strokeDasharray="7 4" /><path d={step(ice, px, py) + `V${py(0)}H${px(0)}Z`} fill={tone.flow} fillOpacity=".2" /><path d={step(ice, px, py)} fill="none" stroke={tone.flow} strokeWidth="3" /><Mark x={px(3)} y={py(8.2)} color={tone.flow}>make ice</Mark><Mark x={px(17)} y={py(10)} anchor="start" color={tone.lost}>without ice</Mark><Mark x={px(12)} y={py(1.2)}>ice melts and cools</Mark></>}</FigurePlot>;
}

function PumpedHeat() {
  return <>
    <Mark x={200} y={18}>hot store</Mark><rect x="140" y="28" width="120" height="40" rx="6" fill={tone.heat} fillOpacity=".38" stroke={tone.heat} strokeWidth="2" /><Mark x={200} y={53}>400 °C</Mark><rect x="140" y="136" width="120" height="40" rx="6" fill={tone.flow} fillOpacity=".34" stroke={tone.flow} strokeWidth="2" /><Mark x={200} y={161}>20 °C</Mark><Mark x={200} y={196}>cold store</Mark>
    <Box x={78} y={84} w={82} h={36} lines={['heat pump']} tone={tone.world} size={13} /><Box x={240} y={84} w={82} h={36} lines={['engine']} tone={tone.world} size={13} /><Arrow x1={152} y1={134} x2={134} y2={122} color={tone.heat} width={4} /><Arrow x1={126} y1={82} x2={152} y2={66} color={tone.heat} width={5} /><Arrow x1={248} y1={66} x2={274} y2={82} color={tone.heat} width={5} /><Arrow x1={266} y1={122} x2={248} y2={134} color={tone.heat} width={4} />
    <FlowBand x1={20} y1={102} x2={76} y2={102} size={22} tone={tone.electric} /><Mark x={40} y={82}>charge</Mark><FlowBand x1={326} y1={102} x2={380} y2={102} size={12} tone={tone.electric} /><Mark x={352} y={82}>discharge</Mark>
  </>;
}

function SplitWater() {
  return <>
    <path d="M118 52V154H282V52" fill={tone.flow} fillOpacity=".2" stroke={tone.world} strokeWidth="2.6" /><Wire d="M200 58V154" tone={c.ink} width={3} dash="5 4" /><rect x="146" y="66" width="12" height="76" fill={c.ink} fillOpacity=".7" /><rect x="242" y="66" width="12" height="76" fill={c.ink} fillOpacity=".7" /><Wire d="M152 66V24H248V66" tone={tone.electric} width={3} /><rect x="176" y="12" width="48" height="24" rx="4" fill={c.plot} stroke={tone.electric} strokeWidth="2" /><Mark x={200} y={29}>power</Mark>
    {[[166, 126], [170, 104], [164, 84], [174, 72], [168, 116], [172, 92]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="4.5" fill={tone.stored} />)}{[[234, 122], [230, 98], [234, 78]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="4.5" fill={tone.sun} />)}<Mark x={108} y={90} anchor="end" color={tone.stored}>hydrogen</Mark><Note x={108} y={107} anchor="end">two parts</Note><Mark x={292} y={90} anchor="start" color={tone.sun}>oxygen</Mark><Note x={292} y={107} anchor="start">one part</Note><Mark x={200} y={178}>water, H₂O</Mark>
  </>;
}

function ThreeMachines() {
  const part = (x, title, size, unit, shape) => <g><Mark x={x} y={18}>{title}</Mark>{shape}<Note x={x} y={132}>{size}</Note><Mark x={x} y={151}>{unit}</Mark></g>;
  return <>{part(64, 'electrolyser', 'how fast you fill', 'kW in', <Box x={28} y={46} w={72} h={50} lines={['split']} tone={tone.electric} size={13} />)}{part(200, 'store', 'how much you hold', 'kg', <Tank x={200} y={108} w={78} h={80} level={0.75} color={tone.stored} />)}{part(336, 'fuel cell', 'how fast you use it', 'kW out', <Box x={300} y={46} w={72} h={50} lines={['join']} tone={tone.electric} size={13} />)}<Arrow x1={104} y1={71} x2={156} y2={71} color={tone.stored} width={3} /><Arrow x1={244} y1={71} x2={296} y2={71} color={tone.stored} width={3} /></>;
}

function HeatingValues() {
  return <>
    <rect x="16" y="34" width="306" height="36" rx="4" fill={tone.stored} fillOpacity=".34" stroke={tone.stored} strokeWidth="1.8" /><Mark x={169} y={57}>33.3 kWh: lower heating value</Mark><rect x="16" y="88" width="306" height="36" rx="4" fill={tone.stored} fillOpacity=".34" stroke={tone.stored} strokeWidth="1.8" /><rect x="322" y="88" width="56" height="36" rx="4" fill={tone.heat} fillOpacity=".4" stroke={tone.heat} strokeWidth="1.8" /><Mark x={169} y={111}>39.4 kWh: higher heating value</Mark><Mark x={350} y={111}>6.1</Mark><Note x={200} y={20}>heat from 1 kg of hydrogen</Note><Note x={384} y={146} anchor="end">freed when the steam turns back to water</Note>
  </>;
}

function HydrogenBackwards() {
  const steps = [['load needs', '4,800 kWh', tone.electric], ['into fuel cell', '9,600 kWh', tone.stored], ['at discharge', '288 kg', tone.stored], ['stored before', '320 kg', tone.stored]];
  return <>{steps.map(([name, value, color], k) => <g key={name}><Box x={8 + k * 98} y={42} w={90} h={44} lines={[value]} tone={color} strong size={13} /><Note x={53 + k * 98} y={30}>{name}</Note></g>)}{['÷ 0.50', '÷ 33.3', '÷ 0.90'].map((text, k) => <g key={text}><path d={`M${60 + k * 98} 92Q${102 + k * 98} 122 ${140 + k * 98} 94`} fill="none" stroke={c.muted} strokeWidth="2" /><Arrow x1={134 + k * 98} y1={99} x2={143 + k * 98} y2={91} color={c.muted} width={2} /><Mark x={102 + k * 98} y={130}>{text}</Mark></g>)}<Note x={200} y={158}>Start at the load and work back to the tank.</Note></>;
}

function DutyShapes() {
  const card = (x, y, title, note, d) => <g><rect x={x} y={y} width="184" height="80" rx="6" fill={c.plot} stroke={c.grid} strokeWidth="1.6" /><path d={d} transform={`translate(${x} ${y})`} fill={tone.electric} fillOpacity=".34" stroke={tone.electric} strokeWidth="2" /><Mark x={x + 10} y={y + 18} anchor="start">{title}</Mark><Note x={x + 92} y={y + 74}>{note}</Note></g>;
  return <>{card(10, 10, 'pulse', 'one minute', 'M94 56V8H100V56Z')}{card(206, 10, 'daily', 'a few hours each day', 'M20 56V36H42V56ZM76 56V36H98V56ZM132 56V36H154V56Z')}{card(10, 102, 'calm spell', 'two or three days', 'M50 56V38H138V56Z')}{card(206, 102, 'season', 'summer to winter', 'M10 56C40 56 50 30 92 30C134 30 144 56 174 56Z')}</>;
}

function TwoWaysToFall() {
  const need = t => 4 * t;
  return <FigurePlot x={48} y={30} w={322} h={130} xDomain={[0, 40]} yDomain={[0, 160]} xTicks={[0, 12, 24, 36]} yTicks={[0, 48, 96, 144]} xLabel="Hours without other supply" yLabel="Energy delivered (kWh)">{(px, py) => <>
    <Curve points={[[0, 0], [40, need(40)]]} px={px} py={py} tone={c.ink} width={2.4} dash="3 5" /><Curve points={[[0, 0], [24, 96], [40, 96]]} px={px} py={py} tone={tone.stored} width={3.2} /><Curve points={[[0, 0], [32, 96], [40, 96]]} px={px} py={py} tone={tone.lost} width={3} dash="8 4" /><Mark x={px(30)} y={py(140)} anchor="end">the load needs this</Mark><Mark x={px(1)} y={py(112)} anchor="start" color={tone.stored}>empty after 24 h</Mark><Mark x={px(26)} y={py(52)} anchor="start" color={tone.lost}>only 3 kW: always</Mark><Mark x={px(26)} y={py(52) + 17} anchor="start" color={tone.lost}>behind the load</Mark>
  </>}</FigurePlot>;
}

function FastAndSlow() {
  const jag = t => 6 + 3 * Math.sin(t * 2.1) * Math.cos(t * 0.9); const slow = t => (t < 1 ? 6 * t : 6);
  return <FigurePlot x={46} y={30} w={324} h={112} xDomain={[0, 12]} yDomain={[0, 10]} xTicks={[0, 4, 8, 12]} yTicks={[0, 5, 10]} xLabel="Hours" yLabel="Power needed (kW)">{(px, py) => <>
    <path d={'M' + samples(slow, 0, 12, 80).map(([a, b]) => `${px(a)} ${py(b)}`).join('L') + `V${py(0)}H${px(0)}Z`} fill={tone.stored} fillOpacity=".3" /><Curve points={samples(jag, 0, 12, 240)} px={px} py={py} tone={tone.electric} width={2.8} /><Mark x={px(6)} y={py(2.2)}>slow store carries the steady part</Mark><Mark x={px(11.9)} y={py(9.6)} anchor="end" color={tone.electric}>fast store fills the wiggles</Mark>
  </>}</FigurePlot>;
}

export default {
  'cell-weights': [186, CellWeights], 'sodium-two-ways': [194, SodiumTwoWays], 'aged-sizing': [190, AgedSizing],
  'flow-plant': [192, FlowPlant], 'pump-share': [178, PumpShare], 'breathing-iron': [156, BreathingIron],
  'loop-kinds': [174, LoopKinds], 'weight-and-wheel': [184, WeightAndWheel], 'voltage-window': [200, VoltageWindow],
  'air-cavern': [214, AirCavern], 'liquid-air': [172, LiquidAir], 'two-inputs': [180, TwoInputs],
  'layered-tank': [168, LayeredTank], 'ice-at-night': [196, IceAtNight], 'pumped-heat': [204, PumpedHeat],
  'split-water': [188, SplitWater], 'three-machines': [160, ThreeMachines], 'heating-values': [156, HeatingValues], 'hydrogen-backwards': [168, HydrogenBackwards],
  'duty-shapes': [192, DutyShapes], 'two-ways-to-fall': [208, TwoWaysToFall], 'fast-and-slow': [190, FastAndSlow],
};
