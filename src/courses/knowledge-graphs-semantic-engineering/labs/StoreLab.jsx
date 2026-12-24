import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Link, Node, Note, tone } from '../parts.jsx';
import { Bench, plural, Result } from './bench.jsx';
import { storedResults, testRuns } from './record-models.js';

const places = [['pump', 'The pump'], ['link', 'The link'], ['run', 'Its own run']];

function StoreDrawing({ place, runs }) {
  const latest = runs.at(-1);
  return <Drawing height={place === 'pump' ? 176 : 300} maxWidth={560} label={`Results stored on ${place}. ` + runs.map(({ date, flow, kept, citable }) => `${flow.toFixed(2)} of ${date}: ${kept ? 'kept' : 'overwritten'}${citable ? ', has a report' : ''}`).join('. ')}>
    {width => {
      const middleY = place === 'pump' ? 40 : 140;
      const pump = { kind: 'pump', label: 'Pump17', x: 46, y: middleY, strong: place === 'pump' };
      const procedure = { kind: 'thing', label: 'Procedure1', x: width - 48, y: place === 'run' ? 284 : middleY, icon: false };
      const middle = width * (width < 400 ? 0.45 : 0.47);
      return <>
        {place === 'pump' && <>
          <Link from={pump} to={procedure} label="tested with" />
          {runs.map((run, index) => <g key={run.id}>
            <Label x={14} y={82 + (runs.length - 1 - index) * 24} anchor="start" size={13} tone={run.kept ? tone.test : tone.stop}>flow: {run.flow.toFixed(2)}</Label>
            <Note x={104} y={82 + (runs.length - 1 - index) * 24} anchor="start">{run.date}</Note>
            {!run.kept && <path d={`M10 ${78 + (runs.length - 1 - index) * 24}H152`} stroke={tone.stop} strokeWidth="2" />}
          </g>)}
        </>}
        {place === 'link' && <>
          {runs.map((run, index) => {
            const bend = [0, -96, 96][index];
            return <g key={run.id}>
              <path d={`M86 ${140 + bend / 8}Q${width / 2} ${140 + bend * 1.6} ${width - 98} ${140 + bend / 8}`} fill="none" stroke={tone.test} strokeWidth="2.2" />
              <path d="M0 0l-10-5v10Z" fill={tone.test} transform={`translate(${width - 94} ${140 + bend / 8}) rotate(${-bend / 3})`} />
              <Label x={width / 2 - 4} y={134 + bend * 0.84} size={13}>{run.date}: {run.flow.toFixed(2)}</Label>
            </g>;
          })}
          <Node {...pump} /><Node {...procedure} />
        </>}
        {place === 'run' && <>
          {runs.map((run, index) => {
            const y = 42 + index * 92;
            const node = { kind: 'test', label: run.id, icon: width >= 400, x: middle, y, strong: run === latest };
            const report = { kind: 'report', label: 'Report' + run.id.slice(4), icon: width >= 400, x: width - (width < 400 ? 40 : 52), y };
            return <g key={run.id}>
              <Link from={pump} to={node} tone={tone.test} /><Link from={node} to={report} tone={tone.test} />
              <Node {...node} /><Node {...report} />
              <Label x={middle} y={y - 21} size={13}>{run.date}: {run.flow.toFixed(2)}</Label>
            </g>;
          })}
        </>}
        {place !== 'link' && <Node {...pump} />}{place === 'pump' && <Node {...procedure} />}
        {testRuns.slice(runs.length).map((run, index) => place === 'run' && <g key={run.id}>
          <rect x={middle - 34} y={27 + (runs.length + index) * 92} width="68" height="30" rx="6" fill="none" stroke={c.axis} strokeDasharray="4 4" />
        </g>)}
      </>;
    }}
  </Drawing>;
}

export default function StoreLab() {
  const [place, setPlace] = useState('pump');
  const [count, setCount] = useState(2);
  const runs = storedResults(place, count);
  const kept = runs.filter(run => run.kept).length;
  const citable = runs.filter(run => run.citable).length;
  return <Bench>
    <PlotStage formula="where is the flow stored?" status={`${kept} of ${count} kept`} tone={kept < count ? 'danger' : citable ? 'success' : 'primary'}>
      <StoreDrawing place={place} runs={runs} />
    </PlotStage>
    <ControlGroup title="Store the results">
      <Segmented label="Keep the result on" value={place} onChange={setPlace} options={places} />
      <Slider name="Tests so far" min={1} max={testRuns.length} value={count} onChange={setCount} />
    </ControlGroup>
    <Result items={[['Results kept', `${kept} of ${count}`], ['Results a report can point to', `${citable} of ${count}`]]}>
      {place === 'run' ? `Each run is a record, so its date, flow and report stay together.`
        : place === 'link' ? `${count === 1 ? 'The result is' : 'All results are'} kept on the link, but a separate report record cannot point to a link.`
          : count === 1 ? 'With one test this looks fine. Add a second test and watch the value.'
            : `The pump has one flow property, so the newest value replaced ${plural(count - 1, 'earlier result')}.`}
    </Result>
  </Bench>;
}
