import React, { useState } from 'react';
import {
  Arrow, c, Cell, ChipToggle, ControlGroup, Cross, Drawing, Head, Label, LaneLab, LanePlayback, Note, Outcome, PlotStage, Pointer, Rule, Segmented, Select, Slider, tone, useMoments,
} from './kit.jsx';
import { calibrationEvents, calibrationAt, projectionPlan, schemaChanges, schemaReads, schemaVerdict, windowReadings, windowRun } from './models.js';

const formats = [['avro', 'Avro'], ['protobuf', 'Protobuf'], ['json', 'JSON Schema']];
const orders = [['consumers', 'Consumers first'], ['producers', 'Producers first'], ['mixed', 'Any order']];
const directions = [['backward', 'Old message, new reader'], ['forward', 'New message, old reader']];
const stateTone = { read: tone.ack, default: tone.machine, blank: tone.fault, cut: tone.fault, fail: tone.fault };

export function SchemaLab() {
  const [change, setChange] = useState('remove');
  const [format, setFormat] = useState('avro');
  const [rollout, setRollout] = useState('producers');
  const verdict = schemaVerdict(format, change, rollout);
  const reads = schemaReads(format, change);
  const problems = directions.filter(([id]) => verdict.needs.includes(id) && verdict[id] !== true);
  // The bytes decode, but the old program does not get a value it needs.
  const missing = verdict.wireForward === true && verdict.forward === false;
  const status = missing && problems.length ? 'Decoded, value missing' : { COMPATIBLE: 'Safe', CONDITIONAL: 'Safe for small values only', BREAKING: 'Breaks a reader' }[verdict.verdict];
  return <LaneLab caption="Example messages. JSON Schema is taken in its open form, in which extra fields are allowed. A count is a whole number. The narrow kind ends at about 2.1 billion.">
    <ControlGroup title="The change">
      <Select name="Change" value={change} onChange={setChange} options={Object.entries(schemaChanges)} />
      <Segmented label="Format" value={format} onChange={setFormat} options={formats} />
      <Segmented label="Who is updated first?" value={rollout} onChange={setRollout} options={orders} />
    </ControlGroup>
    <PlotStage formula={formats.find(([id]) => id === format)[1]} status={status} tone={problems.length ? verdict.verdict === 'BREAKING' ? 'danger' : 'signal' : 'success'}>
      <Drawing maxWidth={560} height={330} label={directions.map(([id, name]) => `${name}: ${reads[id].map(([field, sent, got, state]) => `${field} ${sent ?? 'absent'} becomes ${state === 'fail' ? 'an error' : got}`).join(', ')}.`).join(' ')}>
        {width => {
          const [name, gap] = [78, 22];
          const w = Math.min(150, (width - name - gap - 16) / 2);
          return directions.map(([id, title], block) => {
            const y = block * 166;
            const happens = verdict.needs.includes(id);
            return <g key={id}>{block > 0 && <Rule y={y - 6} x2={width - 8} />}<Head y={y + 18}>{title}</Head>
              <Label x={8} y={y + 36} anchor="start" size={13} tone={happens ? tone.limit : c.muted}>{happens ? 'happens in this rollout' : 'does not happen in this rollout'}</Label>
              {reads[id].map(([field, sent, got, state], row) => {
                const top = y + 48 + row * 36;
                const x = 8 + name;
                return <g key={field}><Label x={8} y={top + 20} anchor="start" size={13} mono={field.startsWith('field')}>{field}</Label>
                  <Cell x={x} y={top} w={w} h={30} tone={sent === null ? tone.machine : tone.message} dash={sent === null ? '3 4' : undefined}>{sent ?? 'absent'}</Cell>
                  <Arrow x1={x + w + 2} y1={top + 15} x2={x + w + gap - 2} y2={top + 15} color={stateTone[state]} />
                  {state === 'fail' ? <><Cell x={x + w + gap} y={top} w={w} h={30} tone={tone.fault} dash="4 3" /><Cross x={x + w + gap + w / 2} y={top + 15} /></> : <Cell x={x + w + gap} y={top} w={w} h={30} tone={stateTone[state]} strong={state === 'read' || state === 'blank' || state === 'cut'} dash={state === 'default' ? '3 4' : undefined}>{got}</Cell>}
                </g>;
              })}
            </g>;
          });
        }}
      </Drawing>
    </PlotStage>
    <Outcome items={[['Old message, new reader', yes(verdict.backward)], ['New message, old reader', missing ? 'decodes, but unit is missing' : yes(verdict.forward)], ['What to do', verdict.mitigation]]}>
      {`${verdict.reason} ${problems.length ? `${rolloutText[rollout]}, so this matters.` : verdict.backward === true && verdict.forward === true ? 'Any order of updates is safe.' : `${rolloutText[rollout]}, so the direction ${missing ? 'with the missing value' : verdict.forward === 'conditional' ? 'with the limit' : 'that fails'} does not happen.`}`}
    </Outcome>
  </LaneLab>;
}
const yes = value => value === true ? 'works' : value === 'conditional' ? 'small values only' : 'fails';
const rolloutText = { consumers: 'New readers will meet old messages', producers: 'Old readers will meet new messages', mixed: 'Both directions will happen' };

const metres = value => value === null ? 'uncalibrated' : `+${value.toFixed(2)} m`;

export function ProjectionLab() {
  const [version, setVersion] = useState(11);
  const [behind, setBehind] = useState(1);
  const [useSnapshot, setSnapshot] = useState(true);
  const plan = projectionPlan({ version, behind, useSnapshot });
  const from = plan.snapshot ? plan.snapshot.version : 0;
  const [name] = calibrationEvents[version - 1];
  const differs = plan.view.correction !== plan.write.correction;
  return <LaneLab caption="The line shows the correction after each event. A request changes nothing. After an approval the correction applies until the next approval or until it is revoked.">
    <PlotStage formula={`version ${version}: ${name.toLowerCase()}`} status={differs ? 'View shows another value' : plan.view.version < version ? 'View behind, same value' : 'View up to date'} tone={differs ? 'danger' : plan.view.version < version ? 'signal' : 'success'}>
      <Drawing maxWidth={640} height={312} label={`The store is at version ${version}, ${metres(plan.write.correction)}. ${plan.write.replayed} events are read. The view is at version ${plan.view.version}, ${metres(plan.view.correction)}.`}>
        {width => {
          const left = 48;
          const w = (width - left - 8) / 12;
          const px = value => left + value * w;
          const py = value => value === null ? 180 : 168 - value * 1700;
          const line = Array.from({ length: version }, (_, index) => { const y = py(calibrationAt(index + 1).correction); return `${index ? 'L' : 'M'}${px(index)} ${y}H${px(index + 1)}`; }).join('');
          const half = (width - 24) / 2;
          return <>
            <Label x={8} y={29} anchor="start" size={13} weight={700}>Store</Label>
            {calibrationEvents.map((_, index) => { const stored = index < version; const replayed = stored && index >= from; return <Cell key={index} x={px(index)} y={10} w={w} h={28} mono tone={stored ? tone.stored : tone.machine} strong={replayed} dash={stored ? undefined : '2 4'}>{stored && (w >= 20 || index % 2 === 1) ? index + 1 : undefined}</Cell>; })}
            {plan.snapshot && <path d={`M${px(10)} 6V44`} stroke={tone.ack} strokeWidth="3.4" />}
            <Label x={plan.snapshot ? px(10) - 6 : px(0)} y={60} anchor={plan.snapshot ? 'end' : 'start'} size={13} tone={plan.snapshot ? tone.ack : c.muted}>{plan.snapshot ? `snapshot: ${metres(plan.snapshot.correction)}` : 'read from the first event'}</Label>
            {[0.04, 0.02].map(value => <g key={value}><Note x={left - 6} y={py(value) + 4} anchor="end" mono>{`+${value}`}</Note><path d={`M${left} ${py(value)}H${width - 8}`} stroke={tone.machine} strokeOpacity=".3" /></g>)}
            <Note x={left - 6} y={184} anchor="end">none</Note><path d={`M${left} 180H${width - 8}`} stroke={tone.machine} strokeOpacity=".5" />
            <path d={line} fill="none" stroke={tone.stored} strokeWidth="3" />
            <Pointer x={px(plan.view.version) - (plan.view.version ? w / 2 : 0)} y={190} up length={18} tone={tone.work} label={plan.view.version ? `view: ${plan.view.version}` : 'view: empty'} anchor={plan.view.version < 2 ? 'start' : plan.view.version > 10 ? 'end' : 'middle'} dx={plan.view.version < 2 ? -8 : plan.view.version > 10 ? 12 : 0} />
            <Note x={8 + half / 2} y={258}>in the store</Note><Note x={16 + half * 1.5} y={258}>on the page</Note>
            <Cell x={8} y={266} w={half} h={36} tone={tone.stored} strong>{metres(plan.write.correction)}</Cell><Cell x={16 + half} y={266} w={half} h={36} tone={differs ? tone.fault : tone.work} strong>{metres(plan.view.correction)}</Cell>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="The store and the view">
      <Slider name="Events stored" value={version} min={1} max={12} onChange={setVersion} />
      <Slider name="Events the view has not read" value={behind} min={0} max={5} onChange={setBehind} />
      <ChipToggle label="Use the snapshot at version 10" checked={useSnapshot} onChange={setSnapshot} />
    </ControlGroup>
    <Outcome items={[['Events read to load the state', plan.write.replayed], ['View has read up to', plan.view.version], ['Value on the page', metres(plan.view.correction)]]}>
      {differs ? plan.view.correction === null ? 'The page still says that the station is uncalibrated. The store already has a correction.' : plan.write.correction === null ? 'The page shows a correction that has been revoked. A reader who sees only the value would trust it.' : `The page shows ${metres(plan.view.correction)}, but ${metres(plan.write.correction)} applies now.`
        : useSnapshot && !plan.snapshot ? 'The snapshot was made at version 10, so it cannot help with an earlier state. Every event is read from the start.'
          : plan.snapshot ? plan.write.replayed ? `The snapshot covers events 1 to 10. Only ${plan.write.replayed === 1 ? 'one event is' : `${plan.write.replayed} events are`} read after it.` : 'The snapshot is exactly this state. No event has to be read.' : `${plan.write.replayed === 1 ? 'The only event is' : `All ${plan.write.replayed} events are`} read again. The result is the same as with a snapshot.`}
    </Outcome>
  </LaneLab>;
}

const minute = value => { const total = 600 + Math.floor(value); return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`; };
const arrivals = windowReadings.map(({ arrival }) => arrival);

export function WindowLab() {
  const [lag, setLag] = useState(0);
  const [allowed, setAllowed] = useState(5);
  const run = windowRun({ lag, allowed });
  const clock = useMoments(arrivals, { rate: 2.5, initial: 12 });
  const count = arrivals.filter(at => at <= clock.time + 1e-6).length;
  const rows = run.rows.slice(0, count);
  const latest = rows.at(-1);
  const results = run.results.filter(({ at }) => at <= clock.time + 1e-6);
  const watermark = latest.watermark;
  const dropped = rows.filter(({ inside, kept }) => inside && !kept).length;
  return <LaneLab caption="Each reading stands at the minute in which it was measured. The step shows when it arrived. The window contains the readings measured after 10:00 and up to 10:10.">
    <PlotStage formula={`watermark = newest − ${lag} min`} status={dropped ? 'Reading left out' : results.length > 1 ? 'Result corrected' : results.length ? 'Result sent' : 'Window open'} tone={dropped ? 'danger' : results.length ? 'success' : 'signal'}>
      <Drawing maxWidth={660} height={306} label={`${count} readings have arrived. The watermark is at ${minute(watermark)}. ${results.length ? results.map(({ mean, count: size }) => `Result ${mean.toFixed(1)} from ${size} readings.`).join(' ') : 'No result yet.'}`}>
        {width => {
          const px = value => 14 + value * (width - 28) / 21;
          const py = value => 170 - (value - 1) * 88;
          const closed = watermark >= 10;
          const line = Math.max(0, watermark);
          // A value stands right of its dot, or left of it when a line or another dot is close on the right.
          const place = event => {
            if (event > 17 && Math.abs(event - line) > 1.5) return { dx: 0, dy: -11, anchor: 'middle' };
            const left = event > 17 || [10, line, ...rows.map(row => row.event)].some(other => other > event && other <= event + 2.2);
            const raised = left && rows.some(row => row.event < event && row.event >= event - 1.5);
            return { dx: left ? -9 : 9, dy: raised ? -6 : 1, anchor: left ? 'end' : 'start' };
          };
          const half = (width - 24) / 2;
          return <>
            <rect x={px(0)} y="40" width={px(10) - px(0)} height="130" fill={tone.work} fillOpacity={closed ? 0.14 : 0.05} stroke={tone.work} strokeWidth="1.8" strokeDasharray={closed ? undefined : '5 4'} /><Label x={watermark < 5 ? px(10) - 6 : px(0) + 6} y={56} anchor={watermark < 5 ? 'end' : 'start'} size={13} tone={tone.work}>{closed ? 'closed' : 'open'}</Label>
            <path d={`M${px(0)} 170H${px(21)}`} stroke={tone.machine} strokeWidth="1.8" />{[0, 10, 20].map(value => <Note key={value} x={px(value)} y={188} mono anchor={value === 0 ? 'start' : 'middle'}>{minute(value)}</Note>)}
            {rows.map((row, index) => { const colour = !row.inside ? tone.machine : row.kept ? tone.message : tone.fault; const last = index === count - 1; return <g key={row.arrival}><path d={`M${px(row.event)} 170V${py(row.level)}`} stroke={colour} strokeWidth={last ? 3 : 1.8} /><circle cx={px(row.event)} cy={py(row.level)} r={last ? 6 : 4.5} fill={colour} /></g>; })}
            <path d={`M${px(line)} 32V170`} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="6 4" />{watermark < 0 && <path d={`M${px(0) + 12} 36H${px(0) + 2}m5 -4l-5 4l5 4`} fill="none" stroke={tone.limit} strokeWidth="2" />}<Label x={px(line)} y={24} size={13} tone={tone.limit} anchor={watermark < 5 ? 'start' : watermark > 15 ? 'end' : 'middle'}>{`watermark ${minute(watermark)}`}</Label>
            {rows.map((row, index) => { const last = index === count - 1; const { dx, dy, anchor } = place(row.event); return (last || width > 420) && <Label key={row.arrival} x={px(row.event) + dx} y={py(row.level) + dy} size={13} mono weight={last ? 700 : 500} anchor={anchor}>{row.level.toFixed(1)}</Label>; })}
            <Rule y={204} x2={width - 8} /><Head y={226}>Sent for this window</Head>
            {[0, 1].map(index => { const result = results[index]; return <g key={index}><Cell x={8 + index * (half + 8)} y={238} w={half} h={36} tone={result ? tone.ack : tone.machine} strong={Boolean(result)} dash={result ? undefined : '3 4'}>{result ? `${result.mean.toFixed(1)} m` : index ? 'no correction' : 'nothing yet'}</Cell>{result && <Note x={8 + index * (half + 8) + half / 2} y={294}>{`${result.count} readings, at ${minute(result.at)}`}</Note>}</g>; })}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} stepLabel="Next arrival" readout={`${latest.arrival} min after 10:00`} />
    <ControlGroup title="The rules">
      <Slider name="Watermark trails by" value={lag} min={0} max={10} format={value => value + ' min'} onChange={setLag} />
      <Slider name="Late readings allowed for" value={allowed} min={0} max={10} format={value => value + ' min'} onChange={setAllowed} />
    </ControlGroup>
    <Outcome quiet={clock.playing} items={[['Measured', minute(latest.event)], ['Arrived', minute(latest.arrival)], ['Latest result', results.length ? `${results.at(-1).mean.toFixed(1)} m` : 'none yet']]}>
      {latest.inside && !latest.kept ? `This reading belongs to the window, but ${allowed ? `the watermark has passed 10:10 by ${allowed} min or more` : 'the watermark has already passed 10:10'}. It is left out, and the result stays as it was.`
        : latest.late ? 'A late reading for a closed window. It is still accepted, so a corrected result goes out.'
          : !latest.inside ? watermark >= 10 ? 'This reading was measured after 10:10 and belongs to a later window. It moves the watermark on.' : 'This reading belongs to a later window. The watermark has not reached 10:10, so this window stays open.'
            : 'This reading was measured inside the window. It is stored until the watermark reaches 10:10.'}
    </Outcome>
  </LaneLab>;
}
