import React, { useState } from 'react';
import { Bar, c, ControlGroup, Drawing, Guide, Mark, Note, plural, PlotStage, ProjectLab, Slider, StagePair, tone } from './parts.jsx';
import { prioritizeRelease, priorityItems } from './models.js';

const item = id => priorityItems.find(candidate => candidate.id === id);
const names = ids => ids.map(id => item(id).title).join(', ') || 'None';

export default function PriorityLab() {
  const [capacityDays, setCapacityDays] = useState(8);
  const [exportPoints, setExportPoints] = useState(8);
  const plan = prioritizeRelease(capacityDays, exportPoints);
  const stacked = plan.feasible ? plan.selected : ['timestamp', 'freshness'];
  const bundles = [['diagnostics', 9, 3, ['diagnostics']], ['filter', 5, 2, ['history']], ['export + filter', 5 + exportPoints, 6, ['history', 'export']]];
  const over = plan.mandatoryDays - capacityDays;
  return <ProjectLab
    result={!plan.feasible ? `The required work needs ${over} more ${over === 1 ? 'day' : 'days'} than you have. Ranking cannot fix that. Someone must cut the scope or move the date.`
      : plan.deferred.length ? plan.selected.length > 2 ? `The required work fits. Optional work chosen: ${names(plan.selected.slice(2)).toLowerCase()}.` : 'The required work fits, and nothing optional does.' : 'Everything fits.'}
    items={[['Planned order', plan.feasible ? names(plan.selected) : 'No workable plan'], ['Left for later', names(plan.deferred)], ['Days not used', plan.feasible ? plural(plan.remainingDays, 'person-day') : 'None']]}
    caption="Delay points are invented scores for how much it hurts to wait. The rule takes the best score that fits, one choice at a time, so it can miss a better combination. Export cannot work without the history filter, so the two are scored together until the filter is in the plan.">
    <StagePair>
      <PlotStage formula="Days in this release" status={plan.feasible ? `${capacityDays - plan.remainingDays} of ${capacityDays} used` : 'does not fit'} tone={plan.feasible ? undefined : 'danger'}>
        <Drawing height={276} maxWidth={420} label={`${plural(capacityDays, 'person-day')} available. ${stacked.map(id => `${item(id).title} takes ${item(id).days}`).join(', ')}.`}>{width => {
          const y = day => 252 - day * 16.4;
          const [left, w] = [40, Math.max(144, width - 122)];
          let day = 0;
          return <>{[0, 2, 4, 6, 8, 10, 12, 14].map(at => <g key={at}><path d={`M${left} ${y(at)}H${left + w}`} stroke={c.grid} /><Note x={32} y={y(at) + 5} anchor="end" mono>{at}</Note></g>)}
            {stacked.map(id => { const from = day; day += item(id).days; const color = !plan.feasible ? tone.fault : item(id).required ? tone.work : tone.proof; return <g key={id}><rect x={left + 4} y={y(day) + 1} width={w - 8} height={(day - from) * 16.4 - 2} rx="3" fill={color} fillOpacity=".24" stroke={color} strokeWidth="1.8" /><Mark x={left + w / 2} y={(y(from) + y(day)) / 2 + 5} halo="none">{item(id).title}</Mark></g>; })}
            <Guide d={`M${left} ${y(capacityDays)}H${width - 8}`} color={tone.limit} width={2.6} /><Mark x={width - 8} y={y(capacityDays) - 7} anchor="end" color={tone.limit}>{plural(capacityDays, 'day')}</Mark></>;
        }}</Drawing>
      </PlotStage>
      <PlotStage formula="Delay points for each day of work">
        <Drawing height={276} maxWidth={420} label={bundles.map(([name, points, days]) => `${name}: ${points} points over ${days} days is ${(points / days).toFixed(1)}`).join('. ') + '.'}>{width => <>
          <path d={`M10 206H${width - 10}`} stroke={c.axis} strokeWidth="1.8" />
          {bundles.map(([name, points, days, ids], index) => { const chosen = plan.feasible && ids.every(id => plan.selected.includes(id)); const x = width * (index + 0.5) / 3; return <g key={name}><Bar x={x} base={206} w={Math.min(58, width / 5)} h={points / days * 34} color={chosen ? tone.proof : tone.frame} dash={chosen ? undefined : '4 3'} text={(points / days).toFixed(1)} /><Mark x={x} y={226}>{name.split(' + ')[0]}</Mark>{name.includes('+') && <Note x={x} y={244}>+ filter</Note>}<Note x={x} y={name.includes('+') ? 262 : 244} mono>{`${points}÷${days}`}</Note></g>; })}
          <Note x={10} y={18} anchor="start">solid: in the plan</Note></>}</Drawing>
      </PlotStage>
    </StagePair>
    <ControlGroup title="Plan the release">
      <Slider name="Timebox capacity" min={0} max={14} step={1} value={capacityDays} onChange={setCapacityDays} format={value => plural(value, 'person-day')} />
      <Slider name="Export cost of delay" min={1} max={24} step={1} value={exportPoints} onChange={setExportPoints} format={value => plural(value, 'point')} />
    </ControlGroup>
  </ProjectLab>;
}
