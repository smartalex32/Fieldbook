import React from 'react';
import { presentValue, projects, runningBalance, timedAmounts } from '../labs/models.js';
import { Arrow, Bar, c, Curve, FigurePlot, Flow, Guide, KeyItem, Label, Mark, Pump, samples, Strip, Text, tone } from './parts.jsx';

function QuickOrLarge() {
  const quick = [-20, -8, 4, 4, 4, 4, 4]; const large = Array.from({ length: 7 }, (_, k) => -100 + 30 * k);
  return <FigurePlot x={56} y={36} w={250} h={176} xDomain={[0, 6]} yDomain={[-105, 90]} xTicks={[0, 2, 4, 6]} yTicks={[-100, 0, 80]} xLabel="Year" yLabel="Money recovered so far">{(px, py) => <>
    <path d={`M${px(0)} ${py(0)}H${px(6)}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" />
    <Curve points={quick.map((v, k) => [k, v])} px={px} py={py} tone={tone.first} /><Curve points={large.map((v, k) => [k, v])} px={px} py={py} tone={tone.second} />
    <circle cx={px(2)} cy={py(4)} r="4.5" fill={tone.first} /><circle cx={px(4)} cy={py(20)} r="4.5" fill={tone.second} />
    <Text x={px(6) + 8} y={py(80) + 4} anchor="start" lines={['larger job', '+80']} tone={tone.second} /><Text x={px(6) + 8} y={py(4) - 6} anchor="start" lines={['quick job', '+4']} /></>}</FigurePlot>;
}

function OneSlot() {
  return <><Mark x={100} y={22}>One place for a pump</Mark><path d="M66 120h68v14H66Z" fill={c.axis} fillOpacity=".35" stroke={c.axis} strokeWidth="1.8" /><Mark x={100} y={152} color={c.muted}>choose one</Mark>
    <Pump x={46} y={84} /><Pump x={154} y={84} color={tone.second} /><Arrow x1={60} y1={92} x2={86} y2={114} color={tone.first} /><Arrow x1={140} y1={92} x2={114} y2={114} color={tone.second} dashed="4 3" />
    <path d="M200 14V160" stroke={c.grid} strokeWidth="2" /><Mark x={300} y={22}>Two separate jobs</Mark>
    <Pump x={252} y={110} /><path d="M218 116h68v14h-68Z" fill={c.axis} fillOpacity=".35" stroke={c.axis} strokeWidth="1.8" />
    <g fill={tone.second} fillOpacity=".15" stroke={tone.second} strokeWidth="2"><path d="M320 78h58v34h-58ZM312 78l37 -24l37 24Z" /></g><path d="M314 116h70v14h-70Z" fill={c.axis} fillOpacity=".35" stroke={c.axis} strokeWidth="1.8" /><Mark x={300} y={152} color={c.muted}>both can go ahead</Mark></>;
}

function NpvByDate() {
  const rows = runningBalance([-100, 60, 60], 0.05); const y = v => 122 - v * 0.9; const at = [70, 160, 250, 340];
  return <><path d={`M30 ${y(0)}H384`} stroke={c.axis} strokeWidth="1.8" />
    <rect x={at[0] - 28} y={y(0)} width="56" height="90" fill={tone.out} fillOpacity=".35" stroke={tone.out} strokeWidth="1.8" /><Label x={at[0]} y={y(-50)} size={14} mono halo="none">−100</Label>
    {rows.slice(1).map((row, k) => <g key={k}><Guide d={`M${at[k] + 28} ${y(rows[k].balance)}H${at[k + 1] - 28}`} /><rect x={at[k + 1] - 28} y={y(row.balance)} width="56" height={row.value * 0.9} fill={tone.today} fillOpacity=".35" stroke={tone.today} strokeWidth="1.8" /><Label x={at[k + 1]} y={y(rows[k].balance + row.value * 0.42)} size={14} mono halo="none">+{row.value.toFixed(2)}</Label></g>)}
    <Guide d={`M${at[2] + 28} ${y(rows[2].balance)}H${at[3] - 28}`} /><rect x={at[3] - 28} y={y(rows[2].balance)} width="56" height={rows[2].balance * 0.9} fill={tone.today} fillOpacity=".7" stroke={tone.today} strokeWidth="2.4" /><Label x={at[3]} y={y(rows[2].balance) - 8} size={15} mono>+11.56</Label>
    <Mark x={at[0]} y={24}>pay now</Mark><Mark x={at[1]} y={24}>60 in year 1</Mark><Mark x={at[2]} y={24}>60 in year 2</Mark><Mark x={at[3]} y={24}>NPV</Mark><Mark x={at[1]} y={41} color={c.muted}>÷ 1.05</Mark><Mark x={at[2]} y={41} color={c.muted}>÷ 1.05²</Mark></>;
}

function SteadyEquivalent() {
  const at = (left, year) => left + year * 60;
  return <><Mark x={96} y={18}>The real payments</Mark><Mark x={312} y={18}>The same worth, made even</Mark>
    <path d="M20 94H176M236 94H392" stroke={c.axis} strokeWidth="2" /><Flow x={at(36, 0)} y={94} amount={-100} scale={0.72} text="−100" />{[1, 2].map(k => <Flow key={k} x={at(36, k)} y={94} amount={60} scale={0.72} text="+60" />)}
    {[1, 2].map(k => <Flow key={k} x={at(252, k)} y={94} amount={6.22} scale={5} text="+6.22" color={tone.today} />)}<circle cx={252} cy={94} r="4" fill={tone.today} /><Label x={252} y={114} size={13} mono>0</Label><Label x={206} y={100} size={22}>=</Label>
    <Mark x={200} y={204} color={c.muted}>both are worth 11.56 today</Mark></>;
}

function BudgetChoice() {
  const Set = ({ y, name, parts, total, best }) => { let x = 78; return <g><Mark x={12} y={y + 20} anchor="start">{name}</Mark>{parts.map(([label, cost]) => { const left = x; x += cost * 2.1; return <Strip key={label} x={left} y={y} w={cost * 2.1} h={30} tone={tone.out} text={`${label}: ${cost}`} />; })}<Label x={346} y={y + 20} size={15} mono tone={best ? tone.today : c.ink}>+{total}</Label></g>; };
  return <><Mark x={78} y={22} anchor="start">cost now</Mark><Mark x={346} y={22}>added NPV</Mark><Set y={36} name="plan 1" parts={[['A', 100]]} total={20} /><Set y={84} name="plan 2" parts={[['B', 60], ['C', 40]]} total={23} best />
    <Guide d="M288 30V136" tone={tone.limit} width={2.2} dash="7 4" /><Mark x={288} y={152} color={tone.limit}>budget: 100</Mark></>;
}

function profilePlot(amounts, { roots, xMax = 30, pick }) {
  const value = rate => presentValue(timedAmounts(amounts), rate / 100);
  return (px, py) => <><path d={`M${px(0)} ${py(0)}H${px(xMax)}`} stroke={c.axis} strokeWidth="1.8" /><Curve points={samples(value, 0, xMax)} px={px} py={py} tone={tone.today} />
    {roots.map(([rate, text, dx = 0]) => <g key={rate}><circle cx={px(rate)} cy={py(0)} r="5.5" fill={c.plot} stroke={tone.limit} strokeWidth="2.4" /><Label x={px(rate) + dx} y={py(0) - 12} size={13} mono>{text}</Label></g>)}
    {pick && <circle cx={px(pick)} cy={py(value(pick))} r="4.5" fill={tone.today} />}</>;
}

function IrrFalling() {
  return <FigurePlot x={52} y={36} w={326} h={156} xDomain={[0, 30]} yDomain={[-20, 65]} xTicks={[0, 10, 20, 30]} yTicks={[0, 30, 60]} xLabel="Discount rate (%)" yLabel="NPV">{profilePlot(projects.conventional.amounts, { roots: [[21.86, '21.9%', 6]] })}</FigurePlot>;
}

function IrrTwoRoots() {
  return <><path d="M52 60H196" stroke={c.axis} strokeWidth="2" />{[[0, -100], [1, 230], [2, -132]].map(([year, v]) => <Flow key={year} x={72 + year * 56} y={60} amount={v} scale={0.17} text={(v > 0 ? '+' : '−') + Math.abs(v)} />)}<Mark x={214} y={48} anchor="start">pay, receive, then pay</Mark><Mark x={214} y={65} anchor="start">again to close the site</Mark>
    <FigurePlot x={52} y={142} w={326} h={130} xDomain={[0, 30]} yDomain={[-2.4, 0.8]} xTicks={[0, 10, 15, 20, 30]} yTicks={[-2, -1, 0]} xLabel="Discount rate (%)" yLabel="NPV">{profilePlot(projects.obligation.amounts, { roots: [[10, '10%', -10], [20, '20%', 10]], pick: 15 })}</FigurePlot></>;
}

function SmallOrLarge() {
  const npv = (cost, back) => back / 1.1 - cost;
  return <><Mark x={106} y={22}>Return in one year</Mark><Mark x={296} y={22}>NPV at 10%</Mark>{[['small', 10, 15, tone.first, 70, 260], ['large', 100, 125, tone.second, 142, 332]].map(([name, cost, back, color, a, b]) => <g key={name}><Bar x={a} base={166} h={(back / cost - 1) * 220} w={46} tone={color} text={Math.round((back / cost - 1) * 100) + '%'} below={name} /><Bar x={b} base={166} h={npv(cost, back) * 8} w={46} tone={color} text={npv(cost, back).toFixed(2)} below={name} /></g>)}
    <path d="M30 166H184M220 166H374" stroke={c.axis} strokeWidth="1.8" /><path d="M202 30V176" stroke={c.grid} strokeWidth="2" /></>;
}

function RatioOrAmount() {
  const y = v => 182 - v * 1.15;
  return <>{[[84, 10, 15, 'small', '1.5'], [280, 100, 120, 'large', '1.2']].map(([x, cost, benefit, name, ratio]) => <g key={name}><Bar x={x - 28} base={182} h={cost * 1.15} w={46} tone={tone.out} text={cost} /><Bar x={x + 28} base={182} h={cost * 1.15} w={46} tone={tone.in} /><rect x={x + 5} y={y(benefit)} width="46" height={(benefit - cost) * 1.15} fill={tone.today} fillOpacity=".6" stroke={tone.today} strokeWidth="2" /><Label x={x + 28} y={y(benefit) - 7} size={13} mono>{benefit}</Label><Label x={x + 58} y={y((benefit + cost) / 2) + 5} anchor="start" size={14} mono tone={tone.today}>+{benefit - cost}</Label><Mark x={x} y={202}>{`${name}: ratio ${ratio}`}</Mark></g>)}
    <path d="M24 182H380" stroke={c.axis} strokeWidth="1.8" /><KeyItem x={24} y={24} color={tone.out}>cost</KeyItem><KeyItem x={92} y={24} color={tone.in}>benefit</KeyItem><KeyItem x={24} y={46} color={tone.today}>benefit above cost</KeyItem></>;
}

function RunningBalance() {
  const flows = [-100, 70, -30, 40, 30]; const plain = runningBalance(flows, 0); const today = runningBalance(flows, 0.05);
  return <FigurePlot x={52} y={36} w={250} h={176} xDomain={[0, 4]} yDomain={[-110, 25]} xTicks={[0, 1, 2, 3, 4]} yTicks={[-100, -50, 0]} xLabel="Year end" yLabel="Balance so far">{(px, py) => <><path d={`M${px(0)} ${py(0)}H${px(4)}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" />
    <Curve points={plain.map(r => [r.year, r.balance])} px={px} py={py} tone={tone.in} /><Curve points={today.map(r => [r.year, r.balance])} px={px} py={py} tone={tone.today} dash="6 4" />{plain.map(r => <circle key={r.year} cx={px(r.year)} cy={py(r.balance)} r="4" fill={tone.in} />)}
    <Label x={px(4) + 8} y={py(10) - 2} anchor="start" size={13} mono>+10</Label><Label x={px(4) + 8} y={py(-1.31) + 16} anchor="start" size={13} mono>−1.31</Label><Mark x={px(1)} y={py(-33) - 16}>+70</Mark><Mark x={px(1.62)} y={py(-60) + 12}>−30</Mark>
    <KeyItem x={px(2.1)} y={py(-90)} color={tone.in}>as paid</KeyItem><KeyItem x={px(2.1)} y={py(-103)} color={tone.today} dash="4 3">today’s value</KeyItem></>}</FigurePlot>;
}

function VolumeCrossing() {
  return <FigurePlot x={52} y={36} w={258} h={176} xDomain={[0, 20]} yDomain={[0, 190]} xTicks={[0, 10, 20]} yTicks={[0, 50, 90, 180]} xLabel="Units sold in the period" yLabel="Money per period">{(px, py) => <>
    <path d={`M${px(0)} ${py(50)}L${px(10)} ${py(90)}L${px(0)} ${py(0)}Z`} fill={tone.wrong} fillOpacity=".15" /><path d={`M${px(10)} ${py(90)}L${px(20)} ${py(130)}L${px(20)} ${py(180)}Z`} fill={tone.in} fillOpacity=".2" />
    <Curve points={[[0, 0], [20, 180]]} px={px} py={py} tone={tone.in} /><Curve points={[[0, 50], [20, 130]]} px={px} py={py} tone={tone.out} dash="7 4" /><Guide d={`M${px(10)} ${py(90)}V${py(0)}`} tone={tone.limit} width={2} /><circle cx={px(10)} cy={py(90)} r="5.5" fill={c.plot} stroke={tone.limit} strokeWidth="2.4" />
    <Text x={px(20) + 7} y={py(180) + 4} anchor="start" lines={['revenue', '9 a unit']} /><Text x={px(20) + 7} y={py(130) + 4} anchor="start" lines={['cost: 50', '+ 4 a unit']} /><Mark x={px(1)} y={py(66)} anchor="start">loss</Mark><Mark x={px(16)} y={py(131)}>gain</Mark></>}</FigurePlot>;
}

export default {
  'make-a-fair-comparison': [258, QuickOrLarge], 'one-slot': [166, OneSlot],
  'net-present-value-and-annual-worth': [222, NpvByDate], 'steady-equivalent': [216, SteadyEquivalent], 'budget-changes-choice': [166, BudgetChoice],
  'falling-profile': [238, IrrFalling], 'internal-rate-of-return': [318, IrrTwoRoots], 'small-or-large': [194, SmallOrLarge],
  'ratio-or-amount': [214, RatioOrAmount], 'running-balance': [258, RunningBalance], 'benefit-cost-and-break-even': [258, VolumeCrossing],
};
