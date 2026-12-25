import React from 'react';
import { changingSeries, presentValue, uniformReceipts } from '../labs/models.js';
import { Area, Arrow, Bar, c, Cross, Curve, FigurePlot, Flow, Guide, KeyItem, Label, Mark, Price, Pump, Reach, samples, show, Strip, Text, Tick, tone, Water, Years } from './parts.jsx';

function Tap({ x, y, dry }) {
  return <g><path d={`M${x} ${y}h16q8 0 8 8v5`} fill="none" stroke={c.axis} strokeWidth="6" />{dry ? <Cross x={x + 24} y={y + 28} /> : <path d={`M${x + 24} ${y + 17}v22`} stroke={tone.today} strokeWidth="5" strokeDasharray="7 4" />}</g>;
}

function OnePumpDown() {
  const row = (y, title, pumps, dry) => <g>
    <Mark x={12} y={y - 58} anchor="start">{title}</Mark>
    <path d={`M12 ${y}H270`} stroke={c.axis} strokeWidth="2" />
    {pumps.map(([x, out]) => <g key={x}><Pump x={x} y={y} color={out ? c.axis : tone.first} dash={out ? '4 3' : undefined} />{out && <Mark x={x} y={y + 18} color={tone.wrong}>out for repair</Mark>}{!out && <Mark x={x} y={y + 18}>running</Mark>}</g>)}
    <path d={`M${pumps.at(-1)[0] + 30} ${y - 20}H296`} stroke={c.axis} strokeWidth="6" />
    <Tap x={296} y={y - 20} dry={dry} /><Label x={360} y={y - 14} size={15} mono tone={dry ? tone.wrong : c.ink}>{dry ? '0 L/s' : '20 L/s'}</Label>
  </g>;
  return <>{row(84, 'One cheap pump', [[60, true]], true)}{row(200, 'The same pump with a standby', [[60, true], [170, false]], false)}</>;
}

function WhoseCosts() {
  return <>
    <rect x="12" y="34" width="232" height="150" rx="8" fill={tone.out} fillOpacity=".06" stroke={tone.out} strokeWidth="2" strokeDasharray="7 4" />
    <Mark x={24} y={26} anchor="start" color={tone.out}>What the operator pays</Mark>
    <Pump x={64} y={104} s={1.1} /><Mark x={62} y={124}>equipment</Mark>
    <path d="M150 56l-14 24h11l-6 22 18 -28h-11l8 -18Z" fill={tone.out} fillOpacity=".5" stroke={tone.out} /><Mark x={148} y={124}>energy</Mark>
    <g stroke={tone.first} strokeWidth="2" fill={tone.first} fillOpacity=".15"><circle cx="212" cy="64" r="9" /><path d="M196 102c0 -32 32 -32 32 0Z" /></g><Mark x={212} y={124}>staff</Mark>
    <Mark x={128} y={160}>and taking it away at the end</Mark>
    <g fill={tone.wrong} fillOpacity=".12" stroke={tone.wrong} strokeWidth="2"><path d="M296 96h70v52h-70ZM288 96L331 62L374 96Z" /></g><Tap x={308} y={112} dry /><Mark x={331} y={172}>a customer with</Mark><Mark x={331} y={188}>no water</Mark>
    <path d="M250 122H284" stroke={tone.wrong} strokeWidth="2" strokeDasharray="4 4" />
    <Mark x={200} y={214} color={c.muted}>outside the boundary: write it down separately</Mark>
  </>;
}

function QuotesToDates() {
  const lane = (y, name, flows, color) => <g><Mark x={12} y={y - 12} anchor="start" color={color}>{name}</Mark><Years y={y} at={k => 40 + k * 56} years={[0, 1, 2, 3, 4, 5, 6]} labelled={false} />
    {flows.map(([year, amount]) => <Flow key={year} x={40 + year * 56} y={y} amount={-amount} scale={0.9} text={String(amount)} />)}</g>;
  return <>{lane(34, 'Low first price', [[0, 50], [1, 20], [2, 20], [3, 20], [4, 40], [5, 20], [6, 20]], tone.first)}{lane(146, 'Higher first price', [[0, 80], [1, 12], [2, 12], [3, 12], [4, 12], [5, 12], [6, 12]], tone.second)}
    {[0, 1, 2, 3, 4, 5, 6].map(k => <Label key={k} x={40 + k * 56} y={256} size={13} weight={500} tone={c.muted} mono>{k ? k : 'year 0'}</Label>)}</>;
}

function FlowScreen() {
  const y = flow => 176 - flow * 5.6;
  return <><path d={`M44 40V${y(0)}H388`} fill="none" stroke={c.axis} strokeWidth="1.4" />
    <Mark x={12} y={22} anchor="start">Water delivered while one pump is in repair</Mark>
    {[[96, 0, 'one pump', '45'], [214, 10, 'two half-size', '60'], [332, 20, 'pump + standby', '80']].map(([x, flow, name, price]) => <g key={x}>
      {flow > 0 && <Bar x={x} base={y(0)} h={flow * 5.6} w={62} tone={flow >= 20 ? tone.in : tone.wrong} dash={flow < 20 ? '5 3' : undefined} />}
      <Label x={x} y={flow ? y(flow) + 22 : y(0) - 10} size={13} mono>{flow} L/s</Label>
      <Mark x={x} y={y(0) + 19}>{name}</Mark><Mark x={x} y={y(0) + 38} color={c.muted}>price {price}</Mark>
      {flow >= 20 ? <Tick x={x} y={y(0) + 58} size={8} /> : <Cross x={x} y={y(0) + 58} size={7} />}</g>)}
    <Guide d={`M44 ${y(20)}H388`} tone={tone.limit} width={2.2} dash="7 4" /><Mark x={52} y={y(20) - 8} anchor="start" color={tone.limit}>needed: 20 L/s</Mark></>;
}

function SavingOnce() {
  const y = 150;
  return <><Bar x={56} base={y} h={108} w={60} tone={tone.out} text="18" below="old bill" /><Bar x={146} base={y} h={72} w={60} tone={tone.out} text="12" below="new bill" />
    <Reach x1={190} y1={y - 72} x2={190} y2={y - 108} tone={tone.in} /><Label x={198} y={y - 85} anchor="start" size={14} tone={tone.in} mono>saves 6</Label>
    <Guide d={`M86 ${y - 108}H190`} />
    <Bar x={284} base={y} h={36} w={56} tone={tone.in} text="6" below="correct" /><Bar x={356} base={y} h={36} w={56} tone={tone.in} /><rect x="328" y={y - 72} width="56" height="36" fill="none" stroke={tone.wrong} strokeWidth="2" strokeDasharray="4 3" />
    <Cross x={356} y={y - 54} size={8} /><Mark x={356} y={y + 18}>counted twice</Mark><path d={`M20 ${y}H388`} stroke={c.axis} strokeWidth="1.6" /></>;
}

function SameYears() {
  const x = year => 48 + year * 32;
  return <><rect x={x(0)} y="30" width={x(8) - x(0)} height="128" fill={tone.limit} fillOpacity=".12" /><Guide d={`M${x(0)} 26V164M${x(8)} 26V164`} tone={tone.limit} width={2} dash="6 4" />
    <Mark x={(x(0) + x(8)) / 2} y={18} color={tone.limit}>eight years of service to compare</Mark>
    <Mark x={12} y={62} anchor="start" color={tone.first}>A</Mark><Strip x={x(0)} y={42} w={x(4) - x(0) - 2} h={32} tone={tone.first} text="first unit" /><Strip x={x(4)} y={42} w={x(4) - x(0) - 2} h={32} tone={tone.first} text="second unit" />
    <Mark x={12} y={122} anchor="start" color={tone.second}>B</Mark><Strip x={x(0)} y={102} w={x(8) - x(0)} h={32} tone={tone.second} text="one unit" /><Strip x={x(8)} y={102} w={x(10) - x(8)} h={32} tone={tone.second} dash="4 3" text="unused" />
    <Years y={164} at={x} years={[0, 2, 4, 6, 8, 10]} /></>;
}

function OneInstant() {
  const x = year => 46 + year * 100;
  return <>{[1, 2, 3].map(year => <Strip key={year} x={x(year - 1)} y={62} w={100} h={38} tone={c.axis} text={'service year ' + year} />)}
    {[0, 1, 2, 3].map(year => <g key={year}><circle cx={x(year)} cy={100} r="5" fill={tone.today} /><Label x={x(year)} y={124} size={14} mono>{year}</Label></g>)}
    <Mark x={x(0) - 30} y={24} anchor="start">time zero: today</Mark><Arrow x1={x(0)} y1={32} x2={x(0)} y2={58} color={c.muted} />
    <Mark x={x(1) + 60} y={24} anchor="start">end of year 1 and</Mark><Mark x={x(1) + 60} y={41} anchor="start">start of year 2 are one instant</Mark><path d={`M${x(1) + 54} 30Q${x(1) + 4} 30 ${x(1) + 1} 54`} fill="none" stroke={c.muted} strokeWidth="1.8" /></>;
}

function TwoSigns() {
  const at = (left, year) => left + year * 58;
  const side = (left, title, sign) => <g><Mark x={left + 58} y={20}>{title}</Mark><path d={`M${left - 14} 104H${left + 132}`} stroke={c.axis} strokeWidth="2" />
    {[[0, 50], [1, 4], [2, -2]].map(([year, cost]) => { const v = -sign * cost; return <g key={year}><Flow x={at(left, year)} y={104} amount={v} scale={Math.abs(v) > 10 ? 1.1 : 4.5} color={cost > 0 ? tone.out : tone.in} text={(v > 0 ? '+' : '−') + Math.abs(v)} /><Label x={at(left, year)} y={196} size={13} mono weight={500} tone={c.muted}>{year}</Label></g>; })}</g>;
  return <>{side(40, 'Money received is plus', 1)}{side(248, 'Cost is plus', -1)}<path d="M199 30V200" stroke={c.grid} strokeWidth="2" /><Mark x={199} y={218} color={c.muted}>year</Mark></>;
}

function LedgerTimeline() {
  const at = year => 60 + year * 118;
  return <><Years y={86} at={at} years={[0, 1, 2]} x2={352} labelled={false} />{[0, 1].map(k => <Label key={k} x={at(k)} y={76} size={13} mono weight={500} tone={c.muted}>{k ? k : 'year 0'}</Label>)}<Label x={at(2) + 14} y={76} anchor="start" size={13} mono weight={500} tone={c.muted}>2</Label>
    <Flow x={at(0)} y={90} amount={-50} scale={1.8} text="−50 buy" /><Flow x={at(1)} y={90} amount={-4} scale={5} text="−4 service" />
    <Flow x={at(2)} y={90} amount={-4} scale={5} text="−4 service" /><Flow x={at(2)} y={82} amount={6} scale={5} text="+6 sale" />
    <path d={`M${at(2)} 134v14`} stroke={c.muted} strokeWidth="1.6" /><rect x={at(2) - 46} y="152" width="92" height="28" rx="5" fill={tone.today} fillOpacity=".12" stroke={tone.today} strokeWidth="1.6" /><Label x={at(2)} y={171} size={13} mono>net +2</Label></>;
}

function CostArea() {
  const x = runs => 62 + runs * 0.36; const y = price => 176 - price * 2400;
  return <><rect x={x(0)} y={y(0.04)} width={x(500) - x(0)} height={y(0) - y(0.04)} fill={tone.out} fillOpacity=".3" stroke={tone.out} strokeWidth="2" /><Text x={x(250)} y={y(0.02) - 4} lines={['500 × 0.04', '= 20']} mono />
    <rect x={x(500)} y={y(0.04)} width={x(600) - x(500)} height={y(0) - y(0.04)} fill="none" stroke={tone.out} strokeWidth="1.8" strokeDasharray="5 3" /><Label x={x(610)} y={y(0.02)} anchor="start" size={13}>+4 if there are</Label><Label x={x(610)} y={y(0.02) + 17} anchor="start" size={13}>600 runs</Label>
    <rect x={x(0)} y={y(0.05)} width={x(500) - x(0)} height={y(0.04) - y(0.05)} fill="none" stroke={tone.out} strokeWidth="1.8" strokeDasharray="5 3" /><Label x={x(510)} y={y(0.05) + 5} anchor="start" size={13}>+5 if the price is 0.05</Label>
    <path d={`M${x(0)} 36V${y(0)}H388`} fill="none" stroke={c.axis} strokeWidth="1.6" /><Label x={x(0) - 6} y={y(0.04) + 5} anchor="end" size={13} mono>0.04</Label><Mark x={12} y={24} anchor="start">price per run</Mark><Label x={x(500)} y={y(0) + 18} size={13} mono>500</Label><Mark x={x(250)} y={y(0) + 18}>runs in the month</Mark></>;
}

function FixedVariable() {
  return <FigurePlot x={52} y={36} w={324} h={150} xDomain={[0, 600]} yDomain={[0, 30]} xTicks={[0, 250, 500]} yTicks={[0, 3, 23]} xLabel="Runs in the month" yLabel="Monthly bill">{(px, py) => <>
    <rect x={px(0)} y={py(3)} width={px(600) - px(0)} height={py(0) - py(3)} fill={tone.first} fillOpacity=".2" /><Area points={[[0, 3], [600, 27]]} px={px} py={py} base={3} tone={tone.out} opacity={0.18} />
    <Curve points={[[0, 3], [600, 27]]} px={px} py={py} tone={tone.out} /><Mark x={px(250)} y={py(3) + 13}>fixed: 3, whatever you run</Mark><Mark x={px(395)} y={py(8)}>0.04 for each run</Mark>
    <Guide d={`M${px(0)} ${py(23)}H${px(500)}V${py(0)}`} /><circle cx={px(500)} cy={py(23)} r="5" fill={tone.out} /></>}</FigurePlot>;
}

function SunkForgone() {
  return <><path d="M20 118H386" stroke={c.axis} strokeWidth="2" /><path d="M176 28V176" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="7 4" /><Mark x={176} y={20} color={tone.limit}>today</Mark>
    <rect x="20" y="32" width="150" height="140" fill={c.axis} fillOpacity=".12" /><Bar x={80} base={118} h={-52} w={42} tone={c.muted} dash="4 3" /><Label x={80} y={108} size={13} mono tone={c.muted}>75 paid</Label><Mark x={95} y={192} color={c.muted}>cannot change now</Mark>
    <Flow x={214} y={114} amount={25} scale={2.2} text="offer 25" dx={18} /><path d="M204 76l20 16M224 76l-20 16" stroke={tone.wrong} strokeWidth="2.4" /><Mark x={222} y={138}>given up</Mark><Mark x={222} y={154}>if you keep it</Mark>
    <Flow x={326} y={122} amount={-12} scale={2.6} text="overhaul 12" /><Mark x={290} y={192}>part of the choice</Mark></>;
}

function TwoDates() {
  return <><circle cx="84" cy="92" r="44" fill={tone.today} fillOpacity=".25" stroke={tone.today} strokeWidth="2.4" /><Label x={84} y={99} size={20} mono>100</Label><Mark x={84} y={160}>today</Mark>
    <circle cx="312" cy="92" r="45.1" fill={tone.in} fillOpacity=".25" stroke={tone.in} strokeWidth="2.4" /><Label x={312} y={99} size={20} mono>105</Label><Mark x={312} y={160}>in one year</Mark>
    <Arrow x1={138} y1={72} x2={258} y2={72} color={tone.in} width={2.4} /><Label x={198} y={62} size={14} mono>× 1.05</Label><Arrow x1={258} y1={114} x2={138} y2={114} color={tone.today} width={2.4} /><Label x={198} y={136} size={14} mono>÷ 1.05</Label></>;
}

function GrowthOnGrowth() {
  return <FigurePlot x={58} y={36} w={254} h={166} xDomain={[0, 40]} yDomain={[0, 750]} xTicks={[0, 20, 40]} yTicks={[0, 100, 300, 704]} xLabel="Years at 5%" yLabel="Amount">{(px, py) => <>
    <Area points={samples(t => 100 * 1.05 ** t, 0, 40)} px={px} py={py} tone={tone.in} opacity={0.12} /><Curve points={samples(t => 100 * 1.05 ** t, 0, 40)} px={px} py={py} tone={tone.in} /><Curve points={[[0, 100], [40, 300]]} px={px} py={py} tone={c.ink} dash="6 4" />
    <Mark x={px(40) + 6} y={py(704) + 5} anchor="start">growth on</Mark><Mark x={px(40) + 6} y={py(704) + 21} anchor="start">growth</Mark><Mark x={px(40) + 6} y={py(300)} anchor="start">only 5</Mark><Mark x={px(40) + 6} y={py(300) + 16} anchor="start">each year</Mark></>}</FigurePlot>;
}

function OneDate() {
  const at = year => 64 + year * 96; const base = 196; const k = 1.3; const values = [38.1, 36.28, 34.55]; const centre = [base - 24.8, base - 73.1, base - 119.2];
  return <><Mark x={12} y={24} anchor="start">108.93 in all, valued today</Mark>
    {values.map((v, n) => { const below = [0, 38.1, 74.38][n] * k; return <g key={n}><rect x={at(0) - 26} y={base - below - v * k} width="52" height={v * k} fill={tone.today} fillOpacity={0.45 - n * 0.1} stroke={tone.today} strokeWidth="1.6" /><Label x={at(0)} y={centre[n] + 5} size={13} mono halo="none">{v.toFixed(2)}</Label></g>; })}
    {[1, 2, 3].map(year => <g key={year}><rect x={at(year) - 18} y={base - 40 * k} width="36" height={40 * k} fill={tone.in} fillOpacity=".36" stroke={tone.in} strokeWidth="1.7" /><Label x={at(year)} y={base - 20} size={13} mono halo="none">40</Label>
      {year > 1 && <path d={`M${at(year)} ${base - 40 * k - 4}V${centre[year - 1]}`} fill="none" stroke={tone.today} strokeWidth="1.8" strokeDasharray="5 4" />}<Arrow x1={year > 1 ? at(year) : at(1) - 22} y1={centre[year - 1]} x2={at(0) + 31} y2={centre[year - 1]} color={tone.today} dashed="5 4" /></g>)}<Years y={base} at={at} years={[0, 1, 2, 3]} /></>;
}

function ForwardAndBack() {
  const at = year => 70 + year * 130; const y = 146;
  return <>{[[0, 100], [1, 110], [2, 121]].map(([year, v]) => <g key={year}><Bar x={at(year)} base={y} h={v * 0.7} w={54} tone={year ? tone.in : tone.today} text={String(v)} /><Label x={at(year)} y={y + 20} size={13} mono weight={500} tone={c.muted}>{year ? year : 'year 0'}</Label></g>)}
    {[0, 1].map(year => <g key={year}><Arrow x1={at(year) + 32} y1={92} x2={at(year + 1) - 32} y2={92} color={tone.in} /><Label x={at(year) + 65} y={84} size={13} mono>×1.10</Label><Arrow x1={at(year + 1) - 32} y1={118} x2={at(year) + 32} y2={118} color={tone.today} /><Label x={at(year) + 65} y={138} size={13} mono>÷1.10</Label></g>)}
    <path d={`M30 ${y}H370`} stroke={c.axis} strokeWidth="1.6" /></>;
}

function DistanceShrinks() {
  return <FigurePlot x={52} y={36} w={270} h={158} xDomain={[0, 20]} yDomain={[0, 105]} xTicks={[0, 5, 10, 15, 20]} yTicks={[0, 50, 100]} xLabel="Years until you receive 100" yLabel="Worth today">{(px, py) => <>
    {[[0, tone.first, '3 5', '0%'], [0.05, tone.today, undefined, '5%'], [0.1, tone.today, '7 4', '10%']].map(([rate, color, dash, name]) => <g key={name}><Curve points={samples(t => 100 / (1 + rate) ** t, 0, 20)} px={px} py={py} tone={color} dash={dash} /><Label x={px(20) + 8} y={py(100 / (1 + rate) ** 20) + 5} anchor="start" size={13} mono>{name}</Label></g>)}
    <circle cx={px(10)} cy={py(61.39)} r="4.5" fill={tone.today} /><Label x={px(10) + 6} y={py(61.39) - 8} anchor="start" size={13} mono>61</Label></>}</FigurePlot>;
}

function DateDecides() {
  const at = [70, 160, 250, 340]; const base = 168;
  return <>{[0, 1, 3, 6].map((year, k) => { const v = 100 / 1.05 ** year; return <g key={year}><rect x={at[k] - 27} y={base - 120} width="54" height="120" fill="none" stroke={tone.in} strokeWidth="1.6" strokeDasharray="4 3" /><Bar x={at[k]} base={base} h={v * 1.2} w={54} tone={tone.today} /><Label x={at[k]} y={base - v * 1.2 + 20} size={14} mono>{v.toFixed(1)}</Label><Label x={at[k]} y={base + 20} size={13} mono weight={500} tone={c.muted}>{year ? year : 'year 0'}</Label></g>; })}
    <path d={`M30 ${base}H380`} stroke={c.axis} strokeWidth="1.6" /><KeyItem x={36} y={28} color={tone.in} dash="4 3">100 on the date it is paid</KeyItem><KeyItem x={238} y={28} color={tone.today}>its value today</KeyItem></>;
}

function SeriesBars({ start = false }) {
  const rows = uniformReceipts(20, 6, start); const at = year => 44 + year * 52; const base = 146;
  return <>{rows.map(({ year, amount }) => { const v = amount / 1.05 ** year; return <g key={year}><rect x={at(year) - 21} y={base - amount * 4} width="42" height={amount * 4} fill="none" stroke={tone.in} strokeWidth="1.6" strokeDasharray="4 3" /><Bar x={at(year)} base={base} h={v * 4} w={42} tone={tone.today} /><Label x={at(year)} y={base - v * 4 + 19} size={13} mono weight={550} halo="none">{v.toFixed(1)}</Label></g>; })}
    <Years y={base} at={at} years={[0, 1, 2, 3, 4, 5, 6]} name={false} /><Mark x={at(0) - 20} y={base + 38} anchor="start" color={c.muted}>year</Mark><Label x={388} y={base + 38} anchor="end" size={14} mono>{`sum today ${show(presentValue(rows, 0.05))}`}</Label></>;
}

function OneStepEarlier() {
  const at = year => 60 + year * 90;
  return <><Mark x={12} y={24} anchor="start">Paid at the end of each year</Mark><Years y={84} at={at} years={[0, 1, 2, 3]} name={false} />{[1, 2, 3].map(year => <Flow key={year} x={at(year)} y={80} amount={20} scale={1.6} />)}
    {[1, 2, 3].map(year => <Arrow key={year} x1={at(year) - 6} y1={110} x2={at(year - 1) + 8} y2={144} color={tone.today} dashed="5 4" />)}
    <Years y={194} at={at} years={[0, 1, 2, 3]} name={false} />{[0, 1, 2].map(year => <Flow key={year} x={at(year)} y={190} amount={20} scale={1.6} />)}<Mark x={12} y={236} anchor="start">Paid at the start: each value today is × 1.05</Mark></>;
}

function Gradients() {
  const add = changingSeries({ first: 4, count: 8, pattern: 'add', step: 1 }); const times = changingSeries({ first: 4, count: 8, pattern: 'multiply', factor: 0.25 });
  return <><FigurePlot x={44} y={36} w={334} h={156} xDomain={[0.4, 8.6]} yDomain={[0, 21]} xTicks={[1, 2, 3, 4, 5, 6, 7, 8]} yTicks={[0, 4, 10, 20]} xLabel="Year" yLabel="Payment">{(px, py) => <>{add.map(({ year, amount }, k) => <g key={year}><rect x={px(year) - 15} y={py(amount)} width="14" height={py(0) - py(amount)} fill={tone.first} fillOpacity=".25" stroke={tone.first} strokeWidth="1.5" /><rect x={px(year) + 1} y={py(times[k].amount)} width="14" height={py(0) - py(times[k].amount)} fill={tone.out} fillOpacity=".4" stroke={tone.out} strokeWidth="1.5" /></g>)}
    <KeyItem x={px(0.7)} y={py(19)} color={tone.first}>adds 1 each year</KeyItem><KeyItem x={px(0.7)} y={py(16)} color={tone.out}>grows 25% each year</KeyItem></>}</FigurePlot></>;
}

function SplitYear() {
  const balance = month => 100 * 1.01 ** month;
  return <FigurePlot x={58} y={36} w={262} h={156} xDomain={[0, 12]} yDomain={[100, 113]} xTicks={[0, 6, 12]} yTicks={[100, 106, 112]} xLabel="Month" yLabel="Balance (axis starts at 100)">{(px, py) => <>
    <path d={'M' + Array.from({ length: 12 }, (_, m) => `${px(m).toFixed(1)} ${py(balance(m)).toFixed(1)}L${px(m + 1).toFixed(1)} ${py(balance(m)).toFixed(1)}L${px(m + 1).toFixed(1)} ${py(balance(m + 1)).toFixed(1)}`).join('L')} fill="none" stroke={tone.in} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
    <Curve points={[[0, 100], [12, 112]]} px={px} py={py} tone={c.ink} dash="6 4" width={1.8} /><Label x={px(12) + 7} y={py(balance(12)) + 1} anchor="start" size={13} mono>112.68</Label><Label x={px(12) + 7} y={py(112) + 13} anchor="start" size={13} mono>112</Label>
    <Mark x={px(0.5)} y={py(109.2)} anchor="start">1% added</Mark><Mark x={px(0.5)} y={py(109.2) + 16} anchor="start">each month</Mark><Mark x={px(8.2)} y={py(103.6)} anchor="start" color={c.muted}>one straight 12%</Mark></>}</FigurePlot>;
}

function PriceBasket() {
  const Basket = ({ x, y }) => <g><path d={`M${x - 30} ${y - 26}H${x + 30}L${x + 22} ${y}H${x - 22}Z`} fill={tone.first} fillOpacity=".15" stroke={tone.first} strokeWidth="2" /><path d={`M${x - 20} ${y - 26}Q${x} ${y - 66} ${x + 20} ${y - 26}`} fill="none" stroke={tone.first} strokeWidth="2" />{[-14, 0, 14].map(d => <circle key={d} cx={x + d} cy={y - 29} r="7" fill={tone.out} fillOpacity=".5" stroke={tone.out} />)}</g>;
  return <><Mark x={92} y={24}>today</Mark><Mark x={308} y={24}>next year, prices up 3%</Mark><Basket x={92} y={104} /><Basket x={308} y={104} /><Mark x={200} y={96}>same goods</Mark><path d="M136 84H264" stroke={c.muted} strokeWidth="1.6" strokeDasharray="4 4" />
    <Mark x={12} y={142} anchor="start" color={c.muted}>current money</Mark><Label x={92} y={166} size={18} mono>100</Label><Label x={308} y={166} size={18} mono tone={tone.out}>103</Label><path d="M20 178H380" stroke={c.grid} strokeWidth="2" />
    <Mark x={12} y={198} anchor="start" color={c.muted}>constant money</Mark><Label x={92} y={222} size={18} mono>100</Label><Label x={308} y={222} size={18} mono>100</Label></>;
}

function TwoRoutes() {
  const Node = ({ x, y, text, sub, color }) => <g><rect x={x - 46} y={y - 20} width="92" height="40" rx="6" fill={color} fillOpacity=".12" stroke={color} strokeWidth="2" /><Label x={x} y={y + 6} size={17} mono halo="none">{text}</Label><Mark x={x} y={sub[1]}>{sub[0]}</Mark></g>;
  return <><Node x={330} y={60} text="103" sub={['next year’s money', 30]} color={tone.out} /><Node x={330} y={172} text="100" sub={['today’s prices', 212]} color={tone.first} /><Node x={68} y={116} text="95.37" sub={['value today', 156]} color={tone.today} />
    <Arrow x1={280} y1={62} x2={120} y2={102} color={tone.today} width={2.4} /><Label x={196} y={62} size={13} mono>÷ 1.08</Label><Arrow x1={280} y1={170} x2={120} y2={130} color={tone.today} width={2.4} /><Label x={196} y={176} size={13} mono>÷ 1.0485</Label>
    <Arrow x1={330} y1={150} x2={330} y2={82} color={tone.out} /><Label x={338} y={121} anchor="start" size={13} mono>×1.03</Label></>;
}

function RealEscalation() {
  return <FigurePlot x={52} y={36} w={250} h={156} xDomain={[0, 10]} yDomain={[90, 170]} xTicks={[0, 5, 10]} yTicks={[100, 122, 164]} xLabel="Years" yLabel="Price (axis starts at 90)">{(px, py) => <>
    <Curve points={samples(t => 100 * (1.03 * 1.02) ** t, 0, 10)} px={px} py={py} tone={tone.out} /><Curve points={samples(t => 100 * 1.02 ** t, 0, 10)} px={px} py={py} tone={tone.out} dash="6 4" /><Curve points={[[0, 100], [10, 100]]} px={px} py={py} tone={tone.first} />
    <Mark x={px(10) + 7} y={py(164) + 5} anchor="start">energy in</Mark><Mark x={px(10) + 7} y={py(164) + 21} anchor="start">current money</Mark><Mark x={px(10) + 7} y={py(122) - 1} anchor="start">energy at</Mark><Mark x={px(10) + 7} y={py(122) + 15} anchor="start">today’s prices</Mark><Mark x={px(10) + 7} y={py(100) + 5} anchor="start">other goods at</Mark><Mark x={px(10) + 7} y={py(100) + 21} anchor="start">today’s prices</Mark></>}</FigurePlot>;
}

export default {
  'frame-an-engineering-decision': [224, OnePumpDown], 'whose-costs': [224, WhoseCosts], 'quotes-to-dates': [264, QuotesToDates],
  'decision-boundary': [246, FlowScreen], 'one-saving-once': [178, SavingOnce], 'same-years': [192, SameYears],
  'one-instant': [136, OneInstant], 'two-sign-conventions': [226, TwoSigns], 'cash-flow-ledger': [198, LedgerTimeline],
  'area-of-a-cost': [204, CostArea], 'cost-boundaries-and-estimates': [232, FixedVariable], 'sunk-and-forgone': [202, SunkForgone],
  'what-makes-cash-equivalent': [174, TwoDates], 'growth-on-growth': [248, GrowthOnGrowth], 'one-date': [224, OneDate],
  'discount-and-compound': [176, ForwardAndBack], 'distance-shrinks': [240, DistanceShrinks], 'date-decides': [198, DateDecides],
  'uniform-and-changing-series': [196, SeriesBars], 'one-step-earlier': [248, OneStepEarlier], gradients: [238, Gradients],
  'split-year': [238, SplitYear], 'price-basis-and-rates': [236, PriceBasket], 'two-routes': [222, TwoRoutes], 'real-escalation': [238, RealEscalation],
};
