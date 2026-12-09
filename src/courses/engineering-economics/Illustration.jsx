import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { energyMargin, switchingEnergyFactor } from './labs/models.js';

const axis = 'var(--chart-axis)';
const main = 'var(--chart-primary)';
const alternate = 'var(--chart-secondary)';
const warning = 'var(--chart-warning)';

function Label({ x, y, children, anchor = 'middle', size = 15 }) {
  return <text x={x} y={y} fill="var(--text)" fontSize={size} textAnchor={anchor}>{children}</text>;
}

function Arrow({ x1, y1, x2, y2, tone = axis }) {
  const direction = Math.atan2(y2 - y1, x2 - x1);
  const head = side => [x2 - 8 * Math.cos(direction + side * 0.46), y2 - 8 * Math.sin(direction + side * 0.46)];
  return <g fill="none" stroke={tone} strokeWidth="2.2" strokeLinejoin="round">
    <line {...{ x1, y1, x2, y2 }} />
    <polyline points={`${head(-1).join(',')} ${x2},${y2} ${head(1).join(',')}`} />
  </g>;
}

function DecisionFrame() {
  return <>
    <Label x={97} y={32}>Requirements</Label><Label x={282} y={32}>Feasibility check</Label><Label x={466} y={32}>Economic comparison</Label>
    {[14, 200, 382].map(x => <rect key={x} x={x} y="50" width="164" height="64" rx="6" fill="var(--surface)" stroke={axis} />)}
    <Label x={96} y={78}>Flow and head</Label><Label x={96} y={99}>Availability</Label>
    <Label x={282} y={78}>Can each option</Label><Label x={282} y={99}>deliver the service?</Label>
    <Label x={464} y={78}>Common ledger</Label><Label x={464} y={99}>Rate and horizon</Label>
    <Arrow x1={178} y1={82} x2={200} y2={82} />
    <Arrow x1={364} y1={82} x2={382} y2={82} tone={main} />
    <Arrow x1={282} y1={114} x2={282} y2={146} tone={warning} />
    <Label x={282} y={168}>Record infeasible options and why</Label>
  </>;
}

function CashFlowTimeline() {
  return <>
    <line x1="65" x2="520" y1="87" y2="87" stroke={axis} strokeWidth="1.8" />
    {[88, 282, 474].map((x, year) => <g key={x}><circle cx={x} cy="87" r="4" fill={axis} /><Label x={x + 13} y={74} anchor="start" size={13}>Year {year}</Label></g>)}
    <Arrow x1={88} y1={94} x2={88} y2={133} tone={warning} />
    <Label x={88} y={158}>−50 purchase</Label>
    <Arrow x1={282} y1={94} x2={282} y2={133} tone={warning} />
    <Label x={282} y={158}>−4 service</Label>
    <Arrow x1={474} y1={81} x2={474} y2={45} tone={alternate} />
    <Label x={474} y={28}>+6 resale</Label>
    <Arrow x1={474} y1={94} x2={474} y2={133} tone={warning} />
    <Label x={474} y={158}>−4 service</Label>
  </>;
}

function VolumeCrossing() {
  const x = quantity => 55 + 22 * quantity;
  const y = value => 172 - 0.78 * value;
  return <>
    <path d="M55 25V172H508" fill="none" stroke={axis} strokeWidth="1.5" />
    <line x1={x(0)} x2={x(20)} y1={y(0)} y2={y(180)} stroke={main} strokeWidth="2.5" />
    <line x1={x(0)} x2={x(20)} y1={y(50)} y2={y(130)} stroke={alternate} strokeWidth="2.5" strokeDasharray="6 4" />
    <line x1={x(10)} x2={x(10)} y1={y(90)} y2="172" stroke={axis} strokeDasharray="4 4" />
    <circle cx={x(10)} cy={y(90)} r="5" fill="var(--plot)" stroke={axis} strokeWidth="2" />
    <Label x={x(20)} y={y(180) - 10} anchor="end">Revenue · 9 per unit</Label>
    <Label x={x(20)} y={y(130) + 19} anchor="end">Cost · 50 fixed + 4 per unit</Label>
    <Label x={x(10)} y={194}>10 units</Label>
    <Label x={45} y={y(50) + 4} anchor="end" size={13}>50</Label>
    <Label x={45} y={y(90) + 4} anchor="end" size={13}>90</Label>
    <Label x={48} y={15} anchor="start" size={13}>Money per period</Label>
  </>;
}

function OwnershipTimeline() {
  return <>
    <line x1="59" x2="516" y1="99" y2="99" stroke={axis} strokeWidth="2" />
    <path d="M108 92V81H510V92" fill="none" stroke={axis} strokeWidth="1.8" />
    <Label x={304} y={62}>Energy and maintenance every year</Label>
    <Arrow x1={59} y1={103} x2={59} y2={143} tone={main} />
    <Label x={59} y={166}>Install</Label><Label x={59} y={186} size={13}>Year 0</Label>
    <Arrow x1={392} y1={103} x2={392} y2={143} tone={main} />
    <Label x={388} y={166}>Renew</Label><Label x={388} y={186} size={13}>Year 6</Label>
    <Arrow x1={516} y1={94} x2={516} y2={37} tone={alternate} />
    <Label x={516} y={23} anchor="end">Resale credit</Label><Label x={516} y={122} anchor="end" size={13}>Year 8</Label>
  </>;
}

function BookSchedule() {
  const x = year => 54 + 44 * year;
  const y = balance => 176 - 1.42 * balance;
  const points = f => Array.from({ length: 11 }, (_, year) => `${x(year)},${y(f(year))}`).join(' ');
  return <>
    <path d="M54 29V176H514" fill="none" stroke={axis} strokeWidth="1.5" />
    <polyline points={points(year => 100 - 9 * year)} fill="none" stroke={main} strokeWidth="2.5" />
    <polyline points={points(year => 100 * 0.8 ** year)} fill="none" stroke={alternate} strokeWidth="2.5" strokeDasharray="6 4" />
    <Label x={47} y={y(100) + 5} anchor="end" size={13}>100</Label><Label x={47} y={y(10) + 4} anchor="end" size={13}>10</Label>
    <Label x={150} y={44} anchor="start">Straight-line</Label><Label x={135} y={152} anchor="start">Declining balance · dashed</Label>
    {[0, 5, 10].map(year => <Label key={year} x={x(year)} y={197}>Year {year}</Label>)}
  </>;
}

function EnergyCrossing() {
  const x = multiple => 58 + 302 * multiple;
  const y = value => 130 - 2.5 * value;
  const crossing = switchingEnergyFactor(8, 0.05);
  return <>
    <path d={`M58 26V190H512 M58 ${y(0)}H512`} fill="none" stroke={axis} strokeWidth="1.5" />
    <line x1={x(0)} x2={x(1.5)} y1={y(energyMargin(8, 0.05, 0))} y2={y(energyMargin(8, 0.05, 1.5))}
      stroke={main} strokeWidth="2.5" />
    <circle cx={x(crossing)} cy={y(0)} r="5" fill="var(--plot)" stroke={warning} strokeWidth="2" />
    <Label x={x(crossing) + 8} y={y(0) - 12} anchor="start">Tie · 0.605×</Label>
    <Label x={280} y={24}>Efficient favoured above zero</Label>
    <Label x={309} y={159}>Standard favoured below zero</Label>
    <Label x={44} y={y(0) + 4} anchor="end">0</Label>
    {[0, 1, 1.5].map(value => <Label key={value} x={x(value)} y={212} size={13}>{value}×</Label>)}
  </>;
}

const figures = {
  'decision-boundary': ['Requirements, feasibility and comparison', 'Rank costs only for alternatives that supply the stated service. Preserve the reason an option cannot enter the comparison.', '0 0 560 185', DecisionFrame],
  'cash-flow-ledger': ['A purchase, two service payments and sale', 'Time zero carries the purchase. Service payments fall after each year of use. Year two contains both a service payment and a resale receipt. Arrow lengths are schematic.', '0 0 560 178', CashFlowTimeline],
  'benefit-cost-and-break-even': ['Volume break-even', 'Revenue grows at nine per unit. Total cost starts at fifty and increases at four per unit. They meet at ten units where each equals ninety.', '0 0 560 214', VolumeCrossing],
  'build-life-cycle-cost': ['Install, operate, renew and recover value', 'The Amberwater ledger tracks operation across the eight-year horizon. A renewal at the end of year six enables years seven and eight. Subtract the terminal resale credit from positive cost.', '0 0 560 200', OwnershipTimeline],
  'depreciation-and-book-value': ['Two book-value schedules from the same initial cost', 'Straight-line depreciation reaches ten in year ten. Under a 20% declining-balance example, the first two balances are eighty and sixty-four. Book amounts are schedule values in thousands.', '0 0 560 220', BookSchedule],
  'sensitivity-and-switching': ['The energy-price switch', 'The vertical value is the standard present cost minus the efficient present cost, in thousands. The efficient pump costs less to the right of the crossing when other assumptions are fixed.', '0 0 560 231', EnergyCrossing],
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  const [title, caption, viewBox, Drawing] = figure;
  return <StaticFigure {...{ title, caption, viewBox }}><Drawing /></StaticFigure>;
}
