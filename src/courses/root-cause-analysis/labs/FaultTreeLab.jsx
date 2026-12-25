import React, { useState } from 'react';
import { c, Cell, Drawing, EvidenceTable, Gate, Mark, named, Note, PlotStage, ProjectLab, Select, tone } from './parts.jsx';
import { faultModels, minimalSets } from './models.js';

const short = {
  report: { Q: 'queue', R: 'standby', C: 'setting' },
  shared: { A: 'primary', B: 'standby', C: 'shared' },
};
const wire = on => ({ fill: 'none', stroke: on ? tone.fault : c.axis, strokeWidth: on ? 4 : 1.8 });

function Leaf({ x, y, w, id, name, on }) {
  return <g><Cell x={x - w / 2} y={y} w={w} h={44} color={on ? tone.fault : c.axis} strong={on} /><Mark x={x} y={y + 18} weight={750} halo="none">{id}</Mark><Mark x={x} y={y + 36} halo="none">{name}</Mark></g>;
}

function ReportTree({ width, on: { Q, R, C }, top }) {
  const [left, right, middle] = [width * 0.32, width * 0.82, width * 0.56];
  const [q, r] = [width * 0.16, width * 0.48];
  return <><Cell x={middle - 76} y={6} w={152} h={34} color={top ? tone.fault : c.axis} strong={top}>{top ? 'no report by 09:00' : 'report is on time'}</Cell>
    <path d={`M${middle} 40V58`} {...wire(top)} /><path d={`M${middle - 8} 88V104H${left}V118`} {...wire(Q && R)} /><path d={`M${middle + 8} 88V104H${right}V186`} {...wire(C)} /><Gate x={middle} y={74} kind="or" color={top ? tone.fault : tone.work} /><Note x={middle + 26} y={78} anchor="start">OR</Note>
    <Gate x={left} y={134} color={Q && R ? tone.fault : tone.work} /><Note x={left + 26} y={140} anchor="start">AND</Note><path d={`M${left - 7} 148V166H${q}V186`} {...wire(Q)} /><path d={`M${left + 7} 148V166H${r}V186`} {...wire(R)} />
    <Leaf x={q} y={186} w={width * 0.28} id="Q" name={short.report.Q} on={Q} /><Leaf x={r} y={186} w={width * 0.28} id="R" name={short.report.R} on={R} /><Leaf x={right} y={186} w={width * 0.28} id="C" name={short.report.C} on={C} /></>;
}

function SharedTree({ width, on: { A, B, C }, top }) {
  const [left, right, middle] = [width * 0.28, width * 0.72, width * 0.5];
  const [a, b] = [width * 0.17, width * 0.83];
  return <><Cell x={middle - 76} y={6} w={152} h={34} color={top ? tone.fault : c.axis} strong={top}>{top ? 'no worker is left' : 'a worker is left'}</Cell>
    <path d={`M${middle} 40V60`} {...wire(top)} /><path d={`M${middle - 8} 88V102H${left}V116`} {...wire(A || C)} /><path d={`M${middle + 8} 88V102H${right}V116`} {...wire(B || C)} /><Gate x={middle} y={74} color={top ? tone.fault : tone.work} /><Note x={middle + 26} y={78} anchor="start">AND</Note>
    <Gate x={left} y={134} kind="or" color={A || C ? tone.fault : tone.work} /><Gate x={right} y={134} kind="or" color={B || C ? tone.fault : tone.work} /><Note x={left - 24} y={132} anchor="end">OR</Note><Note x={right + 24} y={132} anchor="start">OR</Note>
    <path d={`M${left - 8} 148V166H${a}V186`} {...wire(A)} /><path d={`M${right + 8} 148V166H${b}V186`} {...wire(B)} /><path d={`M${left + 8} 148V166H${right - 8}V148M${middle} 166V186`} {...wire(C)} />
    <Leaf x={a} y={186} w={width * 0.28} id="A" name={short.shared.A} on={A} /><Leaf x={middle} y={186} w={width * 0.28} id="C" name={short.shared.C} on={C} /><Leaf x={b} y={186} w={width * 0.28} id="B" name={short.shared.B} on={B} /></>;
}

export default function FaultTreeLab() {
  const [key, setKey] = useState('report');
  const [conditions, setConditions] = useState({});
  const model = faultModels[key];
  const ids = Object.keys(model.names);
  const on = Object.fromEntries(ids.map(id => [id, Boolean(conditions[id])]));
  const active = Boolean(model.active(on));
  const minimal = minimalSets(model);
  const chosen = ids.filter(id => on[id]);
  const enough = minimal.filter(set => set.every(id => on[id]));
  const spare = chosen.filter(id => !enough.some(set => set.includes(id)));
  const Tree = key === 'report' ? ReportTree : SharedTree;
  const result = chosen.length === 0 ? 'No condition is true, so nothing travels up the tree.'
    : !active ? `${chosen.join(' and ')} alone ${chosen.length === 1 ? 'is' : 'are'} not enough. The other worker still does the job.`
      : enough.length > 1 ? `There are two separate routes to the top: ${enough.map(set => set.join(' with ')).join(', and ')}.`
        : `${enough[0].join(' with ')} ${enough[0].length === 1 ? 'reaches' : 'reach'} the top. ${spare.length ? `${spare.join(' and ')} ${spare.length === 1 ? 'is' : 'are'} true as well, but not needed.` : 'Nothing here is spare.'}`;
  const sets = Array.from({ length: 8 }, (_, mask) => ids.filter((_, index) => mask & (1 << index))).sort((a, b) => a.length - b.length);
  const same = (first, second) => first.join() === second.join();
  return <div className="rca-lab"><ProjectLab result={result}
    items={[['Top event', active ? 'Active' : 'Inactive'], ['Gate rule', model.expression]]}
    caption={key === 'report' ? 'The tree covers one report and one deadline. A working standby is assumed to finish in time, and neither worker can start with an invalid setting.' : 'The tree covers one report. Either worker is enough. C is one service that both workers need, so it is drawn once.'}>
    <PlotStage formula="Follow the thick lines upwards" status={active ? 'reaches the top' : 'stops on the way'} tone={active ? 'warning' : 'primary'}>
      <Drawing height={240} maxWidth={560} label={`Fault tree for ${model.expression}. True conditions: ${chosen.join(', ') || 'none'}. The failure at the top ${active ? 'happens' : 'does not happen'}.`}>{width => <Tree width={width} on={on} top={active} />}</Drawing>
    </PlotStage>
    <PlotStage formula="All eight combinations" status={`${sets.filter(set => model.active(Object.fromEntries(set.map(id => [id, true])))).length} of 8 fail`}>
      <Drawing height={128} maxWidth={560} label={`Of the eight combinations, the smallest that fail are ${minimal.map(set => set.join(' with ')).join(' and ')}.`}>{width => { const w = (width - 16) / 4; return sets.map((set, index) => {
        const fails = Boolean(model.active(Object.fromEntries(set.map(id => [id, true])))); const [x, y] = [8 + (index % 4) * w, 8 + Math.floor(index / 4) * 58]; const small = minimal.some(item => same(item, set));
        return <g key={set.join() || 'none'}><Cell x={x + 4} y={y + 4} w={w - 8} h={44} color={fails ? tone.fault : tone.proof} strong={small}><tspan>{set.join(' ') || 'none'}</tspan></Cell>{small && <circle cx={x + w - 13} cy={y + 13} r="5" fill={tone.fault} />}{same(set, chosen) && <rect x={x} y={y} width={w} height="52" rx="6" fill="none" stroke={c.ink} strokeWidth="2.6" />}</g>;
      }); }}</Drawing>
      <div className="project-key"><p className="project-note">Rose fails, teal does not. A dot marks a smallest failing set. The outline is your choice.</p></div>
    </PlotStage>
    <Select name="Fault model" value={key} options={named(faultModels)} onChange={value => { setKey(value); setConditions({}); }} />
    <fieldset className="rca-conditions"><legend>Contributing conditions</legend>
      {Object.entries(model.names).map(([id, title]) => <label key={id}>
        <input type="checkbox" checked={on[id]} onChange={event => setConditions({ ...conditions, [id]: event.target.checked })} />
        <span>{id} · {title}</span>
      </label>)}
    </fieldset>
  </ProjectLab>
  <EvidenceTable title="Inspect minimal sufficient sets" columns={['Conditions', 'Meaning']}
    rows={minimal.map(set => [set.join(' + '), set.map(id => model.names[id]).join(' and ')])} />
  </div>;
}
