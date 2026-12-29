import React from 'react';
import { missionMass } from '../labs/mission.js';
import { MASS_GROWTH_ALLOWANCE } from '../labs/models.js';
import { c, Hatch, Label, Line, ThresholdGap } from './parts.jsx';

const baseline = missionMass();
export const kg = value => Number(value.toFixed(3)) + ' kg';

function MassStack() {
  const { basicKg, allocationKg, predictedKg, allowanceKg, marginKg } = baseline;
  const x = mass => 16 + mass / allocationKg * 368;
  const growth = x(basicKg + allowanceKg / 2);
  const free = x(predictedKg + marginKg / 2);
  return <>
    <Label x={16} y={28} anchor="start">Basic mass · {kg(basicKg)}</Label>
    <Label x={384} y={28} anchor="end">Limit · {kg(allocationKg)}</Label>
    <rect x={16} y={53} width={x(basicKg) - 16} height={46} stroke={c.primary} fill={c.primary} fillOpacity=".3" strokeWidth={2} />
    <Hatch x={x(basicKg)} y={53} width={x(predictedKg) - x(basicKg)} height={46} />
    <rect x={x(predictedKg)} y={53} width={384 - x(predictedKg)} height={46} stroke={c.secondary} fill="none" strokeDasharray="5 3" strokeWidth={2} />
    <Line d={`M${growth} 100v30H248`} color={c.accent} />
    <Line d={`M${free} 100v68H248`} color={c.secondary} />
    <Label x={234} y={136} anchor="end">Growth · {kg(allowanceKg)}</Label>
    <Label x={234} y={174} anchor="end">Unassigned · {kg(marginKg)}</Label>
  </>;
}

function ItemGrowth() {
  return <>
    <Label x={16} y={25} anchor="start">Basic mass × allowance</Label>
    <Label x={384} y={25} anchor="end">Growth</Label>
    {['new', 'modified', 'existing'].map((kind, i) => {
      const items = baseline.rows.filter(row => row.maturity === kind);
      const basic = items.reduce((sum, row) => sum + row.massKg, 0);
      const growth = items.reduce((sum, row) => sum + row.allowanceKg, 0);
      return <g key={kind} transform={`translate(16 ${59 + i * 66})`}>
        <Label x={0} y={0} anchor="start">{['New', 'Modified', 'Existing'][i]}</Label>
        <Label x={100} y={0} anchor="start">{kg(basic)} × {100 * MASS_GROWTH_ALLOWANCE[kind]}%</Label>
        <Label x={368} y={0} anchor="end">{growth.toFixed(i === 2 ? 3 : 2)} kg</Label>
        <rect y="12" width="368" height="18" fill={c.axis} fillOpacity=".12" />
        <Hatch x={0} y={12} width={growth * 46} height={18} />
      </g>;
    })}
    {[0, 2, 4, 6, 8].map(t => <g key={t}>
      <Line d={`M${16 + t * 46} 225v6`} />
      <Label x={16 + t * 46} y={250} anchor={t === 8 ? 'end' : 'middle'}>{t}{t === 8 && ' kg'}</Label>
    </g>)}
  </>;
}

// Both rows keep a 0–110 kg scale, even when the prediction exceeds the allocation.
export function MassPolicy({ result = baseline }) {
  const { predictedKg, basicKg, allocationKg, requiredMarginKg, policyLimitKg, headroomKg, meetsPolicy } = result;
  const x = value => 22 + value * 356 / 110;
  return <>
    <Label x={22} y={28} anchor="start">Predicted mass</Label>
    <Label x={378} y={28} anchor="end">{kg(predictedKg)}</Label>
    <rect x={22} y={43} width={x(basicKg) - 22} height={32} fill={c.primary} fillOpacity=".32" stroke={c.primary} strokeWidth={2} />
    <Hatch x={x(basicKg)} y={43} width={x(predictedKg) - x(basicKg)} height={32} />
    <Label x={32} y={65} anchor="start">Basic + growth</Label>
    <rect x={22} y={119} width={x(policyLimitKg) - 22} height={32} fill={c.secondary} fillOpacity=".16" stroke={c.secondary} strokeWidth={2} />
    <rect x={x(policyLimitKg)} y={119} width={x(requiredMarginKg) - 22} height={32} fill="none" stroke={c.ink} strokeWidth={1.8} strokeDasharray="5 3" />
    <Label x={32} y={141} anchor="start">Limit · {kg(policyLimitKg)}</Label>
    <ThresholdGap left={22} width={356} value={predictedKg / 110} limit={policyLimitKg / 110} top={39} bottom={157} y={97} />
    <Line d={`M${x(allocationKg)} 112V162`} color={c.ink} width={2.5} />
    <Line d="M22 165H378" />
    {[0, 25, 50, 75, 110].map(t => <g key={t}>
      <Line d={`M${x(t)} 165v6`} />
      <Label x={x(t)} y={190} anchor={t === 110 ? 'end' : 'middle'}>{t}{t === 110 && ' kg'}</Label>
    </g>)}
    <Label x={22} y={221} anchor="start">Reserve · {kg(requiredMarginKg)}</Label>
    <Label x={378} y={221} anchor="end">Launch · {kg(allocationKg)}</Label>
    <Label x={200} y={256} size={18}>{kg(Math.abs(headroomKg))} {meetsPolicy ? 'below' : 'above'} the policy limit</Label>
  </>;
}

export default {
  'resource-budgets-introduction': [196, MassStack],
  'item-growth': [265, ItemGrowth],
  'mass-policy': [275, MassPolicy],
};
