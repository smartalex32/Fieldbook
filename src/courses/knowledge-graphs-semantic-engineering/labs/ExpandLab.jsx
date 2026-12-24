import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Note, tone } from '../parts.jsx';
import { Bench, plural, Result } from './bench.jsx';
import { expansionWork } from './query-models.js';

const records = 40;
const target = 27;

function TreeDrawing({ pumps, tests, reports, work, indexed }) {
  const fan = [pumps, tests, reports];
  return <Drawing height={290} maxWidth={620} label={`${work.recordsRead} of ${records} requirements read. Then ${work.levels.join(', ')} links followed.`}>
    {width => {
      const cell = (width - 8) / 20;
      const start = [4 + cell * (target % 20 + 0.5), 44];
      const at = (count, index) => 98 + (width - 102) * (index + 0.5) / count;
      const y = [116, 190, 264];
      return <>
        {Array.from({ length: records }, (_, index) => {
          const read = !indexed || index === target;
          return <rect key={index} x={5 + index % 20 * cell} y={24 + Math.floor(index / 20) * 18} width={cell - 2} height="14" rx="2" fill={tone.need} fillOpacity={index === target ? 0.85 : read ? 0.35 : 0.04} stroke={tone.need} strokeWidth={index === target ? 2 : 0.8} />;
        })}
        <Label x={4} y={15} anchor="start" size={13}>{records} requirements, {work.recordsRead} read</Label>
        {work.levels.map((count, depth) => Array.from({ length: count }, (_, index) => {
          const parent = Math.floor(index / fan[depth]);
          const [x1, y1] = depth ? [at(work.levels[depth - 1], parent), y[depth - 1] + 5] : [start[0], start[1] + 13];
          const radius = Math.min([8, 7, 6][depth], (width - 102) / count / 2.6);
          return <g key={depth + '-' + index}><line x1={x1} y1={y1} x2={at(count, index)} y2={y[depth] - radius} stroke={tone.test} strokeWidth={count > 20 ? 1 : 1.6} />
            <circle cx={at(count, index)} cy={y[depth]} r={radius} fill={depth ? tone.test : tone.thing} fillOpacity=".75" /></g>;
        }))}
        {work.levels.map((count, depth) => <Note key={depth} x={4} y={y[depth] + 5} anchor="start">{plural(count, ['pump', 'test link', 'report link'][depth])}</Note>)}
      </>;
    }}
  </Drawing>;
}

export default function ExpandLab() {
  const [pumps, setPumps] = useState(2);
  const [tests, setTests] = useState(3);
  const [reports, setReports] = useState(2);
  const [start, setStart] = useState('scan');
  const indexed = start === 'index';
  const work = expansionWork({ pumps, tests, reports, records, indexed });
  return <Bench>
    <PlotStage formula="find the start, then follow links" status={`${work.visits} links`}>
      <TreeDrawing pumps={pumps} tests={tests} reports={reports} work={work} indexed={indexed} />
    </PlotStage>
    <ControlGroup title="Shape of the search">
      <Segmented label="Find R-17 by" value={start} onChange={setStart} options={[['scan', 'Reading every record'], ['index', 'Index on the key']]} />
      <Slider name="Pumps of the requirement" min={1} max={3} value={pumps} onChange={setPumps} />
      <Slider name="Tests per pump" min={1} max={4} value={tests} onChange={setTests} />
      <Slider name="Reports per test" min={1} max={3} value={reports} onChange={setReports} />
    </ControlGroup>
    <Result items={[['Requirements read', work.recordsRead], ['Links followed', `${work.levels.join(' + ')} = ${work.visits}`], ['Complete paths', work.paths]]}>
      {(indexed ? `The index goes straight to R-17. ` : `All ${records} requirements are read to find one. `)
        + (work.visits > work.recordsRead ? `After that there are still ${work.visits} links to follow, and an index on the key does not shorten that part.`
          : `Only ${work.visits} links follow, so here most of the work is finding the start.`)}
    </Result>
  </Bench>;
}
