import React, { useState } from 'react';
import { Arrow, c, Cell, ChipToggle, ControlGroup, Cross, Drawing, plural, PlotStage, ProjectLab, Select, tone } from './parts.jsx';
import { assessImpact, impactGraph, impactItems } from './models.js';

// Share of the width and row of each record.
const places = { 'R-17': [0.5, 0], 'D-17': [0.24, 1], 'P-03': [0.24, 2], 'IF-02': [0.55, 2], 'POWER-01': [0.16, 3], 'TIME-17': [0.5, 3], 'VC-17': [0.86, 4], 'RUN-17A': [0.86, 5] };

const lower = name => /^[A-Z]{2}/.test(name) ? name : name[0].toLowerCase() + name.slice(1);

export default function ImpactLab() {
  const [start, setStart] = useState('R-17');
  const [linked, setLinked] = useState(true);
  const affected = assessImpact(start, linked);
  const reached = affected.map(({ id }) => id);
  const missed = !linked && assessImpact(start).some(({ id }) => id === 'POWER-01');
  return <ProjectLab
    result={missed ? 'The power sum is missing from the list, yet it still uses the sample period. Nobody will be asked to check it.' : `A change to ${start} sends ${plural(affected.length, 'record')} for review.`}
    items={[['Records to review', reached.join(', ') || 'None'], ['Missed by the links', missed ? 'POWER-01' : 'None']]}
    caption="Arrows run from a changed record to the ones somebody should look at next. A record on the list may turn out to need no change. The links were chosen for this exercise, and a real project can have links nobody wrote down.">
    <PlotStage formula="Follow the change along the links" status={missed ? 'one record missed' : undefined} tone="danger">
      <Drawing height={352} maxWidth={560} label={`${start} changed. To review: ${reached.join(', ') || 'nothing'}.${missed ? ' POWER-01 is missed.' : ''}`}>{width => {
        const half = id => id.length > 6 ? 37 : 28;
        const at = id => [Math.min(places[id][0] * width, width - half(id) - 4), 26 + places[id][1] * 60];
        return <>{impactGraph().map(({ from, to }) => {
          const [[x1, y1], [x2, y2]] = [at(from), at(to)];
          const cut = !linked && to === 'POWER-01';
          const live = !cut && [start, ...reached].includes(from) && reached.includes(to);
          // Start and stop at the edges of the two boxes, whatever the slope.
          const edge = (id, gap) => Math.min((half(id) + gap) / Math.abs(x2 - x1 || 1e-6), (15 + gap) / Math.abs(y2 - y1 || 1e-6));
          const [a, b] = [edge(from, 1), 1 - edge(to, 4)];
          const [sx, sy, tx, ty] = [x1 + (x2 - x1) * a, y1 + (y2 - y1) * a, x1 + (x2 - x1) * b, y1 + (y2 - y1) * b];
          return <g key={from + to}><Arrow x1={sx} y1={sy} x2={tx} y2={ty} color={cut ? tone.fault : live ? tone.limit : c.axis} width={live ? 2.8 : 1.5} dashed={cut ? '5 5' : undefined} />{cut && <Cross x={(sx + tx) / 2} y={(sy + ty) / 2} size={7} />}</g>;
        })}
          {Object.keys(impactItems).map(id => { const [x, y] = at(id); const gone = missed && id === 'POWER-01'; const color = id === start ? tone.change : gone ? tone.fault : reached.includes(id) ? tone.limit : tone.frame; return <Cell key={id} x={x - half(id)} y={y - 15} w={half(id) * 2} h={30} mono strong={color !== tone.frame} dash={color === tone.frame ? '3 3' : undefined} color={color}>{id}</Cell>; })}</>;
      }}</Drawing>
    </PlotStage>
    {affected.length > 0 && <ol className="project-prompts">{affected.map(({ id, via, reason }) => <li key={id}><strong>{id}</strong>, {lower(impactItems[id])}. {reason}, because of {via}.</li>)}</ol>}
    <ControlGroup title="What changed?">
      <Select name="Changed artifact" value={start} onChange={setStart} options={['R-17', 'P-03', 'IF-02', 'VC-17'].map(id => [id, `${id}, ${lower(impactItems[id])}`])} />
      {['R-17', 'P-03'].includes(start) && <ChipToggle label="Include sampling-to-power dependency" checked={linked} onChange={setLinked} />}
    </ControlGroup>
  </ProjectLab>;
}
