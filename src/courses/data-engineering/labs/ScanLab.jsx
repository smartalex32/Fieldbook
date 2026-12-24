import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Cell, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { scanColumns, scanGroups, scanPlan } from './models.js';

const columnTotal = scanColumns.reduce((sum, { size }) => sum + size, 0);
const rowsShown = 4;

const lowest = 285;
const highest = 303;

function StoreDrawing({ blocks, byColumn, atLeast }) {
  return <Drawing height={316} maxWidth={620} label={`${blocks.filter(({ read }) => read).length} of ${blocks.length} blocks are read.`}>
    {width => {
      const right = width < 420 ? width - 4 : width - 110;
      const px = size => size * (right - 4) / columnTotal;
      const centre = column => 4 + px(scanColumns.slice(0, column).reduce((sum, { size }) => sum + size, 0) + scanColumns[column].size / 2);
      const kx = kelvins => 8 + (kelvins - lowest) * (right - 104) / (highest - lowest);
      return <>
        {byColumn ? <>
          <Label x={centre(1)} y={14} size={13} weight={500}>station</Label><line x1={centre(1)} x2={centre(1)} y1="18" y2="32" stroke={c.muted} />
          {[[0, 'time'], [2, 'K'], [3, 'diagnostics']].map(([column, name]) => <Label key={name} x={centre(column)} y={31} size={13} weight={500}>{name}</Label>)}
        </> : <><Label x={4} y={18} anchor="start" size={13} weight={500}>one record</Label><path d={`M5 32V26H${3 + px(columnTotal) / rowsShown}V32`} fill="none" stroke={c.muted} strokeWidth="1.4" /></>}
        {scanGroups.map(({ day, min, max }, group) => {
          const y = 72 + group * 60 + (day === 4 ? 26 : 0);
          let x = 4;
          return <g key={group}>
            {group % 2 === 0 && <Label x={4} y={y - 21} anchor="start" size={13} weight={700}>{day} December</Label>}
            {byColumn && <g>
              <Label x={right} y={y - 5} anchor="end" size={13} mono tone={c.muted}>{min}–{max} K</Label>
              <line x1={kx(lowest)} x2={kx(highest)} y1={y - 9} y2={y - 9} stroke={c.muted} strokeWidth="1" />
              <line x1={kx(min)} x2={kx(max)} y1={y - 9} y2={y - 9} stroke={max < atLeast ? c.muted : tone.reading} strokeWidth="5" />
              <line x1={kx(atLeast)} x2={kx(atLeast)} y1={y - 15} y2={y - 3} stroke={tone.limit} strokeWidth="2.6" />
            </g>}
            {scanColumns.map(({ name, size }) => {
              const left = x;
              x += px(size);
              const block = blocks.find(item => item.group === group && item.name === name);
              if (byColumn) return <Cell key={name} x={left + 1} y={y} w={px(size) - 2} h={30} tone={block.read ? tone.reading : tone.rest} strong={block.read} dash={block.read ? undefined : '3 3'} />;
              // In a row layout the values of one record sit side by side.
              return <g key={name}>{Array.from({ length: rowsShown }, (_, row) => <rect key={row} x={4 + (row * columnTotal + (left - 4) / px(1)) * px(1) / rowsShown + 0.5} y={y} width={px(size) / rowsShown - 1} height="30"
                fill={block.read ? tone.reading : tone.rest} fillOpacity={!block.read ? 0.05 : name === 'station' || name === 'temperature_k' ? 0.75 : 0.2} stroke={block.read ? tone.reading : tone.rest} strokeWidth=".8" />)}</g>;
            })}
          </g>;
        })}
      </>;
    }}
  </Drawing>;
}

export default function ScanLab() {
  const [layout, setLayout] = useState('rows');
  const [oneDay, setOneDay] = useState(true);
  const [wholeRow, setWholeRow] = useState(false);
  const [atLeast, setAtLeast] = useState(lowest);
  const byColumn = layout === 'columns';
  const { blocks, bytes, total } = scanPlan({ byColumn, wholeRow: byColumn && wholeRow, oneDay, atLeast });
  const count = reason => blocks.filter(({ skippedBy }) => skippedBy === reason).length;
  return <Bench>
    <PlotStage formula={byColumn ? `${wholeRow ? 'every column' : 'station and K'}, from ${atLeast} K` : 'wanted: station and K'} status={bytes + ' kB read'} tone={bytes < total / 4 ? 'success' : 'signal'}>
      <StoreDrawing blocks={blocks} byColumn={byColumn} atLeast={atLeast} />
    </PlotStage>
    <Legend items={[['Read', tone.reading, 'band'], ['Skipped', tone.rest, 'band'], ...(byColumn ? [['Lowest wanted', tone.limit]] : [])]} />
    <ControlGroup title="How the data is stored">
      <Segmented label="Layout" value={layout} onChange={setLayout} options={[['rows', 'Row after row'], ['columns', 'Column after column']]} />
    </ControlGroup>
    <ControlGroup title="What the query asks for">
      <ChipToggle label="Only 4 December" checked={oneDay} onChange={setOneDay} />
      {byColumn && <ChipToggle label="Every column" checked={wholeRow} onChange={setWholeRow} />}
      {byColumn && <Slider name="Lowest temperature wanted" min={lowest} max={highest} value={atLeast} format={value => value + ' K'} onChange={setAtLeast} />}
    </ControlGroup>
    <Result items={[['Read', `${bytes} of ${total} kB`], ['Skipped by day', count('day') + ' blocks'], ['Skipped by column', count('column') + ' blocks'], ['Skipped by range', count('range') + ' blocks']]}>
      {!byColumn ? 'The wanted values (strong blue) are scattered through every record, so whole records are read. This layout stores no temperature range either, so asking only for high temperatures would not save a single byte.'
        : bytes === 0 ? 'No group can contain such a temperature. The ranges alone settle the question.'
          : wholeRow ? 'Asking for every column gives up the main advantage of storing by column.' + (count('range') ? ' The ranges can still save some reading.' : '')
            : count('range') ? 'Some groups cannot contain a match, so even their two wanted columns are skipped.' : 'Only the two wanted columns are read in each remaining group.'}
    </Result>
    <p className="lab-caption">Each bar is one group of rows, and its width shows bytes. {byColumn ? 'The line above it shows the K range that is stored with the group. ' : 'Strong blue marks station and K. '}Values inside a group that is read still have to be checked one by one.</p>
  </Bench>;
}
