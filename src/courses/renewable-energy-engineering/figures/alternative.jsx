import React from 'react';
import {
  Arrow, Box, c, Curve, FigurePlot, FlowBand, Ground, Label, Mark, Note, samples, Tag, tone, Water, Wheel, Wire,
} from './parts.jsx';

function TideTwoWays() {
  return <>
    <Mark x={98} y={18}>tidal range</Mark><Mark x={302} y={18}>tidal stream</Mark>
    <Water x={10} y={48} w={78} h={102} /><Water x={114} y={92} w={76} h={58} /><rect x="88" y="34" width="26" height="116" fill={tone.world} fillOpacity=".4" stroke={tone.world} strokeWidth="2" /><path d="M88 120H114" stroke={c.plot} strokeWidth="14" /><Wheel x={101} y={120} r={11} color={tone.electric} /><Arrow x1={48} y1={120} x2={84} y2={120} color={tone.flow} width={2.8} /><Arrow x1={118} y1={120} x2={152} y2={120} color={tone.flow} width={2.8} />
    <Arrow x1={146} y1={76} x2={146} y2={50} color={c.muted} width={1.6} /><Arrow x1={146} y1={62} x2={146} y2={88} color={c.muted} width={1.6} /><Mark x={154} y={68} anchor="start">drop</Mark><Note x={98} y={174}>trapped water falls</Note><Note x={98} y={191}>through a wall</Note>
    <Water x={212} y={44} w={180} h={106} /><path d="M298 150V100" stroke={tone.world} strokeWidth="5" /><path d="M298 100V66M298 100L326 118M298 100L270 118" stroke={tone.electric} strokeWidth="5" strokeLinecap="round" />{[72, 98, 124].map(y => <Arrow key={y} x1={218} y1={y} x2={256} y2={y} color={tone.flow} width={2.8} />)}<Ground y={150} x1={10} x2={392} /><Note x={302} y={174}>a rotor stands in</Note><Note x={302} y={191}>the moving water</Note>
  </>;
}

function WaveMachines() {
  return <>
    <Mark x={98} y={18}>floating buoy</Mark><Mark x={302} y={18}>trapped air</Mark><path d="M8 84q22 -24 45 0t45 0t45 0t45 0V160H8Z" fill={tone.flow} fillOpacity=".25" stroke={tone.flow} strokeWidth="1.8" />
    <ellipse cx="98" cy="80" rx="30" ry="13" fill={tone.sun} fillOpacity=".75" stroke={c.ink} strokeWidth="2" /><Wire d="M98 93V126" tone={c.ink} width={2.6} /><rect x="84" y="126" width="28" height="30" rx="3" fill={c.plot} stroke={tone.electric} strokeWidth="2.4" /><Arrow x1={98} y1={60} x2={98} y2={34} color={c.ink} width={2.2} /><Arrow x1={142} y1={56} x2={142} y2={40} color={tone.flow} width={2} /><Arrow x1={142} y1={44} x2={142} y2={62} color={tone.flow} width={2} /><Mark x={120} y={146} anchor="start">generator</Mark>
    <path d="M208 92q15 -20 30 0q15 20 30 4V160H208Z" fill={tone.flow} fillOpacity=".25" stroke={tone.flow} strokeWidth="1.8" /><path d="M270 160V34H320M362 34H374V160" fill="none" stroke={tone.world} strokeWidth="7" /><path d="M273 104h98V160H273Z" fill={tone.flow} fillOpacity=".25" /><path d="M273 104h98" stroke={tone.flow} strokeWidth="2" /><Wheel x={341} y={38} r={14} color={tone.electric} /><Arrow x1={341} y1={92} x2={341} y2={60} color={c.muted} width={2.2} dashed="4 3" /><Mark x={308} y={78}>air</Mark><Arrow x1={296} y1={138} x2={296} y2={112} color={tone.flow} width={2.2} />
    <Ground y={160} /><Note x={98} y={184}>it rides up and down</Note><Note x={302} y={184}>water pushes air to a turbine</Note>
  </>;
}

function OceanLayers() {
  return <>
    <Water x={8} y={30} w={190} h={160} opacity={0.12} /><rect x="8" y="34" width="190" height="38" fill={tone.heat} fillOpacity=".22" /><rect x="8" y="150" width="190" height="40" fill={tone.flow} fillOpacity=".35" /><Mark x={66} y={58}>300 K (27 °C)</Mark><Mark x={66} y={175}>280 K (7 °C)</Mark><Wire d="M154 20V58" tone={tone.heat} width={7} /><Wire d="M178 20V172" tone={tone.flow} width={7} /><Note x={80} y={112}>about 1 km of water</Note>
    <Mark x={304} y={36}>best possible share</Mark><Mark x={304} y={53}>turned into work</Mark><rect x="222" y="68" width="164" height="30" fill={tone.heat} fillOpacity=".2" stroke={tone.heat} strokeWidth="1.6" /><rect x="222" y="68" width={164 * 0.0667} height="30" fill={tone.electric} fillOpacity=".7" /><Mark x={314} y={88}>1 − 280/300 = 6.7%</Mark><Note x={304} y={124}>Heat below ground at 400 K</Note><Note x={304} y={141}>can reach 25%.</Note><rect x="222" y="152" width="164" height="30" fill={tone.heat} fillOpacity=".2" stroke={tone.heat} strokeWidth="1.6" /><rect x="222" y="152" width="41" height="30" fill={tone.electric} fillOpacity=".7" /><Mark x={324} y={172}>1 − 300/400</Mark>
  </>;
}

function SteamThreeWays() {
  const plant = (x, title, body, a, b) => <g><Mark x={x} y={18}>{title}</Mark><rect x={x - 58} y="150" width="116" height="26" fill={tone.heat} fillOpacity=".25" />{body}<Wheel x={x + 22} y={52} r={16} color={tone.electric} /><Note x={x} y={196}>{a}</Note><Note x={x} y={213}>{b}</Note></g>;
  return <>
    {plant(68, 'dry steam', <><Wire d="M46 170V52H74" tone={tone.heat} width={5} /><Mark x={54} y={112} anchor="start">steam</Mark></>, 'steam goes', 'straight in')}
    {plant(200, 'flash', <><Wire d="M178 170V112M178 92V52H206" tone={tone.heat} width={5} /><rect x="164" y="88" width="28" height="28" rx="5" fill={c.plot} stroke={c.ink} strokeWidth="2" /><Mark x={200} y={106} anchor="start">lower</Mark><Mark x={200} y={122} anchor="start">pressure</Mark></>, 'hot water', 'turns to steam')}
    {plant(332, 'binary', <><Wire d="M290 170V118H318V170" tone={tone.heat} width={5} /><path d="M304 106V52H338M354 66V106H304" fill="none" stroke={tone.stored} strokeWidth="4" /><rect x="282" y="98" width="86" height="28" rx="5" fill={c.plot} stroke={c.ink} strokeWidth="2" /><Mark x={325} y={117}>heat swap</Mark></>, 'a second fluid', 'does the work')}
    <path d="M134 26V204M266 26V204" stroke={c.grid} strokeWidth="1.5" />
  </>;
}

function BiomassRoutes() {
  const rows = [['dry wood, straw', 'burn', 'heat', tone.heat], ['dry wood, straw', 'gasify', 'fuel gas', tone.stored], ['wet manure, food', 'digest', 'biogas', tone.stored], ['sugar, starch', 'ferment', 'ethanol', tone.stored]];
  return <>{rows.map(([from, how, to, color], k) => <g key={how}><Box x={8} y={12 + k * 42} w={124} h={32} lines={[from]} tone={tone.world} size={13} /><Arrow x1={134} y1={28 + k * 42} x2={156} y2={28 + k * 42} color={c.muted} /><Box x={158} y={12 + k * 42} w={90} h={32} lines={[how]} tone={tone.flow} strong size={13} /><Arrow x1={250} y1={28 + k * 42} x2={272} y2={28 + k * 42} color={c.muted} /><Box x={274} y={12 + k * 42} w={118} h={32} lines={[to]} tone={color} size={13} /></g>)}</>;
}

function WetAndDry() {
  const pile = (x, water, title, kwh) => <g><Mark x={x} y={18}>{title}</Mark><rect x={x - 40} y={30} width="80" height={110 * water} fill={tone.flow} fillOpacity=".35" stroke={tone.flow} strokeWidth="1.8" /><rect x={x - 40} y={30 + 110 * water} width="80" height={110 * (1 - water)} fill={tone.stored} fillOpacity=".35" stroke={tone.stored} strokeWidth="1.8" /><Mark x={x} y={34 + 55 * water + 1}>{`${water * 100} kg water`}</Mark><Mark x={x} y={144 - 55 * (1 - water)}>{`${100 - water * 100} kg dry`}</Mark><Mark x={x} y={162}>{kwh}</Mark></g>;
  return <>{pile(90, 0.2, 'dried wood, 100 kg', 'about 400 kWh of heat')}{pile(300, 0.5, 'fresh wood, 100 kg', 'about 220 kWh of heat')}<Note x={200} y={186}>Same weight, about half the heat.</Note></>;
}

function UsefulHeat() {
  return <>
    <FlowBand x1={6} y1={86} x2={106} y2={86} size={96} tone={tone.stored} /><Mark x={42} y={82}>fuel</Mark><Mark x={42} y={99}>1.2 MW</Mark><rect x="108" y="22" width="56" height="128" rx="6" fill={c.plot} stroke={tone.world} strokeWidth="2.2" /><Mark x={136} y={91}>plant</Mark>
    <FlowBand x1={168} y1={38} x2={286} y2={38} size={29} tone={tone.electric} /><Mark x={294} y={43} anchor="start">0.36 electricity</Mark><FlowBand x1={168} y1={82} x2={286} y2={82} size={24} tone={tone.heat} /><Mark x={294} y={87} anchor="start">0.30 heat used</Mark><FlowBand x1={168} y1={117} x2={250} y2={117} size={14} tone={tone.lost} /><Mark x={258} y={114} anchor="start">0.18 recovered,</Mark><Mark x={258} y={130} anchor="start">but nobody needs it</Mark><FlowBand x1={136} y1={152} x2={136} y2={204} size={29} tone={tone.lost} /><Mark x={164} y={190} anchor="start">0.36 lost straight away</Mark>
  </>;
}

function Regrowth() {
  return <FigurePlot x={50} y={30} w={320} h={110} xDomain={[0, 80]} yDomain={[0, 1.15]} xTicks={[0, 20, 40, 60, 80]} yTicks={[[0, '0'], [1, 'all']]} xLabel="Years after burning" yLabel="Carbon still in the air">{(px, py) => <>
    <Curve points={[[0, 1], [1, 0], [80, 0]]} px={px} py={py} tone={tone.electric} width={3} dash="7 4" /><Curve points={samples(t => 1 / (1 + Math.exp((t - 38) / 9)), 0, 80)} px={px} py={py} tone={tone.lost} width={3} /><Mark x={px(7)} y={py(0.2)} anchor="start" color={tone.electric}>yearly crop</Mark><Mark x={px(43)} y={py(0.72)} anchor="start" color={tone.lost}>one slow forest</Mark>
  </>}</FigurePlot>;
}

function CellPaths() {
  const cell = (y, charging) => <g transform={`translate(0 ${y})`}>
    <Tag y={20}>{charging ? 'CHARGE' : 'DISCHARGE'}</Tag><Wire d="M92 88V46H308V88" tone={tone.electric} width={3} /><Box x={158} y={30} w={84} h={32} lines={[charging ? 'charger' : 'load']} tone={c.ink} size={13} />
    <Arrow x1={charging ? 296 : 256} y1={46} x2={charging ? 256 : 298} y2={46} color={tone.electric} width={3.2} /><Arrow x1={charging ? 144 : 104} y1={46} x2={charging ? 102 : 146} y2={46} color={tone.electric} width={3.2} /><Mark x={276} y={32} color={tone.electric}>electrons</Mark>
    <rect x="66" y="88" width="268" height="58" rx="4" fill={tone.flow} fillOpacity=".1" stroke={tone.world} strokeWidth="1.8" /><rect x="66" y="88" width="50" height="58" fill={c.axis} fillOpacity=".4" /><rect x="284" y="88" width="50" height="58" fill={tone.stored} fillOpacity=".35" /><Wire d="M200 88V146" tone={c.ink} dash="4 4" width={2} /><Label x={91} y={123} size={18}>−</Label><Label x={309} y={123} size={18}>+</Label>
    {[104, 130].map((iy, k) => { const x = charging ? 250 - k * 82 : 150 + k * 82; return <g key={iy}><circle cx={x} cy={iy} r="8" fill={tone.heat} /><path d={`M${x - 4} ${iy}h8M${x} ${iy - 4}v8`} stroke={c.plot} strokeWidth="1.8" /><Arrow x1={charging ? x - 11 : x + 11} y1={iy} x2={charging ? x - 34 : x + 34} y2={iy} color={tone.heat} width={2.4} /></g>; })}
  </g>;
  return <>{cell(0, false)}<Mark x={260} y={166} color={tone.heat}>lithium ions</Mark><Mark x={140} y={166}>separator</Mark>{cell(170, true)}<Note x={200} y={336}>Electrons take the outside path. Ions cross inside.</Note></>;
}

function PackOfCells() {
  const cell = (x, y, k) => <g key={k}><rect x={x} y={y} width="50" height="32" rx="3" fill={c.plot} /><rect x={x} y={y} width="50" height="32" rx="3" fill={tone.electric} fillOpacity=".24" stroke={tone.electric} strokeWidth="1.8" /><rect x={x + 50} y={y + 10} width="5" height="12" fill={tone.electric} /><Mark x={x + 25} y={y + 21}>3.2 V</Mark></g>;
  return <>{[34, 102].map((y, row) => <g key={y}><Wire d={`M24 ${y + 16}H316`} tone={c.ink} width={2.4} />{[44, 112, 180, 248].map((x, k) => cell(x, y, k))}<Mark x={170} y={y - 8}>{row === 0 ? '4 × 3.2 V = 12.8 V, 100 Ah' : 'the same again: 12.8 V, 100 Ah'}</Mark></g>)}<Wire d="M24 50V118M316 50V118M316 84H332" tone={c.ink} width={2.4} /><Mark x={340} y={72} anchor="start">12.8 V</Mark><Mark x={340} y={89} anchor="start">200 Ah</Mark><Note x={200} y={160}>12.8 V × 200 Ah = 2,560 Wh, or 2.56 kWh</Note></>;
}

function ChemistryChoices() {
  const rows = [['LFP', 'no nickel or cobalt', 'heavier than NMC'], ['NMC', 'light for its energy', 'uses nickel and cobalt'], ['lead–acid', 'well-known supply', 'heavy, shallow use'], ['sodium-ion', 'common materials', 'check cold and weight'], ['flow', 'tanks set the hours', 'pumps and pipes']];
  return <><Mark x={96} y={18} color={tone.electric} anchor="start">in its favour</Mark><Mark x={256} y={18} color={tone.lost} anchor="start">to check</Mark>{rows.map(([name, good, check], k) => <g key={name}><path d={`M8 ${28 + k * 30}H392`} stroke={c.grid} strokeWidth="1.4" /><Mark x={10} y={48 + k * 30} anchor="start">{name}</Mark><Note x={96} y={48 + k * 30} anchor="start" color={c.ink}>{good}</Note><Note x={256} y={48 + k * 30} anchor="start" color={c.ink}>{check}</Note></g>)}</>;
}

export default {
  'tide-two-ways': [202, TideTwoWays], 'wave-machines': [194, WaveMachines], 'ocean-layers': [200, OceanLayers], 'steam-three-ways': [222, SteamThreeWays],
  'biomass-routes': [180, BiomassRoutes], 'wet-and-dry': [196, WetAndDry], 'useful-heat': [212, UsefulHeat], regrowth: [186, Regrowth],
  'battery-chemistry': [346, CellPaths], 'pack-of-cells': [172, PackOfCells], 'chemistry-choices': [184, ChemistryChoices],
};
