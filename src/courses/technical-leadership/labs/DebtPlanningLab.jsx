import React, { useState } from 'react';
import { debtItemIds, debtItems, debtWindows, protectedHours } from '../content/case.js';
import { c, ControlGroup, Drawing, Key, Lab, Label, Legend, Mark, Metrics, PlotStage, Select, StagePair, Strip, tone } from './LabParts.jsx';
import { compareDebt } from './debt-model.js';
import './leadership-labs.css';

const short = { adapter: 'mappings', fixture: 'fixture', lookup: 'links' };
const color = { adapter: tone.lead, fixture: tone.good, lookup: tone.archive };

export default function DebtPlanningLab() {
  const [window, setWindow] = useState('pilot');
  const [selected, setSelected] = useState(['fixture', 'lookup']);
  const { totalHours, allowance, rows, cost, avoided, remaining } = compareDebt(window, selected);
  const chosen = debtItemIds.filter(id => selected.includes(id));

  function selectItem(id, checked) {
    setSelected(current => checked ? [...current, id] : current.filter(item => item !== id));
  }

  return <div className="leadership-lab"><Lab caption="Saved blocks belong to work that would otherwise be repeated in the same window. The mapping savings count only while the adapter stays in use.">
    <StagePair>
      <PlotStage formula="Hours the plan needs" status={remaining < 0 ? `${-remaining} h too many` : `${remaining} h free`} tone={remaining < 0 ? 'danger' : 'primary'}><Drawing height={196} maxWidth={460} label={`${protectedHours} hours are protected. The chosen work needs ${cost} hours of the ${allowance} available.`}>{width => { const x = h => 14 + h * (width - 28) / 33; let at = protectedHours; return <>
        <Strip x={x(0)} y={42} w={x(protectedHours) - x(0)} h={40} tone={tone.ops} text={width > 330 ? 'protected' : undefined} />{chosen.map(id => { const from = at; at += debtItems[id].cost; return <Strip key={id} x={x(from)} y={42} w={x(at) - x(from)} h={40} tone={color[id]} text={x(at) - x(from) > short[id].length * 8 + 6 ? short[id] : undefined} />; })}
        <path d={`M${x(totalHours)} 30V136`} stroke={tone.gap} strokeWidth="3" /><Mark x={x(totalHours)} y={22} color={tone.gap}>{totalHours + ' h exist'}</Mark>{remaining < 0 && <path d={`M${x(totalHours)} 96H${x(totalHours - remaining)}`} stroke={tone.bad} strokeWidth="7" />}{remaining < 0 && <Mark x={Math.min(x(totalHours) + 6, width - 128)} y={122} anchor="start" color={tone.bad}>no time for this</Mark>}
        <path d={`M${x(0)} 136H${x(33)}`} stroke={c.axis} strokeWidth="2" />{[0, 8, 16, 24, 32].map(h => <g key={h}><path d={`M${x(h)} 132v8`} stroke={c.axis} strokeWidth="2" /><Label x={x(h)} y={158} size={13} mono weight={500} tone={c.muted}>{h}</Label></g>)}<Mark x={width / 2} y={180}>Hours in the window</Mark></>; }}</Drawing><Key><Legend items={[['protected work', tone.ops], ...chosen.map(id => [short[id], color[id]])]} /></Key></PlotStage>
      <PlotStage formula="Hours the plan saves" status={`${avoided} h`}><Drawing height={196} maxWidth={460} label={rows.map(({ id, avoided: h }) => `${short[id]} ${selected.includes(id) ? 'saves' : 'would save'} ${h} hours`).join('. ')}>{width => { const s = Math.min(24, (width - 104) / 10); return <>{rows.map(({ id, uses, avoided: h }, k) => { const on = selected.includes(id); return <g key={id} opacity={on ? 1 : 0.55}><Mark x={14} y={42 + k * 58} anchor="start">{short[id]}</Mark><Mark x={14} y={59 + k * 58} anchor="start" color={c.muted}>{`${uses} × ${debtItems[id].avoidedPerUse} h`}</Mark>{Array.from({ length: h }, (_, j) => <rect key={j} x={90 + j * s + Math.floor(j / debtItems[id].avoidedPerUse) * 0} y={28 + k * 58} width={s - 2.5} height="32" rx="2" fill={color[id]} fillOpacity={on ? 0.45 : 0} stroke={color[id]} strokeWidth="1.6" strokeDasharray={on ? undefined : '4 3'} />)}</g>; })}</>; }}</Drawing><Key><Legend items={[['filled: in the plan', tone.record]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="The plan"><Select name="Planning window" value={window} options={Object.entries(debtWindows).map(([id, item]) => [id, item.label])} onChange={setWindow} /></ControlGroup>
    <fieldset className="leadership-options">
      <legend>Debt work to include</legend>
      {rows.map(({ id, uses, avoided: itemAvoided }) => {
        const { title, cost: itemCost, avoidedPerUse, activity } = debtItems[id];
        return <div key={id}>
          <label>
            <input type="checkbox" checked={selected.includes(id)}
              onChange={event => selectItem(id, event.target.checked)} />
            <span>{title}</span>
          </label>
          <p className="lab-caption">{itemCost} h to complete. {uses} × {avoidedPerUse} h per {activity} projects {itemAvoided} h avoided.</p>
        </div>;
      })}
    </fieldset>
    <Metrics items={[
      ['Total engineering capacity', `${totalHours} h`],
      ['Allowance after protected work', `${allowance} h`],
      ['Selected repayment effort', `${cost} h`],
      ['Projected recurring effort avoided', `${avoided} h`],
    ]} />
    <div className="leadership-disposition">
      <p role="status"><strong>{remaining < 0
        ? `Over capacity by ${-remaining} h. ${avoided} h projected savings.`
        : `Within capacity with ${remaining} h left. ${avoided} h projected savings.`}</strong></p>
      <p>{remaining < 0
        ? 'Remove or defer a complete item before committing this plan. Keep the operational hours protected.'
        : 'Compare this set with other feasible sets. Check the activity forecast and measurement confidence with the item owners before committing.'}</p>
    </div>
  </Lab></div>;
}
