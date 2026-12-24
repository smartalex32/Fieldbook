import React, { useRef, useState } from 'react';
import { ControlGroup, PlotStage, Segmented, StagePair } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Ledger } from '../../../components/lab/SystemPlot.jsx';
import { Chart, exposureShape, Mark, terrainTone, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { linkedObservations } from './models.js';

const hours = [1, 2, 3, 4, 5, 6];
const fullRange = [1, 6];
const temperature = { yDomain: [16, 27], yTicks: [16, 20, 24], yTitle: 'temperature (°C)' };

function marks(rows, selectedIds, range, px, py, horizontal) {
  return rows.toSorted((a, b) => Number(selectedIds.has(a.id)) - Number(selectedIds.has(b.id))).map(row => {
    const selected = selectedIds.has(row.id);
    const [x, y] = [px(row[horizontal]), py(row.temperatureC)];
    return <g key={row.id}>{selected && <circle cx={x} cy={y} r="10" fill={tone.limit} fillOpacity=".25" stroke={tone.limit} strokeWidth="2" />}
      <Mark x={x} y={y} r={selected || !range ? 5 : 3.5} shape={exposureShape[row.exposure]} tone={selected || !range ? terrainTone[row.terrain] : tone.reference} /></g>;
  });
}

function brushHour(event, px) {
  const transform = event.currentTarget.getScreenCTM();
  if (!transform) return null;
  const local = new DOMPoint(event.clientX, event.clientY).matrixTransform(transform.inverse());
  const hour = Math.round(1 + (local.x - px(1)) * 5 / (px(6) - px(1)));
  return Math.min(6, Math.max(1, hour));
}

export default function LinkedLab() {
  const [terrain, setTerrain] = useState('All');
  const [exposure, setExposure] = useState('All');
  const [interval, setBrushRange] = useState(null);
  const [draft, setDraft] = useState(null);
  const gesture = useRef(null);
  const range = draft ?? interval;
  const { eligible, selected } = linkedObservations({ terrain, exposure, interval: range });
  const selectedIds = new Set(selected.map(row => row.id));
  const [start, end] = range ?? fullRange;
  const rangeText = range === null ? 'Cleared' : start === end ? 'Hour ' + start : 'Hours ' + start + '–' + end;

  function moveBrush(event, px) {
    const active = gesture.current;
    if (active?.pointerId !== event.pointerId) return null;
    const hour = brushHour(event, px);
    return hour === null ? null : [Math.min(active.hour, hour), Math.max(active.hour, hour)];
  }

  function cancelBrush(event) {
    if (gesture.current?.pointerId === event.pointerId) {
      gesture.current = null;
      setDraft(null);
    }
  }

  function startBrush(event, px) {
    if (gesture.current !== null || event.button !== 0) return;
    const hour = brushHour(event, px);
    if (hour === null) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = { pointerId: event.pointerId, hour };
    setDraft([hour, hour]);
  }

  return <Bench>
    <StagePair>
      <PlotStage formula="when: drag here to select hours">
        <Drawing height={250} label={`Temperature by hour, ${eligible.length} readings, ${selected.length} selected. The range controls below select the same hours.`}>
          {width => <Chart x={42} w={width - 56} h={172} xDomain={[0.5, 6.5]} xTicks={hours} xTitle="hour" {...temperature}>
            {(px, py, box) => <>
              {range && <rect x={px(start - 0.5)} y={box.top} width={px(end + 0.5) - px(start - 0.5)} height={box.bottom - box.top} fill={tone.limit} fillOpacity=".14" stroke={tone.limit} strokeDasharray="4 4" />}
              {marks(eligible, selectedIds, range, px, py, 'hour')}
              <rect aria-hidden="true" x={box.left} y={box.top} width={box.right - box.left} height={box.bottom - box.top} fill="transparent" style={{ touchAction: 'pan-y', cursor: 'crosshair' }}
                onPointerDown={event => startBrush(event, px)}
                onPointerMove={event => { const next = moveBrush(event, px); if (next) setDraft(next); }}
                onPointerUp={event => { const next = moveBrush(event, px); if (next) setBrushRange(next); cancelBrush(event); }}
                onPointerCancel={cancelBrush} onLostPointerCapture={cancelBrush} />
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
      <PlotStage formula="the same readings by wind">
        <Drawing height={250} label={`Temperature by wind speed for the same ${eligible.length} readings, ${selected.length} of them selected.`}>
          {width => <Chart x={42} w={width - 56} h={172} xDomain={[0.5, 5.6]} xTicks={[1, 2, 3, 4, 5]} xTitle="wind speed (m/s)" {...temperature}>{(px, py) => marks(eligible, selectedIds, range, px, py, 'windMs')}</Chart>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Valley', tone.valley, 'marker'], ['Ridge', tone.ridge, 'marker'], ['Selected', tone.limit, 'marker'], ['Ring open, diamond shaded', c.ink, 'marker']]} />
    <ControlGroup title="Filter: which readings take part">
      <Segmented label="Terrain" value={terrain} options={['All', 'Valley', 'Ridge'].map(name => [name, name])} onChange={setTerrain} />
      <Segmented label="Exposure" value={exposure} options={['All', 'Open', 'Shade'].map(name => [name, name])} onChange={setExposure} />
    </ControlGroup>
    <ControlGroup title="Brush: which ones light up">
      <button type="button" className="button" onClick={() => setBrushRange(interval ? null : fullRange)}>{interval ? 'Clear brush' : 'Select all hours'}</button>
      {range && <>
        <Slider name="Brush start hour" value={start} min={1} max={end} onChange={value => setBrushRange([value, end])} />
        <Slider name="Brush end hour" value={end} min={start} max={6} onChange={value => setBrushRange([start, value])} />
      </>}
    </ControlGroup>
    <Result items={[['Readings after the filter', eligible.length], ['Brush', rangeText], ['Selected readings', selected.length]]}>
      {range === null ? `${eligible.length} readings pass the filter. No hours are selected, so nothing lights up.`
        : selected.length === 0 ? 'The brush is active, but no reading passes the filter in this range. That is not the same as a cleared brush.'
          : selected.length === eligible.length ? `All ${eligible.length} readings that pass the filter light up in both charts. Narrow the range to compare some of them with the rest.`
            : `${selected.length} of ${eligible.length} readings ${selected.length === 1 ? 'lights' : 'light'} up in both charts. The others stay visible for comparison.`}
    </Result>
    <Ledger label="Read selected readings" columns={['Station', 'Hour', 'Temperature (°C)', 'Wind (m/s)']} rows={selected.map(row => [row.station, row.hour, row.temperatureC, row.windMs])} />
  </Bench>;
}
