import React, { useState } from 'react';
import { workload } from '../content/alder.js';
import { c, ControlGroup, Drawing, hours, Key, Lab, Label, Legend, Mark, Metrics, PlotStage, Select, Slider, tone } from './LabParts.jsx';
import { workloadCase } from './workload-model.js';
import './case-controls.css';

export default function WorkloadLab() {
  const [recovery, setRecovery] = useState(0);
  const [deferDashboard, setDeferDashboard] = useState(false);
  const { dashboard, demand, headroom, shortage } = workloadCase(recovery, deferDashboard);
  let nextAction = 'Mira checks who can cover each task when it happens and reviews the plan when incident work changes.';
  if (shortage && deferDashboard) nextAction = 'Mira asks Ari for a change to shared release scope or qualified staffing, then checks the timing of coverage.';
  else if (shortage) nextAction = 'Mira can defer dashboard polish. Check the remaining demand after that change before asking Ari for a decision.';
  const blocks = [['release', workload.release, tone.owner], ['support', workload.support, tone.record], ['Devon with Niko', workload.onboarding, tone.team], ['dashboard polish', dashboard, tone.manager], ['incident recovery', recovery, tone.open]].filter(([, h]) => h > 0);

  return <Lab caption="Each square is one hour of planned work, packed into the week from the bottom. The heavy line is the time the experienced staff have. Work above it has nobody to do it. The lab adds hours for one week and does not check timing or skills.">
    <PlotStage formula={`${demand} h of work, ${workload.available} h of time`} status={shortage ? `${shortage} h over` : headroom ? `${headroom} h spare` : 'an exact fit'} tone={shortage ? 'danger' : 'primary'}><Drawing height={278} maxWidth={460} label={`Hours in the plan: ${blocks.map(([name, h]) => `${h} for ${name.replace('dashboard polish', 'polishing the dashboard')}`).join(', ')}. ${shortage ? `${shortage} hours do not fit.` : `${headroom} hours are spare.`}`}>{width => { const cols = 6; const s = Math.min(34, (width - 72) / cols); const left = (width - cols * s) / 2 - 18; const base = 252; const row = 38; const cells = blocks.flatMap(([name, h, color]) => Array.from({ length: h }, () => [name, color])); const lineY = base - workload.available / cols * row; return <>
      <rect x={left} y={lineY} width={cols * s} height={base - lineY} fill={tone.manager} fillOpacity=".05" />{Array.from({ length: workload.available }, (_, k) => <rect key={k} x={left + (k % cols) * s + 1} y={base - (Math.floor(k / cols) + 1) * row + 1} width={s - 2} height={row - 2} fill="none" stroke={tone.frame} strokeWidth="1" strokeDasharray="2 4" />)}
      {cells.map(([name, color], k) => { const over = k >= workload.available; const [x, y] = [left + (k % cols) * s + 2, base - (Math.floor(k / cols) + 1) * row + 2]; return <g key={k}><rect x={x} y={y} width={s - 4} height={row - 4} rx="2" fill={color} fillOpacity={over ? 0.12 : 0.4} stroke={over ? tone.short : color} strokeWidth={over ? 2.2 : 1.5} strokeDasharray={over ? '4 3' : undefined} /></g>; })}
      <path d={`M${left - 14} ${lineY}H${left + cols * s + 10}`} stroke={tone.manager} strokeWidth="3.4" /><Label x={left + cols * s + 14} y={lineY + 5} anchor="start" size={14} mono>24 h</Label><Mark x={left} y={270} anchor="start" color={c.muted}>one square is one hour</Mark></>; }}</Drawing><Key><Legend items={blocks.map(([name, , color]) => [name, color])} /></Key></PlotStage>
    <ControlGroup title="This week"><Select name="Dashboard polish" value={deferDashboard ? 'defer' : 'keep'} options={[['keep', 'Keep ' + hours(workload.dashboard)], ['defer', 'Defer polish']]} onChange={value => setDeferDashboard(value === 'defer')} /><Slider name="Incident recovery" min={0} max={workload.maxRecovery} value={recovery} format={hours} onChange={setRecovery} /></ControlGroup>
    <div role="status" aria-label="Workload result">
      <Metrics items={[['Planned demand', hours(demand)], ['Available', hours(workload.available)], ['Headroom', hours(headroom)], ['Shortage', hours(shortage)]]} />
      <p className="alder-result"><strong>Next action.</strong> {nextAction}</p>
    </div>
  </Lab>;
}
