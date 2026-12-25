import React from 'react';
import { coverService, economicLife, lifeCycle, marketValues, operatingLedger, presentValue, pumpOptions, replacementStudy } from '../labs/models.js';
import { Arrow, Bar, c, Cross, Curve, FigurePlot, Flow, Guide, KeyItem, Label, Mark, Pump, samples, show, Strip, Text, tone, Years } from './parts.jsx';

const parts = [['initial', 'buy', tone.first], ['energy', 'energy', tone.out], ['maintenance', 'upkeep', tone.upkeep], ['renewal', 'renewal', tone.first, '4 3']];
const pumps = [['standard', 'Standard', 66], ['efficient', 'Efficient', 204]];

function Stacks({ rate, scale, net }) {
  const base = 222;
  return <><path d={`M14 ${base}H286`} stroke={c.axis} strokeWidth="1.8" />{pumps.map(([key, name, x]) => { let top = base; const ledger = operatingLedger(pumpOptions[key], 8, 1); return <g key={key}>
    {parts.map(([part, , color, dash]) => { const v = presentValue(ledger.map(row => ({ year: row.year, amount: row[part] })), rate); const h = v * scale; top -= h; return <g key={part}><rect x={x - 38} y={top} width="76" height={h} fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.6" strokeDasharray={dash} /><Label x={h < 20 ? x + 44 : x} y={top + h / 2 + 5} anchor={h < 20 ? 'start' : 'middle'} size={13} mono halo="none">{rate ? v.toFixed(1) : v}</Label></g>; })}
    <Label x={x} y={top - 8} size={13} mono tone={tone.in}>{`credit ${show(-presentValue(ledger.map(row => ({ year: row.year, amount: row.residual })), rate), rate ? 1 : 0)}`}</Label><Mark x={x} y={base + 18}>{name}</Mark><Label x={x} y={base + 37} size={15} mono>{net(key)}</Label></g>; })}
    {parts.map(([part, name, color, dash], k) => <KeyItem key={part} x={308} y={196 - k * 26} color={color} dash={dash}>{name}</KeyItem>)}</>;
}

const PurchaseIsPart = () => <Stacks rate={0} scale={0.62} net={key => operatingLedger(pumpOptions[key], 8, 1).reduce((sum, row) => sum + row.amount, 0) + ' in all'} />;
const PresentStacks = () => <Stacks rate={0.05} scale={0.72} net={key => lifeCycle(8, 0.05, 1)[key].value.toFixed(2)} />;

function CreditAtTheEnd() {
  return <><path d="M20 112H384" stroke={c.axis} strokeWidth="2" /><Pump x={64} y={104} s={1.1} color={tone.second} /><Flow x={110} y={116} amount={-115} scale={0.5} text="buy 115" /><Pump x={284} y={104} s={1.1} color={c.muted} /><Flow x={336} y={108} amount={8} scale={7} text="sale 8" />
    <Arrow x1={130} y1={80} x2={226} y2={80} color={c.muted} dashed="5 4" /><Mark x={178} y={68}>eight years of use</Mark><Mark x={294} y={134}>older, still worth something</Mark></>;
}

function LifeCycleLedgers() {
  const at = year => 48 + year * 42; const row = (key, y, color) => { const ledger = operatingLedger(pumpOptions[key], 8, 1); return <g><Mark x={12} y={y - 34} anchor="start" color={color}>{pumpOptions[key].label}</Mark><Years y={y} at={at} years={[0, 1, 2, 3, 4, 5, 6, 7, 8]} labelled={false} />
    {ledger.map(({ year, amount, residual }) => <g key={year}><Flow x={at(year)} y={y} amount={-(amount + residual)} scale={0.62} text={String(amount + residual)} width={2.6} />{residual > 0 && <Flow x={at(year)} y={y} amount={residual} scale={2.6} text={'+' + residual} width={2.6} />}</g>)}</g>; };
  return <>{row('standard', 50, tone.first)}{row('efficient', 178, tone.second)}<Years y={296} at={at} years={[0, 1, 2, 3, 4, 5, 6, 7, 8]} name={false} /><Mark x={12} y={334} anchor="start" color={c.muted}>year</Mark></>;
}

function RatedOrMeasured() {
  const curve = flow => 78 - 0.0032 * (flow - 100) ** 2;
  return <FigurePlot x={52} y={36} w={326} h={150} xDomain={[0, 140]} yDomain={[40, 85]} xTicks={[0, 50, 100, 140]} yTicks={[40, 60, 70, 78]} xLabel="Flow, as a share of the design flow (%)" yLabel="Efficiency (%), axis starts at 40">{(px, py) => <><Curve points={samples(curve, 0, 140)} px={px} py={py} tone={tone.second} /><circle cx={px(100)} cy={py(78)} r="5" fill={c.plot} stroke={tone.second} strokeWidth="2.4" /><circle cx={px(50)} cy={py(70)} r="5" fill={tone.out} /><Mark x={px(100)} y={py(78) - 11}>catalogue point: 78%</Mark><Mark x={px(50) + 12} y={py(70) + 20} anchor="start">where it really runs: 70%</Mark></>}</FigurePlot>;
}

function SecondPurchase() {
  const at = year => 56 + year * 38;
  return <><Years y={64} at={at} years={[0, 2, 4, 6, 8]} labelY={54} /><Flow x={at(0)} y={68} amount={-40} scale={1.6} text="40" /><Flow x={at(4)} y={68} amount={-40} scale={1.6} text="40" /><Strip x={at(0) + 8} y={76} w={at(4) - at(0) - 18} h={26} tone={tone.first} text="unit 1" /><Strip x={at(4) + 8} y={76} w={at(4) - at(0) - 18} h={26} tone={tone.first} text="unit 2" />
    <path d="M20 170H384" stroke={c.grid} strokeWidth="2" /><Strip x={56} y={188} w={160} tone={tone.today} text="40 today" /><Strip x={216} y={188} w={131.6} tone={tone.today} text="32.91 today" /><Label x={204} y={236} size={14} mono>72.91 for eight years of service</Label></>;
}

function RepeatCycles() {
  const x = year => 60 + year * 27; const lane = (y, name, life, color) => <g><Mark x={12} y={y + 19} anchor="start" color={color}>{name}</Mark>{Array.from({ length: Math.ceil(12 / life) }, (_, k) => <Strip key={k} x={x(k * life)} y={y} w={(life) * 27 - 2} h={28} tone={color} text={life + ' years'} />)}</g>;
  return <>{lane(20, 'A', 4, tone.first)}{lane(66, 'B', 6, tone.second)}<Years y={112} at={x} years={[0, 4, 6, 8, 12]} /><Guide d={`M${x(12)} 14V112`} tone={tone.limit} width={2} /><Mark x={x(6)} y={156} color={c.muted}>only fair if each repeat costs and works the same</Mark></>;
}

function RemainingLife() {
  const x = year => 48 + year * 32; const { credit } = coverService({ life: 10, horizon: 8, price: 60, rate: 0.05, resell: true });
  return <><Strip x={x(0)} y={40} w={x(8) - x(0)} h={40} tone={tone.second} text="eight years used" /><Strip x={x(8)} y={40} w={x(10) - x(8)} h={40} tone={tone.second} dash="4 3" text="two left" /><Guide d={`M${x(8)} 28V128`} tone={tone.limit} width={2.2} dash="7 4" /><Mark x={x(8)} y={20} color={tone.limit}>study ends</Mark><Years y={104} at={x} years={[0, 2, 4, 6, 8, 10]} />
    <Flow x={106} y={208} amount={credit} scale={3.6} text={`sold for ${credit}`} /><Mark x={106} y={228}>if someone will buy it</Mark><Flow x={292} y={158} amount={-3} scale={9} text="removal 3" /><Mark x={292} y={228}>if it must be taken away</Mark></>;
}

function OldAssetValue() {
  const cost = [14, 18, 22, 28];
  return <FigurePlot x={44} y={48} w={334} h={140} xDomain={[-0.4, 4.4]} yDomain={[0, 30]} xTicks={[[0, 'now'], 1, 2, 3, 4]} yTicks={[0, 10, 20, 30]} xLabel="Year end">{(px, py) => <>{marketValues.map((v, k) => <g key={k}><rect x={px(k) - 17} y={py(v)} width="16" height={py(0) - py(v)} fill={tone.in} fillOpacity=".35" stroke={tone.in} strokeWidth="1.6" />{k > 0 && <rect x={px(k) + 1} y={py(cost[k - 1])} width="16" height={py(0) - py(cost[k - 1])} fill={tone.out} fillOpacity=".35" stroke={tone.out} strokeWidth="1.6" />}</g>)}
    <KeyItem x={48} y={24} color={tone.in}>what it would sell for</KeyItem><KeyItem x={226} y={24} color={tone.out}>cost to run it</KeyItem></>}</FigurePlot>;
}

function BuyAYear() {
  return <><Mark x={12} y={24} anchor="start">Keep the old pump one more year</Mark><Pump x={42} y={78} color={tone.first} /><Strip x={84} y={48} w={212.5} h={30} tone={tone.first} text="21.25 for the next year" /><Mark x={12} y={118} anchor="start">Start using a replacement now</Mark><Pump x={42} y={172} color={tone.second} /><Strip x={84} y={142} w={223.6} h={30} tone={tone.second} text="22.36 a year, for five years" /></>;
}

function DefenderCost() {
  const y = v => 188 - v * 5; const at = [72, 162, 252, 342];
  return <><path d={`M24 ${y(0)}H388`} stroke={c.axis} strokeWidth="1.8" /><Bar x={at[0]} base={y(0)} h={125} w={56} tone={tone.out} /><rect x={at[0] - 28} y={y(26.25)} width="56" height="6.25" fill={tone.today} fillOpacity=".7" stroke={tone.today} /><Label x={at[0]} y={y(12)} size={14} mono halo="none">25</Label><Label x={at[0]} y={y(26.25) - 7} size={13} mono>+1.25</Label>
    <Guide d={`M${at[0] + 28} ${y(26.25)}H${at[1] - 28}`} /><rect x={at[1] - 28} y={y(26.25)} width="56" height="95" fill={tone.in} fillOpacity=".3" stroke={tone.in} strokeWidth="1.7" /><Label x={at[1]} y={y(16)} size={14} mono halo="none">−19</Label>
    <Guide d={`M${at[1] + 28} ${y(7.25)}H${at[2] - 28}`} /><rect x={at[2] - 28} y={y(21.25)} width="56" height="70" fill={tone.out} fillOpacity=".36" stroke={tone.out} strokeWidth="1.7" /><Label x={at[2]} y={y(13)} size={14} mono halo="none">+14</Label>
    <Guide d={`M${at[2] + 28} ${y(21.25)}H${at[3] - 28}`} /><Bar x={at[3]} base={y(0)} h={106.25} w={56} tone={tone.first} text="21.25" />
    <Text x={at[0]} y={206} lines={['sale given', 'up now']} /><Text x={at[1]} y={206} lines={['sale at', 'year end']} /><Text x={at[2]} y={206} lines={['running', 'cost']} /><Text x={at[3]} y={206} lines={['cost of', 'the year']} /></>;
}

function AgainstChallenger() {
  const { years, challengerAnnual } = replacementStudy(0.05);
  return <FigurePlot x={44} y={40} w={256} h={150} xDomain={[0.4, 4.6]} yDomain={[0, 34]} xTicks={[1, 2, 3, 4]} yTicks={[0, 10, 20, 30]} xLabel="Extra year with the old pump" yLabel="Cost of that year">{(px, py) => <>{years.map(({ year, marginal }) => { const over = marginal > challengerAnnual; return <g key={year}><rect x={px(year) - 26} y={py(marginal)} width="52" height={py(0) - py(marginal)} fill={over ? tone.wrong : tone.first} fillOpacity=".25" stroke={over ? tone.wrong : tone.first} strokeWidth="1.7" /><Label x={px(year)} y={py(0) - 10} size={13} mono>{marginal.toFixed(2)}</Label></g>; })}
    <path d={`M${px(0.4)} ${py(challengerAnnual)}H${px(4.6)}`} stroke={tone.second} strokeWidth="2.4" strokeDasharray="7 4" /><Text x={px(4.6) + 7} y={py(challengerAnnual) - 1} anchor="start" lines={['new pump:', '22.36 a year']} /></>}</FigurePlot>;
}

function TwoOrThree() {
  const at = (left, year) => left + year * 46; const side = (left, title, costs, annual, color) => <g><Mark x={left + 62} y={20}>{title}</Mark><path d={`M${left - 14} 84H${left + 146}`} stroke={c.axis} strokeWidth="2" />{costs.map((v, k) => v === 0 ? <g key={k}><circle cx={at(left, k)} cy="84" r="4" fill={c.muted} /><Label x={at(left, k)} y={106} size={13} mono>0</Label></g> : <Flow key={k} x={at(left, k)} y={84} amount={-v} scale={v > 0 ? 1.9 : 3} text={v > 0 ? String(v) : '+' + -v} />)}<Label x={left + 62} y={204} size={15} mono tone={color}>{annual} a year</Label></g>;
  return <>{side(30, 'Sell after two years', [40, 8, -12], '19.76', tone.today)}{side(232, 'Sell after three years', [40, 8, 12, 0], '21.48', c.ink)}<path d="M200 12V210" stroke={c.grid} strokeWidth="2" /></>;
}

export const lifeExample = { price: 60, resaleKept: 0.7, upkeep: 6, upkeepGrowth: 3, rate: 0.05 };
function UCurve() {
  const { options, best } = economicLife(lifeExample);
  return <FigurePlot x={44} y={36} w={236} h={176} xDomain={[1, 10]} yDomain={[0, 34]} xTicks={[1, best.years, 7, 10]} yTicks={[0, 10, 20, 30]} xLabel="Year you replace it" yLabel="Cost a year">{(px, py) => <><Curve points={options.map(o => [o.years, o.ownership])} px={px} py={py} tone={tone.first} dash="3 4" /><Curve points={options.map(o => [o.years, o.running])} px={px} py={py} tone={tone.out} dash="7 4" /><Curve points={options.map(o => [o.years, o.total])} px={px} py={py} tone={tone.today} width={3} /><circle cx={px(best.years)} cy={py(best.total)} r="5.5" fill={c.plot} stroke={tone.today} strokeWidth="2.6" />
    <Label x={px(best.years)} y={py(best.total) - 12} size={13} mono>{best.total.toFixed(1)}</Label><Mark x={px(10) + 8} y={py(options[9].total) - 2} anchor="start" color={tone.today}>total</Mark><Mark x={px(10) + 8} y={py(options[9].running) + 14} anchor="start">running it</Mark><Mark x={px(10) + 8} y={py(options[9].ownership) + 4} anchor="start">owning it</Mark></>}</FigurePlot>;
}

function UnsafeYears() {
  const { options } = economicLife(lifeExample);
  return <><path d="M24 160H388" stroke={c.axis} strokeWidth="1.8" />{options.slice(0, 7).map(({ years, total }) => { const x = 52 + (years - 1) * 52; const out = years > 3; return <g key={years}><Bar x={x} base={160} h={total * 4.4} w={36} tone={out ? tone.wrong : tone.first} dash={out ? '4 3' : undefined} text={total.toFixed(1)} below={String(years)} />{out && <Cross x={x} y={132} size={7} />}</g>; })}<Guide d="M182 20V166" tone={tone.limit} width={2.2} dash="7 4" /><Mark x={190} y={30} anchor="start" color={tone.limit}>unsafe after year three</Mark><Mark x={208} y={200} color={c.muted}>year of replacement</Mark></>;
}

export default {
  'costs-across-service-life': [270, PurchaseIsPart], 'credit-at-the-end': [198, CreditAtTheEnd],
  'build-life-cycle-cost': [344, LifeCycleLedgers], 'present-cost-stacks': [270, PresentStacks], 'rated-or-measured': [232, RatedOrMeasured],
  'unequal-lives': [248, SecondPurchase], 'repeat-cycles': [168, RepeatCycles], 'remaining-life': [240, RemainingLife],
  'decide-when-to-replace': [234, OldAssetValue], 'buy-a-year': [186, BuyAYear],
  'keeping-or-replacing': [234, DefenderCost], 'against-the-challenger': [236, AgainstChallenger],
  'economic-life': [216, TwoOrThree], 'owning-and-running': [258, UCurve], 'unsafe-years': [212, UnsafeYears],
};
