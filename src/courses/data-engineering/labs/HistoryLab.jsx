import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Cell, tone } from '../parts.jsx';
import { Bench, clock, Result } from './bench.jsx';
import { joinStationHistory, movingReadings } from './models.js';

const start = 700;
const end = 740;

function HistoryDrawing({ lookup, rows }) {
  return <Drawing height={width => 214 + Math.ceil(rows.length / (width < 420 ? 2 : 3)) * 40} maxWidth={600} label={'Joined rows: ' + rows.map(({ key, site, correct }) => `${key} ${site}${correct ? '' : ', wrong'}`).join('; ')}>
    {width => {
      const px = minute => 34 + (Math.min(end, Math.max(start, minute)) - start) * (width - 44) / (end - start);
      const columns = width < 420 ? 2 : 3;
      const w = (width - 8) / columns - 6;
      const y = station => station === 'A' ? 46 : 108;
      return <>
        <Label x={4} y={16} anchor="start" size={13} weight={700}>Station list and reading times</Label>
        {lookup.map(({ station, site, from, to }) => <g key={station + site}>
          <Cell x={px(from)} y={y(station)} w={px(to) - px(from)} h={30} tone={tone.lookup} strong={site === 'West'} />
          <Label x={px(from) + 8} y={y(station) + 20} anchor="start" size={13} halo="none">{site}</Label>
        </g>)}
        {['A', 'B'].map(station => <Label key={station} x={16} y={y(station) + 20} weight={700}>{station}</Label>)}
        {movingReadings.map(({ key, station, at }) => <g key={key}><line x1={px(at)} x2={px(at)} y1={y(station) - 6} y2={y(station) + 5} stroke={tone.reading} strokeWidth="2.4" /><circle cx={px(at)} cy={y(station) - 8} r="5" fill={tone.reading} /><Label x={px(at) + 9} y={y(station) - 6} anchor="start" size={13}>{key}</Label></g>)}
        {[710, 720, 730].map(minute => <Label key={minute} x={px(minute)} y={162} size={13} mono tone={c.muted}>{clock(minute)}</Label>)}
        <Label x={4} y={194} anchor="start" size={13} weight={700}>Rows after the join</Label>
        {rows.map(({ key, site, correct }, index) => {
          const x = 4 + index % columns * (w + 6);
          const top = 204 + Math.floor(index / columns) * 40;
          return <g key={index}><Cell x={x} y={top} w={w} h={34} tone={correct ? tone.good : tone.stop} />
            <Label x={x + 8} y={top + 22} anchor="start" size={13} halo="none">{key} {site}</Label>
            {correct ? <Tick x={x + w - 14} y={top + 17} size={5} /> : <Cross x={x + w - 14} y={top + 17} size={5} />}</g>;
        })}
      </>;
    }}
  </Drawing>;
}

export default function HistoryLab() {
  const [moveAt, setMoveAt] = useState(720);
  const [method, setMethod] = useState('keep');
  const [match, setMatch] = useState('station');
  const { lookup, rows, meanKelvins } = joinStationHistory(moveAt, method === 'keep', method === 'keep' && match === 'time');
  const wrong = rows.filter(({ correct }) => !correct).length;
  return <Bench>
    <PlotStage formula="one row per reading?" status={`${rows.length} rows, ${wrong} wrong`} tone={wrong ? 'danger' : 'success'}>
      <HistoryDrawing lookup={lookup} rows={rows} />
    </PlotStage>
    <ControlGroup title="When station A moves">
      <Segmented label="Station list" value={method} onChange={setMethod} options={[['keep', 'Keep both rows'], ['overwrite', 'Overwrite the row']]} />
      {method === 'keep' && <Segmented label="Match on" value={match} onChange={setMatch} options={[['station', 'Station'], ['time', 'Station and time']]} />}
      <Slider name="Time of the move" min={710} max={730} step={5} value={moveAt} format={clock} onChange={setMoveAt} />
    </ControlGroup>
    <Result items={[['Readings', movingReadings.length], ['Joined rows', rows.length], ['Mean of the rows', meanKelvins.toFixed(1) + ' K']]}>
      {rows.length > 3 ? 'Every reading of A matches both of its sites, so it counts twice.'
        : wrong ? `The count is right, but ${wrong === 1 ? 'a reading' : 'two readings'} made before the move now ${wrong === 1 ? 'claims' : 'claim'} to come from West.`
          : method === 'keep' ? 'Each reading finds the one site that was valid at its time.' : 'This only works because every reading of A was made at or after the move.'}
    </Result>
    <p className="lab-caption">The mean of the three readings is 294 K. A row is valid from its start time up to, but not including, its end time.</p>
  </Bench>;
}
