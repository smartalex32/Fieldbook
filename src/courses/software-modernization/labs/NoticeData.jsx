import React, { useLayoutEffect, useRef, useState } from 'react';
import { Actions, Bench } from '../../../components/lab/Bench.jsx';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Cross, Drawing, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Arrow, Cell, tone } from '../parts.jsx';
import { compareNoticeData, initialNoticeData, stepNoticeData } from './notice-data.js';
import ScrollableTable from './ScrollableTable.jsx';
import '../modernization.css';

function FieldDrawing({ rows, writer, expanded, compared, promoted }) {
  return <Drawing height={246} maxWidth={620} label={rows.map(row => `${row.key}: text ${row.earlier}, number ${row.candidate ?? 'empty'}`).join('. ') + `. Readers use the ${promoted ? 'number' : 'text'} field.`}>
    {width => {
      const w = Math.min(110, (width - 104) / 2);
      const text = 44;
      const number = width - 36 - w;
      const both = writer === 'compatible';
      const middle = [text + w / 2, number + w / 2];
      const reader = middle[promoted ? 1 : 0];
      return <>
        <Cell x={width / 2 - 70} y={6} w={140} h={30} tone={both ? tone.next : tone.old} strong>{both ? 'both fields' : 'earlier writer'}</Cell>
        <Arrow x1={width / 2 - 40} y1={38} x2={middle[0]} y2={58} color={tone.old} />{both && expanded ? <Arrow x1={width / 2 + 40} y1={38} x2={middle[1]} y2={58} color={tone.next} /> : <><Wire d={`M${width / 2 + 40} 38L${middle[1]} 58`} tone={tone.rest} dash="3 5" /></>}
        <Label x={middle[0]} y={76} size={13} weight={700} tone={tone.old}>text</Label><Label x={middle[1]} y={76} size={13} weight={700} tone={tone.next}>number</Label>
        {rows.map((row, index) => { const y = 86 + index * 38; return <g key={row.key}><Label x={8} y={y + 20} anchor="start" size={13} mono>{row.key}</Label>
          <Cell x={text} y={y} w={w} h={30} tone={tone.old} mono>{`"${row.earlier}"`}</Cell><Cell x={number} y={y} w={w} h={30} tone={!expanded ? tone.rest : tone.next} dash={row.candidate === null ? '5 4' : undefined} mono>{row.candidate ?? ''}</Cell>
          {compared && (row.status === 'Match' ? <Tick x={width - 16} y={y + 15} /> : row.status === 'Divergence' ? <Cross x={width - 16} y={y + 15} /> : <Label x={width - 16} y={y + 20} size={15} tone={tone.rest}>?</Label>)}</g>; })}
        <Arrow x1={reader} y1={226} x2={reader} y2={202} color={tone.good} /><Label x={reader} y={242} size={13} tone={tone.good}>readers use this</Label>
      </>;
    }}
  </Drawing>;
}

export default function NoticeData() {
  const [state, setState] = useState(initialNoticeData);
  const copyButton = useRef(null);
  const decision = useRef(null);
  const act = (action, writer) => setState(current => stepNoticeData(current, action, writer));
  const expanded = state.phase !== 'Earlier reads';
  const promoted = state.phase === 'Candidate reads';
  const rows = compareNoticeData(state.rows);
  const differs = state.compared && rows.some(row => row.status === 'Divergence');
  const incomplete = state.compared && rows.some(row => row.status === 'Indeterminate');

  useLayoutEffect(() => {
    if (promoted) decision.current.focus();
    else if (expanded) copyButton.current.focus();
  }, [expanded, promoted]);

  return <Bench caption="Three loans of the workshop. An edit always changes loan R2.">
    <PlotStage formula={state.phase} status={differs ? 'Values differ' : incomplete ? 'Values missing' : state.compared ? 'Compared' : 'Not compared'} tone={differs ? 'danger' : state.compared && !incomplete ? 'success' : 'primary'}>
      <FieldDrawing rows={rows} writer={state.writer} expanded={expanded} compared={state.compared} promoted={promoted} />
    </PlotStage>
    <Actions>
      <button className="button" type="button" onClick={() => act('expand')} disabled={expanded}>Expand fields</button>
      <button ref={copyButton} className="button" type="button" onClick={() => act('copy')} disabled={!expanded || promoted}>Copy from text</button>
      <button className="button" type="button" onClick={() => act('edit')} disabled={!expanded || promoted}>Apply late edit</button>
      <button className="button" type="button" onClick={() => act('compare')} disabled={!expanded || promoted}>Compare by key</button>
      <button className="button" type="button" onClick={() => act('promote')} disabled={!expanded || promoted}>Promote reads</button>
    </Actions>
    <p className="modern-decision" ref={decision} tabIndex={-1} role="status">{state.message}</p>
    <ControlGroup title="Who changes the data">
      <fieldset className="modern-plain-fieldset" disabled={promoted}>
        <Select name="Assumed active writer" value={state.writer} onChange={value => act('select-writer', value)}
          options={[['earlier', 'Earlier writer (text only)'], ['compatible', 'Compatible writer (both fields)']]} />
      </fieldset>
    </ControlGroup>
    <Metrics items={[
      ['Values in text', rows.length],
      ['Values in number', rows.filter(row => row.candidate !== null).length],
      ['Last edit seen in both fields', state.writerWitness ?? 'none yet'],
    ]} />
    <details className="modern-details">
      <summary>Stored values and comparison</summary>
      <ScrollableTable label="Notice comparison table">
        <table>
          <thead><tr><th scope="col">Loan</th><th scope="col">Text (days)</th><th scope="col">Integer (days)</th><th scope="col">Comparison</th></tr></thead>
          <tbody>{rows.map(row => <tr key={row.key}>
            <th scope="row">{row.key}</th>
            <td>{row.earlier}</td>
            <td>{row.candidate ?? (expanded ? 'Missing' : 'Pending expansion')}</td>
            <td>{state.compared ? row.status : 'Indeterminate'}</td>
          </tr>)}</tbody>
        </table>
      </ScrollableTable>
    </details>
  </Bench>;
}
