import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Graph, Node, Note, tone } from '../parts.jsx';
import { Bench, plural, Result } from './bench.jsx';
import QueryText from './QueryText.jsx';
import { revisionPaths } from './revision-model.js';
import { dayProjection, projectedQueries } from './revision-queries.js';

const kindOf = id => id === 'R-17' ? 'requirement' : id.startsWith('T') ? 'test' : 'report';

function PathDrawing({ paths, results, distinct }) {
  const followed = new Set(paths.walks.flat());
  return <Drawing height={292} maxWidth={520} label={distinct ? 'Distinct reports: ' + paths.distinctReports.join(', ') : `${results.length} matching ${results.length === 1 ? 'path' : 'paths'}: ` + (results.map(path => path.map(edge => edge.object).join(' to ')).join(', ') || 'none')}>
    {width => {
      const [left, right] = [width * 0.2, width * 0.72];
      const places = { 'R-17': [(left + right) / 2, 24], T1: [left, 92], T2: [right, 92], D1: [(left + right) / 2, 164] };
      const nodes = Object.fromEntries(Object.entries(places).map(([id, [x, y]]) => [id, { kind: kindOf(id), label: id, x, y, w: 64 }]));
      const strip = (path, index) => {
        const y = 228 + index * 42;
        const nodesOnPath = ['R-17', ...path.map(edge => edge.object)];
        return <g key={index}><Note x={6} y={y + 5} anchor="start">{index + 1}</Note>
          {nodesOnPath.map((id, place) => <g key={place}><Node kind={kindOf(id)} label={id} icon={false} w={50} x={48 + place * 78} y={y} strong={place === nodesOnPath.length - 1} />
            {place > 0 && <Arrow x1={48 + place * 78 - 51} y1={y} x2={48 + place * 78 - 28} y2={y} color={tone.test} />}</g>)}</g>;
      };
      return <>
        <Graph nodes={nodes} links={paths.edges.filter(edge => edge.predicate !== 'seeAlso').map(edge => ({
          from: edge.subject, to: edge.object, label: width > 330 ? edge.predicate : undefined, tone: followed.has(edge) ? tone.test : c.axis, width: followed.has(edge) ? 3 : 1.5, dash: followed.has(edge) ? undefined : '4 4',
        }))} />
        {paths.edges.filter(edge => edge.predicate === 'seeAlso').map(edge => {
          const colour = followed.has(edge) ? tone.derived : c.axis;
          return <g key="back"><path d={`M${(left + right) / 2 + 36} 170H${width - 14}V24H${(left + right) / 2 + 44}`} fill="none" stroke={colour} strokeWidth={followed.has(edge) ? 3 : 1.6} strokeDasharray={followed.has(edge) ? undefined : '4 4'} />
            <path d={`M${(left + right) / 2 + 35} 24l10-5v10Z`} fill={colour} /><Label x={width - 20} y={164} anchor="end" size={13}>seeAlso</Label></g>;
        })}
        <Label x={6} y={204} anchor="start" size={13} weight={700}>{distinct ? 'Distinct reports' : results.length ? 'Result, one row per path' : 'No result'}</Label>
        {distinct ? <>
          {results.map((path, index) => <g key={index}><Node kind="test" label={path[0].object} icon={false} dash="4 3" w={50} x={36} y={228 + index * 42} />
            <Arrow x1={64} y1={228 + index * 42} x2={104} y2={245 + index * 8} color={c.axis} dashed="4 3" /></g>)}
          <Node kind="report" label={paths.distinctReports[0]} x={140} y={249} w={64} strong /><Note x={182} y={254} anchor="start">one row</Note>
        </> : results.map(strip)}
      </>;
    }}
  </Drawing>;
}

export default function PathLab() {
  const [query, setQuery] = useState('reports');
  const [depth, setDepth] = useState(2);
  const [back, setBack] = useState(false);
  const [rows, setRows] = useState('paths');
  const reports = query === 'reports';
  const hops = reports ? Math.min(depth, back ? 3 : 2) : 1;
  const paths = revisionPaths({ day: 2, depth: hops, cycle: reports && back });
  const results = reports ? paths.reports : paths.tests.map(edge => [edge]);
  const distinct = reports && hops > 1 && rows === 'distinct';
  return <Bench>
    <PlotStage formula={reports ? 'requirement, test, report' : 'requirement, test'} status={`up to ${plural(hops, 'hop')}`}>
      <PathDrawing paths={paths} results={results} distinct={distinct} />
    </PlotStage>
    <ControlGroup title="Match a pattern">
      <Segmented label="Look for" value={query} onChange={setQuery} options={[['reports', 'Reports'], ['tests', 'Tests']]} />
      {reports && <Slider name="Hops allowed" min={1} max={back ? 3 : 2} value={hops} onChange={setDepth} />}
      {reports && hops > 1 && <Segmented label="Return" value={rows} onChange={setRows} options={[['paths', 'Every path'], ['distinct', 'Distinct reports']]} />}
      {reports && <ChipToggle label="D1 has a link back to R-17" checked={back} onChange={setBack} />}
    </ControlGroup>
    <Result items={[['Rows returned', distinct ? paths.distinctReports.length : results.length], ['Different documents', reports ? paths.distinctReports.length : 0], ['Paths followed in all', paths.walks.length]]}>
      {!reports ? 'A test is one hop away, so two short paths match. No document is part of this pattern.'
        : hops === 1 ? 'One hop reaches the two tests and stops. The reports are one step further, so nothing is returned.'
          : hops === 3 ? `The third hop goes back to where it started. It adds two paths to follow and ${distinct ? 'no new report' : 'no new row'}.`
            : distinct ? 'Both paths end at D1. DISTINCT on the report alone keeps one row, but no longer says which tests led there.'
              : 'Two paths reach the same report. That makes two rows and one document.'}
    </Result>
    <QueryText query={projectedQueries[distinct ? 'distinctReports' : query]} project={language => dayProjection(paths, language)}
      note={!reports || hops === 2 ? undefined : hops === 1 ? 'The two-hop query above is not run at this limit. On this data it would return two rows.' : 'This query covers two hops. The third hop only leads back to R-17, so a longer query would return the same.'} />
  </Bench>;
}
