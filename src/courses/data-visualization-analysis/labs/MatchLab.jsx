import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Mark, Note, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { matchForecast } from './signal-models.js';

// Minutes after 12:00. In this example every forecast arrives one minute before the time it is valid for.
const forecasts = [-10, 0, 10, 20, 30].map(valid => ({ valid, arrived: valid - 1 }));
const readings = [2, 7, 12, 16];
const clock = minute => `${minute < 0 ? 11 : 12}:${String((minute + 60) % 60).padStart(2, '0')}`;
const offsetText = (reading, { valid }) => valid === reading ? 'same minute' : `${Math.abs(valid - reading)} min ${valid < reading ? 'earlier' : 'later'}`;

function MatchDrawing({ rows, rule }) {
  const top = 40;
  const rowHeight = 58;
  const height = top + rows.length * rowHeight + 8;
  return <Drawing height={height} maxWidth={620} label={rows.map(({ minute, closest, match }) => `Reading ${clock(minute)}: ${match ? `forecast ${clock(match.valid)}, ${offsetText(minute, match)}` : `no match, the closest allowed is ${offsetText(minute, closest)}`}`).join('. ')}>
    {width => {
      const px = minute => 26 + (minute + 10) * (width - 52) / 40;
      return <>
        {forecasts.map(({ valid }) => <g key={valid}><path d={`M${px(valid)} ${top - 12}V${height - 4}`} stroke={tone.model} strokeWidth="1.4" strokeOpacity=".6" strokeDasharray="3 4" /><Note x={px(valid)} y={18} mono tone={tone.model}>{clock(valid)}</Note></g>)}
        {rows.map(({ minute, closest, match }, index) => {
          const y = top + 14 + index * rowHeight;
          const to = rule.direction === 'nearest' ? minute + rule.tolerance : minute;
          const side = Math.sign(closest.valid - minute);
          return <g key={minute}>
            <rect x={px(minute - rule.tolerance) - 1} y={y - 11} width={px(to) - px(minute - rule.tolerance) + 2} height="22" rx="3" fill={tone.limit} fillOpacity=".2" stroke={tone.limit} strokeWidth="1.3" />
            {forecasts.map(({ valid, arrived }) => {
              const usable = (rule.direction === 'nearest' || valid <= minute) && (!rule.arrivedOnly || arrived <= minute);
              return <rect key={valid} x={px(valid) - 5} y={y - 5} width="10" height="10" fill={usable ? tone.model : c.plot} stroke={tone.model} strokeWidth="1.6" strokeDasharray={usable ? undefined : '2 2'} />;
            })}
            {match && <Arrow x1={px(minute) + side * 7} y1={y} x2={px(match.valid) - side * 7} y2={y} color={c.ink} width={2.4} />}
            <Mark x={px(minute)} y={y} r={7} tone={match ? tone.data : tone.stop} />
            {!match && <Cross x={px(minute)} y={y} size={3.5} tone={c.plot} />}
            <Note x={width / 2} y={y + 29} tone={match ? c.ink : tone.stop}>{clock(minute)} {match ? `→ ${clock(match.valid)}, ${offsetText(minute, match)}` : `no match, closest is ${offsetText(minute, closest)}`}</Note>
          </g>;
        })}
      </>;
    }}
  </Drawing>;
}

export default function MatchLab() {
  const [direction, setDirection] = useState('backward');
  const [tolerance, setTolerance] = useState(5);
  const [arrivedOnly, setArrivedOnly] = useState(false);
  const rule = { direction, tolerance, arrivedOnly: direction === 'nearest' && arrivedOnly };
  const rows = readings.map(minute => ({ minute, ...matchForecast(minute, forecasts, rule) }));
  const matched = rows.filter(row => row.match);
  const early = matched.filter(({ minute, match }) => match.arrived > minute).length;
  const lost = rows.length - matched.length;
  const outcome = lost === 0 ? 'Every reading finds a partner.' : lost === rows.length ? 'No reading finds a partner. Report all four as unmatched.' : `${lost} of 4 readings ${lost === 1 ? 'stays' : 'stay'} unmatched. Report ${lost === 1 ? 'it' : 'them'}, do not drop ${lost === 1 ? 'it' : 'them'} silently.`;
  return <Bench>
    <PlotStage formula="four readings look for a forecast" status={`${matched.length} of 4 matched`} tone={early ? 'danger' : 'primary'}>
      <MatchDrawing rows={rows} rule={rule} />
    </PlotStage>
    <Legend items={[['Reading', tone.data, 'marker'], ['Forecast time', tone.model, 'dashed'], ['Allowed distance', tone.limit]]} />
    <ControlGroup title="Matching rule">
      <Segmented label="Direction" value={direction} onChange={setDirection} options={[['backward', 'Backward'], ['nearest', 'Nearest']]} />
      <Slider name="Tolerance" min={0} max={10} value={tolerance} format={value => value + ' min'} onChange={setTolerance} />
      {direction === 'nearest' && <ChipToggle label="Only forecasts that have arrived" checked={arrivedOnly} onChange={setArrivedOnly} />}
    </ControlGroup>
    <Result items={[['Matched', matched.length + ' of 4'], ['Largest time offset', matched.length ? Math.max(...matched.map(({ minute, match }) => Math.abs(match.valid - minute))) + ' min' : 'none'], ['Used before arrival', early]]}>
      {outcome} {early ? `${early === 1 ? 'One match uses' : `${early} matches use`} a forecast that had not arrived yet. That is fine for looking back, but impossible live.`
        : direction === 'backward' ? 'Backward matching never looks ahead.' : arrivedOnly ? 'No match uses a forecast that was still on its way.' : ''}
    </Result>
  </Bench>;
}
