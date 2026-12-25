import React, { useState } from 'react';
import { Bottle } from '../figures/parts.jsx';
import { Arrow, c, ControlGroup, Drawing, EvidenceTable, Mark, Note, PlotStage, ProjectLab, Select, Slider, station, Status, tone } from './parts.jsx';
import { replayBuild, replaySteps, stationSamples } from './models.js';

/** The two samples travel from left to right in the order they were asked for. */
function Route({ width, rows, entry, samples }) {
  const [source, parser, shelf, report] = [width * 0.09, width * 0.28, width * 0.58, width * 0.9];
  const w = Math.min(120, width * 0.32);
  const lanes = [78, 178];
  if (!entry.parser) return <><Note x={source} y={18}>sample</Note><Note x={width * 0.55} y={18}>source record C14</Note>{samples.map(({ station: name, value }, index) => <g key={name}><Bottle x={source + 6} y={lanes[index] - 34} name={name} value={value} /><Arrow x1={source + 34} y1={lanes[index]} x2={width * 0.36} y2={lanes[index]} /><Mark x={width * 0.4} y={lanes[index] + 5} anchor="start">{`${name} was accepted: ${value}`}</Mark><Status x={width - 20} y={lanes[index]} is="yes" /></g>)}</>;
  const keys = [...new Set(rows.map(row => row.key))];
  return <><Note x={source} y={18}>sample</Note><Note x={parser} y={18}>{entry.parser}</Note><Note x={shelf} y={18}>{`shelf, ${entry.key}`}</Note><Note x={report} y={18}>report</Note>
    {rows.map(({ station: name, input, output, hit }, index) => { const y = lanes[index]; const wrong = output !== input; const slot = keys.length === 1 ? 128 : y; const shift = keys.length === 1 ? (index ? 12 : -12) : 0; return <g key={name}>
      <Bottle x={source} y={y - 32} name={name} /><Mark x={parser} y={y + 5} mono color={station[name]}>{input}</Mark><Arrow x1={source + 20} y1={y} x2={parser - 13} y2={y} color={station[name]} />
      {hit ? <Mark x={parser} y={y + 30} color={tone.fault}>not used</Mark> : <Arrow x1={parser + 13} y1={y} x2={shelf - w / 2 - 4} y2={slot + shift} color={station[name]} width={2.6} />}
      <Arrow x1={shelf + w / 2 + 3} y1={slot + shift} x2={report - 22} y2={y} color={wrong ? tone.fault : station[name]} width={2.6} />
      <Mark x={report} y={y - 14} color={station[name]} weight={700}>{name}</Mark><Mark x={report} y={y + 6} mono color={wrong ? tone.fault : c.ink} weight={750}>{output}</Mark><Status x={report} y={y + 26} is={wrong ? 'no' : 'yes'} r={9} /></g>; })}
    {keys.map((key, index) => { const row = rows.find(item => item.key === key && !item.hit); const y = keys.length === 1 ? 128 : lanes[index]; const color = station[row.source]; return <g key={key}><rect x={shelf - w / 2} y={y - 26} width={w} height="52" rx="3" fill={c.plot} /><rect x={shelf - w / 2} y={y - 26} width={w} height="52" rx="3" fill={color} fillOpacity=".16" stroke={color} strokeWidth="2.2" /><Note x={shelf} y={y - 8} halo="none">{entry.key === 'K2' ? `17 Jan, ${row.station}` : '17 Jan'}</Note><Mark x={shelf} y={y + 14} mono halo="none">{row.output}</Mark></g>; })}</>;
}

export default function ReplayLab() {
  const [step, setStep] = useState(1);
  const [order, setOrder] = useState('a');
  const entry = replaySteps[step - 1];
  const samples = order === 'b' ? stationSamples.toReversed() : stationSamples;
  const rows = entry.parser ? replayBuild(samples, entry) : [];
  const reverseCombined = step === 1 && order === 'b';
  const prediction = reverseCombined ? 'The day-only key predicts both displayed values will now be 31.' : entry.prediction;
  const finding = reverseCombined ? 'The order switch moves the wrong value to A. Its hit returns the payload filled by B.' : entry.finding;
  const wrong = rows.find(row => row.output !== row.input);
  const result = !entry.parser ? 'Both samples were accepted. A missing sample is not the explanation.'
    : wrong ? `${rows[0].station} went first and filled the only slot. ${wrong.station} then took ${wrong.output} from it instead of ${wrong.input}.`
      : 'Each station has its own slot, so each row gets its own value.';
  return <div className="rca-lab"><ProjectLab result={result}
    items={entry.parser ? rows.map(({ station: name, output }) => [`Station ${name} output`, output + ' µg/L']) : samples.map(({ station: name, value }) => [`Station ${name} accepted`, value + ' µg/L'])}
    caption="The shelf is the cache. It is empty (cold) before every run. Label K1 is the date alone. Label K2 is the date and the station. P3 and P4 are two versions of the parser, the part that turns text into a number.">
    <PlotStage formula={order === 'a' ? 'A is asked for first' : 'B is asked for first'} status={!entry.parser ? '2 of 2 present' : wrong ? `${wrong.station} is wrong` : 'both are right'} tone={wrong ? 'warning' : 'primary'}>
      <Drawing height={226} maxWidth={620} label={entry.parser ? rows.map(row => `Station ${row.station} sent ${row.input} and the report shows ${row.output}, from the slot filled by ${row.source}.`).join(' ') : 'Samples 23 from A and 31 from B were both accepted.'}>{width => <Route {...{ width, rows, entry, samples }} />}</Drawing>
    </PlotStage>
    <dl className="rca-inference">
      <div><dt>Evidence ID</dt><dd>{entry.id}{entry.parser && ` · ${entry.parser} · ${entry.key} · cold cache`}</dd></div>
      <div><dt>Prediction</dt><dd>{prediction}</dd></div>
      <div><dt>Finding</dt><dd>{finding}</dd></div>
    </dl>
    <ControlGroup title="Choose a run">
      <Slider name="Replay stage" min={1} max={replaySteps.length} value={step} onChange={setStep} format={value => `${value} · ${replaySteps[value - 1].id}, ${replaySteps[value - 1].title}`} />
      <Select name="Station sequence" value={order} options={[['a', 'A then B'], ['b', 'B then A']]} onChange={setOrder} />
    </ControlGroup>
  </ProjectLab>
  {entry.parser
    ? <EvidenceTable title="Inspect the lookup trace" columns={['Station', 'Source ID', 'Raw text', 'Parsed (µg/L)', 'Key', 'Lookup', 'Output (µg/L)', 'Payload station']}
      rows={rows.map(({ station: name, record, raw, input, key, hit, output, source }) => [name, record, raw, input, key, hit ? 'Hit' : 'Fill', output, source])} />
    : <EvidenceTable title="Inspect the source inventory" columns={['Station', 'Date', 'Accepted value (µg/L)', 'Source ID']}
      rows={samples.map(({ station: name, date, value, id }) => [name, date, value, id])} />}
  </div>;
}
