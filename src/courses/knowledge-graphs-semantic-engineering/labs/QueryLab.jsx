import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Graph, Note, Row, tone } from '../parts.jsx';
import { Bench, plural, Result } from './bench.jsx';
import { evidenceQuery } from './query-models.js';

const lines = [
  ['st:R17 st:concerns ?pump .', 'follow the requirement to its pump'],
  ['?pump st:hasTest ?run .', 'follow the pump to its tests'],
  ['st:R17 st:condition ?condition . ?run st:condition ?condition .', 'R-17 and the run must share one condition'],
  ['st:R17 st:minimumFlowLitresPerSecond ?minimum . ?run st:flowLitresPerSecond ?flow . FILTER (?flow >= ?minimum)', 'read both flows and compare them'],
  ['OPTIONAL { ?run st:hasReport ?report }', 'add the report if there is one'],
];

function QueryDrawing({ steps, step, minimum, sameCondition, reportLinked }) {
  const rows = steps[step - 1];
  const alive = new Set(rows.map(row => row['?run']));
  const seen = new Set(steps[1].map(row => row['?run']));
  const reported = step === 5 && rows.some(row => row['?report']);
  return <Drawing height={332} maxWidth={480} label={`After step ${step}: ${rows.map(row => [row['?pump'], row['?run'], row['?flow'], row['?report']].filter(Boolean).join(' ')).join('; ') || 'no rows'}`}>
    {width => {
      const [left, middle, right] = [40, width / 2 + 4, width - 30];
      const run = (id, x, label, options) => {
        const lost = step >= 2 && seen.has(id) && !alive.has(id);
        return { x, y: 112, label, icon: false, dash: step < 2 || lost ? '4 3' : undefined, tone: lost ? tone.stop : undefined, strong: step >= 2 && alive.has(id), ...options };
      };
      const nodes = {
        need: { kind: 'requirement', label: 'R-17', x: left, y: 24, strong: true }, pump: { kind: 'pump', label: 'Pump17', x: middle, y: 24, strong: true },
        Test17: run('Test17', left - 6, 'Test17', { kind: 'test' }), clogged: run('Test17Clogged', middle, 'Test17Clogged', { kind: 'test', w: 106 }),
        Sim17: { kind: 'sim', label: 'Sim17', x: right, y: 112, icon: false, dash: '4 3' }, report: { kind: 'report', label: 'Report17', x: left + 4, y: 196, icon: false, strong: reported, dash: reported ? undefined : '4 3', w: 76 },
      };
      const lit = (on, width_ = 3) => on ? { tone: tone.test, width: width_ } : { tone: c.axis, width: 1.4 };
      const table = step === 1 ? [['?pump'], [90], rows.map(row => [row['?pump']])] : [['?run', '?flow', '?report'], [106, 56, 78],
        rows.map(row => [row['?run'], step >= 4 ? row['?flow'].toFixed(2) : '', step === 5 ? row['?report'] ?? 'blank' : ''])];
      return <>
        <Graph nodes={nodes} links={[
          { from: 'need', to: 'pump', label: width > 330 ? 'concerns' : undefined, ...lit(true) }, { from: 'pump', to: 'Test17', ...lit(step >= 2 && alive.has('Test17')) },
          { from: 'pump', to: 'clogged', ...lit(step >= 2 && alive.has('Test17Clogged')) }, { from: 'pump', to: 'Sim17', tone: c.axis, width: 1.4, dash: '3 4' },
          ...(reportLinked ? [{ from: 'Test17', to: 'report', ...lit(reported) }] : []),
        ]} />
        <Note x={4} y={56} anchor="start" tone={step === 4 ? tone.need : c.muted}>at least {minimum.toFixed(2)}</Note><Note x={4} y={72} anchor="start" tone={step === 3 ? tone.need : c.muted}>clean filter</Note>
        <Note x={middle} y={144}>0.43, clogged</Note><Note x={right + 24} y={144} anchor="end">0.46</Note>
        <Note x={2} y={146} anchor="start">0.43</Note>{reportLinked && <Label x={left + 12} y={177} anchor="start" size={13}>hasReport</Label>}
        {step >= 2 && !alive.has('Test17Clogged') && <Cross x={middle} y={76} />}
        {step >= 2 && !alive.has('Test17') && <Cross x={(left - 6 + middle) / 2 - 14} y={74} />}
        {!reportLinked && <Label x={left + 4} y={168} size={13} tone={tone.stop}>no link</Label>}
        <Label x={4} y={240} anchor="start" size={13} weight={700}>{plural(rows.length, 'row')} so far</Label>
        <Row x={6} y={250} widths={table[1]} values={table[0]} tone={tone.kind} />
        {table[2].map((row, index) => <Row key={index} x={6} y={276 + index * 26} widths={table[1]} values={row} tone={tone.test} marks={row[2] === 'blank' ? { 2: { dash: '4 3' } } : {}} />)}
        {!rows.length && <Label x={14} y={294} anchor="start" size={13} tone={tone.stop}>nothing left</Label>}
        {!sameCondition && step >= 3 && alive.has('Test17Clogged') && <Label x={middle} y={160} size={13} tone={tone.stop}>wrong condition</Label>}
      </>;
    }}
  </Drawing>;
}

function explain({ steps, step, sameCondition, reportLinked, minimum }) {
  const rows = steps[step - 1];
  if (!rows.length) return step === 4 ? `Both runs measured 0.43, which is below ${minimum.toFixed(2)}. No row passes the filter.` : 'There is no row left to extend. An optional report cannot bring one back.';
  if (step === 1) return 'Only one pump fits the first line, so there is one row.';
  if (step === 2) return 'Two tests are linked to Pump17, so the row becomes two. Sim17 is left out, because its link is hasSimulation.';
  if (!sameCondition && step === 3) return 'This line is switched off. The run with the clogged filter stays in, although R-17 asks for a clean one.';
  if (step === 3) return 'R-17 and the run must share one value of ?condition. The clogged run drops out.';
  if (step === 4) return sameCondition ? `0.43 is at least ${minimum.toFixed(2)}, so Test17 stays.` : `Both flows are at least ${minimum.toFixed(2)}. The filter on flow does not notice the clogged filter.`;
  if (!sameCondition) return `Two rows look like evidence, but one used the wrong condition.${reportLinked ? ' It has no report, so that field stays blank.' : ''}`;
  return reportLinked ? 'The report is there, so its name fills the last field. This is the row in the worked example.' : 'The link is missing, but the row survives with a blank. If the report were required, the row would vanish.';
}

export default function QueryLab() {
  const [step, setStep] = useState(2);
  const [minimum, setMinimum] = useState(0.40);
  const [sameCondition, setSameCondition] = useState(true);
  const [reportLinked, setReportLinked] = useState(true);
  const state = { steps: evidenceQuery({ minimum, sameCondition, reportLinked }), step, minimum, sameCondition, reportLinked };
  const rows = state.steps[step - 1];
  return <Bench>
    <StagePair>
      <PlotStage formula="the query" status={`line ${step} of ${lines.length}`}>
        <ol className="kg-file">{lines.map(([code, meaning], index) =>
          <li key={code} data-state={index < step - 1 ? 'read' : index === step - 1 ? 'now' : undefined} data-off={index === 2 && !sameCondition || undefined}><code>{code}</code><span>{index === 2 && !sameCondition ? 'switched off' : meaning}</span></li>)}</ol>
      </PlotStage>
      <PlotStage formula="what fits so far" status={plural(rows.length, 'row')} tone={rows.length ? 'primary' : 'danger'}>
        <QueryDrawing {...state} />
      </PlotStage>
    </StagePair>
    <ControlGroup title="Run the query">
      <Slider name="Lines applied" min={1} max={lines.length} value={step} onChange={setStep} />
      <Slider name="Minimum flow of R-17 (L/s)" min={0.38} max={0.46} step={0.01} value={minimum} format={value => value.toFixed(2)} onChange={value => setMinimum(Math.round(value * 100) / 100)} />
      <ChipToggle label="Require the same condition" checked={sameCondition} onChange={setSameCondition} />
      <ChipToggle label="Test17 has a report link" checked={reportLinked} onChange={setReportLinked} />
    </ControlGroup>
    <Result items={[['Rows after this line', rows.length], ['Rows at the end', state.steps[4].length]]}>{explain(state)}</Result>
  </Bench>;
}
