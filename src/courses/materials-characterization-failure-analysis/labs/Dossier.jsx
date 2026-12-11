import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Lab, Select, number } from './LabParts.jsx';
import { dossier, dossierCases, echoDelays, echoDepth, retentionGate } from './models.js';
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
      format={value => value + ' of 4 · ' + dossierCases[caseKey].records[value - 1][2]} />
    <label className="characterization-checkbox">
      <input type="checkbox" checked={preload} onChange={event => setPreload(event.target.checked)} />
      Earlier inspection available
    </label>
    {composite && step >= 2 && <Select label="Echo evidence" value={echoKey} change={setEcho} choices={echoChoices} />}
    {composite && step === 4 && <Select label="Compression record" value={loadKn} change={setLoad} choices={loadChoices} />}
  </>;
  const visibleRows = result.records.map(([id, time, label, text]) => {
    const note = caseWithEcho && id === 'C-17-U1' && echoKey !== 'available'
      ? ' ' + echoMessages[localisation.status] + ' Mapping record and echo localisation are evaluated separately.' : '';
    return [id, time, id === 'C-17-U1' ? '2' : '1', label, text + note];
  });
  return <Lab controls={controls} metrics={[
    ['Stage', kind],
    ['Depth evidence', composite && localisation.depth != null ? number(localisation.depth) + ' mm' :
      composite ? 'Unavailable' : 'Different inspection method'],
    ['Retention / teaching gate', result.retention == null ? 'Awaiting an applicable result' :
      number(result.retention) + '% / ' + retentionGate + '%'],
  ]}
    status={step === 4 && composite ? result.disposition : step >= 2 && !preload ? result.timing : undefined}
    headers={['Record', 'Local time', 'Revision', 'Type', 'Synthetic observation']}
    rows={visibleRows}
    interpretation={step < 4
      ? 'Proceed to the next record and ask which hypotheses would give the same observation.'
      : result.alternatives + ' ' + result.followup}>
    <article className="evidence-record">
      <h3>{recordId} · {kind}</h3>
      <p>{time} · {result.title}</p>
      <p>{observation}</p>
      {step === 2 && caseWithEcho && <p>{echoMessages[localisation.status]}</p>}
    </article>
    {caseWithEcho && <EchoPlot echo={echoKey} />}
    {step === 4 && <p className="lab-caption">{result.timing} {composite
      ? 'One reference response checks the setup. Qualification requires independent method and production evidence.'
      : 'The disposition is containment while the cause is investigated.'}</p>}
  </Lab>;
}
