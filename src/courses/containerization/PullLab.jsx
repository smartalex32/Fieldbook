import React, { useId, useState } from 'react';
import { Metrics, Slider } from '../../components/lab/PlotKit.jsx';
import { PlaybackBar, PlotStage, usePlayback } from '../../components/lab/LabBench.jsx';
import { estimatePull, layersMiB, pullTimeline } from './models.js';
import { axis, ContainerLab, Controls, FitDrawing, grid, Hatch, ink, Scope, secondary, signal, T, wave } from './LabParts.jsx';

const totalMiB = layersMiB.reduce((sum, size) => sum + size, 0);
const playbackSpeed = 2;

function fetchedMiB(layer, time) {
  if (layer.cached) return layer.sizeMiB;
  if (time <= layer.start) return 0;
  return layer.sizeMiB * Math.min(1, (time - layer.start) / (layer.end - layer.start));
}

/** Tick step of 1, 2 or 5 × 10ⁿ giving at most `count` intervals up to `high`. */
function ticksTo(high, count) {
  const raw = high / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map(value => value * power).find(value => value >= raw);
  const ticks = [];
  for (let value = 0; value <= high + step / 2; value += step) ticks.push(Number(value.toFixed(4)));
  return ticks;
}

function PullDrawing({ schedule, rate, time, total }) {
  const hatch = useId();
  const full = pullTimeline(0, rate);
  const fullSeconds = full.at(-1).end;
  const ticks = ticksTo(fullSeconds, 5);
  const domain = ticks.at(-1);
  return <FitDrawing height={292}
    label={`Pull path from registry to node store at ${rate} MiB/s, and a transfer timeline. ${schedule.filter(layer => layer.cached).length} layers cached, ${schedule.filter(layer => !layer.cached).length} layers to fetch, ${total.toFixed(1)} seconds in total against ${fullSeconds.toFixed(1)} seconds with nothing cached.`}>
    {(width) => {
      const narrow = width < 420;
      const blockW = Math.min(150, Math.round(width * 0.3));
      const nodeX = width - 12 - blockW;
      const scaleY = 0.85;
      const top = 28;
      const bottom = top + totalMiB * scaleY;
      const pipeY = (top + bottom) / 2;
      let cursor = bottom;
      const bands = schedule.map((layer, index) => {
        const height = layer.sizeMiB * scaleY;
        cursor -= height;
        return { ...layer, y: cursor, height, fetched: fetchedMiB(layer, time), ghost: full[index] };
      });
      const active = bands.find(layer => !layer.cached && time > layer.start && time < layer.end);
      const pipeWidth = 2 + rate / 8;
      const done = time >= total - 1e-9;
      const timelineTop = bottom + 44;
      const left = 12;
      const right = width - 14;
      const x = seconds => left + (right - left) * seconds / domain;
      const rowH = 34;
      const axisY = timelineTop + 10 + rowH * 3;
      return <>
        <defs><Hatch id={hatch} tone={secondary} /></defs>
        <T x={12} y={16} tone={wave} size={11.5} weight={700}>REGISTRY</T>
        <T x={width - 12} y={16} anchor="end" tone={secondary} size={11.5} weight={700}>{narrow ? 'NODE STORE' : 'NODE LAYER STORE'}</T>
        {bands.map(layer => <g key={layer.name}>
          <rect x={12} y={layer.y} width={blockW} height={layer.height - 2} rx="3" fill={wave} fillOpacity="0.16" stroke={wave} strokeWidth="1.4" />
          <T x={12 + blockW / 2} y={layer.y + layer.height / 2 + 3} anchor="middle" tone={ink} weight={650}>{layer.sizeMiB} MiB</T>
          <rect x={nodeX} y={layer.y} width={blockW} height={layer.height - 2} rx="3" fill="none" stroke={layer.cached ? secondary : axis}
            strokeWidth="1.4" strokeDasharray={layer.cached || layer.fetched >= layer.sizeMiB ? undefined : '4 3'} />
          {layer.cached
            ? <rect x={nodeX} y={layer.y} width={blockW} height={layer.height - 2} rx="3" fill={`url(#${hatch})`} />
            : <rect x={nodeX} y={layer.y} width={blockW * layer.fetched / layer.sizeMiB} height={layer.height - 2} rx="3" fill={wave} fillOpacity="0.32" />}
          <T x={nodeX + blockW / 2} y={layer.y + layer.height / 2 + 3} anchor="middle" tone={layer.cached ? secondary : ink} weight={650}>
            {layer.cached ? 'cached' : layer.fetched >= layer.sizeMiB ? 'fetched' : layer === active ? `${Math.round(layer.fetched)} MiB` : 'missing'}
          </T>
        </g>)}
        <line x1={18 + blockW} x2={nodeX - 10} y1={pipeY} y2={pipeY} stroke={wave} strokeOpacity={active ? 0.9 : 0.35} strokeWidth={pipeWidth} strokeLinecap="round" />
        <path d={`M${nodeX - 3} ${pipeY}l-10 -6v12Z`} fill={wave} fillOpacity={active ? 1 : 0.5} />
        {active && <circle cx={18 + blockW + (nodeX - 28 - blockW) * ((time - active.start) / (active.end - active.start))} cy={pipeY} r={pipeWidth / 2 + 3} fill={wave} />}
        <T x={(12 + blockW + nodeX) / 2} y={pipeY - pipeWidth / 2 - 7} anchor="middle" tone={wave} weight={700} size={12}>{rate} MiB/s</T>
        <T x={12} y={bottom + 16} size={11.5}>{narrow ? 'Base ↓' : 'Base layer at the bottom'}</T>
        <T x={width - 12} y={bottom + 16} anchor="end" size={11.5} tone={active ? wave : done ? secondary : ink} weight={650}>
          {active ? `Fetching ${active.name}` : done ? 'pull complete' : 'ready to pull'}
        </T>

        <T x={left} y={timelineTop - 6} tone={ink} size={11.5} weight={700}>TRANSFER TIMELINE</T>
        {bands.map((layer, index) => {
          const y = timelineTop + 8 + index * rowH;
          const barY = y + 8;
          return <g key={layer.name}>
            <T x={left} y={y + 2} tone={ink} size={11.5} weight={600}>{`${layer.name} · ${layer.sizeMiB} MiB`}</T>
            <line x1={left} x2={right} y1={barY + 7} y2={barY + 7} stroke={grid} />
            {layer.cached
              ? <g>
                <rect x={x(layer.ghost.start)} y={barY} width={x(layer.ghost.end) - x(layer.ghost.start)} height={14} rx="3"
                  fill={`url(#${hatch})`} stroke={secondary} strokeDasharray="4 3" />
                <T x={x(layer.ghost.end) + 6} y={barY + 11} anchor={x(layer.ghost.end) + 120 > right ? 'end' : 'start'}
                  tone={secondary} weight={650} size={11.5}>{`cached, saves ${(layer.ghost.end - layer.ghost.start).toFixed(2)} s`}</T>
              </g>
              : <g>
                <rect x={x(layer.start)} y={barY} width={Math.max(2, x(layer.end) - x(layer.start))} height={14} rx="3" fill={wave} fillOpacity="0.15" stroke={wave} strokeWidth="1.3" />
                <rect x={x(layer.start)} y={barY} width={Math.max(0, x(Math.min(time, layer.end)) - x(layer.start))} height={14} rx="3" fill={wave} fillOpacity="0.55" />
                <T x={x(layer.end) + 52 > right ? x(layer.start) - 6 : x(layer.end) + 6} y={barY + 11}
                  anchor={x(layer.end) + 52 > right ? 'end' : 'start'} tone={wave} weight={650} size={11.5}>
                  {(layer.end - layer.start).toFixed(2)} s
                </T>
              </g>}
          </g>;
        })}
        <line x1={left} x2={right} y1={axisY} y2={axisY} stroke={axis} />
        {ticks.map((tick, index) => <g key={tick}>
          <line x1={x(tick)} x2={x(tick)} y1={axisY} y2={axisY + 4} stroke={axis} />
          <T x={x(tick)} y={axisY + 16} anchor={index === 0 ? 'start' : index === ticks.length - 1 ? 'end' : 'middle'} size={11}>
            {index === ticks.length - 1 ? `${tick} s` : tick}
          </T>
        </g>)}
        {total > 0 && <line x1={x(total)} x2={x(total)} y1={timelineTop + 10} y2={axisY} stroke={secondary} strokeWidth="1.4" strokeDasharray="4 3" />}
        <line x1={x(time)} x2={x(time)} y1={timelineTop + 6} y2={axisY + 2} stroke={signal} strokeWidth="2" />
        <path d={`M${x(time)} ${axisY + 2}l-5 7h10Z`} fill={signal} />
      </>;
    }}
  </FitDrawing>;
}

export default function PullLab() {
  const [cached, setCached] = useState(0);
  const [rate, setRate] = useState(30);
  const [clock, setClock] = useState(null);
  const [playing, setPlaying] = useState(false);
  const { remainingMiB, seconds } = estimatePull(cached, rate);
  const schedule = pullTimeline(cached, rate);
  const time = clock ?? seconds;
  const finished = time >= seconds - 1e-9;

  usePlayback({
    playing: playing && seconds > 0,
    onTick: dt => setClock(previous => {
      const next = (previous ?? 0) + dt * playbackSpeed;
      if (next >= seconds) { setPlaying(false); return null; }
      return next;
    }),
  });

  const change = setter => value => { setter(value); setClock(null); setPlaying(false); };
  const nextLayerEnd = () => {
    setPlaying(false);
    if (finished) { setClock(0); return; }
    const next = schedule.find(layer => !layer.cached && layer.end > time + 1e-9);
    setClock(!next || next.end >= seconds - 1e-9 ? null : next.end);
  };

  return <ContainerLab>
    <PlotStage formula="time = uncached MiB ÷ rate" status={remainingMiB ? `${remainingMiB} of ${totalMiB} MiB to fetch` : 'All layers cached'}
      tone={remainingMiB === 0 ? 'success' : remainingMiB > 60 ? 'signal' : 'primary'}
      captionLeft="Layers transfer one after another at a steady rate" captionRight="Timeline spans a pull with nothing cached">
      <PullDrawing schedule={schedule} rate={rate} time={time} total={seconds} />
    </PlotStage>
    <PlaybackBar playing={playing && seconds > 0} disabled={seconds === 0} stepLabel="Next layer" onStep={nextLayerEnd}
      onTogglePlay={() => {
        if (playing) { setPlaying(false); return; }
        if (finished) setClock(0);
        setPlaying(true);
      }}
      onReset={() => { setPlaying(false); setClock(0); }}
      readout={`t = ${time.toFixed(2)} s of ${seconds.toFixed(2)} s`} />
    <Controls>
      <Slider name="Cached layers" value={cached} min={0} max={layersMiB.length} onChange={change(setCached)} />
      <Slider name="Delivery rate" value={rate} min={5} max={60} step={5}
        format={value => `${value} MiB/s`} onChange={change(setRate)} />
    </Controls>
    <Metrics items={[
      ['Uncached transfer', `${remainingMiB} MiB`, remainingMiB ? 'primary' : 'success'],
      ['Estimated transfer time', `${seconds.toFixed(1)} s`, seconds ? undefined : 'success'],
      ['Layers reused', `${cached} of ${layersMiB.length}`],
    ]} />
    <p className="lab-caption"><strong>Takeaway.</strong> A node downloads only the layers it does not already have. Each reused layer removes its whole size from the transfer, so the 40 MiB base saves the most time. Doubling the delivery rate halves the time for every layer still to fetch.</p>
    <Scope>Layers are cached in order from base to application, at sizes of {layersMiB.join(', ')} MiB. Time is uncached compressed size divided by a steady effective transfer rate. Connection setup, verification, parallel downloads and unpacking are left out.</Scope>
  </ContainerLab>;
}
