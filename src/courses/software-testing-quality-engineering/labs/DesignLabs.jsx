import React, { useState } from 'react';
import { Actions, Bench, Result } from '../../../components/lab/Bench.jsx';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { c, Cross, Drawing, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Arrow, Cell, Lines, tone } from '../parts.jsx';
import { boundaryResults, correctionCases, correctionResults, depthCases, planResult, plannedTests, stationArrows, stationStep, testerHours } from './models.js';

export const toggled = (list, item, on) => on ? [...list, item] : list.filter(other => other !== item);

export function TesterDays() {
  const [chosen, setChosen] = useState(['layout', 'export']);
  const { hours, left, open, severe, quickOnly } = planResult(chosen);
  const harmTone = { severe: tone.fail, medium: tone.limit, small: tone.rest };
  return <Bench caption="Each block is one test, and its width is the time it takes. The dashed line marks the end of the second day.">
    <PlotStage formula={`${hours} of ${testerHours} hours`} status={left < 0 ? `${-left} h too many` : severe ? `${severe} severe open` : 'Severe risks covered'} tone={left < 0 || severe ? 'danger' : 'success'}>
      <Drawing height={238} maxWidth={620} label={`${hours} hours planned. Open risks: ${open.map(test => test.risk).join(', ') || 'none'}.`}>
        {width => {
          const scale = (width - 20) / 24;
          let used = 0;
          return <>
            <Label x={8} y={18} anchor="start" size={13} weight={700}>plan, in hours</Label>
            {plannedTests.filter(({ id }) => chosen.includes(id)).map(test => { const x = 8 + used * scale; used += test.hours; return <Cell key={test.id} x={x} y={28} w={test.hours * scale - 2} h={36} tone={harmTone[test.harm]} strong>{test.hours}</Cell>; })}
            <path d={`M8 72H${8 + 24 * scale}`} stroke={c.axis} /><path d={`M${8 + 16 * scale} 20V80`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="5 4" /><Label x={8 + 16 * scale} y={96} size={13} tone={tone.limit}>16</Label>
            {plannedTests.map((test, index) => { const done = chosen.includes(test.id); const y = 116 + index * 21; return <g key={test.id}>{done ? <Tick x={16} y={y - 5} /> : <Cross x={16} y={y - 5} size={5} tone={harmTone[test.harm]} />}<Label x={32} y={y} anchor="start" size={13} weight={test.harm === 'severe' ? 700 : 500}>{test.risk}</Label><Label x={width - 8} y={y} anchor="end" size={13} tone={done ? tone.pass : harmTone[test.harm]}>{done ? 'covered' : test.harm}</Label></g>; })}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Tests in the plan">
      {plannedTests.map(test => <ChipToggle key={test.id} label={`${test.name}, ${test.hours} h`} checked={chosen.includes(test.id)} onChange={on => setChosen(toggled(chosen, test.id, on))} />)}
    </ControlGroup>
    <Result items={[['Hours left', String(left)], ['Severe risks open', String(severe)], ['All risks open', String(open.length)]]}>
      {left < 0 ? 'This does not fit into two days. Something has to wait, and the report has to say what.'
        : severe ? !chosen.length ? 'Nothing is planned, so every risk is open.' : quickOnly ? 'The quick tests are green, and both severe risks are still open.' : severe === 2 ? 'Both severe risks are still open.' : 'A severe risk is still open.'
          : open.length ? `Both severe risks are covered. Still open: ${open.map(test => test.risk).join(', ')}.` : 'Every risk is covered.'}
    </Result>
  </Bench>;
}

const decision = accepted => accepted ? 'accept' : 'reject';

export function BoundaryDesign() {
  const [selected, setSelected] = useState([-20, 1500, 4000]);
  const { results, partitions, boundaries, mismatches } = boundaryResults(selected);
  return <Bench caption="A tick means accept and a cross means reject. A dot has not been tried. The rows are evenly spaced, so the distances between depths are not to scale.">
    <PlotStage formula="accept 0 to 3000 mm" status={!results.length ? 'No tests' : mismatches ? 'Fault found' : 'All agree'} tone={mismatches ? 'danger' : results.length ? 'success' : 'warning'}>
      <Drawing height={300} maxWidth={440} label={results.map(({ depth, expected, actual }) => `${depth} mm: expected ${decision(expected)}, observed ${decision(actual)}`).join('. ') || 'No depth is selected.'}>
        {width => {
          const y = index => 286 - (index + 0.5) * 28;
          const columns = [['expected', width * 0.48], ['observed', width * 0.78]];
          return <>
            <rect x="70" y={y(6) - 14} width={width - 78} height={5 * 28} fill={tone.pass} fillOpacity=".12" />{[2, 7].map(index => <path key={index} d={`M70 ${y(index) + 14}H${width - 8}`} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="5 4" />)}
            <Label x={8} y={20} anchor="start" size={13} weight={600}>depth</Label>{columns.map(([name, x]) => <Label key={name} x={x} y={20} size={13} weight={600}>{name}</Label>)}
            {depthCases.map((test, index) => { const result = results.find(({ depth }) => depth === test.depth); const at = y(index); return <g key={test.depth}>
              <Label x={54} y={at + 5} anchor="end" size={13} mono tone={result ? c.ink : c.muted} weight={result ? 700 : 500}>{String(test.depth).replace('-', '−')}</Label>
              {result ? <>{result.actual !== result.expected && <rect x={columns[0][1] - 24} y={at - 13} width={columns[1][1] - columns[0][1] + 48} height="26" rx="6" fill={tone.fail} fillOpacity=".14" stroke={tone.fail} strokeWidth="2.4" />}{columns.map(([name, x], column) => (column ? result.actual : result.expected) ? <Tick key={name} x={x} y={at} size={7} /> : <Cross key={name} x={x} y={at} size={6} tone={c.ink} />)}</> : columns.map(([name, x]) => <circle key={name} cx={x} cy={at} r="2.5" fill={c.muted} />)}</g>; })}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Depth samples">
      {depthCases.map(({ depth }) => <ChipToggle key={depth} label={`${String(depth).replace('-', '−')} mm`} checked={selected.includes(depth)} onChange={on => setSelected(toggled(selected, depth, on))} />)}
    </ControlGroup>
    <Result items={[['Groups sampled', partitions + ' of 3'], ['Edge values sampled', boundaries + ' of 4'], ['Mismatches', String(mismatches)]]}>
      {mismatches ? 'At 3000 mm the requirement says accept and the program says reject. The program compares with < where it needs <=.'
        : !results.length ? 'Select a depth to compare the two decisions.'
          : partitions === 3 && !boundaries ? 'Every group has a sample, and none lies at an edge. The fault stays hidden.' : 'The requirement and the program agree at every selected depth.'}
    </Result>
  </Bench>;
}

const arrowNames = { commit: 'commit', early: 'early confirm', fails: 'failed send', confirm: 'confirm', repeat: 'repeat confirm' };
const opening = { state: 'Pending', records: 0, used: [], arrow: null };

export function StationStates() {
  const [reading, setReading] = useState(opening);
  const [faulty, setFaulty] = useState(false);
  const { state, records, used, arrow } = reading;
  const states = ['Pending', 'Stored', 'Published'];
  const can = event => event === 'confirm' || (event === 'commit' ? state === 'Pending' : state === 'Stored');
  const send = event => can(event) && setReading(stationStep(reading, event, faulty));
  const reached = states.slice(0, used.includes('confirm') ? 3 : used.includes('commit') ? 2 : 1).length;
  return <Bench caption="Bold arrows have been used since the first event. Starting the next reading keeps them, so you can cover the rest. Changing the program starts again.">
    <PlotStage formula={faulty ? 'faulty version' : 'correct version'} status={records > 1 ? 'Too many records' : arrow === 'early' ? 'Refused' : state} tone={records > 1 ? 'danger' : arrow === 'early' ? 'warning' : 'success'}>
      <Drawing height={width => width < 360 ? 232 : 206} maxWidth={560} label={`The reading is ${state} with ${records} publication records. Arrows used: ${used.map(name => arrowNames[name]).join(', ') || 'none'}.`}>
        {width => {
          const [recordX, recordY] = width < 360 ? [8, 200] : [154, 176]; const w = Math.min(100, width * 0.27); const x = index => 4 + index * (width - 8 - w) / 2;
          const paint = name => used.includes(name) ? tone.pass : c.axis;
          const loop = (index, name) => <g><Wire d={`M${x(index) + w / 2 - 16} 86V58H${x(index) + w / 2 + 16}V74`} tone={paint(name)} width={used.includes(name) ? 3.4 : 1.8} dash={used.includes(name) ? undefined : '4 4'} /><Arrow x1={x(index) + w / 2 + 16} y1={70} x2={x(index) + w / 2 + 16} y2={86} color={paint(name)} /></g>;
          return <>
            {states.map((name, index) => <g key={name}><rect x={x(index)} y="90" width={w} height="42" rx="21" fill={state === name ? tone.product : c.plot} fillOpacity={state === name ? 0.3 : 1} stroke={state === name ? tone.product : c.axis} strokeWidth={state === name ? 3 : 1.6} /><Label x={x(index) + w / 2} y={116} size={13} halo="none">{name}</Label></g>)}
            {[['commit', 0], ['confirm', 1]].map(([name, index]) => <g key={name}><Arrow x1={x(index) + w + 2} y1={111} x2={x(index + 1) - 3} y2={111} color={paint(name)} width={used.includes(name) ? 3.4 : 1.8} dashed={used.includes(name) ? undefined : '4 4'} /><Label x={(x(index) + w + x(index + 1)) / 2} y={154} size={13}>{name}</Label></g>)}
            {loop(0, 'early')}{loop(1, 'fails')}{loop(2, 'repeat')}
            <Lines x={x(0) + w / 2} y={26} lines={['early', 'confirm']} /><Lines x={x(1) + w / 2} y={26} lines={['send', 'fails']} /><Lines x={x(2) + w / 2} y={26} lines={['repeat', 'confirm']} />
            <Label x={8} y={190} anchor="start" size={13} weight={700}>publication records</Label>{Array.from({ length: Math.min(records, 6) }, (_, index) => <rect key={index} x={recordX + index * 24} y={recordY} width="18" height="18" rx="3" fill={index ? tone.fail : tone.pass} fillOpacity=".4" stroke={index ? tone.fail : tone.pass} strokeWidth="1.8" />)}{records > 6 && <Label x={recordX + 150} y={recordY + 14} anchor="start" size={13} tone={tone.fail}>{`+${records - 6} more`}</Label>}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Actions>
      {[['commit', 'Commit'], ['fail', 'Send fails'], ['confirm', 'Confirm']].map(([event, name]) => <button key={event} type="button" className="button" aria-disabled={!can(event)} onClick={() => send(event)}>{name}</button>)}
      <button type="button" className="button" onClick={() => setReading({ ...opening, used })}>Next reading</button>
    </Actions>
    <ControlGroup title="Program">
      <ChipToggle label="Faulty version" checked={faulty} onChange={on => { setFaulty(on); setReading(opening); }} />
    </ControlGroup>
    <Result items={[['States visited', reached + ' of 3'], ['Arrows used', used.length + ' of ' + stationArrows.length], ['Records', String(records)]]}>
      {records > 1 ? 'The repeated confirmation added another record. Only a test that uses this arrow can find that.'
        : arrow === 'early' ? 'The reading is not stored yet, so the confirmation is refused and nothing changes.'
          : used.length === stationArrows.length ? 'Every arrow has been used. The records are still worth counting after each step.'
            : reached === 3 ? `All three states have been visited. Not used yet: ${stationArrows.filter(name => !used.includes(name)).map(name => arrowNames[name]).join(', ')}.`
              : arrow === 'fails' ? 'The send failed, and the reading is still stored. It can be sent again.' : 'Choose an event. A grey button does not apply to this state.'}
    </Result>
  </Bench>;
}

export function CoverageDetection() {
  const [selected, setSelected] = useState([999, 1001]);
  const [oracle, setOracle] = useState('integer');
  const { coverage, results, killed } = correctionResults(selected, oracle === 'exact');
  const names = ['starts at 1000', 'adds 9', 'subtracts 10'];
  return <Bench caption="Each row is an altered program. A cell shows what it returns for that depth. The correct answers are 999, 1000 and 1011 mm.">
    <PlotStage formula={oracle === 'exact' ? 'compare with the exact depth' : 'is it a whole number?'} status={`${killed} of 3 caught`} tone={killed === 3 ? 'success' : killed ? 'warning' : 'danger'}>
      <Drawing height={250} maxWidth={560} label={results.map(({ label, detectedBy }) => `${label}: ${detectedBy.length ? 'caught at ' + detectedBy.join(', ') : 'survives'}`).join('. ') + '.'}>
        {width => {
          const cell = Math.min(110, (width - 90) / 3); const x = index => 8 + index * cell;
          return <>
            {correctionCases.map(({ depth, expected }, index) => <g key={depth}><Label x={x(index) + cell / 2} y={18} size={13} mono weight={700} tone={selected.includes(depth) ? c.ink : c.muted}>{depth}</Label><Label x={x(index) + cell / 2} y={36} size={13} weight={500} tone={c.muted}>{'→ ' + expected}</Label></g>)}
            {results.map(({ label, detectedBy, returns }, row) => { const y = 66 + row * 62; return <g key={label}><Label x={8} y={y} anchor="start" size={13} weight={600}>{names[row]}</Label>
              {returns.map((value, index) => { const { depth, expected } = correctionCases[index]; const used = selected.includes(depth); return <Cell key={depth} x={x(index) + 2} y={y + 8} w={cell - 6} h={32} mono tone={!used ? tone.rest : value === expected ? tone.pass : tone.fail} dash={used ? undefined : '4 3'} strong={used && detectedBy.includes(depth)}>{used ? value : '·'}</Cell>; })}
              <Label x={width - 8} y={y + 29} anchor="end" size={13} tone={detectedBy.length ? tone.pass : tone.fail}>{detectedBy.length ? 'caught' : 'survives'}</Label></g>; })}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Tests">
      {correctionCases.map(({ depth }) => <ChipToggle key={depth} label={`${depth} mm`} checked={selected.includes(depth)} onChange={on => setSelected(toggled(selected, depth, on))} />)}
      <Select name="Assertion" value={oracle} onChange={setOracle} options={[['integer', 'Result is an integer'], ['exact', 'Result equals the expected depth']]} />
    </ControlGroup>
    <Result items={[['Branch coverage', coverage * 50 + '%'], ['Mutants detected', killed + ' / ' + results.length]]}>
      {killed === 3 ? coverage === 2 ? 'All three are caught. Coverage was also 100% with 999 and 1001 alone, when one mutant survived.' : 'All three are caught.'
        : oracle === 'integer' ? coverage === 2 ? 'Both branches run, some answers are wrong, and nobody compares them.' : 'A whole number is always returned, so this check never fails.'
          : coverage === 2 && killed === 2 ? 'Both branches are covered, and one altered program survives. Which depth would give it away?' : 'Exact checks catch a mutant only at a depth where it gives a different answer.'}
    </Result>
  </Bench>;
}
