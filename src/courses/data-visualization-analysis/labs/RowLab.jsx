import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Chart, Mark, Note, terrainTone, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { groupReadings } from './models.js';

const stations = ['V1', 'V2', 'R1', 'R2'];
const names = { reading: 'one reading', station: 'one station', terrain: 'one terrain' };
const findings = {
  reading: 'Every accepted reading is its own row. The gaps in V2 and R1 mean that these stations count for a little less.',
  station: 'All readings of a station merge into one row. The rise and fall during the day is gone, but the stations now count equally.',
  terrain: 'Two rows are left. They answer “which terrain is warmer” and nothing else. The differences between stations have disappeared.',
};

function RowDrawing({ level, rows, meanC, behind }) {
  return <Drawing height={300} maxWidth={620} label={`${rows.length} rows, each ${names[level]}. Mean of the rows ${meanC.toFixed(2)} degrees Celsius.`}>
    {width => <Chart x={42} w={width - 58} h={214} xDomain={[0, 4]} yDomain={[16, 27]} yTicks={[16, 18, 20, 22, 24, 26]} yTitle="temperature (°C)"
      xTicks={stations.map((station, index) => [index + 0.5, station])} xTitle="station">
      {(px, py) => {
        const place = row => px(stations.indexOf(row.station) + 0.14 + row.hour * 0.103);
        const showReadings = level === 'reading' || behind;
        return <>
          <path d={`M${px(2)} ${py(27)}V${py(16)}`} stroke={c.grid} strokeWidth="1.6" />
          {showReadings && rows.flatMap(row => row.readings).map(row => <Mark key={row.id} x={place(row)} y={py(row.temperatureC)}
            r={level === 'reading' ? 5 : 3.2} tone={level === 'reading' ? terrainTone[row.terrain] : tone.reference} />)}
          {level !== 'reading' && rows.map(row => {
            const centres = [...new Set(row.readings.map(({ station }) => px(stations.indexOf(station) + 0.5)))];
            const x = centres.reduce((sum, value) => sum + value, 0) / centres.length;
            const reach = level === 'station' ? px(0.42) - px(0) : px(0.92) - px(0);
            return <g key={row.name}><path d={`M${x - reach} ${py(row.meanC)}H${x + reach}`} stroke={terrainTone[row.terrain]} strokeWidth="2.4" />
              <Mark x={x} y={py(row.meanC)} r={8} tone={terrainTone[row.terrain]} />
              <rect x={x - 18} y={py(row.meanC) - 27} width="36" height="17" rx="3" fill={c.plot} />
              <Note x={x} y={py(row.meanC) - 14} weight={700} mono>{row.meanC.toFixed(1)}</Note></g>;
          })}
          <path d={`M${px(0)} ${py(meanC)}H${px(4)}`} stroke={c.ink} strokeWidth="1.8" strokeDasharray="7 5" />
        </>;
      }}
    </Chart>}
  </Drawing>;
}

export default function RowLab() {
  const [level, setLevel] = useState('reading');
  const [behind, setBehind] = useState(true);
  const { rows, meanC } = groupReadings(level);
  const values = rows.map(row => row.meanC);
  return <Bench>
    <PlotStage formula={'one row = ' + names[level]} status={rows.length + ' rows'}>
      <RowDrawing level={level} rows={rows} meanC={meanC} behind={behind} />
    </PlotStage>
    <Legend items={[['Valley', tone.valley, 'marker'], ['Ridge', tone.ridge, 'marker'], ['Mean of all rows', c.ink, 'dashed']]} />
    <ControlGroup title="Build the table">
      <Segmented label="One row stands for" value={level} onChange={setLevel} options={[['reading', 'A reading'], ['station', 'A station'], ['terrain', 'A terrain']]} />
      {level !== 'reading' && <ChipToggle label="Show the readings behind each row" checked={behind} onChange={setBehind} />}
    </ControlGroup>
    <Result items={[['Rows', rows.length], ['Highest row', Math.max(...values).toFixed(1) + ' °C'], ['Lowest row', Math.min(...values).toFixed(1) + ' °C'], ['Mean of all rows', meanC.toFixed(2) + ' °C']]}>
      {findings[level]}
    </Result>
  </Bench>;
}
