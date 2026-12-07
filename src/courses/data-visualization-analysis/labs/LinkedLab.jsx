import React, { useRef, useState } from 'react';
import { Axes, color, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Choice } from './Controls.jsx';
import { linkedObservations } from './models.js';

const hours = [1, 2, 3, 4, 5, 6];
const fullRange = [1, 6];
const temperatureTicks = [16, 18, 20, 22, 24, 26];
const temperatureDomain = [16, 27];

function marks(rows, selectedIds, x, y, horizontal) {
  const drawOrder = rows.toSorted((a, b) => Number(selectedIds.has(a.id)) - Number(selectedIds.has(b.id)));
  return drawOrder.map(row => {
    const centre = x(row[horizontal]);
    const height = y(row.temperatureC);
    return selectedIds.has(row.id)
      ? <path key={row.id} d={`M${centre} ${height - 6}l6 6-6 6-6-6Z`}
          fill={color.amber} stroke="var(--plot)" strokeWidth="1" />
      : <circle key={row.id} cx={centre} cy={height} r="4" fill={color.teal} />;
  });
}

function brushHour(event, x) {
  const canvas = event.currentTarget;
  const transform = canvas.getScreenCTM();
  if (!transform) return null;
  const local = new DOMPoint(event.clientX, event.clientY).matrixTransform(transform.inverse());
  const hour = Math.round(1 + (local.x - x(1)) * 5 / (x(6) - x(1)));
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

  function moveBrush(event, x) {
    const active = gesture.current;
    if (active?.pointerId !== event.pointerId) return null;
    const hour = brushHour(event, x);
    return hour === null ? null : [Math.min(active.hour, hour), Math.max(active.hour, hour)];
  }

  function cancelBrush(event) {
    if (gesture.current?.pointerId === event.pointerId) {
      gesture.current = null;
      setDraft(null);
    }
  }

  return <div className="extra-lab">
    <div className="visualization-controls">
      <Choice label="Terrain filter" value={terrain} options={['All', 'Valley', 'Ridge'].map(name => [name, name])} onChange={setTerrain} />
      <Choice label="Exposure filter" value={exposure} options={['All', 'Open', 'Shade'].map(name => [name, name])} onChange={setExposure} />
      <button type="button" className="button" onClick={() => setBrushRange(interval ? null : fullRange)}>
        {interval ? 'Clear brush' : 'Select all hours'}
      </button>
      {range && <>
        <Slider name="Brush start hour" value={start} min={1} max={end} onChange={value => setBrushRange([value, end])} />
        <Slider name="Brush end hour" value={end} min={start} max={6} onChange={value => setBrushRange([start, value])} />
      </>}
    </div>
    <div aria-live="polite"><Metrics items={[
      ['Eligible records', eligible.length],
      ['Brush', range === null ? 'Cleared' : start === end ? 'Hour ' + start : 'Hours ' + start + '–' + end],
      ['Highlighted records', selected.length],
    ]} /></div>
    <div className="visualization-time-view">
      <Axes responsive label="Temperature by elapsed hour with a selectable interval. The range controls provide the same selection."
        xLabel="Elapsed hour" xDomain={[0.5, 6.5]} xTicks={hours} yLabel="Temperature (°C)"
        yDomain={temperatureDomain} yTicks={temperatureTicks}>
        {(x, y, top, bottom) => <>
          {range && <rect x={x(start - 0.5)} y={top} width={x(end + 0.5) - x(start - 0.5)} height={bottom - top}
            fill={color.amber} fillOpacity="0.16" stroke={color.amber} strokeDasharray="4 4" />}
          {marks(eligible, selectedIds, x, y, 'hour')}
          <rect aria-hidden="true" className="visualization-brush" x={x(0.5)} y={top}
            width={x(6.5) - x(0.5)} height={bottom - top} fill="transparent"
            onPointerDown={event => {
              if (gesture.current !== null || event.button !== 0) return;
              const hour = brushHour(event, x);
              if (hour === null) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              gesture.current = { pointerId: event.pointerId, hour };
              setDraft([hour, hour]);
            }}
            onPointerMove={event => {
              const next = moveBrush(event, x);
              if (next) setDraft(next);
            }}
            onPointerUp={event => {
              const next = moveBrush(event, x);
              if (next) setBrushRange(next);
              cancelBrush(event);
            }}
            onPointerCancel={cancelBrush}
            onLostPointerCapture={cancelBrush}
          />
        </>}
      </Axes>
    </div>
    <Axes responsive label="Temperature by wind speed. Selected observations are diamonds, and other eligible observations are circles."
      xLabel="Wind speed (m/s)" xDomain={[0, 6]} xTicks={[0, 1, 2, 3, 4, 5, 6]} yLabel="Temperature (°C)"
      yDomain={temperatureDomain} yTicks={temperatureTicks}>
      {(x, y) => marks(eligible, selectedIds, x, y, 'windMs')}
    </Axes>
    <details className="visualization-details">
      <summary>Read selected observation details</summary>
      {selected.length ? <ul>{selected.map(row => <li key={row.id}>
        {row.station} · hour {row.hour} · {row.temperatureC} °C · {row.windMs} m/s
      </li>)}</ul> : <p>{range ? 'No eligible observations in this range.' : 'Select an hour range to list its records.'}</p>}
    </details>
    <p className="lab-caption">Drag across the upper plot or select all hours and adjust the inclusive range controls. Terrain and exposure filters set the eligible paired rows. The brush highlights diamonds on both plots without changing scale or eligibility. Use the counts and details for exact membership when points coincide.</p>
  </div>;
}
