import React, { useState } from 'react';
import { c, Cell, ChipToggle, ControlGroup, Cross, Drawing, Key, Legend, PlotStage, plural, ProjectLab, Select, tone } from './parts.jsx';
import { analyzeTrace, traceEdges, traceNodes } from './models.js';

// Share of the width and row of each record, from needs at the top to checks at the bottom.
const places = {
  'OS-NEED-01': [0.42, 0], 'N-02': [0.905, 0], 'V-01': [0.095, 1], 'SYS-01': [0.42, 1], 'SYS-02': [0.885, 1],
  'SW-01': [0.2, 2], 'SW-02': [0.42, 2], 'SW-03': [0.645, 2], 'IF-01': [0.095, 3], 'D-01': [0.335, 3], 'D-02': [0.535, 3],
  'T-04': [0.085, 4], 'T-01': [0.25, 4], 'T-02': [0.415, 4], 'T-06': [0.58, 4], 'T-03': [0.745, 4], 'T-05': [0.91, 4],
};
const same = (a, b) => a.from === b.from && a.to === b.to;

export default function TraceLab({ initialNode = 'SYS-01' }) {
  const [selected, setSelected] = useState(initialNode);
  const [sourceLinked, setSourceLinked] = useState(true);
  const [checkLinked, setCheckLinked] = useState(true);
  const { edges, upstream, downstream, orphans, missingChecks } = analyzeTrace(selected, { sourceLinked, checkLinked });
  const [above, below] = [upstream, downstream].map(path => path.map(({ id }) => id));
  const names = list => list.join(', ') || 'None';
  // An ID never breaks at its hyphen.
  const ids = list => list.length ? list.map((id, index) => <React.Fragment key={id}>{index > 0 && ', '}<span className="project-id">{id}</span></React.Fragment>) : 'None';
  return <ProjectLab
    result={`${selected}: ${traceNodes[selected].title}. ${above.length ? `It rests on ${plural(above.length, 'record')}` : 'It has nothing above it'}, and ${below.length ? `${plural(below.length, 'record')} may need review if it changes` : 'no record depends on it'}.`}
    items={[['Requirements without approved rationale', ids(orphans)], ['Requirements without a planned check', ids(missingChecks)], ['Reasons above it', ids(above)], ['Work below it', ids(below)]]}
    caption="Links run downwards from needs, through requirements and design, to checks. A link shows that somebody recorded a relationship. It does not show that a check has passed. The project is an invented example.">
    <PlotStage formula="Records and the links between them" status={orphans.length || missingChecks.length ? 'gap found' : undefined} tone="danger">
      <Drawing height={322} maxWidth={680} label={`${selected} is selected. Above it: ${names(above)}. Below it: ${names(below)}.${orphans.length ? ` No approved reason: ${names(orphans)}.` : ''}${missingChecks.length ? ` No planned check: ${names(missingChecks)}.` : ''}`}>{width => {
        const w = Math.min(66, width * 0.148);
        const boxWidth = id => id === 'OS-NEED-01' ? 88 : id.length > 5 ? Math.max(w, 56) : id.length > 4 ? Math.max(w, 48) : w;
        // Keeps the outline of a record with a gap inside the frame.
        const at = id => { const edge = boxWidth(id) / 2 + 5; return [Math.min(Math.max(places[id][0] * width, edge), width - edge), 24 + places[id][1] * 66]; };
        const lit = edge => [selected, ...above].includes(edge.to) && above.includes(edge.from) ? tone.need : [selected, ...below].includes(edge.from) && below.includes(edge.to) ? tone.limit : c.muted;
        return <>{traceEdges.map(edge => { const [x1, y1] = at(edge.from); const [x2, y2] = at(edge.to); const kept = edges.some(other => same(other, edge)); const color = kept ? lit(edge) : tone.fault; return <g key={edge.from + edge.to}><path d={`M${x1} ${y1}L${x2} ${y2}`} stroke={color} strokeWidth={color === c.muted ? 1.3 : 2.8} strokeOpacity={color === c.muted ? 0.6 : 1} strokeDasharray={kept ? undefined : '5 5'} />{!kept && <Cross x={x1 + (x2 - x1) * 0.42} y={y1 + (y2 - y1) * 0.42} size={7} />}</g>; })}
          {Object.keys(traceNodes).map(id => { const [x, y] = at(id); const gap = orphans.includes(id) || missingChecks.includes(id); const color = id === selected ? tone.change : gap ? tone.fault : above.includes(id) ? tone.need : below.includes(id) ? tone.limit : tone.frame; const wide = boxWidth(id); return <g key={id}><Cell x={x - wide / 2} y={y - 15} w={wide} h={30} mono strong={color !== tone.frame} dash={color === tone.frame ? '3 3' : undefined} color={color}>{id}</Cell>{gap && <rect x={x - wide / 2 - 3} y={y - 18} width={wide + 6} height="36" rx="6" fill="none" stroke={tone.fault} strokeWidth="2.4" />}</g>; })}</>;
      }}</Drawing>
      <Key><Legend items={[['selected', tone.change, 'area'], ['reasons above', tone.need, 'area'], ['work below', tone.limit, 'area'], ...(orphans.length || missingChecks.length ? [['has a gap', tone.fault, 'area']] : [])]} /></Key>
    </PlotStage>
    <ControlGroup title="Follow and break links">
      <Select name="Record to trace" value={selected} onChange={setSelected} options={Object.entries(traceNodes).map(([id, { kind }]) => [id, `${id}, ${kind.toLowerCase()}`])} />
      <ChipToggle label="Keep operator need linked to SYS-01" checked={sourceLinked} onChange={setSourceLinked} />
      <ChipToggle label="Keep T-01 linked to SW-01" checked={checkLinked} onChange={setCheckLinked} />
    </ControlGroup>
    <details className="project-details"><summary>What each record says</summary><ul>{Object.entries(traceNodes).map(([id, { title }]) => <li key={id}><strong>{id}</strong> {title}</li>)}</ul></details>
  </ProjectLab>;
}
