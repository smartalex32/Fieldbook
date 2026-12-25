import React, { useState } from 'react';
import { Block, c, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Guide, Key, Lab, Label, Ledger, Legend, Mark, Metrics, PlotStage, Rate, Select, show, signed, Slider, StagePair, Strip, tone, wholePercent, yearsText } from './LabParts.jsx';
import { coverService, economicLife, lifeCycle, presentValue, replacementStudy, runningBalance } from './models.js';

const costParts = [['initial', tone.first], ['energy', tone.out], ['maintenance', tone.upkeep], ['renewal', tone.first, '4 3']];
export function LifeCycleLab() {
  const [rate, setRate] = useState(5);
  const [years, setYears] = useState(8);
  const [key, setKey] = useState('standard');
  const { standard, efficient } = lifeCycle(years, rate / 100, 1);
  const selected = key === 'standard' ? standard : efficient;
  const running = [standard, efficient].map(option => runningBalance(option.ledger.map(row => row.amount), rate / 100));
  const ahead = Math.abs(standard.value - efficient.value) < 0.005 ? null : standard.value > efficient.value ? 'efficient' : 'standard';
  const saving = Math.abs(standard.value - efficient.value);
  return <Lab caption="Each block in the first picture is the value today of one kind of cost. The outline at the top is the sale at the end, which is taken off. The second picture adds the costs in the order they fall due, with the sale in the last year.">
    <StagePair>
      <PlotStage formula="What makes up each cost" status={ahead ? `${ahead} costs ${show(saving)} less` : 'equal cost'}><Drawing height={290} maxWidth={460} label={`Present cost over ${yearsText(years)}. Standard ${show(standard.value)} and efficient ${show(efficient.value)}.`}>{width => <FigurePlot x={48} y={32} w={width - 62} h={210} xDomain={[0.4, 2.6]} yDomain={[0, 385]} xTicks={[[1, 'standard'], [2, 'efficient']]} yTicks={[0, 100, 200, 300]} yLabel="Value today">{(px, py) => [standard, efficient].map((option, index) => { let top = 0; const half = Math.min(46, (width - 62) / 6); return <g key={option.label}>
        {costParts.map(([part, color, dash]) => { const from = top; top += presentValue(option.ledger.map(row => ({ year: row.year, amount: row[part] })), rate / 100); return top > from && <Block key={part} px={px} py={py} at={index + 1} half={half} from={from} to={top} color={color} dash={dash} />; })}
        <Block px={px} py={py} at={index + 1} half={half + 4} from={option.value} to={top} color={tone.in} dash="4 3" /><Label x={px(index + 1)} y={py(top) - 8} size={14} mono>{show(option.value, 1)}</Label></g>; })}</FigurePlot>}</Drawing><Key><Legend items={[['purchase', tone.first], ['energy', tone.out], ['maintenance', tone.upkeep], ['renewal, dashed', tone.first], ['sale, dashed and taken off', tone.in]]} /></Key></PlotStage>
      <PlotStage formula="Total so far"><Drawing height={290} maxWidth={460} label={`Running present cost. After ${yearsText(years)} the standard pump has cost ${show(standard.value)} and the efficient pump ${show(efficient.value)}.`}>{width => <FigurePlot x={48} y={32} w={width - 66} h={190} xDomain={[0, 10]} yDomain={[0, 385]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0, 100, 200, 300]} xLabel="Year" yLabel="Value today">{(px, py) => running.map((rows, k) => { const color = k ? tone.second : tone.first; return <g key={k}><Curve points={rows.map(row => [row.year, row.balance])} px={px} py={py} tone={color} dash={k ? '7 4' : undefined} />{rows.map(row => <circle key={row.year} cx={px(row.year)} cy={py(row.balance)} r="3.4" fill={color} />)}</g>; })}</FigurePlot>}</Drawing><Key><Legend items={[['standard pump', tone.first], ['efficient pump, dashed', tone.second]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Study"><Rate value={rate} onChange={setRate} /><Slider name="Study period" value={years} min={4} max={10} format={yearsText} onChange={setYears} /></ControlGroup>
    <Metrics items={[['Standard present cost', show(standard.value)], ['Efficient present cost', show(efficient.value)], ['Standard annual cost', show(standard.annual)], ['Efficient annual cost', show(efficient.annual)]]} />
    <ControlGroup title="Table"><Select name="Detailed ledger" value={key} options={[['standard', 'Standard pump'], ['efficient', 'Efficient pump']]} onChange={setKey} /></ControlGroup>
    <Ledger label={`Inspect the ${selected.label.toLowerCase()} ledger`} columns={['Year', 'Install', 'Energy', 'Maintenance', 'Renewal', 'Credit', 'Net cost', 'Present cost']} rows={selected.ledger.map(entry => [entry.year, ...[entry.initial, entry.energy, entry.maintenance, entry.renewal, entry.residual, entry.amount, presentValue([entry], rate / 100)].map(value => show(value))])} />
  </Lab>;
}

export function StudyWindowLab() {
  const [horizon, setHorizon] = useState(8);
  const [life, setLife] = useState(10);
  const [price, setPrice] = useState(80);
  const [resell, setResell] = useState(false);
  const plans = [['A', { life: 4, price: 40 }, tone.first], ['B', { life, price }, tone.second]].map(([name, unit, color]) => ({ name, ...unit, color, ...coverService({ ...unit, horizon, rate: 0.05, resell }) }));
  const gap = plans[0].present - plans[1].present;
  return <Lab caption="Every downward arrow is a purchase. Dashed years are paid for but fall after the study ends. If you credit them, each unused year is worth its share of the purchase price, received at the end of the study. The rate is 5% and running costs are left out.">
    <PlotStage formula="Purchases that cover the service" status={Math.abs(gap) < 0.005 ? 'equal cost' : `${gap > 0 ? 'B' : 'A'} costs ${show(Math.abs(gap))} less`}><Drawing height={278} label={plans.map(plan => `Unit ${plan.name} is bought in years ${plan.buys.join(', ')} and costs ${show(plan.present)} today`).join('. ')}>{width => { const x = year => 34 + year * (width - 50) / 22; return <>
      <rect x={x(0)} y="24" width={x(horizon) - x(0)} height="208" fill={tone.limit} fillOpacity=".1" /><Mark x={Math.max(56, (x(0) + x(horizon)) / 2)} y={17} color={tone.limit}>service needed</Mark>
      {plans.map(({ name, life: span, price: cost, color, buys, unused }, row) => { const y = 42 + row * 98; return <g key={name}><Mark x={12} y={y + 20} anchor="start" color={color}>{name}</Mark>
        {buys.map(start => { const end = Math.min(start + span, horizon); return <g key={start}><Strip x={x(start)} y={y} w={x(end) - x(start)} h={30} tone={color} />{end < start + span && <Strip x={x(end)} y={y} w={x(start + span) - x(end)} h={30} tone={color} dash="4 3" />}<path d={`M${x(start) + 3} ${y + 33}v${cost * 0.3}`} stroke={tone.out} strokeWidth="3" /><path d={`M${x(start) - 1} ${y + 33 + cost * 0.3 - 1}h8l-4 7Z`} fill={tone.out} /></g>; })}
        <Label x={x(0) + 14} y={y + 52} anchor="start" size={13} mono>{cost}</Label>{unused > 0 && <Mark x={width - 8} y={y + 52} anchor="end" color={c.muted}>{yearsText(unused)} left over</Mark>}</g>; })}
      <path d={`M${x(0)} 238H${x(22)}`} stroke={c.axis} strokeWidth="2" />{[0, 5, 10, 15, 20].map(year => <g key={year}><path d={`M${x(year)} 234v8`} stroke={c.axis} strokeWidth="2" /><Label x={x(year)} y={258} size={13} mono weight={500} tone={c.muted}>{year}</Label></g>)}<Mark x={x(11)} y={274}>Year</Mark></>; }}</Drawing></PlotStage>
    <ControlGroup title="Study"><Slider name="Years of service needed" min={3} max={12} value={horizon} onChange={setHorizon} format={yearsText} /><ChipToggle label="Credit the years left over" checked={resell} onChange={setResell} /></ControlGroup>
    <ControlGroup title="Unit B"><Slider name="Life of unit B" min={5} max={12} value={life} onChange={setLife} format={yearsText} /><Slider name="Price of unit B" min={40} max={100} step={5} value={price} onChange={setPrice} /></ControlGroup>
    <Metrics items={plans.flatMap(plan => [[`Unit ${plan.name}, cost today`, show(plan.present)], [`Unit ${plan.name}, cost a year`, show(plan.annual)]])} />
  </Lab>;
}

export function ReplacementLab() {
  const [rate, setRate] = useState(5);
  const [price, setPrice] = useState(70);
  const { years, challengerAnnual, firstReplacementYear } = replacementStudy(rate / 100, price);
  const firstMargin = years[0].marginal - challengerAnnual;
  const equal = Math.abs(firstMargin) < 1e-8;
  return <Lab caption="Each bar is the cost of keeping the old pump through that one year. The lower part is running it. The upper part is the sale value lost during the year, plus the return the money tied up in it could have earned. The number above each bar is its total. The dashed line is the yearly cost of the new pump.">
    <PlotStage formula="One more year, or the new pump?" status={firstReplacementYear === null ? 'keep for all four years' : firstReplacementYear === 1 ? 'replace now' : `replace before year ${firstReplacementYear}`}><Drawing height={290} label={`Cost of each extra year: ${years.map(row => show(row.marginal)).join(', ')}. The new pump costs ${show(challengerAnnual)} a year.`}>{width => <FigurePlot x={44} y={32} w={width - 58} h={198} xDomain={[0.4, 4.6]} yDomain={[0, 44]} xTicks={[1, 2, 3, 4]} yTicks={[0, 10, 20, 30]} xLabel="Extra year with the old pump" yLabel="Cost of that year">{(px, py) => { const half = Math.min(44, (width - 58) / 8.4 - 5); const line = py(challengerAnnual);
      // The number sits in the middle of its block, or beside the dashed line when that crosses the middle. A solid backing keeps it clear of the line where a short block leaves no room.
      const middle = (from, to) => { const y = (py(from) + py(to)) / 2; return Math.abs(y - line) > 10 ? y : line - 18 >= py(to) ? line - 10 : line + 18 <= py(from) ? line + 10 : y; }; return <>
      {years.map(({ year, expense, marginal }) => <g key={year}><Block px={px} py={py} at={year} half={half} to={expense} color={tone.out} /><Block px={px} py={py} at={year} half={half} from={expense} to={marginal} color={tone.first} /></g>)}
      <path d={`M${px(0.4)} ${py(challengerAnnual)}H${px(4.6)}`} stroke={tone.second} strokeWidth="2.8" strokeDasharray="7 4" />
      {years.map(({ year, expense, marginal }) => <g key={year}>{[[0, expense, tone.out], [expense, marginal, tone.first]].map(([from, to, color]) => { if (py(from) - py(to) <= 16) return null; const y = middle(from, to); const text = show(to - from, Number.isInteger(to - from) ? 0 : 2); const w = Math.min(2 * half - 2, text.length * 8 + 4); const back = { x: px(year) - w / 2, y: y - 7.5, width: w, height: 15 }; return <g key={from}><rect {...back} fill={c.plot} /><rect {...back} fill={color} fillOpacity=".32" /><Label x={px(year)} y={y + 5} size={13} mono halo="none">{text}</Label></g>; })}<Label x={px(year)} y={py(40.6)} size={13} mono weight={700}>{show(marginal)}</Label></g>)}</>; }}</FigurePlot>}</Drawing><Key><Legend items={[['running cost', tone.out], ['value lost in the year', tone.first], ['new pump, dashed', tone.second]]} /></Key></PlotStage>
    <ControlGroup title="Rate and new pump"><Rate value={rate} onChange={setRate} /><Slider name="Price of the new pump" min={50} max={110} step={5} value={price} onChange={setPrice} /></ControlGroup>
    <Metrics items={[['Challenger annual cost', show(challengerAnnual)], ['First-year defender minus challenger', equal ? '0.00 · equal, retain' : signed(firstMargin)], ['First year defender costs more', firstReplacementYear ?? 'None of the four']]} />
    <Ledger label="Inspect defender payments and lost resale value" columns={['Year', 'Start market value', 'End market value', 'Operation', 'Marginal cost']} rows={years.map(row => [row.year, ...[row.marketStart, row.marketEnd, row.expense, row.marginal].map(value => show(value))])} />
  </Lab>;
}

export function EconomicLifeLab() {
  const [price, setPrice] = useState(60);
  const [kept, setKept] = useState(70);
  const [growth, setGrowth] = useState(3);
  const [safe, setSafe] = useState(10);
  const { options } = economicLife({ price, resaleKept: kept / 100, upkeep: 6, upkeepGrowth: growth, rate: 0.05 });
  const allowed = options.filter(option => option.years <= safe);
  const best = allowed.reduce((least, option) => option.total < least.total - 1e-9 ? option : least);
  return <Lab caption="Each bar is the yearly cost if you replace the machine after that many years, over and over. Owning covers the purchase less the sale. Running costs 6 in the first year and then grows. Dashed bars are beyond the safe life and cannot be chosen.">
    <PlotStage formula="Yearly cost of each interval" status={`replace after ${yearsText(best.years)}`}><Drawing height={300} label={`The lowest yearly cost is ${show(best.total)}, for replacement after ${yearsText(best.years)}.`}>{width => <FigurePlot x={44} y={32} w={width - 58} h={208} xDomain={[0.4, 10.6]} yDomain={[0, 78]} xTicks={options.map(option => option.years)} yTicks={[0, 20, 40, 60]} xLabel="Year of replacement" yLabel="Cost a year">{(px, py) => { const half = Math.min(26, (width - 58) / 20.4 - 2); return <>
      {options.map(({ years, ownership, running, total }) => { const out = years > safe; return <g key={years}><Block px={px} py={py} at={years} half={half} to={running} color={out ? tone.wrong : tone.out} dash={out ? '3 3' : undefined} /><Block px={px} py={py} at={years} half={half} from={running} to={total} color={out ? tone.wrong : tone.first} dash={out ? '3 3' : undefined} />{years === best.years && <><rect x={px(years) - half - 2} y={py(total) - 2} width={2 * half + 4} height={py(0) - py(total) + 2} fill="none" stroke={tone.today} strokeWidth="3" /><path d={`M${px(years)} ${py(total) - 6}l-6 -9h12Z`} fill={tone.today} /><Label x={Math.min(width - 32, Math.max(66, px(years)))} y={py(total) - 21} size={13} mono>{show(total, 1)}</Label></>}</g>; })}</>; }}</FigurePlot>}</Drawing><Key><Legend items={[['running it', tone.out], ['owning it', tone.first], ['lowest allowed', tone.today]]} /></Key></PlotStage>
    <ControlGroup title="Machine"><Slider name="Purchase price" min={20} max={100} step={5} value={price} onChange={setPrice} /><Slider name="Resale value kept each year" min={50} max={90} step={5} value={kept} onChange={setKept} format={wholePercent} /><Slider name="Running cost added each year" min={0} max={8} step={0.5} value={growth} onChange={setGrowth} format={value => show(value, 1)} /><Slider name="Safe life" min={2} max={10} value={safe} onChange={setSafe} format={yearsText} /></ControlGroup>
    <Metrics items={[['Best year to replace', best.years], ['Owning it, a year', show(best.ownership)], ['Running it, a year', show(best.running)], ['Total, a year', show(best.total)]]} />
  </Lab>;
}
