import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Graph, tone } from '../parts.jsx';
import { Bench, plural, Result } from './bench.jsx';
import { fileLength, readStatements } from './record-models.js';

const written = { type: 'a', flow: 'st:flowLitresPerSecond', 'R-17': 'st:R17', '0.43': '0.43', '"Test17"': '"Test17"' };
const turtle = name => written[name] ?? 'st:' + name;

function GraphDrawing({ statements, last, quoted }) {
  return <Drawing height={286} maxWidth={440} label={'Graph with ' + (statements.map(statement => statement.join(' ')).join(', ') || 'no statements')}>
    {width => {
      const right = width - 52;
      const places = {
        'R-17': ['requirement', 46, 30], Pump17: ['pump', 46, 112], Test17: ['test', width * 0.5, 190], '"Test17"': ['value', right - 4, 112],
        TestRun: ['class', 46, 266], '0.43': ['value', width * 0.5, 266], Report17: ['report', right, 266],
      };
      const seen = new Set(statements.flatMap(([subject, , object]) => [subject, object]));
      const names = Object.keys(places).filter(name => name !== '"Test17"' || quoted);
      const nodes = Object.fromEntries(names.map(name => {
        const [kind, x, y] = places[name];
        return [name, { kind, x, y, label: name, icon: kind !== 'report' || width > 300, dash: seen.has(name) ? undefined : '3 4', tone: seen.has(name) ? undefined : c.axis }];
      }));
      return <>
        <Graph nodes={nodes} links={statements.map(([from, label, to]) => ({
          from, to, label, tone: label === last ? tone.test : c.ink, width: label === last ? 3 : 1.8,
          at: { type: [-14, 0], hasReport: [10, 0], flow: [-16, 6] }[label], anchor: label === 'flow' ? 'end' : undefined,
        }))} />
        {quoted && seen.has('"Test17"') && seen.has('Test17') && <Cross x={(width * 0.5 + right) / 2} y={152} />}
      </>;
    }}
  </Drawing>;
}

export default function TripleLab() {
  const [count, setCount] = useState(2);
  const [quoted, setQuoted] = useState(false);
  const { read, statements, repeated, reachesReport } = readStatements(count, quoted);
  return <Bench>
    <StagePair>
      <PlotStage formula="station.ttl" status={`${count} of ${fileLength} lines`}>
        <ol className="kg-file">{readStatements(fileLength, quoted).read.map(([subject, predicate, object], index) =>
          <li key={index} data-state={index < count - 1 ? 'read' : index === count - 1 ? 'now' : undefined}><code>{turtle(subject)} {turtle(predicate)} {turtle(object)} .</code></li>)}</ol>
      </PlotStage>
      <PlotStage formula="the graph so far" status={plural(statements.length, 'statement')}>
        <GraphDrawing statements={statements} last={read.at(-1)[1]} quoted={quoted} />
      </PlotStage>
    </StagePair>
    <ControlGroup title="Read the file">
      <Slider name="Lines read" min={1} max={fileLength} value={count} onChange={setCount} />
      <ChipToggle label="Put Test17 in quotes on line 2" checked={quoted} onChange={setQuoted} />
    </ControlGroup>
    <Result items={[['Lines read', count], ['Statements in the graph', statements.length], ['Path from R-17 to Report17', reachesReport ? 'Yes' : 'No']]}>
      {repeated ? 'Line 6 says what line 1 already said. The graph keeps one copy, so nothing is added.'
        : quoted && count >= 5 ? 'The report belongs to the run, but Pump17 only leads to a piece of text. The path breaks between them.'
          : quoted && count >= 3 ? 'The text "Test17" and the run Test17 are two different things. No arrow joins them.'
            : quoted && count === 2 ? 'The object is now a piece of text. Read on and see where the other lines attach.'
              : reachesReport ? 'Line by line, the arrows have joined into a path from the requirement to its report.'
                : ['', 'One line, one arrow. It joins the requirement to its pump.', 'This line starts at Pump17, where the last one ended, so the path grows.', 'The letter a says what kind of thing Test17 is.', 'The flow is a value. No path can go on from it.'][count]}
    </Result>
  </Bench>;
}
