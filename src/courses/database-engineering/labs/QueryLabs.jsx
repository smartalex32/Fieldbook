import React, { useState } from 'react';
import { Cell, Grid, Head, Text, tone } from '../parts.jsx';
import { Arrow, Bench, c, ChipToggle, ControlGroup, Drawing, FigurePlot, Legend, PlotStage, Segmented, Select, Slider, StagePair, whole } from './bench.jsx';
import { explainWork, filterAfterJoin, joinStations, observations, stations, trailingMeans } from './models.js';

const stationY = { A: 66, B: 126, C: 172 };

function MatchDrawing({ cutoff, rows, byId }) {
  return <Drawing height={206} maxWidth={420} label={`Observations that match, ${byId ? 'by station ID alone' : 'by station ID and time'}: ${stations.map(station => `${station} ${(byId ? observations.filter(row => row.station === station).map(({ time }) => time) : rows.find(row => row.station === station)?.times ?? []).join(' and ') || 'none'}`).join('; ')}.`}>
    {width => {
      const right = width - 134;
      return <>
        <Head x={4} y={18}>station</Head>
        <Text x={right + 32} y={18} tone={c.muted}>time</Text><Text x={right + 97} y={18} tone={c.muted}>°C</Text>
        {observations.map((row, index) => {
          const y = 28 + index * 34 + (row.station === 'B' ? 6 : 0);
          const kept = byId || row.time >= cutoff;
          return <g key={index}>
            <path d={`M46 ${stationY[row.station]}L${right - 5} ${y + 13}`} stroke={kept ? tone.good : c.axis} strokeWidth={kept ? 2.6 : 1.4} strokeDasharray={kept ? undefined : '4 4'} />
            <Cell x={right} y={y} w={64} tone={kept ? tone.row : tone.rest} dash={kept ? undefined : '3 3'}>{row.time} s</Cell>
            <Cell x={right + 64} y={y} w={66} tone={kept ? tone.row : tone.rest} dash={kept ? undefined : '3 3'}>{row.temperature ?? 'NULL'}</Cell>
          </g>;
        })}
        {stations.map(station => <Cell key={station} x={6} y={stationY[station] - 14} w={40} h={28} tone={tone.key} strong>{station}</Cell>)}
      </>;
    }}
  </Drawing>;
}

const oneDecimal = mean => mean === null ? 'NULL' : Number(mean.toFixed(1));

function JoinedDrawing({ rows }) {
  return <Drawing height={206} maxWidth={420} label={rows.map(row => `${row.station}: ${row.rows} joined rows, mean ${oneDecimal(row.mean)}`).join('; ') || 'No rows'}>
    {width => {
      const w = (width - 14) / 4;
      let top = 28;
      return <>
        {['station', 'time', '°C', 'mean'].map((name, index) => <Text key={name} x={4 + w * index + w / 2 + (index === 3 ? 6 : 0)} y={18} tone={c.muted}>{name}</Text>)}
        {rows.map(row => {
          const y = top;
          const lines = row.times.length ? row.times.map(time => [time, observations.find(item => item.station === row.station && item.time === time).temperature]) : [[null, null]];
          top += lines.length * 30 + 8;
          return <g key={row.station}>
            {lines.map(([time, temperature], index) => [row.station, time ?? 'NULL', temperature ?? 'NULL'].map((value, column) => <Cell key={index + '-' + column} x={4 + column * w} y={y + index * 30} w={w} h={30}
              tone={column === 0 ? tone.key : time === null ? tone.rest : tone.row} dash={column > 0 && time === null ? '3 3' : undefined}>{value}</Cell>))}
            <Cell x={10 + 3 * w} y={y} w={w} h={lines.length * 30} tone={tone.good} strong>{oneDecimal(row.mean)}</Cell>
          </g>;
        })}
        {rows.length === 0 && <Text x={width / 2} y={100}>no station has a matching row</Text>}
      </>;
    }}
  </Drawing>;
}

/** Every row of the join by ID, with the rows that WHERE throws away crossed out. */
function FilteredDrawing({ groups, rows }) {
  return <Drawing height={206} maxWidth={420} label={groups.map(({ station, rows: joined }) => `${station}: ${joined.map(({ time, kept }) => `${time === null ? 'placeholder' : time + ' seconds'} ${kept ? 'kept' : 'removed'}`).join(', ')}`).join('; ')}>
    {width => {
      const w = (width - 14) / 4;
      let top = 28;
      return <>
        {['station', 'time', '°C', 'mean'].map((name, index) => <Text key={name} x={4 + w * index + w / 2 + (index === 3 ? 6 : 0)} y={18} tone={c.muted}>{name}</Text>)}
        {groups.map(({ station, rows: joined }) => {
          const y = top;
          top += joined.length * 30 + 8;
          const result = rows.find(row => row.station === station);
          return <g key={station}>
            {joined.map(({ time, temperature, kept }, index) => <g key={index}>
              {[station, time ?? 'NULL', temperature ?? 'NULL'].map((value, column) => <Cell key={column} x={4 + column * w} y={y + index * 30} w={w} h={30} tone={!kept ? tone.stop : column === 0 ? tone.key : tone.row} dash={kept ? undefined : '3 3'}>{value}</Cell>)}
              {!kept && <path d={`M8 ${y + index * 30 + 15}H${3 * w}`} stroke={tone.stop} strokeWidth="2" strokeOpacity=".75" />}
            </g>)}
            {result && <Cell x={10 + 3 * w} y={y} w={w} h={joined.length * 30} tone={tone.good} strong>{oneDecimal(result.mean)}</Cell>}
          </g>;
        })}
      </>;
    }}
  </Drawing>;
}

const names = list => list.length > 1 ? `${list.slice(0, -1).join(', ')} and ${list.at(-1)}` : list[0];
/** Why WHERE left a station without a row. A real reading can be too early. Only a missing one gives a placeholder. */
function removalReason(groups) {
  const early = groups.filter(({ removed }) => removed === 'early').map(({ station }) => station);
  const empty = groups.filter(({ removed }) => removed === 'placeholder').map(({ station }) => station);
  return `${early.length ? ` Every reading of ${names(early)} is too early for WHERE.` : ''}${empty.length ? ` ${names(empty)} had only a placeholder, and WHERE removed it because its time is NULL.` : ''}`;
}

export function JoinLab() {
  const [join, setJoin] = useState('inner');
  const [cutoff, setCutoff] = useState('120');
  const [place, setPlace] = useState('on');
  const later = join === 'left' && place === 'where';
  const rows = joinStations(join, Number(cutoff), later);
  const groups = filterAfterJoin(Number(cutoff));
  const absent = stations.filter(station => !rows.some(row => row.station === station));
  const empty = rows.filter(row => row.times.length === 0).map(row => row.station);
  return <Bench caption={`Three stations and their four stored observations. ${later ? "A crossed-out row was removed by WHERE. C's row is the placeholder that the left join supplied. B's NULL is a reading that arrived without a temperature." : 'A dashed NULL is a placeholder that the left join supplies. A solid NULL is a reading that arrived without a temperature.'}`}
    items={[[later ? 'Rows after WHERE' : 'Joined rows', rows.reduce((sum, row) => sum + row.rows, 0)], [later ? 'Observations left' : 'Matched observations', rows.reduce((sum, row) => sum + row.times.length, 0)], ['Reported temperatures', rows.reduce((sum, row) => sum + row.measurements, 0)]]}
    result={absent.length ? `${names(absent)} ${absent.length > 1 ? 'have' : 'has'} no row in the result, so a dashboard built on it would not show ${absent.length > 1 ? 'those stations' : 'that station'}.${later ? removalReason(groups) : ''}`
      : empty.length ? `Every station is listed. ${names(empty)} ${empty.length > 1 ? 'have' : 'has'} a placeholder row instead of an observation.` : 'Every station has at least one matching observation.'}>
    <StagePair>
      <PlotStage formula="1. Find matches" status={later ? 'by ID only' : `ID, from ${cutoff} s`}><MatchDrawing cutoff={Number(cutoff)} rows={rows} byId={later} /></PlotStage>
      <PlotStage formula={later ? '2. WHERE, then the mean' : '2. Joined rows, then the mean'} status={`${rows.length} of 3 stations`} tone={rows.length === 3 ? 'success' : 'signal'}>{later ? <FilteredDrawing groups={groups} rows={rows} /> : <JoinedDrawing rows={rows} />}</PlotStage>
    </StagePair>
    <Legend items={[['Match', tone.good], later ? ['Removed by WHERE', tone.stop, 'dashed'] : ['Too early', c.axis, 'dashed'], ['Station key', tone.key, 'band'], ['Observation', tone.row, 'band']]} />
    <ControlGroup title="The query">
      <Select name="Join type" value={join} onChange={setJoin} options={[['inner', 'Inner'], ['left', 'Left']]} />
      <Select name="Earliest event time" value={cutoff} onChange={setCutoff} options={[['0', '0 s'], ['120', '120 s'], ['181', '181 s'], ['481', '481 s']]} />
      {join === 'left' && <Segmented label="Time test in" value={place} onChange={setPlace} options={[['on', 'ON'], ['where', 'WHERE']]} />}
    </ControlGroup>
  </Bench>;
}

export function WindowLab() {
  const [lastAt, setLastAt] = useState(480);
  const [frame, setFrame] = useState('seconds');
  const [span, setSpan] = useState(300);
  const rows = trailingMeans({ lastAt, frame, span });
  const current = rows[2];
  const count = current.used.length;
  return <Bench caption="Station A has readings at 60 s and 180 s, and you move the third. A reading exactly on the edge of the time frame still counts."
    items={[['Mean beside the last row', current.mean.toFixed(1) + ' °C'], ['Readings in the frame', count], ['Time they cover', current.time - Math.min(...current.used) + ' s']]}
    result={frame === 'rows' ? `The frame always takes two rows. Here they lie ${lastAt - 180} s apart${lastAt - 180 > 300 ? ', so this is not a five-minute average' : ''}.`
      : count === 1 ? 'No earlier reading is inside the frame, so the mean is the last reading itself.' : `${count} readings fall between second ${Math.max(0, lastAt - span)} and second ${lastAt}.`}>
    <PlotStage formula="AVG(temperature) OVER (…)" status={current.mean.toFixed(1) + ' °C'}>
      <Drawing height={256} label={`Readings at ${rows.map(row => row.time).join(', ')} seconds. The frame holds ${current.used.join(', ')}. Mean ${current.mean.toFixed(1)} degrees.`}>
        {width => <FigurePlot x={44} y={42} w={width - 66} h={156} xDomain={[0, 660]} yDomain={[0, 24]} xTicks={[0, 180, 360, 540]} yTicks={[0, 10, 20]} xLabel="Observed at (s)" yLabel="Temperature (°C)">{(px, py) => {
          const left = px(Math.max(0, current.from));
          return <>
            <rect x={left} y={py(24)} width={px(lastAt) - left} height={py(0) - py(24)} fill={tone.limit} fillOpacity=".16" stroke={tone.limit} strokeWidth="1.6" strokeDasharray="5 3" />
            <line x1={left} x2={px(lastAt)} y1={py(current.mean)} y2={py(current.mean)} stroke={tone.good} strokeWidth="3" />
            {rows.map(row => {
              const used = current.used.includes(row.time);
              return <g key={row.temperature}><circle cx={px(row.time)} cy={py(row.temperature)} r="7" fill={used ? tone.row : c.plot} stroke={used ? tone.row : tone.rest} strokeWidth="2.4" />
                <Text x={px(row.time) + (row === current ? 12 : 0)} y={py(row.temperature) + (row === current ? 4 : 24)} anchor={row === current ? 'start' : 'middle'}>{row.temperature}</Text></g>;
            })}
          </>;
        }}</FigurePlot>}
      </Drawing>
    </PlotStage>
    <Legend items={[['In the frame', tone.row, 'dot'], ['Outside', tone.rest, 'open'], ['Frame', tone.limit, 'band'], ['Mean', tone.good]]} />
    <ControlGroup title="Frame for the last row">
      <Segmented label="Count by" value={frame} onChange={setFrame} options={[['seconds', 'Time (RANGE)'], ['rows', 'Two rows (ROWS)']]} />
      {frame === 'seconds' && <Slider name="Length of the frame" min={60} max={480} step={60} value={span} format={value => value + ' s'} onChange={setSpan} />}
      <Slider name="Third reading at" min={240} max={600} value={lastAt} format={value => value + ' s'} onChange={setLastAt} />
    </ControlGroup>
  </Bench>;
}

function PagesDrawing({ share, matches }) {
  return <Drawing height={width => 34 + Math.ceil(100 / (width < 420 ? 20 : 25)) * 34} maxWidth={420} label={`${Math.round(share * 10000)} of 10,000 table pages are read at most.`}>
    {width => {
      const columns = width < 420 ? 20 : 25;
      const w = (width - 8) / columns;
      return <>
        <Text x={4} y={18} anchor="start">10,000 pages, 100 to a block</Text>
        {Array.from({ length: 100 }, (_, index) => {
          const [x, y] = [4 + index % columns * w, 28 + Math.floor(index / columns) * 34];
          const h = 28 * share;
          return <g key={index}><rect x={x + 1} y={y} width={w - 2} height="28" fill={c.plot} stroke={c.axis} strokeWidth="1" />
            <rect x={x + 1} y={y + 28 - Math.max(matches ? 1.4 : 0, h)} width={w - 2} height={Math.max(matches ? 1.4 : 0, h)} fill={tone.row} fillOpacity=".75" /></g>;
        })}
      </>;
    }}
  </Drawing>;
}

function CostDrawing({ plan }) {
  const highest = 42000;
  return <Drawing height={204} maxWidth={420} label={`Estimated cost of reading the table ${whole(plan.scanCost)}, of using the index ${plan.indexCost === null ? 'not available' : whole(plan.indexCost)}. The planner picks ${plan.scan}.`}>
    {width => {
      const w = value => Math.max(2, value * (width - 12) / highest);
      const index = plan.scan === 'Index Scan';
      return <>
        <Cell x={width / 2 - 62} y={8} w={124} h={30} tone={tone.good}>Aggregate</Cell>
        <Arrow x1={width / 2} y1={68} x2={width / 2} y2={41} color={tone.row} width={2.4} />
        <Text x={width / 2 + 10} y={60} anchor="start">{whole(plan.actualRows)} rows</Text>
        <Cell x={width / 2 - 62} y={70} w={124} h={30} tone={tone.row} strong>{plan.scan}</Cell>
        {[['Read the table', plan.scanCost, !index, 122], ['Use the index', plan.indexCost, index, 166]].map(([name, cost, chosen, y]) => <g key={name}>
          <Text x={6} y={y} anchor="start" weight={chosen ? 700 : 550}>{name}: {cost === null ? 'not possible' : whole(cost)}{chosen ? ', chosen' : ''}</Text>
          {cost !== null && <rect x={6} y={y + 6} width={w(cost)} height="14" fill={chosen ? tone.good : tone.rest} fillOpacity={chosen ? 0.5 : 0.2} stroke={chosen ? tone.good : tone.rest} strokeWidth="1.6" />}
        </g>)}
      </>;
    }}
  </Drawing>;
}

export function PlanLab() {
  const [indexed, setIndexed] = useState(true);
  const [range, setRange] = useState(false);
  const [broad, setBroad] = useState(false);
  const [stale, setStale] = useState(false);
  const plan = explainWork({ indexed, range, broad, stale });
  const index = plan.scan === 'Index Scan';
  const pages = index ? Math.min(plan.actualRows, plan.scanCost) : plan.scanCost;
  return <Bench caption="One million rows, 100 to a page. Reading the table costs one unit per page. An index costs three units plus four for each page the planner expects to visit, up to the whole table. Outdated statistics assume 10,000 matches. Real planners also know paths that this model leaves out, such as a bitmap scan."
    items={[['Rows expected', whole(plan.estimatedRows)], ['Rows found', whole(plan.actualRows)], ['Rows inspected', whole(plan.candidates)]]}
    result={index ? 'The index leads straight to the matching rows. They may be spread over as many as 200 pages.'
      : !indexed ? 'Without an index there is only one way to find the rows: read them all.'
        : !range ? 'The query computes a value from the time, and the index stores plain times. Its order is no help, so every row is inspected.'
          : stale ? `The planner expects ${whole(plan.estimatedRows)} matches${broad ? '' : ', although there are only 200'}. For that many, reading the table looks cheaper.`
            : 'So many rows match that jumping to them one by one would cost more than reading the table once.'}>
    <StagePair>
      <PlotStage formula="Plan and estimated cost" status={plan.scan} tone={index ? 'success' : 'signal'}><CostDrawing plan={plan} /></PlotStage>
      <PlotStage formula="Pages of the table read" status={`${index ? 'up to ' : ''}${whole(pages)}`}><PagesDrawing share={pages / plan.scanCost} matches /></PlotStage>
    </StagePair>
    <ControlGroup title="The query">
      <Select name="Predicate shape" value={range ? 'range' : 'expression'} onChange={value => setRange(value === 'range')} options={[['expression', 'Computed from the time'], ['range', 'Direct range of times']]} />
      <ChipToggle label="Broad match" checked={broad} onChange={setBroad} />
    </ControlGroup>
    <ControlGroup title="What the database has">
      <ChipToggle label="B-tree available" checked={indexed} onChange={setIndexed} />
      <ChipToggle label="Outdated statistics" checked={stale} onChange={setStale} />
    </ControlGroup>
  </Bench>;
}
