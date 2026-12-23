import React, { useState } from 'react';
import { LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Note } from '../figures/parts.jsx';
import { tone } from '../tones.js';
import { count, decimal, PaddedDrawing, percent } from './LabControls.jsx';
import { vectorise } from './simd.js';

const looks = { work: tone.value, masked: tone.wait, off: tone.idle };
const plural = (value, noun) => `${value} ${noun}${value === 1 ? '' : 's'}`;

/** One row for each instruction the loop issues, with its lanes from left to right. */
function LaneDrawing({ result, lanes, sentence }) {
  const { rows, scalar } = result;
  const rowHeight = rows.length + scalar.length > 12 ? 22 : 28;
  return <PaddedDrawing height={30 + (rows.length + scalar.length) * rowHeight + 6} maxWidth={620} label={sentence}>
    {width => {
      const left = 26;
      const cell = (width - left) / lanes;
      const row = index => 28 + index * rowHeight;
      return <>
        <Note x={left} y={14} anchor="start">{lanes} lanes, one row per instruction</Note>
        {rows.map(({ cells }, index) => <g key={index}>
          <Note x={left - 8} y={row(index) + rowHeight / 2 + 3} anchor="end" mono tone={c.muted}>{index + 1}</Note>
          {cells.map((kind, lane) => <Cell key={lane} x={left + lane * cell + 1} y={row(index)} w={cell - 2} h={rowHeight - 4} fill={looks[kind]} strong={kind === 'work'} empty={kind !== 'work'} label={cell >= 24 && kind === 'work' ? String(index * lanes + lane) : undefined} />)}
        </g>)}
        {scalar.map((element, i) => { const index = rows.length + i; return <g key={element}>
          <Note x={left - 8} y={row(index) + rowHeight / 2 + 3} anchor="end" mono tone={c.muted}>{index + 1}</Note>
          <Cell x={left + 1} y={row(index)} w={Math.max(26, cell - 2)} h={rowHeight - 4} fill={tone.value} strong label={String(element)} />
          <Note x={left + Math.max(26, cell) + 10} y={row(index) + rowHeight / 2 + 3} anchor="start" tone={c.muted}>an ordinary addition</Note>
        </g>; })}
      </>;
    }}
  </PaddedDrawing>;
}

export default function SimdLab() {
  const [elements, setElements] = useState(35);
  const [lanes, setLanes] = useState(8);
  const [tail, setTail] = useState('mask');
  const [every, setEvery] = useState(1);
  const result = vectorise({ elements, lanes, tail, every });
  const { rows, scalar, rest, useful, issued } = result;
  const sentence = `${plural(rows.length, 'vector addition')}${scalar.length ? ` and ${plural(scalar.length, 'ordinary addition')}` : ''} do the work of ${plural(useful, 'separate addition')}.`;
  return <LabInstrument className="arch-lab">
    <PlotStage formula={`${elements} = ${Math.floor(elements / lanes)} × ${lanes} + ${rest}`} status={plural(issued, 'instruction')}><LaneDrawing {...{ result, lanes, sentence }} /></PlotStage>
    <p role="status">{sentence}</p>
    <Legend items={[['Adds one value', tone.value], ...(every > 1 && rows.length ? [['Switched off, value not needed', tone.wait]] : []), ...(rest && tail === 'mask' ? [['Switched off, no value left', tone.idle]] : [])]} />
    <Slider name="Values to process" value={elements} min={1} max={35} format={count('values')} onChange={setElements} />
    <Segmented label="Lanes" value={lanes} options={[[4, '4'], [8, '8'], [16, '16']]} onChange={setLanes} />
    {rest > 0 && <Segmented label="Values left over" value={tail} options={[['mask', 'Mask the lanes'], ['scalar', 'One at a time']]} onChange={setTail} />}
    <Segmented label="Values that need the addition" value={every} options={[[1, 'All'], [2, 'Every second']]} onChange={setEvery} />
    <Metrics items={[['Additions issued', issued], ['Additions without lanes', useful], ['Fewer additions', `${decimal(result.speedup)}×`], ['Lanes doing useful work', percent(result.laneUse)]]} />
  </LabInstrument>;
}
