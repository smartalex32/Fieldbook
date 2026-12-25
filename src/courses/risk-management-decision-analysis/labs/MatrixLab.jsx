import React, { useState } from 'react';
import { c, ControlGroup, Drawing, Mark, Note, PlotStage, ProjectLab, show, Slider, StagePair, Status, tone } from './parts.jsx';
import { compareRisks, severe } from './matrix-model.js';

const first = { A: 'A first', B: 'B first', tie: 'a tie' };

export default function MatrixLab() {
  const [code, setCode] = useState(3);
  const [chance, setChance] = useState(2);
  const [hours, setHours] = useState(2);
  const { scores, losses, byScore, byLoss } = compareRisks(code, chance / 100, hours);
  const agree = byScore === byLoss;
  return <ProjectLab
    result={`The scores say ${first[byScore]}. The estimates say ${first[byLoss]}. ${agree ? 'They agree here, although the score never looked at the estimates.' : 'The score cannot settle this choice.'}`}
    items={[['Scores, A and B', `1 × ${code} = ${scores.a}, 2 × 2 = ${scores.b}`], ['Average loss for A', `0.5% × ${severe.hours} h = ${show(losses.a, 2)} h per shift`], ['Average loss for B', `${chance}% × ${hours} h = ${show(losses.b, 2)} h per shift`]]}
    caption="Both risks are invented. Each loses the stated hours or nothing. B can move anywhere inside its bands without leaving its cell. Average loss is one useful comparison, and a limit on severe losses may still matter more.">
    <StagePair>
      <PlotStage formula="What the matrix sees" status={`by score: ${first[byScore]}`}>
        <Drawing height={250} maxWidth={420} label={`Three by three matrix. A is in the low likelihood, high severity cell with score ${scores.a}. B is in the middle cell with score ${scores.b}.`}>{width => {
          const w = (width - 84) / 3;
          return <><Note x={8} y={18} anchor="start">likelihood code</Note>{[3, 2, 1].map((likelihood, row) => <g key={likelihood}><Mark x={60} y={56 + row * 54} anchor="end" mono>{likelihood}</Mark>{[1, 2, 3].map((severity, column) => {
            const mine = likelihood === 1 && severity === 3 ? 'A' : likelihood === 2 && severity === 2 ? 'B' : null;
            const color = mine && (byScore === mine || byScore === 'tie') ? tone.fault : mine ? tone.work : c.axis;
            const x = 72 + column * w;
            return <g key={severity}><rect x={x} y={28 + row * 54} width={w - 4} height="50" rx="3" fill={color} fillOpacity={mine ? 0.2 : 0.06} stroke={color} strokeWidth={mine ? 2.4 : 1} />{mine && <><Status x={x + 20} y={53 + row * 54} is={mine} color={color} r={11} /><Mark x={x + 38} y={58 + row * 54} anchor="start" mono halo="none">{scores[mine.toLowerCase()]}</Mark></>}</g>;
          })}</g>)}
            {[1, 2, code].map((value, column) => <Mark key={column} x={72 + column * w + w / 2 - 2} y={208} mono color={column === 2 ? tone.change : c.ink}>{value}</Mark>)}<Note x={72 + 1.5 * w} y={230}>severity code</Note></>;
        }}</Drawing>
      </PlotStage>
      <PlotStage formula="What the estimates say" status={`by loss: ${first[byLoss]}`}>
        <Drawing height={250} maxWidth={420} label={`Average hours lost in one shift: A ${show(losses.a, 2)}, B ${show(losses.b, 2)}.`}>{width => {
          const x = value => 40 + value * (width - 100);
          return <>{[['A', losses.a, 46], ['B', losses.b, 122]].map(([name, value, y]) => { const color = byLoss === name ? tone.fault : tone.work; return <g key={name}><Status x={20} y={y + 18} is={name} color={color} r={11} /><rect x={x(0)} y={y} width={Math.max(2, x(value) - x(0))} height="36" fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.8" /><Mark x={x(value) + 8} y={y + 23} anchor="start" mono>{show(value, 2)}</Mark></g>; })}
            <path d={`M${x(0)} 184H${x(1)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 0.5, 1].map(at => <Note key={at} x={x(at)} y={204} mono>{at}</Note>)}<Note x={x(0.5)} y={228}>average hours lost in one shift</Note></>;
        }}</Drawing>
      </PlotStage>
    </StagePair>
    <ControlGroup title="Change the labels, then the facts">
      <Slider name="Code for high severity" value={code} min={3} max={9} onChange={setCode} format={value => String(value)} />
      <Slider name="Chance of B" value={chance} min={1} max={10} onChange={setChance} format={value => value + '% per shift'} />
      <Slider name="Loss from B" value={hours} min={1} max={10} onChange={setHours} format={value => value + ' h'} />
    </ControlGroup>
  </ProjectLab>;
}
