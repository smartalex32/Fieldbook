import React, { useState } from 'react';
import { ControlGroup, LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider, Metrics } from '../../../components/lab/PlotKit.jsx';
import { Sieve } from '../figures/workloads.jsx';
import { Quiet, Stair } from '../figures/placement.jsx';
import { Location } from '../figures/access.jsx';
import { Rotation, Paths } from '../figures/defence.jsx';
import { Owners, Replay, Sync } from '../figures/delivery.jsx';
import { Racks, Evidence } from '../figures/recovery.jsx';
import { Ledger } from './Ledger.jsx';
import {
  matchSet,
  bookedRoom,
  recommend,
  storage,
  rotate,
  connections,
  writes,
  backup,
  sync,
  voters,
  decision,
} from './cases.js';
import './labs.css';

function Choice({ name, value, options, onChange }) {
  return (
    <label className="lab-control">
      {name}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}
function Case({ title, height, summary, items, note, controls, children }) {
  return (
    <LabInstrument className="cedar-lab">
      <PlotStage formula={title} status={items[0].join(' · ')} statusLive>
        <svg role="img" className="cedar-diagram" viewBox={'0 0 400 ' + height} aria-label={summary}>
          {children}
        </svg>
      </PlotStage>
      <ControlGroup title="Try another case">{controls}</ControlGroup>
      <Metrics items={items} />
      <p className="cedar-status" role="status">
        {summary}
      </p>
      <Ledger label="Check the readings" headers={['Quantity', 'Result']} rows={items} />
      <p className="lab-model-note">{note}</p>
    </LabInstrument>
  );
}

export function Match() {
  const [app, setApp] = useState('cedar'),
    [tier, setTier] = useState('web');
  const pods = matchSet(app, tier),
    matches = pods.filter((p) => p.matches);
  return (
    <Case
      title={tier === 'any' ? 'app=' + app : 'app=' + app + ',tier=' + tier}
      height={197}
      summary={
        matches.length
          ? 'Selected Pod labels are ' + matches.map((p) => p.name + ' / ' + p.role).join(' and ') + '.'
          : 'No Pod has both selected labels.'
      }
      items={[
        ['Selected', matches.length + ' of 3'],
        ['Tier required', tier === 'any' ? 'None' : tier],
      ]}
      note="Any drops the tier test. Only equality is tested. The owner record stays fixed. No live requests or changes of ownership."
      controls={
        <>
          <Choice name="App" options={['cedar', 'oak']} value={app} onChange={setApp} />
          <Choice name="Tier" options={['web', 'worker', 'any']} value={tier} onChange={setTier} />
        </>
      }
    >
      <Sieve pods={pods} />
    </Case>
  );
}
const cpu = (n) => n + ' mCPU';
export function Room() {
  const [booked, setBooked] = useState(1400),
    [use, setUse] = useState(200);
  const data = bookedRoom(booked, use);
  return (
    <Case
      title="2,000 − booked − 750 mCPU"
      height={180}
      summary={
        'The processor check ' +
        (data.remaining < 0 ? 'fails' : 'passes') +
        '. Measured use of ' +
        cpu(use) +
        ' leaves the bookings unchanged.'
      }
      items={[
        ['Processor balance', cpu(data.remaining)],
        ['Memory left', data.memory + ' MiB'],
      ]}
      note="Memory is fixed at 2,048 − 1,024 − 512 MiB. This example counts ordinary containers and omits startup work and Pod overhead."
      controls={
        <>
          <Slider name="Booked" min={1000} max={2000} step={50} format={cpu} value={booked} onChange={setBooked} />
          <Slider name="Measured use" min={0} max={2000} step={100} format={cpu} value={use} onChange={setUse} />
        </>
      }
    >
      <Quiet data={data} />
    </Case>
  );
}
export function Ratio() {
  const [use, setUse] = useState(400),
    [target, setTarget] = useState(60),
    [max, setMax] = useState(5);
  const data = recommend(use, target, max);
  const shown = Number(data.exact.toFixed(2));
  const value = (shown === data.exact ? '= ' : '≈ ') + shown;
  return (
    <Case
      title="Three readers at 500 mCPU each"
      height={263}
      summary={
        `3 × ${data.percent} ÷ ${target} ${value}` +
        (data.exact === data.raw ? ', already whole. ' : ', rounded up to ' + data.raw + '. ') +
        (data.raw > max ? 'The maximum cuts that to ' + max + '.' : 'The maximum allows that count.')
      }
      items={[
        ['New target', data.capped + (data.capped === 1 ? ' copy' : ' copies')],
        ['Utilisation', data.percent + '%'],
        ['Before rounding', value],
        ['Before cap', data.raw],
      ]}
      note="The sloping line gives the result before rounding. The dot follows the uncapped steps. When the maximum binds, a second dot marks the capped result. All three readers report. No tolerance, missing samples or timing rules."
      controls={
        <>
          <Slider name="Use per reader" value={use} onChange={setUse} min={100} max={600} step={5} format={cpu} />
          <Slider
            name="Target utilisation"
            value={target}
            onChange={setTarget}
            min={40}
            max={90}
            step={5}
            format={(n) => n + '%'}
          />
          <Slider name="Maximum copies" value={max} onChange={setMax} min={3} max={8} />
        </>
      }
    >
      <Stair data={data} />
    </Case>
  );
}
export function Claim() {
  const [reader, setReader] = useState('West'),
    [type, setType] = useState('Existing East'),
    [size, setSize] = useState('20');
  const data = storage(reader, type === 'New delayed', Number(size));
  return (
    <Case
      title="One reader and a 10 GiB claim"
      height={257}
      summary={
        data.empty
          ? 'The new disc fits in ' + reader + ' but is empty. The old index is still in East.'
          : data.fits
            ? 'The existing index is in reach.'
            : 'The existing index stays in East. More space cannot move it.'
      }
      items={[
        ['Eligible nodes', Number(data.fits)],
        ['Selected disc', data.size + ' GiB'],
        ['Old index', 'East'],
      ]}
      note="R is the reader. In this example, a delayed claim gets a new 10 GiB volume beside the reader. Assume enough supply and no other filters. Each size is an alternative disc, with no resizing or data migration."
      controls={
        <>
          <Choice name="Reader" value={reader} onChange={setReader} options={['East', 'West']} />
          <Choice name="Storage" value={type} onChange={setType} options={['Existing East', 'New delayed']} />
          <Choice name="Old disc size (GiB)" value={size} onChange={setSize} options={['10', '20', '40']} />
        </>
      }
    >
      <Location data={data} />
    </Case>
  );
}
export function Grants() {
  const [count, setCount] = useState(2),
    [old, setOld] = useState('No');
  const data = rotate(count, old === 'Yes');
  return (
    <Case
      title="Read under each grant"
      height={282}
      summary={
        !data.old
          ? 'Every reader has switched. The old grant is unnecessary here.'
          : (data.old === 1
              ? 'One reader still uses the old grant. '
              : data.old + ' readers still use the old grant. ') +
            (data.old === 1
              ? data.valid
                ? 'Its read depends on the overlap.'
                : 'Its read fails.'
              : data.valid
                ? 'Their reads depend on the overlap.'
                : 'Their reads fail.')
      }
      items={[
        ['Successful reads', data.passing + ' of 3'],
        ['Old grant users', data.old],
      ]}
      note="Each reader tries one synthetic read at the marked instant. The bands show validity in order, without a time scale. No credentials, caches or revocation delay."
      controls={
        <>
          <Slider name="Readers verified on new grant" value={count} onChange={setCount} min={0} max={3} />
          <Choice name="Old grant valid" value={old} onChange={setOld} options={['Yes', 'No']} />
        </>
      }
    >
      <Rotation data={data} />
    </Case>
  );
}
export function Policy() {
  const [exit, setExit] = useState('Yes'),
    [entry, setEntry] = useState('Backup only');
  const rows = connections(exit === 'Yes', entry);
  return (
    <Case
      title="Two checks per connection"
      height={243}
      summary={rows
        .map((r) => r.name + (r.stop === 'Passed' ? ' connects.' : ' stops at ' + r.stop.toLowerCase() + '.'))
        .join(' ')}
      items={[
        ['Connected', rows.filter((r) => r.stop === 'Passed').length + ' of 2'],
        ...rows.map((r) => [r.name, r.stop === 'Passed' ? 'Passed' : r.stop + ' blocked']),
      ]}
      note="Both directions are restricted. Backup always has exit permission. An empty gate is unreached. Assume working name lookup, a healthy listener, enforcement and no other policies or address translation."
      controls={
        <>
          <Choice name="Frontend exit allowed" value={exit} onChange={setExit} options={['Yes', 'No']} />
          <Choice name="Indexer entry" value={entry} onChange={setEntry} options={['Backup only', 'Both', 'Neither']} />
        </>
      }
    >
      <Paths rows={rows} />
    </Case>
  );
}
export function Ownership() {
  const [writer, setWriter] = useState('Yes'),
    [desired, setDesired] = useState(3),
    [scaled, setScaled] = useState(4);
  const delivery = writer === 'Yes',
    counts = writes(delivery, desired, scaled);
  const changes = counts.slice(1).filter((n, i) => n !== counts[i]).length;
  return (
    <Case
      title="Who writes the count?"
      height={215}
      summary={
        changes > 1
          ? 'Delivery undoes the autoscaler change, then the autoscaler writes again.'
          : !changes
            ? 'The two targets agree.'
            : 'Delivery leaves the autoscaler count alone.'
      }
      items={[
        ['Changes', changes],
        ['Target copies', counts.join(' → ')],
      ]}
      note="Start from the reviewed count. The two writers take turns using fixed signals. A step is an observation, with no assumed interval."
      controls={
        <>
          <Choice name="Delivery writes count" options={['Yes', 'No']} value={writer} onChange={setWriter} />
          <Slider name="Reviewed copies" min={2} max={5} value={desired} onChange={setDesired} />
          <Slider name="Autoscaler copies" min={2} max={5} value={scaled} onChange={setScaled} />
        </>
      }
    >
      <Owners counts={counts} delivery={delivery} />
    </Case>
  );
}
export function Retry() {
  const [stop, setStop] = useState('After copy'),
    [result, setResult] = useState('Yes');
  const data = backup(stop, result === 'Yes');
  return (
    <Case
      title="Retry dataset 42"
      height={237}
      summary={
        (data.retained ? 'The retry finds the saved copy. ' : 'The retry creates the missing copy. ') +
        (data.verified
          ? 'Verification permits a success record.'
          : 'Verification fails. Keep the copy for investigation.')
      }
      items={[
        ['Verified copies', Number(data.verified)],
        ['Before retry', data.retained],
        ['Created on retry', data.created],
      ]}
      note="A single writer looks up key 42 on every pass. Status records the check result, including failure. No competing operations, storage faults or real backups."
      controls={
        <>
          <Choice
            name="Interrupt"
            options={['Before copy', 'After copy', 'After status']}
            value={stop}
            onChange={setStop}
          />
          <Choice name="Copy verified" options={['Yes', 'No']} value={result} onChange={setResult} />
        </>
      }
    >
      <Replay data={data} />
    </Case>
  );
}
export function Health() {
  const [target, setTarget] = useState('b · v2'),
    [apply, setApply] = useState('Yes'),
    [ready, setReady] = useState('No');
  const data = sync(target[0], apply === 'Yes', ready === 'Yes');
  return (
    <Case
      title="Revision and reader"
      height={143}
      summary={
        data.candidate === null
          ? 'Revision ' + data.live + ' remains. No reader tests the proposed change.'
          : data.candidate
            ? 'Revision matches and the reader passes its check.'
            : 'Revision matches but the reader fails its check.'
      }
      items={[
        ['Revision', apply === 'Yes' ? 'Synced' : 'Unapplied'],
        ['Candidate ready', data.candidate === null ? 'Unknown' : Number(data.candidate) + ' of 1'],
      ]}
      note="Revision b starts from a. Revision c starts from b and restores v1. Each applied revision gets a trial reader in this exercise. One attempt, no retries, pruning or data changes."
      controls={
        <>
          <Choice name="Revision" options={['b · v2', 'c · v1']} value={target} onChange={setTarget} />
          <Choice name="Apply revision" options={['Yes', 'No']} value={apply} onChange={setApply} />
          {apply === 'Yes' && (
            <Choice name="Candidate ready" options={['Yes', 'No']} value={ready} onChange={setReady} />
          )}
        </>
      }
    >
      <Sync data={data} />
    </Case>
  );
}
export function Quorum() {
  const [layout, setLayout] = useState('Separate'),
    [lost, setLost] = useState('First');
  const losses = ['None', 'First', 'Second'];
  const data = voters(layout === 'Paired', losses.indexOf(lost));
  return (
    <Case
      title="Three voting members"
      height={237}
      summary={
        'With ' +
        data.live +
        ' of three voters left, the group ' +
        (data.majority ? 'can' : 'cannot') +
        ' reach the required two votes.' +
        (data.majority
          ? ' The voters can agree on new records.'
          : ' Kubernetes cannot save changes or place new Pods. Running readers may keep serving.')
      }
      items={[
        ['Quorum', data.majority ? 'Yes' : 'No'],
        ['Live voters', data.live],
      ]}
      note="The remaining voters can communicate. This checks the majority only. Election timing and application recovery are separate."
      controls={
        <>
          <Choice name="Placement" options={['Separate', 'Paired']} value={layout} onChange={setLayout} />
          <Choice name="Rack lost" options={losses} value={lost} onChange={setLost} />
        </>
      }
    >
      <Racks data={data} />
    </Case>
  );
}
export function Decision() {
  const [job, setJob] = useState('On'),
    [sample, setSample] = useState('Stale'),
    [time, setTime] = useState('10:05');
  const data = decision(job === 'On', sample.toLowerCase(), time);
  return (
    <Case
      title="First slot, one reply and backup age"
      height={357}
      summary={
        data.issues.length
          ? data.issues.join('. ') + '. Withhold approval.'
          : 'These three checks pass. Offline and per-reader checks remain open.'
      }
      items={[
        ['Decision', data.issues.length ? 'Withhold' : 'Three checks pass'],
        ['First placements', data.fits],
        ['Sample', data.response?.index || 'Unknown'],
        ['Age at loss', data.age + ' min'],
      ]}
      note="Free mCPU and MiB precede the new reader. M is maintenance. Hold the successful 12-step rollout fixed. Check one edge sample and the ten-minute age limit at 10:12. Always test every reader and the disconnected site separately."
      controls={
        <>
          <Choice name="Maintenance" options={['On', 'Off']} value={job} onChange={setJob} />
          <Choice name="Edge reply" options={['Approved', 'Stale', 'Absent']} value={sample} onChange={setSample} />
          <Choice name="Snapshot time" options={['10:00', '10:05']} value={time} onChange={setTime} />
        </>
      }
    >
      <Evidence data={data} />
    </Case>
  );
}
