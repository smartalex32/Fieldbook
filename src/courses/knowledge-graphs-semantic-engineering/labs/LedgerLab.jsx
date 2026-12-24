import React, { useState } from 'react';
import { ControlGroup, PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Graph, Note, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import QueryText from './QueryText.jsx';
import { reportKnown } from './integration-models.js';
import { revisionPaths } from './revision-model.js';
import { dayProjection, projectedQueries } from './revision-queries.js';

const days = [1, 2, 3, 4];

function DateGrid({ day, known }) {
  return <Drawing height={250} maxWidth={420} label={`Report of T1 for day ${day} as known at the end of day ${known}: ${reportKnown({ day, known }).T1}`}>
    {width => {
      const left = 76;
      const cell = Math.min(62, (width - left - 6) / 4);
      return <>
        <Label x={left + cell * 2} y={16} size={13} weight={700}>Report in force on day</Label>
        <Label x={4} y={60} anchor="start" size={13} weight={700}>Known by</Label>
        {days.map((column, index) => <Label key={column} x={left + cell * (index + 0.5)} y={38} size={13} tone={column === day ? c.ink : c.muted}>{column}</Label>)}
        {days.map((row, line) => <g key={row}>
          <Label x={62} y={82 + line * 48 - (line ? 0 : 1)} anchor="end" size={13} tone={row === known ? c.ink : c.muted}>day {row}</Label>
          {days.map((column, index) => {
            const { T1 } = reportKnown({ day: column, known: row });
            return <Cell key={column} x={left + index * cell + 2} y={50 + line * 48} w={cell - 4} h={44} tone={tone.test} strong={T1 === 'D2'} dash={column > row ? '4 3' : undefined}>{T1}</Cell>;
          })}
        </g>)}
        <rect x={left + (day - 1) * cell} y={48 + (known - 1) * 48} width={cell} height="48" rx="5" fill="none" stroke={c.ink} strokeWidth="3.5" />
      </>;
    }}
  </Drawing>;
}

function KnownGraph({ day, known }) {
  const answer = reportKnown({ day, known });
  const late = known === 4;
  return <Drawing height={250} maxWidth={420} label={`T1 has report ${answer.T1}. T2 has report ${answer.T2}.`}>
    {width => {
      const [left, right] = [width * 0.25, width * 0.75];
      const nodes = {
        need: { kind: 'requirement', label: 'R-17', x: width / 2, y: 24 }, T1: { kind: 'test', label: 'T1', x: left, y: 86 }, T2: { kind: 'test', label: 'T2', x: right, y: 86 },
        D2: { kind: 'report', label: 'D2', x: left, y: 158, dash: late ? undefined : '4 3', tone: late ? tone.test : tone.kind, strong: answer.T1 === 'D2' }, D1: { kind: 'report', label: 'D1', x: right, y: 158, strong: true },
      };
      return <>
        <Graph nodes={nodes} links={[{ from: 'need', to: 'T1' }, { from: 'need', to: 'T2' }, { from: 'T1', to: answer.T1, tone: tone.test, width: 3 }, { from: 'T2', to: answer.T2, tone: tone.test, width: 3 }]} />
        <Note x={Math.max(left, 86)} y={194}>{late ? 'D2: applies from day 3' : 'D2: not received yet'}</Note>
        <Label x={width / 2} y={232} size={13} weight={700}>T1 points to {answer.T1}, T2 to {answer.T2}</Label>
      </>;
    }}
  </Drawing>;
}

export default function LedgerLab() {
  const [day, setDay] = useState(3);
  const [known, setKnown] = useState(3);
  const answer = reportKnown({ day, known });
  const today = reportKnown({ day, known: 4 });
  const paths = revisionPaths({ day, depth: 2 });
  return <Bench>
    <StagePair>
      <PlotStage formula="report of T1" status={answer.T1}><DateGrid day={day} known={known} /></PlotStage>
      <PlotStage formula="the graph for this cell" status={`day ${day}, known by day ${known}`}><KnownGraph day={day} known={known} /></PlotStage>
    </StagePair>
    <ControlGroup title="Two separate dates">
      <Slider name="Day asked about" min={1} max={4} value={day} onChange={setDay} />
      <Slider name="Known by the end of day" min={1} max={4} value={known} onChange={setKnown} />
    </ControlGroup>
    <Result items={[['Answer then', answer.T1], ['Answer with today’s ledger', today.T1]]}>
      {answer.T1 !== today.T1 ? `At the end of day ${known} the ledger still said D1. We now know that D2 was in force on day ${day}, but nobody could read that before day 4.`
        : answer.T1 === 'D2' ? `D2 arrived on day 4 and applies from day 3. So the answer for day ${day} is D2.`
          : known === 4 ? `The late entry only applies from day 3. The answer for day ${day} is still D1.` : `The answer is D1. The entry that arrives on day 4 does not change day ${day}.`}
    </Result>
    <QueryText query={projectedQueries.reports} project={language => dayProjection(paths, language)}
      note={`This data shows day ${day} with today’s ledger. It has no filter for the day a link was recorded, so it matches the bottom row of the grid.`} />
  </Bench>;
}
