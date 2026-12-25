import React, { useState } from 'react';
import { Board, c, ChipToggle, ControlGroup, Drawing, Lab, Mark, Person, PlotStage, Select, Sheet, Signature, Tick, tone, Unknown } from './LabParts.jsx';
import { evaluateRelease, initialReleaseConditions } from './release-model.js';
import './release-lab.css';

export default function ReleaseLab() {
  const [conditions, setConditions] = useState(initialReleaseConditions);
  const { evidence, boundaryEnforceable, signOffRecorded } = conditions;
  const { decision, canSignOff, finding, nextAction, reviewTrigger } = evaluateRelease(conditions);
  const live = canSignOff && signOffRecorded;
  const uses = staffed => live && (staffed || evidence === 'full');
  const checked = staffed => evidence === 'full' || (evidence === 'staffed' && staffed);

  function changeBoundary(nextBoundary) {
    setConditions(current => ({
      ...current,
      boundaryEnforceable: nextBoundary,
      signOffRecorded: current.signOffRecorded && (current.evidence !== 'staffed' || nextBoundary),
    }));
  }

  return <Lab caption="You advise the duty lead at Linden Crossing. A tick means that an independent reviewer has checked the display at that landing. Where a board says “staff”, passengers use the manual service, which works but has longer queues. Changing the evidence, or losing the boundary, clears a sign-off that depended on it.">
    <PlotStage formula="Which landings use the new display?" status={decision} tone={live ? 'primary' : canSignOff ? 'warning' : 'danger'}><Drawing height={268} maxWidth={620} label={`${decision}. ${live ? (evidence === 'full' ? 'All four landings use the new display.' : 'The two staffed landings use the new display.') : 'All four landings use the manual service.'}`}>{width => { const x = k => width * (k * 2 + 1) / 8 + (k < 2 ? -4 : 4); return <>
      <rect x="6" y="36" width={width / 2 - 14} height="142" rx="6" fill={tone.people} fillOpacity=".07" /><Mark x={width / 4} y={26}>staff on duty</Mark><Mark x={width * 0.75} y={26}>nobody on duty</Mark><path d={`M6 150H${width - 6}`} stroke={tone.frame} strokeWidth="4" />
      {[0, 1, 2, 3].map(k => { const staffed = k < 2; const on = uses(staffed); return <g key={k}><Board x={x(k) + (staffed ? 12 : 0)} ground={148} w={42} lines={[on ? 'new' : 'staff']} color={on ? tone.decide : tone.work} />{staffed && <Person x={x(k) - 19} ground={148} scale={0.8} />}{checked(staffed) ? <Tick x={x(k)} y={168} size={7} /> : <Unknown x={x(k)} y={168} r={9} />}</g>; })}
      {boundaryEnforceable ? <path d={`M${width / 2} 38V178`} stroke={tone.decide} strokeWidth="5" /> : <path d={`M${width / 2} 38V178`} stroke={c.muted} strokeWidth="2" strokeDasharray="3 8" />}<Mark x={width / 2} y={200} color={boundaryEnforceable ? tone.decide : c.muted}>{boundaryEnforceable ? 'operations can hold this line' : 'nothing holds this line'}</Mark>
      <Sheet x={width / 2 - 66} y={212} w={132} h={44} tone={signOffRecorded ? tone.decide : c.muted} dash={signOffRecorded ? undefined : '5 3'}>{signOffRecorded ? <Signature x={width / 2 - 22} y={240} /> : <Mark x={width / 2 - 4} y={239} color={c.muted}>not signed</Mark>}</Sheet></>; }}</Drawing></PlotStage>
    <ControlGroup title="What has been settled"><Select name="Release evidence" value={evidence} options={[['open', 'Open evidence gap'], ['staffed', 'Verified staffed scope'], ['full', 'Verified full scope']]} onChange={value => setConditions({ ...conditions, evidence: value, signOffRecorded: false })} />
      <ChipToggle label="Staffed boundary enforceable" checked={boundaryEnforceable} onChange={changeBoundary} /><ChipToggle label="Duty lead sign-off recorded" checked={signOffRecorded} disabled={!canSignOff} onChange={value => setConditions({ ...conditions, signOffRecorded: value })} /></ControlGroup>
    <dl className="ethics-release-record" aria-live="polite" aria-atomic="true">
      <dt>Evidence finding</dt><dd>{finding}</dd><dt>Decision</dt><dd><strong>{decision}</strong></dd><dt>Owner and next action</dt><dd>{nextAction}</dd><dt>Review trigger</dt><dd>{reviewTrigger}</dd>
    </dl>
  </Lab>;
}
