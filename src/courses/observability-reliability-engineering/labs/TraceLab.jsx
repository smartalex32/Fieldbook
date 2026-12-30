import { Outcomes } from '../figures/diagnosis.jsx';
import React, { useState } from 'react';
import { Legend, Metrics } from '../../../components/lab/PlotKit.jsx';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { deadlineMs, replay, sampleStationResources, scenarios } from '../capstone/station-model.mjs';
import {
  axis,
  cardFill,
  danger,
  ink,
  muted,
  SystemLab,
  plotFill,
  SectionPlot,
  secondary,
  Select,
  signal,
  T,
  Takeaway,
  textWidth,
  wave,
} from '../../../components/lab/SystemPlot.jsx';

const componentOf = (key) =>
  key === 'database' ? 'database' : ['metadata', 'handler'].includes(key) ? 'metadata' : 'api';
const depthOf = { api: 0, prepare: 1, database: 1, metadata: 1, handler: 2, finish: 1 };

/** Short evidence note that the fault leaves on a component, if any. */
function faultNote(trace, component, mitigated) {
  const { evidence } = trace;
  if (component === 'api') {
    if (evidence.cpuMs > 10) return `CPU ${evidence.cpuMs} ms`;
    if (evidence.pauseMs > 0) return `Pause ${evidence.pauseMs} ms · ${evidence.residentMiB} MiB`;
    return null;
  }
  if (component === 'database')
    return evidence.rowsExamined > 1 ? `${evidence.rowsExamined.toLocaleString('en')} rows scanned` : null;
  if (trace.status === 503) return 'handler 503';
  if (trace.degraded) return mitigated ? 'overlay omitted' : null;
  if (evidence.transportMs > 20) return `wire wait ${evidence.transportMs} ms`;
  return null;
}

function ServiceBox({ x, y, w, h, title, sub, selected, critical, note, failed }) {
  const tone = failed ? danger : critical ? wave : muted;
  return (
    <g>
      {selected && (
        <rect
          x={x - 4}
          y={y - 4}
          width={w + 8}
          height={h + 8}
          rx="9"
          fill="none"
          stroke={signal}
          strokeWidth="2.4"
        />
      )}
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="6"
        fill={tone}
        fillOpacity={critical || failed ? 0.16 : 0.07}
        stroke={tone}
        strokeWidth={critical ? 2.2 : 1.5}
      />
      <T x={x + w / 2} y={y + 19} anchor="middle" tone={ink} size={12.5} weight={700}>
        {title}
      </T>
      <T x={x + w / 2} y={y + 34} anchor="middle" size={11}>
        {sub}
      </T>
      {note && (
        <T x={x + w / 2} y={y + h + 15} anchor="middle" tone={failed ? danger : signal} size={11} weight={650}>
          {note}
        </T>
      )}
    </g>
  );
}

function DependencyGraph({ selected, trace, mitigated }) {
  const node = componentOf(selected);
  const database = trace.spans.find((span) => span.key === 'database');
  const metadata = trace.spans.find((span) => span.key === 'metadata');
  const handler = trace.spans.find((span) => span.key === 'handler');
  const branch = trace.criticalPath[1];
  const failed = trace.status === 503;
  return (
    <SectionPlot
      height={218}
      label={`Reading API calls database and metadata. Critical branch: ${branch === 'database' ? 'Database' : 'Metadata'}. Selected component: ${node}.`}
    >
      {(width) => {
        const clientW = Math.min(92, width * 0.26);
        const apiX = clientW + 34;
        const apiW = width - apiX - 6;
        const half = (width - 30) / 2;
        const dbX = 6;
        const mdX = 24 + half;
        const rowY = 132;
        const apiMid = apiX + apiW / 2;
        const edge = (key, x2) => {
          const critical = branch === key;
          const tone = key === 'metadata' && failed ? danger : critical ? wave : muted;
          return (
            <g key={key}>
              <path
                d={`M${apiMid + (key === 'database' ? -14 : 14)} 66V96H${x2}V${rowY - 8}`}
                fill="none"
                stroke={tone}
                strokeWidth={critical ? 3 : 1.6}
                strokeDasharray={key === 'metadata' ? '6 4' : undefined}
              />
              <path d={`M${x2 - 5} ${rowY - 12}l5 8 5-8`} fill={tone} />
            </g>
          );
        };
        return (
          <>
            <rect x={6} y={20} width={clientW} height={46} rx="6" fill={cardFill} stroke={ink} strokeWidth="1.4" />
            <T x={6 + clientW / 2} y={40} anchor="middle" tone={ink} size={12.5} weight={700}>
              Client
            </T>
            <T x={6 + clientW / 2} y={56} anchor="middle" size={11}>
              {trace.status}
            </T>
            <path d={`M${6 + clientW + 2} 43H${apiX - 6}`} stroke={wave} strokeWidth="3" />
            <path d={`M${apiX - 12} 38l7 5-7 5`} fill={wave} />
            <ServiceBox
              x={apiX}
              y={20}
              w={apiW}
              h={46}
              title="Reading API"
              sub={width < 420 ? 'prepare · join · return' : 'prepare → call both → return'}
              selected={node === 'api'}
              critical
              note={faultNote(trace, 'api', mitigated)}
            />
            {edge('database', dbX + half / 2)}
            {edge('metadata', mdX + half / 2)}
            <T
              x={dbX + half / 2 - 8}
              y={rowY - 18}
              anchor="end"
              tone={branch === 'database' ? wave : muted}
              size={11}
              weight={650}
            >
              {database.duration} ms
            </T>
            <T
              x={mdX + half / 2 + 8}
              y={rowY - 18}
              tone={failed ? danger : branch === 'metadata' ? wave : muted}
              size={11}
              weight={650}
            >
              {metadata.duration} ms{width >= 420 ? ` (${metadata.duration - handler.duration} wire)` : ''}
            </T>
            <ServiceBox
              x={dbX}
              y={rowY}
              w={half}
              h={46}
              title="Database"
              sub={width < 420 ? 'Read' : 'indexed reading lookup'}
              selected={node === 'database'}
              critical={branch === 'database'}
              note={faultNote(trace, 'database', mitigated)}
            />
            <ServiceBox
              x={mdX}
              y={rowY}
              w={half}
              h={46}
              title="Metadata"
              sub={`handler ${handler.duration} ms`}
              selected={node === 'metadata'}
              critical={branch === 'metadata'}
              failed={failed}
              note={faultNote(trace, 'metadata', mitigated)}
            />
            {branch && (
              <T x={width - 6} y={12} anchor="end" tone={wave} size={11} weight={700}>
                thick = critical branch
              </T>
            )}
          </>
        );
      }}
    </SectionPlot>
  );
}

function Waterfall({ trace, selected }) {
  const scale = 300;
  const critical = new Set(['api', ...trace.criticalPath]);
  const event = trace.event;
  const eventSpan = trace.spans.find((span) => span.spanId === event.spanId);
  const eventTime = event.timestampMs - trace.startMs;
  return (
    <SectionPlot
      height={(width) => (width < 440 ? 36 : 28) * trace.spans.length + 54}
      label={
        `Request waterfall from 0 to ${scale} ms. ` +
        trace.spans.map((span) => `${span.label} ${span.start} to ${span.start + span.duration} ms`).join('; ') +
        `. Log event ${event.eventName} on ${eventSpan.label}.`
      }
    >
      {(width) => {
        const narrow = width < 440;
        const rowH = narrow ? 36 : 28;
        const labelW = narrow ? 0 : Math.min(160, width * 0.3);
        const left = labelW + 8;
        const right = width - 10;
        const x = (ms) => left + (ms * (right - left)) / scale;
        const top = 18;
        const step = 50;
        const ticks = Array.from({ length: Math.floor(scale / step) + 1 }, (_, index) => index * step);
        const bottom = top + rowH * trace.spans.length;
        return (
          <>
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={x(tick)}
                  x2={x(tick)}
                  y1={top - 4}
                  y2={bottom}
                  stroke="var(--lab-grid, var(--chart-grid))"
                />
                <T
                  x={x(tick)}
                  y={bottom + 16}
                  anchor={tick === 0 ? 'start' : tick === scale ? 'end' : 'middle'}
                  size={11}
                >
                  {tick}
                </T>
              </g>
            ))}
            <T x={right} y={bottom + 32} anchor="end" size={11} tone={ink} weight={600}>
              ms since request start
            </T>
            {deadlineMs <= scale ? (
              <g>
                <line
                  x1={x(deadlineMs)}
                  x2={x(deadlineMs)}
                  y1={top - 12}
                  y2={bottom}
                  stroke={danger}
                  strokeWidth="1.8"
                  strokeDasharray="5 3"
                />
                <T
                  x={x(deadlineMs) + (x(deadlineMs) > right - 90 ? -4 : 4)}
                  y={top - 6}
                  anchor={x(deadlineMs) > right - 90 ? 'end' : 'start'}
                  tone={danger}
                  size={11}
                  weight={650}
                >
                  deadline {deadlineMs}
                </T>
              </g>
            ) : (
              <T x={right} y={top - 6} anchor="end" tone={muted} size={11}>
                deadline {deadlineMs} ms →
              </T>
            )}
            {trace.spans.map((span, index) => {
              const depth = depthOf[span.key];
              const y = top + index * rowH;
              const barY = narrow ? y + 16 : y + 6;
              const isCritical = critical.has(span.key);
              const isSelected = span.key === selected;
              const tone = trace.status === 503 && span.key === 'handler' ? danger : isCritical ? wave : secondary;
              return (
                <g key={span.key}>
                  {narrow ? (
                    <T
                      x={left + depth * 8}
                      y={y + 12}
                      tone={isSelected ? ink : muted}
                      size={11}
                      weight={isSelected ? 700 : 550}
                    >
                      {span.label} · {span.duration} ms
                    </T>
                  ) : (
                    <T
                      x={4 + depth * 10}
                      y={y + 17}
                      tone={isSelected ? ink : muted}
                      size={11.5}
                      weight={isSelected ? 700 : 550}
                    >
                      {span.label}
                    </T>
                  )}
                  {depth > 0 && !narrow && (
                    <path d={`M${4 + (depth - 1) * 10 + 3} ${y + 4}V${y + 13}h5`} fill="none" stroke={axis} />
                  )}
                  <rect
                    x={x(span.start)}
                    y={barY}
                    width={Math.max(2, x(span.start + span.duration) - x(span.start))}
                    height="14"
                    rx="2.5"
                    fill={tone}
                    fillOpacity={isCritical ? 0.75 : 0.35}
                    stroke={isSelected ? ink : tone}
                    strokeWidth={isSelected ? 2 : 1}
                  />
                  {!narrow && x(span.start + span.duration) + 6 + textWidth(span.duration + ' ms', 11) < right && (
                    <T x={x(span.start + span.duration) + 6} y={barY + 11} size={11}>
                      {span.duration} ms
                    </T>
                  )}
                  {span === eventSpan && (
                    <path
                      d={`M${x(eventTime)} ${barY - 3}l6 10-6 10-6-10Z`}
                      fill={event.severity === 'ERROR' ? danger : event.severity === 'WARN' ? signal : plotFill}
                      stroke={ink}
                      strokeWidth="1.2"
                    />
                  )}
                </g>
              );
            })}
          </>
        );
      }}
    </SectionPlot>
  );
}

export default function TraceLab({ initialScenario = 'baseline' }) {
  const [scenario, setScenario] = useState(initialScenario);
  const [mitigated, setMitigated] = useState(false);
  const [selected, setSelected] = useState('api');
  const population = React.useMemo(() => replay(scenario, mitigated), [scenario, mitigated]);
  const trace = population.requests[0];
  const sample = sampleStationResources(scenario, mitigated)[0];
  const resources = sample.resources;
  const active = trace.spans.find((span) => span.key === selected);
  const parent = trace.spans.find((span) => span.key === active.parent);
  const correlated = trace.event.traceId === trace.traceId && trace.event.spanId === active.spanId;
  const scale = 300;
  const late = trace.elapsedMs > deadlineMs;
  const tone = trace.status !== 200 ? 'danger' : late ? 'signal' : 'success';
  const eventSpan = trace.spans.find((span) => span.spanId === trace.event.spanId);

  return (
    <SystemLab>
      <PlotStage
        formula="elapsed = prepare + max(database, metadata) + return"
        status={
          trace.status !== 200
            ? `${trace.status} · reading unavailable`
            : `${trace.elapsedMs} ms · ${late ? 'misses' : 'meets'} ${deadlineMs} ms`
        }
        tone={tone}
        captionLeft="One request · shared logical clock"
        captionRight={`Trace ${trace.traceId.slice(-8)}`}
      >
        <DependencyGraph selected={selected} trace={trace} mitigated={mitigated} />
        <Waterfall trace={trace} selected={selected} />
      </PlotStage>
      <Legend
        items={[
          ['Critical path span', wave, 'band'],
          ['Overlapping span', secondary, 'band'],
          ['Correlated log event', signal, 'dot'],
          ['Deadline', danger, 'dashed'],
        ]}
      />
      <ControlGroup title="Replay">
        <Select name="Scenario" value={scenario} onChange={setScenario} options={Object.entries(scenarios)} />
        <Select
          name="Inspect span"
          value={selected}
          onChange={setSelected}
          options={trace.spans.map((span) => [span.key, span.label])}
        />
        <ChipToggle label="Apply mitigation" checked={mitigated} onChange={setMitigated} />
      </ControlGroup>
      <p className="obs-log">
        <span>Correlated log record</span>
        <code>{`{"trace_id":"${trace.traceId}","span_id":"${trace.event.spanId}","service":"${trace.event.service}","severity":"${trace.event.severity}","event":"${trace.event.eventName}"}`}</code>
      </p>
      <Metrics
        items={[
          ['Request elapsed', `${trace.elapsedMs} ms`, late ? 'signal' : undefined],
          ['Response status', trace.status, trace.status !== 200 ? 'danger' : undefined],
          ['Selected span', `${active.duration} ms`],
          ['Parent', parent?.label ?? 'Root span'],
          ['Critical branch', trace.criticalPath[1] === 'database' ? 'Database' : 'Metadata', 'primary'],
          ['Correlated event', correlated ? trace.event.eventName.replaceAll('_', ' ') : 'On another span'],
          ['Good readings', population.good + ' of 100'],
          ['Marked omissions', population.degraded],
          ['Rank 95', population.p95Ms + ' ms'],
          [
            'Journey result',
            trace.degraded
              ? 'Reading with overlay unavailable'
              : trace.reading
                ? 'Reading returned'
                : 'Reading unavailable',
            tone,
          ],
        ]}
      />
      <svg
        viewBox="0 0 400 166"
        role="img"
        aria-label={`${population.good} good readings, ${population.degraded} marked omissions`}
        style={{ width: '100%', maxWidth: 520 }}
      >
        <Outcomes model={population} />
      </svg>
      <p>
        Resource window {sample.windowStartMs} to {sample.windowEndMs} ms, matched by time and component. The
        reading service used {resources['readings-api'].cpuTimeMs} ms of processor time, paused for{' '}
        {resources['readings-api'].gcPauseMs} ms and held {resources['readings-api'].residentMiB} mebibytes in
        memory. The database examined {resources['readings-db'].rowsExamined}{' '}
        {resources['readings-db'].rowsExamined === 1 ? 'row' : 'rows'}. Transport took{' '}
        {resources['metadata-client'].transportWaitMs} ms.
      </p>
      <Takeaway>
        The two calls overlap, so only the longer branch sets the finish time. Speeding up the other branch does not
        change the response. The trace ID links the log to this request. The span ID identifies the particular
        operation.
      </Takeaway>
      <p>
        Trace and log share trace ID <code style={{ overflowWrap: 'anywhere' }}>{trace.traceId}</code>. Event{' '}
        <code style={{ overflowWrap: 'anywhere' }}>{trace.event.eventName}</code> belongs to {eventSpan.label} at{' '}
        {trace.event.timestampMs - trace.startMs} ms. The selected span identifier is{' '}
        <code style={{ overflowWrap: 'anywhere' }}>{active.spanId}</code>.
      </p>
      <p className="lab-caption">
        The replay shows the first of 100 requests, with a start every 400 ms. Faults affect every fifth start from
        zero. Rank 95 includes errors. Each good reading must be correct, at most 60 seconds old and within 250 ms.
        A missing optional overlay must be flagged. The replay runs using a shared logical clock. It assumes both
        branches complete before the response. The metadata handler interval is nested within the client span and
        only the longer parallel branch sets the join time. The model omits clock skew, sampling and unrelated
        background work. The waterfall spans 0–{scale} ms.
      </p>
    </SystemLab>
  );
}
