import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import { bracketedReturns, energyMargin, lifeCycle, presentValue, projects, replacementStudy, switchingEnergyFactor, timedAmounts, uniformReceipts } from './models.js';
import './economics-labs.css';

const amount = value => fixed(Math.abs(value) < 0.005 ? 0 : value, 2);
const percent = value => `${fixed(value, 1)}%`;
const multiplier = value => `${fixed(value, 2)}×`;
const yearsText = value => `${value} years`;
const axisTone = 'var(--chart-axis)';

function Rate({ value, onChange, max = 12 }) {
  return <Slider name="Annual discount rate" min={0} max={max} step={0.5} value={value} format={percent} onChange={onChange} />;
}

function scrollLedger(event) {
  const region = event.currentTarget;
  if (event.target !== region || region.scrollWidth <= region.clientWidth) return;
  const step = region.clientWidth / 4;
  switch (event.key) {
    case 'ArrowLeft': region.scrollLeft -= step; break;
    case 'ArrowRight': region.scrollLeft += step; break;
    case 'Home': region.scrollLeft = 0; break;
    case 'End': region.scrollLeft = region.scrollWidth; break;
    default: return;
  }
  event.preventDefault();
}

function Ledger({ title, columns, rows }) {
  return <details className="econ-disclosure">
    <summary>{title}</summary>
    <div className="econ-ledger" role="region" tabIndex={0} aria-label={title} onKeyDown={scrollLedger}
      aria-description="Scroll a wide ledger with the arrow keys, Home or End.">
      <table>
        <caption>{title}</caption>
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{rows.map(([heading, ...values]) => <tr key={heading}>
          <th scope="row">{heading}</th>{values.map((value, index) => <td key={columns[index + 1]}>{value}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}

function Profile({ label, xLabel, yLabel, xTicks, yTicks, series, selected, points = [] }) {
  const xDomain = [xTicks[0], xTicks.at(-1)];
  const yDomain = [yTicks[0], yTicks.at(-1)];
  return <>
    <Legend items={series.map(({ name, tone }) => [name, tone])} />
    <Axes responsive {...{ label, xLabel, yLabel, xTicks, yTicks, xDomain, yDomain }}>
      {(x, y, top, bottom) => <>
        {yDomain[0] < 0 && yDomain[1] > 0 && <line x1={x(xDomain[0])} x2={x(xDomain[1])} y1={y(0)} y2={y(0)}
          stroke={axisTone} strokeWidth="1.5" strokeDasharray="4 4" />}
        {selected !== undefined && <line x1={x(selected)} x2={x(selected)} y1={top} y2={bottom}
          stroke={axisTone} strokeWidth="1.5" strokeDasharray="3 4" />}
        {series.map(({ name, tone, data, dash }) => <polyline key={name} points={data.map(([a, b]) => `${x(a)},${y(b)}`).join(' ')}
          fill="none" stroke={tone} strokeWidth="2.6" strokeDasharray={dash} vectorEffect="non-scaling-stroke" />)}
        {points.map(({ xValue, yValue, title }) => <circle key={title} cx={x(xValue)} cy={y(yValue)} r="4.5" fill="var(--plot)" stroke={color.amber} strokeWidth="2.2">
          <title>{title}</title>
        </circle>)}
      </>}
    </Axes>
  </>;
}

export function DiscountLedgerLab() {
  const [rate, setRate] = useState(5);
  const [timing, setTiming] = useState('end');
  const ledger = uniformReceipts(20, 6, timing === 'start');
  const interest = rate / 100;
  const value = presentValue(ledger, interest);
  const periods = [0, 1, 2, 3, 4, 5, 6];
  return <div className="econ-lab">
    <div className="econ-controls">
      <Rate value={rate} onChange={setRate} />
      <label className="lab-control extra-control"><span>Receipt timing</span>
        <select value={timing} onChange={event => setTiming(event.target.value)}>
          <option value="end">End of each year</option><option value="start">Beginning of each year</option>
        </select>
      </label>
    </div>
    <Metrics items={[[ 'First receipt', `Year ${ledger[0].year}` ], ['Face total', '120.00'], ['Present value', amount(value)]]} />
    <Legend items={[[ 'Face value (solid)', color.lime ], ['At time zero (hollow)', color.teal]]} />
    <Axes responsive label={`Six receipts of 20 starting in year ${ledger[0].year}. Present value ${amount(value)}.`}
      xLabel="Payment date (year)" yLabel="Value (thousands)" xTicks={periods} yTicks={[0, 5, 10, 15, 20, 25]}
      xDomain={[-0.35, 6.35]} yDomain={[0, 25]}>
      {(x, y) => ledger.map(({ year, amount: cash }) => {
        const discounted = cash / (1 + interest) ** year;
        return <g key={year}>
          <rect x={x(year - 0.22)} y={y(cash)} width={x(year - 0.04) - x(year - 0.22)} height={y(0) - y(cash)} fill={color.lime} />
          <rect x={x(year + 0.04)} y={y(discounted)} width={x(year + 0.22) - x(year + 0.04)} height={y(0) - y(discounted)} fill="none" stroke={color.teal} strokeWidth="2" />
        </g>;
      })}
    </Axes>
    <Ledger title="Inspect the discount ledger" columns={['Year', 'Receipt', 'Discount factor', 'Value today']}
      rows={ledger.map(({ year, amount: cash }) => [year, amount(cash), fixed(1 / (1 + interest) ** year, 4), amount(cash / (1 + interest) ** year)])} />
  </div>;
}

export function ReturnProfileLab() {
  const [project, setProject] = useState('obligation');
  const [rate, setRate] = useState(15);
  const ledger = timedAmounts(projects[project].amounts);
  const valueAt = candidate => presentValue(ledger, candidate / 100);
  const value = valueAt(rate);
  const roots = bracketedReturns(ledger, 0, 0.4).map(root => root * 100);
  const profile = Array.from({ length: 81 }, (_, index) => [index / 2, valueAt(index / 2)]);
  const yTicks = project === 'obligation' ? [-4, -3, -2, -1, 0, 1] : [-30, 0, 30, 60];
  return <div className="econ-lab">
    <div className="econ-controls">
      <label className="lab-control extra-control"><span>Cash-flow case</span>
        <select value={project} onChange={event => setProject(event.target.value)}>
          {Object.entries(projects).map(([key, data]) => <option key={key} value={key}>{data.label}</option>)}
        </select>
      </label>
      <Rate value={rate} onChange={setRate} max={40} />
    </div>
    <Metrics items={[[ 'NPV at chosen rate', amount(value) ], ['IRR in 0% to 40%', roots.length ? roots.map(percent).join(' and ') : 'None bracketed']]} />
    <Profile label="Net present value across the selected rate window, with open markers at identified roots and the chosen rate."
      xLabel="Discount rate (%)" yLabel="NPV (thousands)" xTicks={[0, 10, 20, 30, 40]} yTicks={yTicks} selected={rate}
      series={[{ name: 'NPV profile (solid)', tone: color.lime, data: profile }]}
      points={[...roots.map(root => ({ xValue: root, yValue: 0, title: `Root at ${percent(root)}` })), { xValue: rate, yValue: value, title: `Chosen rate ${percent(rate)}` }]} />
    <Ledger title="Inspect cash flows and present values" columns={['Year', 'Cash flow', 'Value at chosen rate']}
      rows={ledger.map(entry => [entry.year, amount(entry.amount), amount(presentValue([entry], rate / 100))])} />
  </div>;
}

export function LifeCycleLab() {
  const [rate, setRate] = useState(5);
  const [years, setYears] = useState(8);
  const [key, setKey] = useState('standard');
  const { standard, efficient } = lifeCycle(years, rate / 100, 1);
  const selected = key === 'standard' ? standard : efficient;
  const top = Math.ceil(Math.max(standard.value, efficient.value) / 100) * 100;
  return <div className="econ-lab">
    <div className="econ-controls">
      <Rate value={rate} onChange={setRate} />
      <Slider name="Study period" value={years} min={4} max={10} format={yearsText} onChange={setYears} />
      <label className="lab-control extra-control"><span>Detailed ledger</span>
        <select value={key} onChange={event => setKey(event.target.value)}><option value="standard">Standard pump</option><option value="efficient">Efficient pump</option></select>
      </label>
    </div>
    <Metrics items={[[ 'Standard present cost', amount(standard.value) ], ['Efficient present cost', amount(efficient.value)],
      ['Standard annual cost', amount(standard.annual)], ['Efficient annual cost', amount(efficient.annual)]]} />
    <Axes responsive label={`Present cost. Standard ${amount(standard.value)} and efficient ${amount(efficient.value)}.`}
      xLabel="Option" yLabel="Present cost (thousands)" xTicks={[]} yTicks={[0, top / 4, top / 2, 3 * top / 4, top]}
      xDomain={[0, 3]} yDomain={[0, top]}>
      {(x, y) => [standard, efficient].map(({ label, value }, index) => {
        const centre = index + 1;
        return <g key={label}>
          <rect x={x(centre - 0.29)} y={y(value)} width={x(centre + 0.29) - x(centre - 0.29)} height={y(0) - y(value)}
            fill={index ? color.teal : color.lime} />
          <text x={x(centre)} y={248} textAnchor="middle">{label}</text>
        </g>;
      })}
    </Axes>
    <p className="econ-note">Costs and credits are in thousands. Annual costs are in thousands per year. The table lists credits separately, and the net cost subtracts them.</p>
    <Ledger title={`Inspect the ${selected.label.toLowerCase()} ledger`} columns={['Year', 'Install', 'Energy', 'Maintenance', 'Renewal', 'Credit', 'Net cost', 'Present cost']}
      rows={selected.ledger.map(entry => [entry.year, amount(entry.initial), amount(entry.energy), amount(entry.maintenance), amount(entry.renewal), amount(entry.residual), amount(entry.amount), amount(presentValue([entry], rate / 100))])} />
  </div>;
}

export function ReplacementLab() {
  const [rate, setRate] = useState(5);
  const { years, challengerAnnual, firstReplacementYear } = replacementStudy(rate / 100);
  const firstMargin = years[0].marginal - challengerAnnual;
  return <div className="econ-lab">
    <Rate value={rate} onChange={setRate} />
    <Metrics items={[[ 'Challenger annual cost', amount(challengerAnnual) ],
      ['First-year defender minus challenger', Math.abs(firstMargin) < 1e-8 ? '0.00 · equal, retain' : amount(firstMargin)],
      ['First year defender costs more', firstReplacementYear ?? 'None in the fixture']]} />
    <Profile label="Defender cost for each retention year and equivalent annual cost of the challenger."
      xLabel="Retention year" yLabel="Annual cost (thousands)" xTicks={[1, 2, 3, 4]} yTicks={[15, 20, 25, 30, 35]}
      series={[
        { name: 'Defender marginal cost (solid)', tone: color.lime, data: years.map(row => [row.year, row.marginal]) },
        { name: 'Challenger annual cost (dashed)', tone: color.teal, dash: '5 4', data: [[1, challengerAnnual], [4, challengerAnnual]] },
      ]} />
    <Ledger title="Inspect defender payments and lost resale value" columns={['Year', 'Start market value', 'End market value', 'Operation', 'Marginal cost']}
      rows={years.map(row => [row.year, amount(row.marketStart), amount(row.marketEnd), amount(row.expense), amount(row.marginal)])} />
  </div>;
}

export function EnergySwitchLab() {
  const [rate, setRate] = useState(5);
  const [energy, setEnergy] = useState(100);
  const horizon = 8;
  const marginAt = candidate => energyMargin(horizon, rate / 100, candidate / 100);
  const margin = marginAt(energy);
  const crossing = switchingEnergyFactor(horizon, rate / 100);
  const grid = Array.from({ length: 41 }, (_, index) => [index * 5, marginAt(index * 5)]);
  return <div className="econ-lab">
    <div className="econ-controls">
      <Rate value={rate} onChange={setRate} />
      <Slider name="Energy price multiplier" value={energy} min={0} max={200} step={1} format={value => multiplier(value / 100)} onChange={setEnergy} />
    </div>
    <Metrics items={[[ 'Standard minus efficient cost', amount(margin) ], ['Switching multiplier', `${fixed(crossing, 3)}×`],
      ['Model preference', Math.abs(margin) < 1e-8 ? 'Equal cost' : margin > 0 ? 'Efficient pump' : 'Standard pump']]} />
    <Profile label="Difference in present cost as the energy price changes; positive values favour the efficient pump."
      xLabel="Percentage of base energy price" yLabel="Cost margin (thousands)" xTicks={[0, 50, 100, 150, 200]} yTicks={[-40, -20, 0, 20, 40, 60, 80]}
      selected={energy} series={[{ name: 'Standard minus efficient (solid)', tone: color.lime, data: grid }]}
      points={[{ xValue: crossing * 100, yValue: 0, title: 'Break-even price' }, { xValue: energy, yValue: margin, title: 'Selected price' }]} />
    <Ledger title="Inspect selected price scenarios" columns={['Energy price', 'Standard cost', 'Efficient cost', 'Difference']}
      rows={[[ 'Half the base price', 0.5 ], ['Base price', 1], ['Double the base price', 2], ['Break-even price', crossing]].map(([label, factor]) => {
        const options = lifeCycle(horizon, rate / 100, factor);
        return [label, amount(options.standard.value), amount(options.efficient.value), amount(energyMargin(horizon, rate / 100, factor))];
      })} />
  </div>;
}
