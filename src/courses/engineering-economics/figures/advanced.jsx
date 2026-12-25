import React from 'react';
import { bookSchedule, energyMargin, lifeCycle, marginShift, migrationLedger, runningBalance, switchingEnergyFactor } from '../labs/models.js';
import { Arrow, Bar, Colleague, c, Cross, Curve, FigurePlot, Flow, Guide, KeyItem, Label, linePath, Mark, Pump, Reach, samples, Sheet, show, Strip, Text, Tick, tone, Years } from './parts.jsx';

function CashOnceBookMany() {
  const at = year => 60 + year * 58;
  return <><Mark x={12} y={20} anchor="start">Cash paid</Mark><Years y={42} at={at} years={[0, 1, 2, 3, 4, 5]} labelled={false} /><Flow x={at(0)} y={46} amount={-100} scale={0.4} text="100" /><Mark x={at(3)} y={74} color={c.muted}>nothing more to pay for it</Mark>
    <Mark x={12} y={134} anchor="start">Value in the accounts</Mark>{[100, 82, 64, 46, 28, 10].map((v, k) => <Bar key={k} x={at(k)} base={248} h={v * 0.86} w={38} tone={tone.first} text={v} />)}<Years y={248} at={at} years={[0, 1, 2, 3, 4, 5]} name={false} /><Mark x={200} y={286} color={c.muted}>year</Mark></>;
}

function DeductionPath() {
  return <><Sheet x={16} y={34} w={104} h={98} title="Accounts" tone={tone.first}><Mark x={68} y={80}>allocate</Mark><Label x={68} y={102} size={17} mono>30</Label></Sheet><Arrow x1={126} y1={84} x2={158} y2={84} color={tone.first} dashed="4 3" /><Sheet x={164} y={34} w={104} h={98} title="Tax form" tone={tone.limit}><Mark x={216} y={80}>taxed on</Mark><Mark x={216} y={101}>30 less</Mark></Sheet><Arrow x1={274} y1={84} x2={306} y2={84} color={tone.in} width={2.6} /><circle cx="346" cy="84" r="34" fill={tone.in} fillOpacity=".25" stroke={tone.in} strokeWidth="2.2" /><Text x={346} y={81} lines={['7.50 less', 'to pay']} /><Mark x={142} y={156} color={c.muted}>no money moves here</Mark><Mark x={334} y={156}>money moves</Mark></>;
}

function BookSchedules() {
  const straight = bookSchedule({ cost: 100, residual: 10, life: 10, method: 'straight' }); const declining = bookSchedule({ cost: 100, residual: 10, life: 10, method: 'declining' });
  return <FigurePlot x={48} y={36} w={326} h={172} xDomain={[-0.5, 10.5]} yDomain={[0, 108]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0, 10, 50, 100]} xLabel="Years since purchase" yLabel="Value in the accounts">{(px, py) => <>{straight.map(({ year, amount }, k) => <g key={year}><rect x={px(year) - 11} y={py(amount)} width="10" height={py(0) - py(amount)} fill={tone.first} fillOpacity=".25" stroke={tone.first} strokeWidth="1.4" /><rect x={px(year) + 1} y={py(declining[k].amount)} width="10" height={py(0) - py(declining[k].amount)} fill={tone.second} fillOpacity=".35" stroke={tone.second} strokeWidth="1.4" /></g>)}
    <Guide d={`M${px(-0.5)} ${py(10)}H${px(10.5)}`} tone={tone.limit} width={2} /><KeyItem x={px(3.4)} y={py(98)} color={tone.first}>same amount each year</KeyItem><KeyItem x={px(3.4)} y={py(84)} color={tone.second}>20% of what is left</KeyItem></>}</FigurePlot>;
}

function FirstTwoAllocations() {
  const bar = (y, name, pieces, left) => { let x = 24; return <g><Mark x={24} y={y - 8} anchor="start">{name}</Mark>{pieces.map((v, k) => { const at = x; x += v * 3.5; return <Strip key={k} x={at} y={y} w={v * 3.5} h={34} tone={tone.out} text={String(v)} mono opacity={0.4 - k * 0.12} />; })}<Strip x={x} y={y} w={left * 3.5} h={34} tone={tone.first} text={`${left} left`} opacity={0.15} /></g>; };
  return <>{bar(34, 'Same amount: two years', [9, 9], 82)}{bar(110, 'Share of what is left: two years', [20, 16], 64)}<Mark x={24} y={174} anchor="start" color={c.muted}>first two blocks: charged to year 1 and year 2</Mark></>;
}

function ThreeValues() {
  return <><Pump x={58} y={118} s={1.5} color={tone.first} /><Mark x={52} y={140}>one pump</Mark>{[[180, 64, 'accounts', 'cost less', 'allocations', tone.first], [260, 45, 'market', 'a buyer’s', 'offer', tone.in], [340, 50, 'tax', 'by the tax', 'rules', tone.limit]].map(([x, v, name, a, b, color]) => <g key={name}><Bar x={x} base={118} h={v * 1.3} w={50} tone={color} text={v} below={name} /><Text x={x} y={154} lines={[a, b]} tone={c.muted} /></g>)}<path d="M146 118H376" stroke={c.axis} strokeWidth="1.8" /></>;
}

function TaxSplit() {
  const k = 3.9; const x = 40;
  return <><Mark x={x} y={24} anchor="start">Savings before tax: 80</Mark><Strip x={x} y={34} w={30 * k} h={34} tone={tone.limit} text="30 deduction" /><Strip x={x + 30 * k} y={34} w={50 * k} h={34} tone={tone.first} text="50 is taxed" opacity={0.15} />
    <path d={`M${x + 30 * k} 72L${x + 67.5 * k} 100M${x + 80 * k} 72V100`} stroke={c.muted} strokeWidth="1.6" strokeDasharray="4 4" /><Mark x={x + 71 * k} y={92}>25%</Mark>
    <Strip x={x} y={104} w={67.5 * k} h={34} tone={tone.in} text="67.50 kept" /><Strip x={x + 67.5 * k} y={104} w={12.5 * k} h={34} tone={tone.out} text="12.50" /><Mark x={x + 73.7 * k} y={156}>tax</Mark>
    <Strip x={x} y={172} w={60 * k} h={34} tone={tone.in} dash="5 3" text="60 kept with no deduction" /><Reach x1={x + 60 * k} y1={189} x2={x + 67.5 * k} y2={189} tone={tone.in} /><Label x={x + 69 * k} y={194} anchor="start" size={13} mono>7.50</Label></>;
}

function DeductionLate() {
  const at = year => 60 + year * 90;
  return <><Years y={100} at={at} years={[0, 1, 2, 3]} />{[[1, tone.in, undefined], [3, tone.in, '5 3']].map(([year]) => <Flow key={year} x={at(year)} y={96} amount={7.5} scale={7} text="7.50" />)}
    <path d={`M${at(1) - 8} 128Q${at(0.95)} 165 ${at(0) + 64} 165M${at(3) - 8} 128Q${at(2)} 205 ${at(0) + 56} 205`} fill="none" stroke={tone.today} strokeWidth="1.8" strokeDasharray="5 4" /><Strip x={30} y={152} w={7.14 * 12} h={26} tone={tone.today} text="7.14" mono /><Strip x={30} y={192} w={6.48 * 12} h={26} tone={tone.today} text="6.48" mono /><Mark x={30} y={240} anchor="start" color={c.muted}>worth today at 5%</Mark></>;
}

const inputs = [['energy', 'energy'], ['install', 'purchase'], ['maintenance', 'upkeep'], ['renewal', 'renewal'], ['residual', 'resale']];
function Tornado() {
  const x = v => 104 + v * 10.6; const base = energyMargin(8, 0.05, 1);
  return <><path d={`M${x(0)} 40V196`} stroke={c.axis} strokeWidth="1.8" /><Mark x={x(0)} y={214} color={c.muted}>0: a tie</Mark><Guide d={`M${x(base)} 34V196`} tone={tone.today} width={2} /><Label x={x(base)} y={26} size={13} mono>15.32 as planned</Label>
    {inputs.map(([key, name], k) => { const up = marginShift(key, 0.2); const w = Math.abs(up) * 10.6; const y = 44 + k * 30; return <g key={key}><Label x={x(0) - 8} y={y + 15} anchor="end" size={13}>{name}</Label><rect x={x(base) - w} y={y} width={2 * w} height="20" fill={tone.second} fillOpacity=".3" stroke={tone.second} strokeWidth="1.6" /><Label x={x(base) + Math.max(w, 6) + 6} y={y + 15} anchor="start" size={13} mono>±{Math.abs(up).toFixed(1)}</Label></g>; })}
    <Mark x={x(base)} y={214}>each input 20% up or down</Mark></>;
}

function PriceLine({ low, high, y, caption }) {
  const x = v => 30 + v * 230; const cross = switchingEnergyFactor(8, 0.05);
  return <><rect x={x(low)} y={y - 16} width={x(high) - x(low)} height="32" rx="4" fill={tone.today} fillOpacity=".25" stroke={tone.today} strokeWidth="1.8" /><path d={`M${x(0)} ${y}H${x(1.5)}`} stroke={c.axis} strokeWidth="2" /><path d={`M${x(cross)} ${y - 30}V${y + 24}`} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="6 4" /><Label x={x(cross)} y={y - 36} size={13} mono>switch 0.605</Label>
    {[0, 0.5, 1, 1.5].map(v => <Label key={v} x={x(v)} y={y + 42} size={13} mono weight={500} tone={c.muted}>{v}×</Label>)}<Mark x={x(high) + 8} y={y - 7} anchor="start">{caption}</Mark></>;
}

const NearOrFar = () => <><PriceLine low={0.8} high={1.1} y={88} caption="0.80 to 1.10" /><PriceLine low={0.5} high={1.1} y={226} caption="0.50 to 1.10" /><Mark x={12} y={24} anchor="start">Every likely price is past the switch</Mark><Mark x={12} y={162} anchor="start">The likely prices include the switch</Mark></>;

function BothCosts() {
  const base = 206; const y = v => base - v * 0.56;
  return <>{[[78, 0.5], [200, switchingEnergyFactor(8, 0.05)], [322, 1]].map(([x, factor]) => { const { standard, efficient } = lifeCycle(8, 0.05, factor); return <g key={x}>{[[standard, -24, tone.first], [efficient, 24, tone.second]].map(([o, dx, color]) => <g key={dx}><Bar x={x + dx} base={base} h={base - y(o.value)} w={44} tone={color} /><Label x={x + dx} y={y(o.value) - 7} size={13} mono>{o.value.toFixed(1)}</Label></g>)}<Label x={x} y={base + 19} size={13} mono>{factor.toFixed(factor === 0.5 || factor === 1 ? 2 : 3)}×</Label></g>; })}
    <path d={`M22 ${base}H382`} stroke={c.axis} strokeWidth="1.8" /><KeyItem x={24} y={24} color={tone.first}>standard pump</KeyItem><KeyItem x={170} y={24} color={tone.second}>efficient pump</KeyItem><Mark x={200} y={base + 40} color={c.muted}>energy price, against today’s</Mark></>;
}

function MarginCrossing() {
  const cross = switchingEnergyFactor(8, 0.05); const margin = x => energyMargin(8, 0.05, x);
  return <FigurePlot x={52} y={36} w={326} h={170} xDomain={[0, 1.5]} yDomain={[-26, 38]} xTicks={[0, 0.5, 1, 1.5]} yTicks={[-20, 0, 15.32, 35].map(v => [v, v === 15.32 ? '15.3' : show(v, 0)])} xLabel="Energy price multiplier" yLabel="Standard cost minus efficient cost">{(px, py) => <><rect x={px(0)} y={py(38)} width={px(1.5) - px(0)} height={py(0) - py(38)} fill={tone.second} fillOpacity=".1" /><path d={`M${px(0)} ${py(0)}H${px(1.5)}`} stroke={c.axis} strokeWidth="2" />
    <Curve points={[[0, margin(0)], [1.5, margin(1.5)]]} px={px} py={py} tone={tone.today} width={2.8} /><circle cx={px(cross)} cy={py(0)} r="5.5" fill={c.plot} stroke={tone.limit} strokeWidth="2.6" /><Mark x={px(cross) + 9} y={py(0) + 17} anchor="start">tie at 0.605</Mark><circle cx={px(1)} cy={py(margin(1))} r="4.5" fill={tone.today} /><Mark x={px(0.04)} y={py(29)} anchor="start">efficient pump costs less</Mark><Mark x={px(1.46)} y={py(-20)} anchor="end">standard pump costs less</Mark></>}</FigurePlot>;
}

function RateMovesSwitch() {
  return <FigurePlot x={58} y={36} w={320} h={150} xDomain={[0, 12]} yDomain={[0, 1]} xTicks={[0, 5, 12]} yTicks={[0, 0.46, 0.61, 0.83, 1].map(v => [v, v.toFixed(2)])} xLabel="Discount rate (%)" yLabel="Energy price where the pumps tie">{(px, py) => <><path d={`M${px(0)} ${py(1)}H${px(12)}`} stroke={tone.first} strokeWidth="2" /><Curve points={Array.from({ length: 25 }, (_, k) => [k / 2, switchingEnergyFactor(8, k / 200)])} px={px} py={py} tone={tone.limit} width={2.8} />{[0, 5, 12].map(rate => <circle key={rate} cx={px(rate)} cy={py(switchingEnergyFactor(8, rate / 100))} r="4.5" fill={tone.limit} />)}<Mark x={px(6)} y={py(1) + 17}>today’s price</Mark><Mark x={px(7.4)} y={py(0.3)}>a higher rate brings the tie closer</Mark></>}</FigurePlot>;
}

function MovesTogether() {
  const day = (y, name, hours) => <g><Mark x={12} y={y - 8} anchor="start">{name}</Mark><Strip x={12} y={y} w={hours * 15.4} h={34} tone={tone.out} text={`pumping ${hours} h`} /><Strip x={12 + hours * 15.4} y={y} w={(24 - hours) * 15.4} h={34} tone={tone.in} text={hours > 20 ? '2 h' : `free for repairs ${24 - hours} h`} /></g>;
  return <>{day(36, 'Normal demand', 12)}{day(112, 'High demand', 22)}<Mark x={12} y={172} anchor="start">more energy to buy, and almost no time to repair</Mark></>;
}

const outcomes = [[0.25, -4], [0.5, 12], [0.25, 28]];
function ExpectedValue() {
  const y = v => 156 - v * 3.6; let left = 52;
  return <><path d={`M44 ${y(0)}H372`} stroke={c.axis} strokeWidth="1.8" />{outcomes.map(([p, v]) => { const x = left; left += p * 304; return <g key={v}><rect x={x} y={Math.min(y(0), y(v))} width={p * 304 - 3} height={Math.abs(v) * 3.6} fill={v < 0 ? tone.wrong : tone.in} fillOpacity=".3" stroke={v < 0 ? tone.wrong : tone.in} strokeWidth="1.8" /><Label x={x + p * 152} y={v < 0 ? y(v) + 17 : y(v) - 7} size={14} mono>{show(v, 0)}</Label><Label x={x + p * 152} y={206} size={13} mono>{p * 100}%</Label></g>; })}<path d={`M44 ${y(12) + 1}H372`} stroke={tone.today} strokeWidth="2.4" strokeDasharray="7 4" /><Mark x={50} y={y(12) - 8} anchor="start" color={tone.today}>average 12</Mark><Mark x={204} y={226} color={c.muted}>width shows how likely each outcome is</Mark></>;
}

function MeanHides() {
  const x = v => 120 + v * 8; const row = (y, name, points, color) => <g><path d={`M20 ${y}H384`} stroke={c.axis} strokeWidth="1.8" /><Mark x={20} y={y - 34} anchor="start">{name}</Mark>{points.map(([v, r]) => <circle key={v} cx={x(v)} cy={y} r={r} fill={v < 0 ? tone.wrong : color} fillOpacity=".4" stroke={v < 0 ? tone.wrong : color} strokeWidth="2" />)}{points.map(([v]) => <Label key={v} x={x(v) + (v === 12 ? -2 : 0)} y={y + 31} size={13} mono>{v === 12 ? '' : show(v, 0)}</Label>)}</g>;
  return <><rect x="14" y="16" width={x(0) - 14} height="168" fill={tone.wrong} fillOpacity=".08" /><Guide d={`M${x(0)} 16V184`} /><Mark x={64} y={202} color={tone.wrong}>loses money</Mark><path d={`M${x(12)} 16V184`} stroke={tone.today} strokeWidth="2.4" strokeDasharray="7 4" /><Mark x={x(12)} y={202} color={tone.today}>both average 12</Mark>{row(64, 'Plan A', [[8, 12], [12, 17], [16, 12]], tone.first)}{row(146, 'Plan B', [[-4, 12], [12, 17], [28, 12]], tone.first)}</>;
}

function OldQuote() {
  const x = month => 40 + month * 29;
  return <><path d={`M${x(0)} 128H${x(11.6)}`} stroke={c.axis} strokeWidth="2" />{['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov'].map((m, k) => <Mark key={m} x={x(k * 2)} y={148} color={c.muted}>{m}</Mark>)}<Strip x={x(0)} y={36} w={x(5) - x(0)} h={26} tone={tone.wrong} text="quote valid" /><Strip x={x(5)} y={36} w={x(10) - x(5)} h={26} tone={tone.wrong} dash="4 3" text="expired" /><Strip x={x(6)} y={80} w={x(10) - x(6)} h={26} tone={tone.in} text="metered use" /><path d={`M${x(10)} 24V134`} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="7 4" /><Mark x={x(10)} y={18} color={tone.limit}>decision</Mark><Cross x={x(10) + 22} y={50} /><Tick x={x(10) + 22} y={94} /></>;
}

function TotalOrLedger() {
  return <><Sheet x={16} y={26} w={130} h={132} title="Note A"><Label x={81} y={100} size={18} mono>232.15</Label></Sheet><Mark x={81} y={180}>What if energy</Mark><Mark x={81} y={196}>costs 20% more?</Mark><Cross x={81} y={216} />
    <Sheet x={176} y={26} w={208} h={132} title="Note B">{[['buy, year 0', '115.00'], ['energy, 12 a year', '77.56'], ['upkeep, 5 a year', '32.32'], ['renewal, year 6', '12.69'], ['sale, year 8', '−5.41']].map(([name, v], k) => <g key={name}><Label x={186} y={66 + k * 19} anchor="start" size={13} weight={550} tone={k === 1 ? c.ink : c.muted}>{name}</Label><Label x={374} y={66 + k * 19} anchor="end" size={13} mono>{v}</Label></g>)}<rect x="181" y="71" width="198" height="19" fill="none" stroke={tone.out} strokeWidth="1.8" /></Sheet><Mark x={280} y={180}>77.56 becomes 93.07</Mark><Mark x={280} y={196}>so the total is 247.66</Mark><Tick x={280} y={216} /></>;
}

function PumpEnergy() {
  const row = (y, name, kw, color) => <g><rect x="64" y={y - kw * 5} width="252" height={kw * 5} fill={color} fillOpacity=".25" stroke={color} strokeWidth="1.8" /><Label x={190} y={y - kw * 2.5 + 5} size={15} mono halo="none">{(kw * 4000).toLocaleString('en-GB')} kWh</Label><Label x={56} y={y - kw * 2.5 + 5} anchor="end" size={13} mono>{kw} kW</Label><Mark x={324} y={y - kw * 2.5 + 4} anchor="start">{name}</Mark></g>;
  return <>{row(100, 'pump A', 16, tone.first)}{row(180, 'pump B', 12, tone.second)}<path d="M64 192H316" stroke={c.muted} strokeWidth="1.6" /><Mark x={190} y={210}>the same water for 4,000 hours a year</Mark></>;
}

function VariableDuty() {
  const duty = [[1000, 16], [2000, 12], [1000, 6]]; let left = 58; 
  return <><path d="M58 30V178H380" fill="none" stroke={c.axis} strokeWidth="1.6" />{duty.map(([hours, kw]) => { const x = left; left += hours * 0.078; return <g key={kw}><rect x={x} y={178 - kw * 8} width={hours * 0.078} height={kw * 8} fill={tone.out} fillOpacity=".3" stroke={tone.out} strokeWidth="1.8" /><Label x={x + hours * 0.039} y={178 - kw * 8 - 7} size={13} mono>{kw} kW</Label><Label x={x + hours * 0.039} y={178 - kw * 4 + 5} size={13} mono halo="none">{(hours * kw / 1000)}k</Label><Label x={x + hours * 0.039} y={196} size={13} mono weight={500} tone={c.muted}>{hours.toLocaleString('en-GB')} h</Label></g>; })}<Mark x={214} y={220}>16 + 24 + 6 = 46 thousand kWh a year</Mark></>;
}

function LoadAndSun() {
  // The gap is wherever the panels give less than the load, so its edges come from the curve.
  const sun = h => h > 6 && h < 18 ? 10 * Math.sin(Math.PI * (h - 6) / 12) : 0; const enough = 6 + 12 / Math.PI * Math.asin(0.4);
  return <FigurePlot x={44} y={36} w={334} h={138} xDomain={[0, 24]} yDomain={[0, 11]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 4, 10]} xLabel="Hour of the day" yLabel="Power (kW)">{(px, py) => <>{[[0, enough], [24 - enough, 24]].map(([from, to]) => <path key={from} d={linePath([[from, 4], ...samples(h => Math.min(4, sun(h)), from, to), [to, 4]], px, py) + 'Z'} fill={tone.wrong} fillOpacity=".2" />)}<Curve points={Array.from({ length: 97 }, (_, k) => [k / 4, sun(k / 4)])} px={px} py={py} tone={tone.limit} /><path d={`M${px(0)} ${py(4)}H${px(24)}`} stroke={tone.first} strokeWidth="2.4" strokeDasharray="7 4" /><Mark x={px(12)} y={py(4) + 17}>needed: 4 kW</Mark><Mark x={px(15)} y={py(8)} anchor="start">solar panels</Mark><Mark x={px(3)} y={py(1.6)}>no supply</Mark><Mark x={px(21)} y={py(1.6)}>no supply</Mark></>}</FigurePlot>;
}

function SoftwareOverlap() {
  const rows = runningBalance(migrationLedger({ moveCost: 90, saving: 30, overlapCost: 20, overlapYears: 1, years: 4 }), 0.05); const at = year => 72 + year * 72;
  return <><Mark x={12} y={24} anchor="start">old</Mark><Strip x={at(0)} y={10} w={72} h={22} tone={tone.first} text="still on" /><Mark x={12} y={52} anchor="start">new</Mark><Strip x={at(0)} y={38} w={288} h={22} tone={tone.second} text="in service" />
    <Mark x={12} y={86} anchor="start">Running total in today’s money</Mark><path d={`M44 108H388`} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="6 4" /><Label x={36} y={113} anchor="end" size={13} mono>0</Label>{rows.map(({ year, balance }) => <Bar key={year} x={at(year)} base={108} h={balance * 1.1} w={44} tone={tone.today} text={show(balance, 1)} />)}{rows.map(({ year }) => <Label key={year} x={at(year)} y={244} size={13} mono weight={500} tone={c.muted}>{year ? year : 'year 0'}</Label>)}</>;
}

function MovedCost() {
  const stack = (x, name, items) => { let y = 196; return <g><Mark x={x} y={216}>{name}</Mark>{items.map(([label, v, color, dash]) => { y -= v * 1.4; return <g key={label}><rect x={x - 62} y={y} width="124" height={v * 1.4} fill={color} fillOpacity={dash ? 0.05 : 0.28} stroke={color} strokeWidth="1.7" strokeDasharray={dash} /><Label x={x} y={y + v * 0.7 + 5} size={13} halo="none">{`${label} ${v}`}</Label></g>; })}</g>; };
  return <>{stack(96, 'own servers: 100', [['servers', 50, tone.first], ['licences', 20, tone.first], ['staff', 30, tone.first]])}{stack(296, 'hosted: 95', [['hosting bill', 45, tone.second], ['data transfer', 15, tone.wrong, '4 3'], ['staff', 20, tone.second], ['monitoring', 15, tone.wrong, '4 3']])}<path d="M24 196H376" stroke={c.axis} strokeWidth="1.8" /><Mark x={200} y={36} color={tone.wrong}>dashed: easy to leave out</Mark></>;
}

function PeakAndAverage() {
  const load = h => 30 + 22 * Math.sin((h - 9) * Math.PI / 12) + 38 * Math.exp(-(((h - 19) / 1.6) ** 2)); const hours = Array.from({ length: 97 }, (_, k) => k / 4); const mean = hours.slice(0, 96).reduce((s, h) => s + load(h), 0) / 96;
  return <FigurePlot x={52} y={36} w={248} h={150} xDomain={[0, 24]} yDomain={[0, 105]} xTicks={[0, 12, 24]} yTicks={[0, 50, 100]} xLabel="Hour of the day" yLabel="Requests a second">{(px, py) => <><Curve points={hours.map(h => [h, load(h)])} px={px} py={py} tone={tone.today} /><path d={`M${px(0)} ${py(100)}H${px(24)}`} stroke={tone.out} strokeWidth="2.4" /><path d={`M${px(0)} ${py(mean)}H${px(24)}`} stroke={tone.first} strokeWidth="2" strokeDasharray="6 4" /><Mark x={px(24) + 7} y={py(100) + 4} anchor="start">what you pay</Mark><Mark x={px(24) + 7} y={py(100) + 20} anchor="start">to have ready</Mark><Mark x={px(24) + 7} y={py(mean) + 4} anchor="start">average use</Mark><Mark x={px(18.6)} y={py(84)} anchor="end">evening peak</Mark></>}</FigurePlot>;
}

function TraceNumber() {
  return <><Strip x={222} y={20} w={156} h={30} tone={tone.today} text="efficient: 232.15" /><Arrow x1={300} y1={80} x2={300} y2={54} color={tone.today} /><Strip x={222} y={82} w={156} h={30} tone={tone.today} text="year 3 energy: 10.37" /><Arrow x1={300} y1={142} x2={300} y2={116} color={tone.today} /><Label x={300} y={164} size={14} mono>12 ÷ 1.05³</Label><Arrow x1={228} y1={196} x2={264} y2={172} color={c.muted} /><Arrow x1={346} y1={196} x2={322} y2={172} color={c.muted} /><Text x={204} y={212} lines={['meter reading', '× price quote']} /><Text x={344} y={212} lines={['agreed', 'real rate']} />
    <Colleague x={64} y={74} tone={tone.first} /><Mark x={64} y={118}>“Where does</Mark><Mark x={64} y={135}>this come from?”</Mark><Arrow x1={92} y1={74} x2={214} y2={40} color={c.muted} dashed="5 4" /></>;
}

function ReviewTrigger() {
  const prices = [1, 0.96, 0.9, 0.86, 0.78, 0.7]; const cross = switchingEnergyFactor(8, 0.05);
  return <FigurePlot x={52} y={36} w={250} h={156} xDomain={[0, 6]} yDomain={[0.5, 1.08]} xTicks={[0, 1, 2, 3, 4, 5]} yTicks={[0.6, 0.8, 1].map(v => [v, v.toFixed(1)])} xLabel="Quarters after the decision" yLabel="Energy price (axis starts at 0.5)">{(px, py) => <><rect x={px(0)} y={py(cross)} width={px(6) - px(0)} height={py(0.5) - py(cross)} fill={tone.wrong} fillOpacity=".15" /><path d={`M${px(0)} ${py(0.75)}H${px(6)}`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="7 4" /><Curve points={prices.map((v, k) => [k, v])} px={px} py={py} tone={tone.today} />{prices.map((v, k) => <circle key={k} cx={px(k)} cy={py(v)} r="4.5" fill={v < 0.75 ? tone.limit : tone.today} />)}<Mark x={px(6) + 7} y={py(0.75) + 4} anchor="start">look again</Mark><Mark x={px(6) + 7} y={py(cross) + 4} anchor="start">choice flips</Mark></>}</FigurePlot>;
}

function HowClose() {
  const x = v => 26 + v * 3.5;
  return <>{[['clear lead', 15.3, 5, 48], ['too close to call', 1.2, 5, 128]].map(([name, gap, error, y]) => <g key={name}><Mark x={20} y={y - 22} anchor="start">{name}</Mark><rect x={x(50 + (gap - error) * 2.6)} y={y - 9} width={error * 2 * 2.6 * 3.5} height="18" rx="3" fill={tone.today} fillOpacity=".3" stroke={tone.today} strokeWidth="1.8" /><circle cx={x(50 + gap * 2.6)} cy={y} r="4.5" fill={tone.today} /><Label x={x(50 + (gap + error) * 2.6) + (gap > 5 ? -46 : 8)} y={y + (gap > 5 ? 28 : 5)} anchor={gap > 5 ? 'middle' : 'start'} size={13} mono>{gap}</Label></g>)}<path d={`M${x(50)} 18V164`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="7 4" /><Mark x={x(50)} y={182} color={tone.limit}>equal cost</Mark><Mark x={380} y={182} anchor="end" color={c.muted}>saving</Mark></>;
}

export default {
  'connect-assets-to-cash': [296, CashOnceBookMany], 'deduction-path': [166, DeductionPath],
  'depreciation-and-book-value': [254, BookSchedules], 'first-two-allocations': [184, FirstTwoAllocations], 'three-values': [182, ThreeValues],
  'tax-cash-flow': [216, TaxSplit], 'deduction-late': [250, DeductionLate],
  'test-what-could-change': [224, Tornado], 'near-or-far-switch': [280, NearOrFar],
  'both-costs-at-three-prices': [256, BothCosts], 'sensitivity-and-switching': [252, MarginCrossing], 'rate-moves-the-switch': [232, RateMovesSwitch],
  'moves-together': [184, MovesTogether], 'scenario-economics': [236, ExpectedValue], 'mean-hides': [212, MeanHides],
  'make-the-evidence-reusable': [158, OldQuote], 'total-or-ledger': [230, TotalOrLedger],
  'infrastructure-and-energy': [220, PumpEnergy], 'variable-duty': [230, VariableDuty], 'load-and-sun': [220, LoadAndSun],
  'moved-cost': [226, MovedCost], 'peak-and-average': [232, PeakAndAverage], 'software-investment': [254, SoftwareOverlap],
  'investment-evidence': [192, HowClose], 'trace-one-number': [240, TraceNumber], 'review-trigger': [238, ReviewTrigger],
};
