import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Arrow, c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Cell, Lines, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { sensorPipeline } from './models.js';

const stageNames = { received: 'Received', validated: 'Validated', joined: 'Joined', release: 'Release' };
const lanes = [['accepted', 'accepted', tone.reading], ['replay', 'replay', tone.limit], ['quarantined', 'quarantine', tone.stop]];
const rowHeight = 42;

const sequenceText = sequence => typeof sequence === 'string' ? `“${sequence}”` : sequence;
const valueText = ({ value, unit }) => value === null ? 'no value' : value + ' ' + unit;

function Slips({ width, records, sorted }) {
  const left = 26;
  const lane = (width - left - 4) / 3;
  return <>
    {sorted ? lanes.map(([id, name, colour], index) => <Label key={id} x={left + (index + 0.5) * lane} y={18} size={13} weight={700} tone={colour}>{name}</Label>)
      : <Label x={left} y={18} anchor="start" size={13} weight={700}>station, sequence, value as sent</Label>}
    {records.map(record => {
      const y = 30 + (record.attempt - 1) * rowHeight;
      const column = lanes.findIndex(([id]) => id === record.status);
      const second = record.status === 'accepted' ? record.kelvins + ' K' : record.status === 'replay' ? 'again' : record.key ? 'no value' : 'text';
      return <g key={record.attempt}>
        <Label x={10} y={y + 23} size={13} mono tone={c.muted}>{record.attempt}</Label>
        <line x1={left} x2={width - 4} y1={y + 18} y2={y + 18} stroke={c.grid} strokeDasharray="2 4" />
        {sorted ? <>
          <Cell x={left + column * lane + 4} y={y} w={lane - 8} h={36} tone={lanes[column][2]} strong={column === 0} />
          <Lines x={left + (column + 0.5) * lane} y={y + 15} gap={15} halo="none" lines={[record.key ?? `A ${sequenceText(record.sequence)}`, second]} />
        </> : <Cell x={left} y={y} w={Math.min(230, width - left - 4)} h={36} tone={tone.source}>{`${record.station} · ${sequenceText(record.sequence)} · ${valueText(record)}`}</Cell>}
      </g>;
    })}
  </>;
}

function StationList({ width, y, doubled }) {
  const w = Math.min(70, (width - 100) / 3);
  return <>
    <Label x={4} y={y + 18} anchor="start" size={13} tone={tone.lookup}>station list</Label>
    {['A', 'B', ...(doubled ? ['A'] : [])].map((station, index) => <Cell key={index} x={88 + index * (w + 6)} y={y} w={w} tone={index === 2 ? tone.stop : tone.lookup}>{station}</Cell>)}
  </>;
}

function JoinDrawing({ width, accepted, joined, doubled }) {
  const w = Math.min(130, (width - 56) / 3);
  const middle = (width - w) / 2;
  const right = width - w - 2;
  const stations = ['Station A', 'Station B', ...(doubled ? ['Station A copy'] : [])];
  const factY = index => 48 + index * 62;
  const matchY = index => 48 + index * 62;
  const outY = index => 36 + index * (joined.length > 3 ? 44 : 62) + (joined.length > 3 ? 0 : 12);
  return <>
    {[[2, 'accepted'], [middle, 'station list'], [right, 'joined']].map(([x, name]) => <Label key={name} x={x + w / 2} y={18} size={13} weight={700}>{name}</Label>)}
    {joined.map((row, index) => {
      const fact = accepted.findIndex(({ key }) => key === row.key);
      const match = stations.indexOf(row.match);
      const colour = match === 2 ? tone.stop : tone.reading;
      return <g key={index}>
        <line x1={2 + w} y1={factY(fact) + 17} x2={middle} y2={matchY(match) + 17} stroke={colour} strokeWidth="2" />
        <Arrow x1={middle + w} y1={matchY(match) + 17} x2={right - 2} y2={outY(index) + 17} color={colour} width={1.8} head={6.5} />
        <Cell x={right} y={outY(index)} w={w} h={34} tone={colour} strong>{row.key}</Cell>
      </g>;
    })}
    {accepted.map(({ key }, index) => <Cell key={key} x={2} y={factY(index)} w={w} h={34}>{key}</Cell>)}
    {stations.map((name, index) => <Cell key={name} x={middle} y={matchY(index)} w={w} h={34} tone={index === 2 ? tone.stop : tone.lookup}>{index === 2 ? 'A again' : name.at(-1)}</Cell>)}
  </>;
}

function ReleaseDrawing({ width, accepted, joined, publishable, meanKelvins }) {
  const w = Math.min(58, (width - 24) / 5);
  const row = (y, name, rows) => <>
    <Label x={4} y={y} anchor="start" size={13} weight={700}>{name}</Label>
    {rows.map(({ key }, index) => <Cell key={index} x={4 + index * (w + 4)} y={y + 10} w={w} h={34} tone={index < accepted.length ? tone.reading : tone.stop} strong={index >= accepted.length}>{key}</Cell>)}
  </>;
  const joinedMean = joined.reduce((sum, { kelvins }) => sum + kelvins, 0) / joined.length;
  const sorted = [...joined].sort((a, b) => joined.findIndex(({ key }) => key === a.key && a.match === 'Station A') - joined.findIndex(({ key }) => key === b.key && b.match === 'Station A'));
  const originals = joined.filter(({ match }) => match !== 'Station A copy');
  const extras = sorted.filter(({ match }) => match === 'Station A copy');
  const gateY = 178;
  return <>
    {row(18, `${accepted.length} accepted readings`, accepted)}
    {row(92, `${joined.length} joined rows, mean ${joinedMean} K`, [...originals, ...extras])}
    <line x1="4" x2={width / 2 - 34} y1={gateY} y2={gateY} stroke={tone.lookup} strokeWidth="6" /><line x1={width / 2 + 34} x2={width - 4} y1={gateY} y2={gateY} stroke={tone.lookup} strokeWidth="6" />
    {publishable ? <Arrow x1={width / 2} y1={146} x2={width / 2} y2={204} color={tone.good} width={3} />
      : <><line x1={width / 2 - 34} x2={width / 2 + 34} y1={gateY} y2={gateY} stroke={tone.stop} strokeWidth="6" /><Cross x={width / 2} y={gateY - 18} /></>}
    <Cell x={Math.max(4, width / 2 - 120)} y={208} w={Math.min(240, width - 8)} h={40} tone={publishable ? tone.good : tone.rest} strong={publishable} dash={publishable ? undefined : '5 4'}>{publishable ? `published: mean ${meanKelvins} K` : 'readers keep the last release'}</Cell>
    {publishable && <Tick x={width / 2 + 52} y={gateY - 18} />}
  </>;
}

function explain(stage, { accepted, joined, replayed, quarantined, records, publishable, meanKelvins }) {
  const [before, after] = [accepted.length, joined.length];
  if (stage === 'received') return 'Six deliveries arrived. Nothing has been checked yet.';
  if (stage === 'validated') return `${before} accepted + ${replayed} replay + ${quarantined} quarantined = ${records.length}. Every delivery has exactly one outcome.`;
  if (stage === 'joined') return publishable ? 'Each accepted reading found one station, so three readings are still three rows.' : 'Both readings of A match two entries, so three readings have become five rows.';
  return publishable ? `${after} joined rows for ${before} accepted readings: the gate opens and the mean of ${meanKelvins} K is published.`
    : `${after} joined rows for only ${before} accepted readings: the gate stays closed and readers keep the last release.`;
}

export default function PipelineLab({ stages = Object.keys(stageNames), initialStage = stages[0] }) {
  const [stage, setStage] = useState(initialStage);
  const [doubled, setDoubled] = useState(false);
  const result = sensorPipeline(doubled);
  const { records, accepted, replayed, quarantined, joined, publishable } = result;
  const withJoin = stages.includes('joined');
  const early = stage === 'received' || stage === 'validated';
  const height = early ? 36 + 6 * rowHeight + (withJoin ? 42 : 0) : 256;
  const status = { received: '6 deliveries', validated: `${accepted.length} accepted`, joined: `${joined.length} rows`, release: publishable ? 'Gate open' : 'Gate closed' }[stage];
  const good = early || publishable;
  const known = (from, count) => Object.keys(stageNames).indexOf(stage) < Object.keys(stageNames).indexOf(from) ? '–' : count;
  return <Bench>
    <PlotStage formula={{ received: 'just as they arrived', validated: 'one outcome each', joined: 'one line per match', release: 'same count before and after?' }[stage]}
      status={status} tone={good ? 'success' : 'danger'}>
      <Drawing height={height} maxWidth={560} label={stage === 'received' ? 'Received. Six deliveries, not checked yet.' : `${stageNames[stage]}. ${accepted.length} accepted, ${replayed} replay, ${quarantined} quarantined${early ? '' : `, ${joined.length} joined rows`}.`}>
        {width => <>
          {early && <Slips width={width} records={records} sorted={stage === 'validated'} />}
          {early && withJoin && <StationList width={width} y={42 + 6 * rowHeight} doubled={doubled} />}
          {stage === 'joined' && <JoinDrawing width={width} accepted={accepted} joined={joined} doubled={doubled} />}
          {stage === 'release' && <ReleaseDrawing width={width} {...result} />}
        </>}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Follow the readings">
      <Select name="Pipeline step" value={stage} onChange={setStage} options={stages.map(id => [id, stageNames[id]])} />
      {withJoin && <ChipToggle label="Station A listed twice" checked={doubled} onChange={setDoubled} />}
    </ControlGroup>
    <Result items={[['Received', records.length], ['Accepted', known('validated', accepted.length)], ['Replays', known('validated', replayed)], ['Quarantined', known('validated', quarantined)], ...(withJoin ? [['Joined rows', known('joined', joined.length)]] : [])]}>
      {explain(stage, result)}
    </Result>
    <p className="lab-caption">Delivery 4 repeats delivery 2. Delivery 5 has no temperature. Delivery 6 sent its sequence as the text “2”, so it cannot form a key.</p>
  </Bench>;
}
