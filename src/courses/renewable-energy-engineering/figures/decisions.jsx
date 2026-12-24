import React from 'react';
import { Arrow, Box, c, Column, Cross, FigurePlot, FlowBand, Mark, Note, Tick, tone, Wire } from './parts.jsx';

function ShrinkingCredits() {
  return <>{[[121, 'paid in year 2', '121'], [110, 'worth in year 1', '110'], [100, 'worth today', '100']].map(([value, name, text], k) => <g key={name}><Column x={330 - k * 130} base={138} w={64} h={value * 0.88} color={k === 2 ? tone.electric : tone.world} /><Mark x={330 - k * 130} y={138 - value * 0.44 + 5}>{text}</Mark><Note x={330 - k * 130} y={158}>{name}</Note></g>)}{[265, 135].map(x => <g key={x}><Arrow x1={x + 22} y1={62} x2={x - 22} y2={62} color={c.muted} width={2.4} /><Mark x={x} y={50}>÷ 1.10</Mark></g>)}</>;
}

function StorageCosts() {
  const parts = [['pack, today', 1000, tone.stored, '1,000'], ['upkeep', 100, tone.world, '100'], ['charging', 50, tone.electric, '50']]; let left = 14;
  return <>{parts.map(([name, value, color, text], k) => { const x = left; const w = value * 0.3; left += w; return <g key={name}><rect x={x} y="34" width={w} height="36" fill={color} fillOpacity=".4" stroke={color} strokeWidth="1.8" />{k === 0 && <Mark x={x + w / 2} y={57}>{`${name}: ${text} credits`}</Mark>}{k > 0 && <><Wire d={`M${x + w / 2} 34V24`} tone={c.muted} width={1.4} /></>}</g>; })}<Mark x={312} y={18} anchor="end">upkeep 100</Mark><Mark x={324} y={18} anchor="start">charge 50</Mark>
    <Wire d="M14 88H359" tone={c.ink} width={2.4} /><rect x="14" y="104" width="248" height="32" rx="3" fill={tone.electric} fillOpacity=".34" stroke={tone.electric} strokeWidth="1.8" /><Mark x={138} y={125}>energy that comes out: 72.7 kWh</Mark><Mark x={272} y={125} anchor="start">= 15.81 each</Mark><Note x={200} y={158}>every amount already turned into today’s value</Note></>;
}

function CheapButAbsent() {
  const row = (y, name, cost, evening) => <g><Mark x={14} y={y + 20} anchor="start">{name}</Mark><rect x="120" y={y} width={cost * 9} height="30" rx="3" fill={tone.world} fillOpacity=".35" stroke={tone.world} strokeWidth="1.8" /><Mark x={128} y={y + 20} anchor="start">{cost}</Mark>{evening ? <Tick x={334} y={y + 15} size={9} /> : <Cross x={334} y={y + 15} size={8} />}</g>;
  return <><Mark x={120} y={18} anchor="start">cost per kWh</Mark><Mark x={334} y={18}>evening served?</Mark>{row(30, 'solar only', 6, false)}{row(76, 'solar + store', 11, true)}{row(122, 'wind + store', 14, true)}<Note x={200} y={176}>Drop the design that fails first. Then compare costs.</Note></>;
}

function LifeStages() {
  const stages = [['mine', 'materials'], ['make', 'factory'], ['build', 'site works'], ['use', 'repairs, power'], ['end', 'reuse, waste']];
  return <>{stages.map(([name, note], k) => <g key={name}><Box x={8 + k * 78} y={40} w={70} h={40} lines={[name]} tone={k === 3 ? tone.electric : tone.world} strong={k === 3} size={13} /><Arrow x1={43 + k * 78} y1={36} x2={43 + k * 78} y2={18} color={tone.lost} width={2.4} /><Note x={43 + k * 78} y={98}>{note.split(' ')[0].replace(',', '')}</Note>{note.includes(' ') && <Note x={43 + k * 78} y={115}>{note.split(' ')[1]}</Note>}</g>)}<Mark x={82} y={26} color={tone.lost}>emissions</Mark><FlowBand x1={277} y1={124} x2={277} y2={168} size={14} tone={tone.electric} /><Mark x={264} y={146} anchor="end">useful kWh</Mark><path d="M355 124V176Q355 186 345 186H52Q42 186 42 176V126" fill="none" stroke={tone.stored} strokeWidth="2.2" strokeDasharray="6 4" /><Arrow x1={42} y1={140} x2={42} y2={123} color={tone.stored} width={2.2} /><Mark x={56} y={176} anchor="start" color={tone.stored}>recovered material</Mark></>;
}

function TwoFootprints() {
  const spots = [[64, 58], [150, 44], [232, 66], [90, 126], [180, 118], [252, 134]];
  return <><rect x="16" y="22" width="274" height="140" rx="6" fill={tone.electric} fillOpacity=".08" stroke={tone.electric} strokeWidth="2" strokeDasharray="6 4" /><Wire d="M16 92H100L150 88L232 96H290M100 92L64 58M100 92L90 126M150 88V44M180 90V118M232 96V66M232 96L252 134" tone={tone.lost} width={4} />{spots.map(([x, y]) => <g key={x}><rect x={x - 8} y={y - 8} width="16" height="16" fill={tone.lost} fillOpacity=".7" /><circle cx={x} cy={y} r="3" fill={c.plot} /></g>)}<Mark x={300} y={48} anchor="start" color={tone.lost}>built on:</Mark><Note x={300} y={65} anchor="start">pads, roads</Note><Mark x={300} y={112} anchor="start" color={tone.electric}>whole site:</Mark><Note x={300} y={129} anchor="start">still farmed,</Note><Note x={300} y={146} anchor="start">but changed</Note></>;
}

function SpreadThinner() {
  const row = (y, kwh, result) => <g><rect x="16" y={y} width={kwh * 1.04} height="34" rx="3" fill={tone.electric} fillOpacity=".3" stroke={tone.electric} strokeWidth="1.8" /><Mark x={16 + kwh * 0.52} y={y + 22}>{`${kwh},000 kWh`}</Mark><Mark x={288} y={y + 22} anchor="start">{result}</Mark></g>;
  return <><Mark x={16} y={18} anchor="start">10,000 kg CO₂e, shared over a lifetime of energy</Mark>{row(32, 250, '0.040 kg each')}{row(82, 200, '0.050 kg each')}<Note x={16} y={138} anchor="start">Less energy means a larger share for each kWh.</Note></>;
}

function Dominated() {
  const points = [[3, 30, 'A'], [5, 16, 'B'], [8, 9, 'C'], [7, 26, 'D']];
  return <FigurePlot x={48} y={30} w={320} h={130} xDomain={[0, 10]} yDomain={[0, 40]} xTicks={[0, 5, 10]} yTicks={[0, 20, 40]} xLabel="Land (ha)" yLabel="Emissions (tonnes)">{(px, py) => <>
    <rect x={px(5)} y={py(40)} width={px(10) - px(5)} height={py(16) - py(40)} fill={tone.lost} fillOpacity=".12" />{points.map(([x, y, name]) => <g key={name}><circle cx={px(x)} cy={py(y)} r="7" fill={name === 'D' ? tone.lost : tone.electric} /><Mark x={px(x) + 13} y={py(y) + 5} anchor="start">{name}</Mark></g>)}<Mark x={px(9.8)} y={py(34)} anchor="end" color={tone.lost}>worse than B both ways</Mark>
  </>}</FigurePlot>;
}

export default {
  'shrinking-credits': [168, ShrinkingCredits], 'storage-costs': [168, StorageCosts], 'cheap-but-absent': [186, CheapButAbsent],
  'life-stages': [196, LifeStages], 'two-footprints': [174, TwoFootprints], 'spread-thinner': [148, SpreadThinner], dominated: [208, Dominated],
};
