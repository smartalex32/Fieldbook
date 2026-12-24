import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Lines, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { applyStationChanges, stationChanges } from './models.js';

function LogDrawing({ count, rows, ignored }) {
  return <Drawing height={262} maxWidth={560} label={`After ${count} changes: ` + Object.entries(rows).map(([station, { site, position }]) => `${station} ${site ?? 'deleted'} at ${position}`).join(', ')}>
    {width => {
      const w = Math.min(104, (width - 8) / 5);
      const left = (width - 5 * w) / 2;
      const entries = [{ position: 100, station: 'copy', site: 'of all' }, ...stationChanges];
      return <>
        <Label x={left} y={16} anchor="start" size={13} weight={700}>Changes from the source</Label>
        {entries.map(({ position, station, site }, index) => {
          const applied = index <= count;
          const x = left + index * w;
          return <g key={index}>
            <Cell x={x + 1} y={26} w={w - 3} h={56} tone={index ? tone.source : tone.lookup} strong={index === count} dash={applied ? undefined : '4 3'} />
            <Lines x={x + w / 2} y={49} gap={18} halo="none" tone={applied ? c.ink : c.muted} lines={index ? [station + (site ? ' to' : ''), site ?? 'delete'] : ['all', 'rows']} />
            <Label x={x + w / 2} y={100} size={13} mono tone={index === count ? c.ink : c.muted}>{position}</Label>
          </g>;
        })}
        {ignored && <Cross x={left + (count + 0.5) * w} y={116} />}
        {!ignored && <Arrow x1={left + (count + 0.5) * w} y1={106} x2={width / 2} y2={138} color={count ? tone.source : tone.lookup} />}
        <Label x={left} y={150} anchor="start" size={13} weight={700}>The copy</Label>
        {Object.entries(rows).map(([station, { site, position }], index) => {
          const y = 160 + index * 46;
          const part = Math.min(180, (width - 8) / 3);
          const back = station === 'A' && count === 4 && site;
          const colour = back ? tone.stop : site ? tone.reading : tone.rest;
          return <g key={station}>
            <Cell x={left} y={y} w={part * 0.5} h={38} tone={colour} dash={site ? undefined : '4 3'}>{station}</Cell>
            <Cell x={left + part * 0.5} y={y} w={part * 1.3} h={38} tone={colour} strong={Boolean(back)} dash={site ? undefined : '4 3'}>{site ?? 'deleted'}</Cell>
            <Cell x={left + part * 1.8} y={y} w={part * 1.2} h={38} tone={tone.lookup}>{'from ' + position}</Cell>
          </g>;
        })}
      </>;
    }}
  </Drawing>;
}

export default function ChangeLab() {
  const [count, setCount] = useState(0);
  const [checkPosition, setCheckPosition] = useState(true);
  const { rows, ignored } = applyStationChanges(count, checkPosition);
  const back = count === 4 && !ignored;
  return <Bench>
    <PlotStage formula="snapshot first, then the log" status={back ? 'A is back by mistake' : ignored ? 'Old change ignored' : count + ' applied'} tone={back ? 'danger' : 'success'}>
      <LogDrawing count={count} rows={rows} ignored={ignored} />
    </PlotStage>
    <ControlGroup title="Follow the log">
      <Slider name="Changes received" min={0} max={4} value={count} onChange={setCount} />
      {count === 4 && <ChipToggle label="Check the position first" checked={checkPosition} onChange={setCheckPosition} />}
    </ControlGroup>
    <Result items={[['Stations in the copy', Object.values(rows).filter(({ site }) => site).length], ['A', rows.A.site ?? 'deleted'], ['B', rows.B.site]]}>
      {[
        'The snapshot holds both stations as they were at position 100.', 'Station A moved to West.', 'Station B moved to Port.', 'Station A was removed. The copy keeps a note of the position.',
        ignored ? 'The change from 105 arrives again. A was deleted at 121, so the older change is ignored.' : 'Without the check, the old change from 105 brings a deleted station back.',
      ][count]}
    </Result>
    <p className="lab-caption">“From” shows the position of the change that set each row. A deleted row stays only as a note and readers do not see it.</p>
  </Bench>;
}
