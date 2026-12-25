import React, { useState } from 'react';
import { Cell, Text, tone } from '../parts.jsx';
import { Bench, c, ChipToggle, ControlGroup, Cross, Drawing, Legend, PlotStage, Select, Slider, StagePair, Tick, whole } from './bench.jsx';
import { blockRangeReasons, blockRanges, indexWork, sortedRuns, versionPages } from './models.js';

function TreeDrawing({ model }) {
  const { levels, leafReads } = model;
  return <Drawing height={24 + levels.length * 58} maxWidth={420} label={`Tree with ${levels.length} levels: ${levels.map(whole).join(', ')} pages. The lookup reads ${model.treeVisits}.`}>
    {width => {
      const middle = width / 2;
      const w = Math.min(30, (width - 30) / 7 - 5);
      return levels.map((count, level) => {
        const y = 24 + level * 58;
        const leaf = level === levels.length - 1;
        const shown = Math.min(count, leaf ? 7 : 5);
        const left = middle - shown * (w + 5) / 2 + 2.5;
        const at = Math.floor(shown / 2);
        const cx = index => left + index * (w + 5) + w / 2;
        return <g key={level}>
          {level > 0 && Array.from({ length: shown }, (_, index) => <path key={index} d={`M${middle} ${y - 32}L${cx(index)} ${y}`} stroke={index >= at && index < at + (leaf ? leafReads : 1) ? tone.good : c.axis} strokeWidth={index >= at && index < at + (leaf ? leafReads : 1) ? 2.8 : 1.2} />)}
          {Array.from({ length: shown }, (_, index) => {
            const read = index >= at && index < at + (leaf ? leafReads : 1);
            return <Cell key={index} x={cx(index) - w / 2} y={y} w={w} h={26} tone={read ? tone.good : leaf ? tone.row : tone.key} strong={read} />;
          })}
          {count > shown && <><Text x={cx(0) - w / 2 - 10} y={y + 18}>…</Text><Text x={cx(shown - 1) + w / 2 + 10} y={y + 18}>…</Text></>}
          <Text x={4} y={y - 8} anchor="start" tone={c.muted}>{level === 0 ? leaf ? 'root = leaf' : 'root' : leaf ? `${whole(count)} leaves` : whole(count)}</Text>
        </g>;
      });
    }}
  </Drawing>;
}

function RunsDrawing({ range }) {
  return <Drawing height={204} maxWidth={420} label="Four sorted runs. The wanted keys lie inside the span of every run, so all four are candidates.">
    {width => {
      const x = share => 62 + share * (width - 72);
      const [from, to] = range ? [0.47, 0.55] : [0.5, 0.5];
      return <>
        <Text x={x((from + to) / 2)} y={18} tone={tone.limit}>{range ? '400 keys' : 'one key'}</Text>
        {sortedRuns.map((run, index) => {
          const y = 34 + index * 38;
          return <g key={run.name}><Text x={56} y={y + 17} anchor="end">{run.name}</Text>
            <rect x={x(run.from)} y={y} width={x(run.to) - x(run.from)} height="24" rx="3" fill={tone.good} fillOpacity=".2" stroke={tone.good} strokeWidth="2" /></g>;
        })}
        <rect x={x(from) - 1.5} y={26} width={x(to) - x(from) + 3} height={154} fill={tone.limit} fillOpacity={range ? 0.3 : 1} stroke={tone.limit} strokeWidth="1" />
        <Text x={x(0.5)} y={198} tone={c.muted}>keys in order, small to large</Text>
      </>;
    }}
  </Drawing>;
}

// Station keys in the order of their buckets. The teaching hash is the letter's place in the alphabet times 3, modulo 5.
const buckets = Array.from({ length: 5 }, (_, bucket) => ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'].filter((_, index) => (index + 1) * 3 % 5 === bucket));
function HashDrawing({ range }) {
  return <Drawing height={204} maxWidth={420} label={range ? 'Keys B to E lie in four different buckets with no order between them.' : 'Key C leads to a single bucket.'}>
    {width => {
      const w = (width - 12) / 5;
      const wanted = range ? ['B', 'C', 'D', 'E'] : ['C'];
      return <>
        <Text x={width / 2} y={20} tone={tone.limit}>{range ? 'wanted: B to E, in order' : 'wanted: C'}</Text>
        {buckets.map((keys, bucket) => {
          const x = 6 + bucket * w;
          const hit = keys.some(key => wanted.includes(key));
          return <g key={bucket}>
            {hit && <path d={`M${width / 2} 28L${x + w / 2} 62`} stroke={range ? tone.stop : tone.good} strokeWidth="2.4" strokeDasharray={range ? '4 3' : undefined} />}
            <rect x={x + 3} y={64} width={w - 6} height="84" rx="4" fill={c.plot} stroke={hit ? range ? tone.stop : tone.good : c.axis} strokeWidth={hit ? 2.2 : 1.4} />
            {keys.map((key, index) => <Cell key={key} x={x + 9} y={72 + index * 36} w={w - 18} h={30} tone={wanted.includes(key) ? tone.good : tone.key} strong={wanted.includes(key)}>{key}</Cell>)}
            <Text x={x + w / 2} y={166} tone={c.muted}>{bucket}</Text>
          </g>;
        })}
        <Text x={width / 2} y={192} tone={range ? tone.stop : c.muted}>{range ? 'neighbours are scattered' : 'five buckets'}</Text>
      </>;
    }}
  </Drawing>;
}

export function IndexLab({ initialQuery = 'equality', compare = 'runs' }) {
  const [rows, setRows] = useState('1000');
  const [query, setQuery] = useState(initialQuery);
  const model = indexWork(Number(rows), query);
  const range = query === 'range';
  const hash = compare === 'hash';
  return <Bench caption={`A leaf holds 200 entries and an upper page points to at most 100 others. All pages are full, and the range starts at the first entry of a leaf. ${hash ? 'The bucket numbers come from a small teaching hash.' : 'The four runs are an example with overlapping key spans.'} Page reads and ${hash ? 'buckets' : 'runs to check'} are different kinds of work, so do not compare their numbers as times.`}
    items={[['Tree pages read', model.treeVisits], ['Leaves among them', model.leafReads], hash ? ['Hash index can help', model.hashEligible ? 'Yes' : 'No'] : ['Runs to check', model.runCandidates]]}
    result={hash ? range ? 'The tree walks along neighbouring leaves. The hash has scattered neighbouring keys, so it cannot find a range.' : 'Both can find one key. The hash goes to a single bucket, and the tree reads one page per level.'
      : `${rows === '1000' ? 'Two levels are enough for 1,000 rows.' : `The index is ${rows === '1000000' ? 'a thousand' : 'a hundred thousand'} times larger than at 1,000 rows, yet the path is only ${model.levels.length - 2} level${model.levels.length > 3 ? 's' : ''} longer.`} The runs ${range ? 'each supply a part of the range, which has to be merged' : 'may each hold a different version of the key, and the newest one counts'}.`}>
    <StagePair>
      <PlotStage formula="B+ tree" status={`${model.treeVisits} pages read`} tone="success"><TreeDrawing model={model} /></PlotStage>
      {hash ? <PlotStage formula="Hash index" status={range ? 'cannot answer' : '1 bucket'} tone={range ? 'danger' : 'success'}><HashDrawing range={range} /></PlotStage>
        : <PlotStage formula="Sorted runs" status="4 runs to check"><RunsDrawing range={range} /></PlotStage>}
    </StagePair>
    <Legend items={[['Read', tone.good, 'band'], ['Upper page', tone.key, 'band'], ['Leaf', tone.row, 'band'], ['Wanted keys', tone.limit]]} />
    <ControlGroup title="The lookup">
      <Select name="Indexed rows" value={rows} onChange={setRows} options={[['1000', '1,000'], ['1000000', '1,000,000'], ['100000000', '100,000,000']]} />
      <Select name="Looking for" value={query} onChange={setQuery} options={[['equality', 'One key'], ['range', 'Range of 400 keys']]} />
    </ControlGroup>
  </Bench>;
}

const slotLook = {
  live: { tone: tone.good, strong: true }, read: { tone: tone.limit, strong: true }, held: { tone: tone.limit }, dead: { tone: tone.stop }, free: { tone: tone.rest, dash: '3 3' },
};

export function VacuumLab() {
  const [minutes, setMinutes] = useState(6);
  const [report, setReport] = useState(true);
  const [vacuum, setVacuum] = useState(true);
  const state = versionPages({ minutes, reportFrom: report ? 2 : null, vacuum });
  const open = report && minutes >= 2;
  const old = state.read + state.held + state.dead;
  return <Bench caption="Three stations with one current row each, and every row is replaced once a minute. A page holds six versions. Vacuum runs before each round of updates. Real tables have far larger pages, and their vacuum starts by its own rules."
    items={[['Current rows', state.live], ['Old versions stored', old], ['Pages in use', state.pages.length]]}
    result={old === 0 ? 'Every row still has its first version, so there is nothing to remove yet.'
      : open && vacuum && minutes > 2 ? `The report opened its snapshot at minute 2, so vacuum has to keep every version replaced since then. ${state.pages.length === 1 ? 'The table still fits on one page, but it will grow with every round.' : `The table still answers with three rows and already fills ${state.pages.length} pages.`}`
      : open ? `The snapshot of the report can still see the versions from minute 2${vacuum ? '' : ', and without vacuum nothing older is removed either'}.`
        : vacuum ? 'Nobody needs the old versions, so vacuum frees their places and the next round reuses them.' : 'Nobody needs the old versions, yet nothing removes them. The table grows with every round.'}>
    <PlotStage formula="Pages of the dashboard table" status={`${state.pages.length} page${state.pages.length > 1 ? 's' : ''} for 3 rows`} tone={state.pages.length > 2 ? 'danger' : 'success'}>
      <Drawing height={width => 34 + Math.ceil(7 / (width < 480 ? 4 : 7)) * 136} maxWidth={660} label={`${state.live} current versions, ${state.read} read by the report, ${state.held} held back, ${state.dead} removable and ${state.free} free places.`}>
        {width => {
          const columns = width < 480 ? 4 : 7;
          const w = (width - 8) / columns;
          return <><Text x={4} y={18} anchor="start">after {minutes} minute{minutes === 1 ? '' : 's'}{open ? ', report from 2' : ''}</Text>
            {state.pages.map((slots, page) => {
              const [x, y] = [4 + page % columns * w, 28 + Math.floor(page / columns) * 136];
              return <g key={page}><rect x={x + 2} y={y} width={w - 6} height="126" rx="4" fill={c.plot} stroke={c.axis} strokeWidth="1.6" />
                {slots.map((slot, index) => <Cell key={index} x={x + 6} y={y + 4 + index * 20} w={w - 14} h={17} {...slotLook[slot.state]}>{slot.state === 'free' ? '' : `${slot.station} ${slot.born}`}</Cell>)}</g>;
            })}</>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Current', tone.good, 'band'], ...(open ? [['Kept because of the report', tone.limit, 'band']] : []), ['Can be removed', tone.stop, 'band'], ['Free place', tone.rest, 'dashed']]} />
    <ControlGroup title="What happens to the table">
      <Slider name="Minutes of updates" min={0} max={12} value={minutes} onChange={setMinutes} />
      <ChipToggle label="Long report from minute 2" checked={report} onChange={setReport} />
      <ChipToggle label="Vacuum every minute" checked={vacuum} onChange={setVacuum} />
    </ControlGroup>
    <p className="lab-caption">A 4 is the version of station A written at minute 4.</p>
  </Bench>;
}

export function BlockRangeLab() {
  const [late, setLate] = useState(0);
  const [from, setFrom] = useState(125);
  const ranges = blockRanges({ late, from });
  const read = ranges.filter(range => range.read);
  const matches = ranges.reduce((sum, range) => sum + range.matches, 0);
  const reasons = blockRangeReasons({ late, from });
  const wasted = reasons.wasted.length;
  return <Bench caption="Each row of the picture is one group of neighbouring pages with 120 rows, one per second. The index stores only the first and last time of the group. An old row that arrives late is stored among the newest rows."
    items={[['Groups read', `${read.length} of 6`], ['Rows inspected', whole(read.reduce((sum, range) => sum + 120 + (range.old === null ? 0 : 1), 0))], ['Rows that match', matches]]}
    result={wasted ? `${wasted === 1 ? 'One group is' : wasted + ' groups are'} read without a single match. A late row has stretched ${wasted === 1 ? 'its' : 'their'} stored span over the wanted time.` : read.length === 1 ? 'One group overlaps the wanted time. The other five are skipped without opening them.' : `${reasons.own.length > 1 ? 'The wanted time crosses from one group into the next, so both are read.' : ''}${reasons.late.map(({ range }) => `${reasons.own.length > 1 ? ' ' : ''}Group ${range + 1} is read too, because one late row from this time is stored there.`).join(' ')}`}>
    <PlotStage formula={`wanted: ${from} to ${from + 14} s`} status={`${read.length} of 6 groups read`} tone={wasted ? 'signal' : 'success'}>
      <Drawing height={268} label={ranges.map(range => `Group ${range.range + 1}: ${range.min} to ${range.max} seconds, ${range.read ? 'read' : 'skipped'}`).join('. ')}>
        {width => {
          const x = seconds => 30 + seconds * (width - 60) / 720;
          return <>
            <rect x={x(from)} y={8} width={x(from + 15) - x(from)} height="222" fill={tone.limit} fillOpacity=".3" stroke={tone.limit} strokeWidth="1.4" />
            {ranges.map(range => {
              const y = 16 + range.range * 36;
              return <g key={range.range}><Text x={16} y={y + 17} weight={700}>{range.range + 1}</Text>
                <rect x={x(range.min)} y={y} width={x(range.max + 1) - x(range.min)} height="24" rx="3" fill={range.read ? tone.row : tone.rest} fillOpacity={range.read ? 0.16 : 0.06} stroke={range.read ? tone.row : tone.rest} strokeWidth="1.6" strokeDasharray={range.read ? undefined : '4 3'} />
                <rect x={x(range.own)} y={y + 3} width={x(range.own + 120) - x(range.own)} height="18" fill={range.read ? tone.row : tone.rest} fillOpacity={range.read ? 0.5 : 0.25} />
                {range.old !== null && <rect x={x(range.old) - 2.5} y={y + 1} width="5" height="22" fill={tone.change} />}
                {range.read && (range.matches ? <Tick x={width - 14} y={y + 12} /> : <Cross x={width - 14} y={y + 12} size={5} />)}
              </g>;
            })}
            {[0, 240, 480, 720].map(seconds => <Text key={seconds} x={x(seconds)} y={248} tone={c.muted}>{seconds}</Text>)}
            <Text x={x(360)} y={264} tone={c.muted}>observed at (s)</Text>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Stored rows', tone.row, 'band'], ['Skipped group', tone.rest, 'dashed'], ['Late row', tone.change], ['Wanted time', tone.limit, 'band']]} />
    <ControlGroup title="Rows and question">
      <Slider name="Late rows" min={0} max={5} value={late} onChange={setLate} />
      <Slider name="Wanted time starts at" min={0} max={705} step={5} value={from} format={value => value + ' s'} onChange={setFrom} />
    </ControlGroup>
  </Bench>;
}
