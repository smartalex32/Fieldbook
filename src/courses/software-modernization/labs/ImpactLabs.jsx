import React, { useState } from 'react';
import { Actions, Bench, Result } from '../../../components/lab/Bench.jsx';
import { Curve, FigurePlot } from '../../../components/lab/FigurePlot.jsx';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Arrow, Cell, tone } from '../parts.jsx';
import { breakEven, candidateAnswer, faultsCaught, flows, plantedFaults, reached, savedCases } from './models.js';

const names = { calculator: 'fee calculator', booking: 'booking', console: 'support console', ledger: 'loan ledger', report: 'day-end report' };
const sourceNames = { code: 'Code search', trace: 'Daytime trace', schedule: 'Job schedule' };
const everySource = Object.keys(sourceNames);

function MapDrawing({ start, sources, known }) {
  return <Drawing height={250} maxWidth={620} label={`If the ${names[start]} changes, ${known.length ? 'these parts are known to be affected: ' + known.map(id => names[id]).join(', ') : 'no affected part is known yet'}.`}>
    {width => {
      const w = Math.min(130, width * 0.42);
      const right = width - 8 - w;
      const places = { calculator: [(width - w) / 2, 10], booking: [8, 82], console: [right, 82], ledger: [(width - w) / 2, 150], report: [(width - w) / 2, 208] };
      const ends = { 'calculator booking': [w * 0.7 + 8, 78, -1], 'calculator console': [right + w * 0.3, 78, 1], 'booking ledger': [w * 0.7 + 8, 118, 1], 'console ledger': [right + w * 0.3, 118, -1] };
      return <>
        {flows.map(({ from, to, sources: seen }) => {
          const shown = seen.some(source => sources.includes(source));
          const colour = shown ? known.includes(to) && (from === start || known.includes(from)) ? tone.stop : c.axis : tone.rest;
          const dash = shown ? undefined : '2 6';
          const middle = width / 2;
          const end = ends[`${from} ${to}`];
          const points = from === 'ledger' ? [middle, 182, middle, 204] : from === 'calculator' ? [middle + end[2] * w * 0.3, 42, end[0], end[1]] : [end[0], end[1] - 2, middle - end[2] * w * 0.3, 147];
          return shown ? <Arrow key={from + to} x1={points[0]} y1={points[1]} x2={points[2]} y2={points[3]} color={colour} />
            : <path key={from + to} d={`M${points[0]} ${points[1]}L${points[2]} ${points[3]}`} stroke={colour} strokeWidth="1.6" strokeDasharray={dash} />;
        })}
        {Object.entries(places).map(([id, [x, y]]) => <Cell key={id} x={x} y={y} w={w} h={32} tone={id === start ? tone.next : known.includes(id) ? tone.stop : tone.rest} strong={id === start || known.includes(id)}>{names[id]}</Cell>)}
      </>;
    }}
  </Drawing>;
}

export function ImpactMap() {
  const [start, setStart] = useState('calculator');
  const [sources, setSources] = useState(['code']);
  const known = reached(start, sources);
  const all = reached(start, everySource);
  const missing = all.length - known.length;
  return <Bench caption="These arrows show where the fee travels. In a map of needs, the arrows between booking and the calculator and between the report and the ledger point the other way. Dotted lines are links that none of your sources has shown.">
    <PlotStage formula={`${names[start]} changes`} status={missing ? `${missing} not found yet` : 'All found'} tone={missing ? 'danger' : 'success'}>
      <MapDrawing start={start} sources={sources} known={known} />
    </PlotStage>
    <ControlGroup title="Change and evidence">
      <Select name="Part that changes" value={start} onChange={setStart} options={['calculator', 'booking', 'ledger'].map(id => [id, names[id]])} />
      {everySource.map(id => <ChipToggle key={id} label={sourceNames[id]} checked={sources.includes(id)} onChange={on => setSources(on ? [...sources, id] : sources.filter(item => item !== id))} />)}
    </ControlGroup>
    <Result items={[['Known to be affected', known.length], ['Affected in reality', all.length]]}>
      {!missing ? 'Every affected part is on the map. You can now talk to its owner.'
        : !sources.length ? 'Without evidence the map shows nothing. That does not mean that nothing is affected.'
          : `The ${all.filter(id => !known.includes(id)).map(id => names[id]).join(' and the ')} would be a surprise. Another source shows the link.`}
    </Result>
  </Bench>;
}

export function DebtBreakEven() {
  const [cost, setCost] = useState(30);
  const [saving, setSaving] = useState(4);
  const [changes, setChanges] = useState(8);
  const saved = saving * changes;
  const needed = breakEven(cost, saving);
  const colour = saved >= cost ? tone.good : tone.stop;
  return <Bench caption="Hours of work. The slanted line is the saving after each further change.">
    <PlotStage formula="changes × hours saved" status={saved === cost ? 'Just even' : saved > cost ? `${saved - cost} h gained` : `${cost - saved} h short`} tone={saved >= cost ? 'success' : 'danger'}>
      <Drawing height={250} maxWidth={620} label={`${changes} changes save ${saved} hours. The work costs ${cost} hours.`}>
        {width => <FigurePlot x={width * 0.05 + 30} y={36} w={width * 0.9 - 40} h={158} xDomain={[0, 12]} yDomain={[0, 80]} xTicks={[0, 4, 8, 12]} yTicks={[0, 20, 40, 60, 80]} yLabel="hours" xLabel="later changes">
          {(px, py) => <>
            <path d={`M${px(12) - 100} 20h26`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" />
            <Label x={px(12)} y={25} anchor="end" size={13} tone={tone.limit}>work {cost} h</Label>
            <path d={`M${px(0)} ${py(cost)}H${px(12)}`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" />
            <Curve points={[[0, 0], [12, 12 * saving]]} px={px} py={py} tone={tone.next} />
            <path d={`M${px(changes)} ${py(0)}V${py(saved)}`} stroke={colour} strokeWidth="2" /><circle cx={px(changes)} cy={py(saved)} r="5" fill={colour} />
          </>}
        </FigurePlot>}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Estimate">
      <Slider name="Work for the change" value={cost} min={10} max={60} step={5} format={value => value + ' h'} onChange={setCost} />
      <Slider name="Saved per later change" value={saving} min={1} max={6} step={0.5} format={value => value + ' h'} onChange={setSaving} />
      <Slider name="Later changes" value={changes} min={0} max={12} step={1} format={value => String(value)} onChange={setChanges} />
    </ControlGroup>
    <Result items={[['Saved', saved + ' h'], ['Changes needed', needed]]}>
      {saved >= cost ? 'On hours alone the work pays for itself in this period.' : `On hours alone it does not pay yet. It would take ${needed} changes at this saving.`}
    </Result>
  </Bench>;
}

export function BaselineCases() {
  const [fault, setFault] = useState('rounding');
  const [cases, setCases] = useState(['neighbour', 'missing']);
  const ids = Object.keys(savedCases);
  const failing = cases.filter(id => candidateAnswer(id, fault) !== savedCases[id].agreed);
  const caught = faultsCaught(cases);
  return <Bench caption="Each row is one saved case. A pale row is not run.">
    <PlotStage formula={plantedFaults[fault].label} status={failing.length ? 'Fault caught' : 'Nothing noticed'} tone={failing.length ? 'success' : 'danger'}>
      <Drawing height={ids.length * 38 + 40} maxWidth={620} label={`${cases.length} of 6 cases run. ${failing.length ? 'A case fails: ' + failing.map(id => savedCases[id].label).join(', ') : 'No case fails'}.`}>
        {width => {
          const w = Math.min(100, (width - 160) / 2);
          const first = width - 2 * w - 38;
          return <><Label x={first + w / 2} y={18} size={13} weight={700}>agreed</Label><Label x={first + w * 1.5 + 6} y={18} size={13} weight={700}>new</Label>
            {ids.map((id, index) => { const y = 28 + index * 38; const on = cases.includes(id); const answer = candidateAnswer(id, fault); const same = answer === savedCases[id].agreed; return <g key={id}>
              <Label x={8} y={y + 20} anchor="start" size={13} weight={on ? 650 : 500} tone={on ? c.ink : c.muted}>{savedCases[id].label}</Label>
              <Cell x={first} y={y} w={w} h={30} tone={on ? tone.good : tone.rest} dash={on ? undefined : '4 3'}>{on ? savedCases[id].agreed : ''}</Cell><Cell x={first + w + 6} y={y} w={w} h={30} tone={!on ? tone.rest : same ? tone.next : tone.stop} strong={on && !same} dash={on ? undefined : '4 3'}>{on ? answer : ''}</Cell>
              {on && (same ? <Tick x={width - 14} y={y + 15} /> : <Cross x={width - 14} y={y + 15} />)}</g>; })}</>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Fault in the new version">
      <Select name="Planted fault" value={fault} onChange={setFault} options={Object.entries(plantedFaults).map(([id, { label }]) => [id, label])} />
    </ControlGroup>
    <ControlGroup title="Saved cases">
      {ids.map(id => <ChipToggle key={id} label={savedCases[id].label} checked={cases.includes(id)} onChange={on => setCases(on ? [...cases, id] : cases.filter(item => item !== id))} />)}
    </ControlGroup>
    <Actions><button type="button" className="button" onClick={() => setCases([])}>Clear all cases</button></Actions>
    <Result items={[['Cases run', cases.length], ['Of the four faults, caught', caught.length + ' of 4']]}>
      {!cases.length ? 'No case was run, so nothing can fail.' : failing.length ? `The case “${savedCases[failing[0]].label}” gives another answer than agreed.` : 'All chosen cases pass, and the fault is still there. None of them touches it.'}
    </Result>
  </Bench>;
}
