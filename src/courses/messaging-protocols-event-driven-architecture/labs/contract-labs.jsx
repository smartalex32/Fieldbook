import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Check, Ledger, Limits, Select } from './LabControls.jsx';
import { capabilityTable, hopPresets, rankProtocols, requirements, rollouts, schemaChanges, schemaFormats, schemaVerdict } from './models.js';

const compatibility = result => result === true ? 'PASS' : result === false ? 'FAIL' : 'CONDITIONAL';

const schemaDiffs = {
  add: [['salinity', 'absent'], ['salinity', 'optional; absent by default']],
  remove: [['waterLevel', 'present; consumers use it'], ['waterLevel', 'removed']],
  rename: [['waterLevel', 'required by the application'], ['level', 'same meaning; no alias']],
  widen: [['waterLevelMm', 'signed 32-bit integer'], ['waterLevelMm', 'signed 64-bit integer']],
  retype: [['sensorCode', 'string'], ['sensorCode', 'integer']],
};

function VersionFields({ format, change }) {
  return <ul className="messaging-cards" aria-label="Version 1 and version 2 field comparison">
    {schemaDiffs[change].map(([field, definition], index) => {
      const protobuf = format === 'protobuf';
      const tag = change === 'remove' && index === 1 ? 'Tag 7 reserved'
        : change === 'add' && index === 0 ? 'Tag 7 unused' : 'Tag 7';
      return <li key={index}>
        <strong>Version {index + 1}</strong>
        <p><code>{field}</code> · {definition}</p>
        {protobuf && <p>{tag}</p>}
      </li>;
    })}
  </ul>;
}

export function Schema() {
  const [format, setFormat] = useState('avro');
  const [change, setChange] = useState('add');
  const [rollout, setRollout] = useState('mixed');
  const result = schemaVerdict(format, change, rollout);
  return <>
    <div className="messaging-controls">
      <Select label="Wire format" value={format} options={schemaFormats} onChange={setFormat} />
      <Select label="Proposed schema change" value={change} options={schemaChanges} onChange={setChange} />
      <Select label="Rollout order" value={rollout} options={rollouts} onChange={setRollout} />
    </div>
    <VersionFields format={format} change={change} />
    <Metrics items={[
      ['Verdict for rollout', result.verdict], ['Backward · new reader, old data', compatibility(result.backward)],
      ['Forward · old reader, new data', compatibility(result.forward)],
    ]} />
    <div className="messaging-status" aria-live="polite" aria-atomic="true">
      <strong>{result.verdict}</strong>
      <p>{result.reason}</p>
      {result.wireForward !== result.forward && <p>Binary forward decoding · {compatibility(result.wireForward)}. Application forward contract · {compatibility(result.forward)}.</p>}
      {result.affected.length > 0 && <p>Affected pair · {result.affected.join(' / ')}</p>}
      {result.verdict !== 'COMPATIBLE' && <p>Mitigation · {result.mitigation}.</p>}
    </div>
    <Ledger title="Inspect the compatibility matrix" headings={['Change', 'New reader, old data', 'Old reader, new data', 'Rollout verdict']}
      rows={Object.entries(schemaChanges).map(([id, title]) => {
        const proposed = schemaVerdict(format, id, rollout);
        return [title, compatibility(proposed.backward), compatibility(proposed.forward), proposed.verdict];
      })} />
    <Limits>These are version-pair examples. Avro resolves names and reader defaults. Protobuf uses proto3 binary field numbers. The JSON Schema example uses open objects and enforces its declared types and ranges. Check application meaning and retained versions separately.</Limits>
  </>;
}

const hopLabels = { custom: 'Custom requirements', ...Object.fromEntries(Object.entries(hopPresets).map(([id, [label]]) => [id, label])) };
const fit = ['Missing', 'Needs configuration or a companion', 'Native fit'];

export function Selection() {
  const [hop, setHop] = useState('station');
  const [selected, setSelected] = useState(hopPresets.station[1]);
  const primary = hop === 'custom' ? null : hopPresets[hop][1][0];
  const ordered = rankProtocols(selected, primary);
  const qualified = ordered.filter(candidate => !candidate.disqualified);
  const qualifyingCount = selected.length ? qualified.length : 'Choose requirements';
  const leading = qualified.length ? qualified.filter(candidate => candidate.score === qualified[0].score && candidate.primaryFit === qualified[0].primaryFit).map(candidate => candidate.name).join(', ') : 'None';
  return <>
    <div className="messaging-controls">
      <Select label="Observatory hop" value={hop} options={hopLabels} onChange={id => {
        setHop(id);
        if (id !== 'custom') setSelected(hopPresets[id][1]);
      }} />
    </div>
    <fieldset className="messaging-requirements">
      <legend>Required capabilities</legend>
      <div className="messaging-controls">
        {Object.entries(requirements).map(([id, label]) => <Check key={id} label={label}
          checked={selected.includes(id)} onChange={checked => {
            setHop('custom');
            setSelected(checked ? [...selected, id] : selected.filter(value => value !== id));
          }} />)}
      </div>
    </fieldset>
    <Metrics items={[
      ['Leading candidates', selected.length ? leading : 'Choose requirements'],
      ['Qualifying candidates', qualifyingCount],
      ['Disqualified', selected.length ? ordered.length - qualified.length : '—'],
    ]} />
    {selected.length ? <ul className="messaging-bars" aria-label="Candidate fit scores">
      {ordered.map(candidate => <li key={candidate.name}>
        <strong>{candidate.name} · {candidate.score}/{candidate.max}</strong>
        <meter min={0} max={candidate.max} value={candidate.score} aria-label={candidate.name + ' fit score'} />
        <span>{candidate.disqualified
          ? 'Disqualified · ' + candidate.missing.map(id => requirements[id]).join(', ')
          : 'Candidate · ' + candidate.caveat}</span>
      </li>)}
    </ul> : <p>Choose one or more capabilities to compare the candidates.</p>}
    <Ledger title="Inspect all capability scores" headings={['Technology', ...Object.values(requirements)]}
      rows={capabilityTable().map(({ name, scores }) => [name, ...scores.map(score => fit[score])])} />
    <Limits>Scores are illustrative. Native fit earns 2, a configuration or companion earns 1, and a missing requirement disqualifies. Selected requirements have equal weight in the score. A preset uses its first requirement to break ties. Review end-to-end storage, security, resources and the specific implementation before selecting a tool.</Limits>
  </>;
}
