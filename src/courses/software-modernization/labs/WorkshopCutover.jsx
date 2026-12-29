import React, { useLayoutEffect, useRef, useState } from 'react';
import { Actions, Bench } from '../../../components/lab/Bench.jsx';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Arrow, Cell, tone } from '../parts.jsx';
import { advanceCutover, changeCutoverEvidence, compareCutover, initialCutover, phases, recordCutoverWindow, rollBackCutover } from './cutover.js';
import ScrollableTable from './ScrollableTable.jsx';
import '../modernization.css';

function RouteDrawing({ phase, evidence, answer }) {
  const { label, share } = phases[phase];
  const retired = label === 'Retired';
  const shadow = label === 'Shadow';
  const answerTone = answer.status === 'Match' ? tone.good : answer.status === 'Divergence' ? tone.stop : tone.rest;
  return <Drawing height={330} maxWidth={620} label={`Live routes by phase. Current phase ${label}, candidate share ${share} percent.`}>
    {width => {
      const gap = (width - 24) / 20;
      const half = width / 2;
      const box = Math.min(150, half - 14);
      const left = 8 + box / 2;
      const right = width - 8 - box / 2;
      return <>
        <Label x={8} y={18} anchor="start" size={13} weight={600}>100 live requests</Label><Label x={width - 8} y={18} anchor="end" size={13} mono tone={tone.next}>{share}% new</Label>
        {Array.from({ length: 100 }, (_, index) => { const next = index % 20 >= 20 - share / 5; const colour = next ? tone.next : tone.old; return <circle key={index} cx={12 + (index % 20 + 0.5) * gap} cy={36 + Math.floor(index / 20) * 14} r={Math.min(5, gap * 0.42)} fill={colour} fillOpacity={next ? 0.95 : 0.4} stroke={colour} />; })}
        {share < 100 && <Arrow x1={left} y1={104} x2={left} y2={128} color={tone.old} />}{share > 0 ? <Arrow x1={right} y1={104} x2={right} y2={128} color={tone.next} /> : shadow ? <Wire d={`M${left + 20} 116H${right}V126`} tone={tone.next} dash="4 4" /> : null}
        {shadow && <Label x={right} y={109} size={13} tone={tone.next}>private copy</Label>}
        <Cell x={8} y={132} w={box} h={38} tone={retired ? tone.rest : tone.old} strong={!retired} dash={retired ? '5 4' : undefined}>{retired ? 'removed' : 'earlier version'}</Cell><Cell x={width - 8 - box} y={132} w={box} h={38} tone={tone.next} strong={share > 0}>new version</Cell>
        <Label x={right} y={196} size={13} weight={500}>next answer</Label><Cell x={width - 8 - box} y={204} w={box} h={32} tone={answerTone} strong dash={answer.observed ? undefined : '5 4'}>{phase === 0 ? 'not running' : answer.observed ?? 'no result'}</Cell>
        <Label x={left} y={196} size={13} weight={500}>agreed answer</Label><Cell x={8} y={204} w={box} h={32} tone={tone.good}>{answer.expected}</Cell>
        {[[evidence.overlap, 'one writer'], [!retired && evidence.earlierCompatible, retired ? 'old way back is gone' : 'way back works'], [evidence.retirementReady, retired ? 'users moved, new plan practised' : 'users all moved']].map(([ok, name], index) => <g key={name}>{ok ? <Tick x={18} y={260 + index * 26} /> : <Cross x={18} y={260 + index * 26} size={5} tone={retired || (index === 2 && phase < 3) ? tone.rest : tone.stop} />}<Label x={34} y={265 + index * 26} anchor="start" size={13} weight={500} tone={ok ? c.ink : c.muted}>{name}</Label></g>)}
      </>;
    }}
  </Drawing>;
}

export default function WorkshopCutover() {
  const [state, setState] = useState(initialCutover);
  const advanceButton = useRef(null);
  const rollbackButton = useRef(null);
  const { evidence, windows } = state;
  const set = (key, value) => setState(previous => changeCutoverEvidence(previous, key, value));
  const current = phases[state.phase];
  const next = phases[state.phase + 1];
  const compare = compareCutover(state);

  useLayoutEffect(() => {
    if (state.decision === 'Rolled back') advanceButton.current.focus();
    if (state.decision === 'Retirement approved') rollbackButton.current.focus();
  }, [state.decision]);

  return <Bench caption="The canary always serves 10 of 100 requests. A recorded window keeps the results that were true when you recorded it.">
    <div className="modern-lab-results">
      <PlotStage formula={`${state.phase + 1} of 5: ${current.label}`} status={current.window ? windows[current.window] ? 'Window recorded' : 'Nothing recorded' : 'No window here'} tone={current.window && windows[current.window] ? 'success' : 'primary'}>
        <RouteDrawing phase={state.phase} evidence={evidence} answer={compare[1]} />
      </PlotStage>
      <ScrollableTable label="Cutover comparison table">
        <table>
          <caption>{current.window
            ? current.window + (windows[current.window] ? ' recorded' : ' awaiting record')
            : 'Evidence at ' + current.label}</caption>
          <thead><tr><th scope="col">Check</th><th scope="col">Expected</th><th scope="col">Observed</th><th scope="col">Result</th></tr></thead>
          <tbody>{compare.map(row => <tr key={row.check}>
            <th scope="row">{row.check}</th>
            <td>{row.expected}</td>
            <td>{row.observed ?? 'Missing'}</td>
            <td>{row.status}</td>
          </tr>)}</tbody>
        </table>
      </ScrollableTable>
    </div>
    <Actions>
      {current.window && <button type="button" className="button" onClick={() => setState(recordCutoverWindow)}>
        Record {current.window.toLowerCase()}
      </button>}
      <button ref={advanceButton} type="button" className="button button-primary" disabled={!next} onClick={() => setState(advanceCutover)}>{next ? {
        Shadow: 'Start shadow',
        Canary: 'Attempt canary',
        Cutover: 'Attempt cutover',
        Retired: 'Attempt retirement',
      }[next.label] : 'Retirement complete'}</button>
      <button ref={rollbackButton} type="button" className="button" disabled={state.phase < 2}
        onClick={() => setState(rollBackCutover)}>Request rollback</button>
    </Actions>
    <p className="modern-decision" role="status"><strong>{state.decision}.</strong> {state.message}</p>
    <ControlGroup title="Results that you supply">
      <fieldset className="modern-plain-fieldset" disabled={state.phase > 0}>
        <Select name="Candidate case" value={evidence.caseId} onChange={value => set('caseId', value)} options={[['fee', 'Java fee quote'], ['notice', 'TypeScript loan notice']]} />
      </fieldset>
      <fieldset className="modern-plain-fieldset" disabled={!next}>
        <Select name="Boundary observation" value={evidence.observation} onChange={value => set('observation', value)} options={[['divergent', 'Divergent'], ['missing', 'Missing'], ['matching', 'Matching']]} />
      </fieldset>
      <ChipToggle label="Only one program writes" checked={evidence.overlap} onChange={value => set('overlap', value)} disabled={!next} />
      <ChipToggle label="The earlier path can read and safely write current data" checked={evidence.earlierCompatible} onChange={value => set('earlierCompatible', value)} disabled={!next} />
      {next?.label === 'Retired' && <ChipToggle label="All consumers verified, new recovery practised" checked={evidence.retirementReady} onChange={value => set('retirementReady', value)} />}
    </ControlGroup>
    <Metrics items={[
      ['Earlier live share', (100 - current.share) + '%'],
      ['Candidate live share', current.share + '%'],
      ['Recorded windows', Object.keys(windows).filter(window => windows[window]).join(' · ') || 'None'],
    ]} />
  </Bench>;
}
