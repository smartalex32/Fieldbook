import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Lab, Select, number } from './LabParts.jsx';
import { retentionGate } from '../content/composite-case.js';
import { dossier, dossierCases, echoDelays, echoDepth } from './models.js';
import { EchoPlot, echoChoices, echoMessages } from './Ultrasound.jsx';

const loadChoices = [[ '216', '216 kN · Returned C-17' ], [ '304', '304 kN · Alternate test' ]];

export default function Dossier({ caseId = 'composite', stage = 1, hasPreload = true, echo = 'available', load = 216 }) {
  const [caseKey, setCase] = useState(Object.hasOwn(dossierCases, caseId) ? caseId : 'composite');
  const [step, setStep] = useState(Number.isInteger(stage) && stage >= 1 && stage <= 4 ? stage : 1);
  const [preload, setPreload] = useState(hasPreload !== false);
  const [echoKey, setEcho] = useState(Object.hasOwn(echoDelays, echo) ? echo : 'available');
  const [loadKn, setLoad] = useState(load === 304 ? '304' : '216');
  const composite = caseKey === 'composite';
  const caseWithEcho = composite && step >= 2 && preload;
  const result = dossier(caseKey, step, preload, Number(loadKn));
  const localisation = echoDepth(caseWithEcho ? echoDelays[echoKey] : null);
  const [recordId, time, kind, observation] = result.active;
  const controls = <>
    <Select label="Case file" value={caseKey} change={setCase}
      choices={Object.entries(dossierCases).map(([key, item]) => [key, item.title])} />
    <Slider name="Evidence step" value={step} min={1} max={4} onChange={setStep}
      format={value => value + ' of 4 · ' + (composite && value === 3
        ? 'Opposite-face inspection and load' : dossierCases[caseKey].records[value - 1][2])} />
    {composite && <label className="characterization-checkbox">
      <input type="checkbox" checked={preload} onChange={event => setPreload(event.target.checked)} />
      Pre-load map available
    </label>}
    {caseWithEcho && <Select label="U1 echo evidence" value={echoKey} change={setEcho} choices={echoChoices} />}
    {composite && step >= 3 && <Select label="Compression record" value={loadKn} change={setLoad} choices={loadChoices} />}
  </>;
  return <Lab controls={controls} metrics={[
    ['Stage', kind],
    ['U1 depth from face A', composite && localisation.depth != null ? number(localisation.depth) + ' mm' :
      composite ? 'Unavailable' : 'Different inspection method'],
    ...(composite && step === 4 ? [['Mapped indication change', result.areaChange == null
      ? 'Unavailable without U1' : '+' + number(result.areaChange) + ' mm²']] : []),
    ['Retention / teaching gate', result.retention == null ? 'Awaiting an applicable result' :
      number(result.retention) + '% / ' + retentionGate + '%'],
  ]}
    status={step === 4 && composite ? result.disposition : undefined}
    headers={['Record', 'Local time', 'Revision', 'Type', 'Synthetic observation']}
    rows={result.records.map(([id, time, label, text, revision = 1]) => [id, time, revision, label, text])}
    interpretation={step < 4
      ? 'Proceed to the next record and ask which hypotheses would give the same observation.'
      : result.alternatives + ' ' + result.followup}>
    <article className="evidence-record">
      <h3>{recordId} · {kind}</h3>
      <p>{time} · {result.title}</p>
      <p>{observation}</p>
    </article>
    {result.timing && <p className="lab-caption">{result.timing}</p>}
    {caseWithEcho && <>
      <p className="lab-caption">The U1 echo control tests what a single trace could localise. The table retains the acquired map and its coverage.</p>
      {localisation.status !== 'localised' && <p className="lab-caption">{echoMessages[localisation.status]}</p>}
      <EchoPlot echo={echoKey} />
    </>}
    {step === 4 && <p className="lab-caption">{composite
      ? 'REF-P1 checks setup response. O1 compares against a matched sound insert. Qualification requires independent method and production evidence.'
      : 'The disposition is containment while the cause is investigated.'}</p>}
  </Lab>;
}
