import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { DualStage, Lab, PlotStage, Schematic, Select, number } from './LabParts.jsx';
import { coverage, mappedArea } from '../figures/inspection.jsx';
import { mapComparison } from '../figures/investigation.jsx';
import { label } from '../figures/parts.jsx';
import { baselineAreaMm2, referenceLoadKn, retentionGate } from '../content/composite-case.js';
import { dossier, dossierCases, echoDelays, echoDepth } from './models.js';
import { EchoPlot, echoChoices, echoMessages } from './Ultrasound.jsx';

const loadChoices = [[ '216', '216 kN · Returned C-17' ], [ '304', '304 kN · Alternate test' ]];

function InspectionMap({ step, preload }) {
  const intake = step === 1;
  const comparison = step === 4;
  const note = intake
    ? 'The hatched strip at the insert was missed. U1 will be ' + (preload ? 'available' : 'withheld') + ' at step 2.'
    : (preload ? 'U1 covers 24 mm².' : 'Hatching marks a missing map. The area is unknown.') +
      (comparison ? ' U2 covers 60 mm². Align both views on the insert ring.' : '');
  return <PlotStage formula={intake ? 'Original scan coverage' : 'Acquired maps'} status="C-17" captionLeft={note}>
    <Schematic width={400} height={216} label={'C-17 inspection. ' + note}>
      {intake ? coverage() : comparison ? mapComparison(preload) :
        <g transform="translate(200 0)">
          {label(0, 25, preload ? 'U1 · Before' : 'U1 · Withheld')}
          {mappedArea(preload ? baselineAreaMm2 : null)}
        </g>}
    </Schematic>
  </PlotStage>;
}

function RecordTrail({ result, step, load, selectRecord }) {
  const [activeId, time, kind, observation] = result.active;
  const pass = result.retention >= retentionGate;
  return <DualStage>
    <PlotStage formula="Inspection timeline" status={`Step ${step} of 4`} captionLeft="Local time · select a record to read its observation">
      <ol className="dossier-timeline" aria-label="Released records">
        {result.records.map(([id, stamp, name, , revision]) => {
          const withheld = revision === 'Unavailable';
          return <li key={id} data-state={withheld ? 'withheld' : id === activeId ? 'active' : 'released'}
            aria-current={id === activeId ? 'step' : undefined}>
            <time className="dossier-time">{stamp}</time>
            <button type="button" className="dossier-entry" aria-pressed={id===activeId} onClick={()=>selectRecord(id)}>
              <strong>{id}</strong><br />{withheld ? 'Record withheld' : name}
            </button>
          </li>;
        })}
        {step < 4 && <li data-state="locked"><span className="dossier-time">Next</span>
          <span className="dossier-entry">Advance the evidence step</span></li>}
      </ol>
    </PlotStage>
    <PlotStage formula="Selected record" status={time}>
      <article className="evidence-record" aria-live="polite">
        <h3>{activeId} · {kind}</h3>
        <p>{result.title}</p>
        <p>{observation}</p>
      </article>
      {result.retention != null && <div className="dossier-gate">
        <strong>Peak load retained</strong>
        <span>{load} kN ÷ {referenceLoadKn} kN = {number(result.retention)}%</span>
        <div className="dossier-gate-track" aria-hidden="true">
          <div className="dossier-gate-fill" data-pass={pass} style={{ width: result.retention + '%' }} />
          <div className="dossier-gate-mark" style={{ left: retentionGate + '%' }} />
        </div>
        <div className="dossier-gate-key">
          <span>{pass ? 'Gate met' : 'Below gate'}</span>
          <span>Teaching gate · {retentionGate}%</span>
        </div>
      </div>}
    </PlotStage>
  </DualStage>;
}

export default function Dossier({ caseId = 'composite', stage = 1, hasPreload = true, echo = 'available', load = 216 }) {
  const [caseKey, setCase] = useState(Object.hasOwn(dossierCases, caseId) ? caseId : 'composite');
  const [step, setStep] = useState(Number.isInteger(stage) && stage >= 1 && stage <= 4 ? stage : 1);
  const [preload, setPreload] = useState(hasPreload !== false);
  const [echoKey, setEcho] = useState(Object.hasOwn(echoDelays, echo) ? echo : 'available');
  const [loadKn, setLoad] = useState(load === 304 ? '304' : '216');
  const composite = caseKey === 'composite';
  const caseWithEcho = composite && step >= 2 && preload;
  const [selection, selectRecord] = useState(null);
  const released = dossier(caseKey, step, preload, Number(loadKn));
  const active = released.records.find(([id])=>id===selection) ?? released.active;
  const result = {...released,active};
  const localisation = echoDepth(caseWithEcho ? echoDelays[echoKey] : null);
  const kind = result.active[2];
  const controls = <>
    <Select label="Case file" value={caseKey} change={key=>{selectRecord(null);setCase(key)}}
      choices={Object.entries(dossierCases).map(([key, item]) => [key, item.title])} />
    <Slider name="Evidence step" value={step} min={1} max={4} onChange={value=>{selectRecord(null);setStep(value)}}
      format={value => value + ' of 4 · ' + (composite && value === 3
        ? 'Second scan and load' : dossierCases[caseKey].records[value - 1][2])} />
    {composite && <label className="characterization-checkbox">
      <input type="checkbox" checked={preload} onChange={event => setPreload(event.target.checked)} />
      Pre-load map available
    </label>}
    {caseWithEcho && <Select label="Trial trace for U1 echo evidence" value={echoKey} change={setEcho} choices={echoChoices} />}
    {composite && step >= 3 && <Select label="Compression record" value={loadKn} change={setLoad} choices={loadChoices} />}
  </>;
  return <Lab controls={controls} metrics={[
    ['Selected record', kind],
    ['Acquired U1 depth from face A', result.mapDepth != null ? number(result.mapDepth) + ' mm' :
      composite ? 'Unavailable' : 'Different inspection method'],
    ...(caseWithEcho ? [['Trial trace depth from face A', localisation.depth != null ? number(localisation.depth) + ' mm' : 'Unavailable']] : []),
    ...(composite && step === 4 ? [['Mapped indication change', result.areaChange == null
      ? 'Unavailable without U1' : '+' + number(result.areaChange) + ' mm²']] : []),
    ...(composite ? [['Retention / teaching gate', result.retention == null ? 'Awaiting an applicable result' :
      number(result.retention) + '% / ' + retentionGate + '%']] : []),
  ]}
    status={step === 4 && composite ? result.disposition : undefined}
    headers={['Record', 'Local time', 'Revision', 'Type', 'Synthetic observation']}
    rows={result.records.map(([id, time, label, text, revision = 1]) => [id, time, revision, label, text])}
    interpretation={step < 4
      ? 'Proceed to the next record and ask which hypotheses would give the same observation.'
      : result.alternatives + ' ' + result.followup}>
    <RecordTrail result={result} step={step} load={loadKn} selectRecord={selectRecord} />
    {composite && <InspectionMap step={step} preload={preload} />}
    {result.timing && <p className="lab-caption">{result.timing}</p>}
    {caseWithEcho && <>
      <p className="lab-caption">The plot shows a trial trace. Changing it leaves the acquired U1 map and its recorded delay unchanged.</p>
      {localisation.status !== 'localised' && <p className="lab-caption">{echoMessages[localisation.status]}</p>}
      <EchoPlot echo={echoKey} />
    </>}
    {step === 4 && <p className="lab-caption">{composite
      ? 'REF-P1 checks setup response. O1 compares against a matched sound insert. Qualification requires independent method and production evidence.'
      : 'The disposition is containment while the cause is investigated.'}</p>}
  </Lab>;
}
