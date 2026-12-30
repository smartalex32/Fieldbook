import { Outcomes } from '../figures/diagnosis.jsx';
import React, { useState } from 'react';
import { Legend, Metrics } from '../../../components/lab/PlotKit.jsx';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import {
  deadlineMs,
  isCriticalSpan,
  replay,
  sampleStationResources,
  scenarios,
} from '../capstone/station-model.mjs';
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
  wave,
} from '../../../components/lab/SystemPlot.jsx';

const componentOf = (key) =>
  key === 'database' ? 'database' : ['metadata', 'handler'].includes(key) ? 'metadata' : 'api';
const depthOf = { api: 0, prepare: 1, database: 1, metadata: 1, handler: 2, finish: 1 };

/** Short evidence note that the fault leaves on a component, if any. */
function faultNote(trace, component) {
  const { evidence } = trace;
  if (component === 'api') {
    if (evidence.cpuMs > 10) return `CPU ${evidence.cpuMs} ms`;
    if (evidence.pauseMs > 0) return `Pause ${evidence.pauseMs} ms · ${evidence.residentMiB} MiB`;
    return null;
  }
  if (component === 'database')
    return evidence.rowsExamined > 1 ? `${evidence.rowsExamined.toLocaleString('en')} rows scanned` : null;
  if (trace.degraded) return 'No map overlay';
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

function DependencyGraph({ selected, trace }) {
  const node = componentOf(selected);
  const database = trace.spans.find((span) => span.key === 'database');
  const metadata = trace.spans.find((span) => span.key === 'metadata');
  const handler = trace.spans.find((span) => span.key === 'handler');
  const branch = trace.criticalPath[1];
  const failed = trace.status === 503 || trace.degraded;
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
              sub={
                faultNote(trace, 'api') ??
                (width < 420 ? 'prepare · join · return' : 'prepare → call both → return')
              }
              selected={node === 'api'}
              critical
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
              sub={
                trace.evidence.rowsExamined > 1
                  ? 'Full scan'
                  : width < 420
                    ? 'Index lookup'
                    : 'Indexed reading lookup'
              }
              selected={node === 'database'}
              critical={branch === 'database'}
              note={faultNote(trace, 'database')}
            />
            <ServiceBox
              x={mdX}
              y={rowY}
              w={half}
              h={46}
              title="Metadata"
              sub={failed ? 'Handler 503' : `Handler ${handler.duration} ms`}
              selected={node === 'metadata'}
              critical={branch === 'metadata'}
              failed={failed}
              note={faultNote(trace, 'metadata')}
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
  return (
    <SectionPlot
      height={(width) => (width < 520 ? 36 : 28) * trace.spans.length + 54}
      label={
        `Request waterfall from 0 to ${scale} ms. ` +
        trace.spans.map((span) => `${span.label} ${span.start} to ${span.start + span.duration} ms`).join('; ') +
        trace.events
          .map((event) => `. ${event.eventName} on ${trace.spans.find((s) => s.spanId === event.spanId).label}`)
          .join('')
      }
    >
      {(width) => {
        const narrow = width < 520;
        const rowH = narrow ? 36 : 28;
        const labelW = narrow ? 0 : Math.min(160, width * 0.3);
        const left = labelW + 8;
        const right = width - (narrow ? 10 : 60);
        const x = (ms) => left + (ms * (right - left)) / scale;
        const top = 18;
        const step = 50;
        const ticks = Array.from({ length: Math.floor(scale / step) + 1 }, (_, index) => index * step);
        const bottom = top + rowH * trace.spans.length;
        return (
          <>
            {ticks.map((tick) => (
              <g key={tick}>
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
            <T x={x(deadlineMs)} y={top - 6} anchor="end" tone={danger} size={11} weight={650}>
              Deadline {deadlineMs} ms
            </T>
            {trace.spans.map((span, index) => {
              const depth = depthOf[span.key];
              const y = top + index * rowH;
              const barY = narrow ? y + 16 : y + 6;
              const isCritical = isCriticalSpan(trace, span.key);
              const event = trace.events.find((item) => item.spanId === span.spanId);
              const isSelected = span.key === selected;
              const tone = event?.severity === 'ERROR' ? danger : isCritical ? wave : secondary;
              return (
                <g key={span.key}>
                  {ticks.map((tick) => (
                    <line
                      key={tick}
                      x1={x(tick)}
                      x2={x(tick)}
                      y1={narrow ? barY - 2 : y}
                      y2={y + rowH}
                      stroke={tick === deadlineMs ? danger : 'var(--lab-grid, var(--chart-grid))'}
                      strokeWidth={tick === deadlineMs ? 1.8 : 1}
                      strokeDasharray={tick === deadlineMs ? '5 3' : undefined}
                    />
                  ))}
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
                  {!narrow && (
                    <T x={width - 4} anchor="end" y={barY + 11} size={11}>
                      {span.duration} ms
                    </T>
                  )}
                  {event && (
                    <path
                      d={`M${x(event.timestampMs - trace.startMs)} ${barY - 3}l6 10-6 10-6-10Z`}
                      fill={plotFill}
                      stroke={signal}
                      strokeWidth="2"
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

function explainTrace(trace, mitigated) {
  const { elapsedMs, evidence, degraded, status } = trace;
  const total = `${elapsedMs} ms`;
  if (degraded)
    return `The metadata handler still fails. The reading now arrives in ${total} with a missing map overlay notice. Rank 95 stays at 80 ms.`;
  if (status === 503)
    return `The response takes just ${total}, but it fails. This version returns an error when the optional map overlay is missing. Select Apply mitigation to return the reading without the overlay.`;
  const late = `${total}, ${elapsedMs - deadlineMs} ms late.`;
  if (evidence.pauseMs)
    return `Preparation takes ${evidence.cpuMs + evidence.pauseMs} ms, including a ${evidence.pauseMs} ms pause. The reading arrives in ${late}`;
  if (evidence.cpuMs > 10)
    return `Preparation uses ${evidence.cpuMs} ms of processor time. Both calls start late and run at their usual speed. Total time is ${late}`;
  if (evidence.rowsExamined > 1)
    return `The database finishes last at ${elapsedMs - 10} ms. Allow 10 ms to return the reading and the response takes ${late}`;
  if (evidence.transportMs > 20)
    return `Transport takes ${evidence.transportMs} ms outside the ${evidence.handlerMs} ms handler. The metadata call holds up the response. Total time is ${late}`;
  return `${mitigated ? 'The delay has cleared. ' : ''}The calls overlap. The database finishes at 50 ms and metadata at 70 ms. Returning the reading adds 10 ms for a total of ${total}.`;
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
  const correlated = trace.events.find((e) => e.traceId === trace.traceId && e.spanId === active.spanId);
  const scale = 300;
  const late = trace.elapsedMs > deadlineMs;
  const tone = trace.status !== 200 ? 'danger' : late ? 'signal' : 'success';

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
        <DependencyGraph selected={selected} trace={trace} />
        <Waterfall trace={trace} selected={selected} />
      </PlotStage>
      <Legend
        items={[
          ['Critical path span', wave, 'band'],
          ['Not on the critical path', secondary, 'band'],
          ...(trace.status === 503 || trace.degraded ? [['Failed handler', danger, 'band']] : []),
          ['Correlated log event', signal, 'diamond'],
          ['Deadline', danger, 'dashed'],
        ]}
      />
      <ControlGroup title="Replay">
        <Select
          name="Scenario"
          value={scenario}
          onChange={(next) => {
            setScenario(next);
            setMitigated(false);
          }}
          options={Object.entries(scenarios)}
        />
        <Select
          name="Inspect span"
          value={selected}
          onChange={setSelected}
          options={trace.spans.map((span) => [span.key, span.label])}
        />
        <ChipToggle
          label="Apply mitigation"
          disabled={scenario === 'baseline'}
          checked={mitigated}
          onChange={setMitigated}
        />
      </ControlGroup>
      {trace.events.map((event) => (
        <p key={event.spanId} className="obs-log">
          <span>
            Correlated log record · {trace.spans.find((s) => s.spanId === event.spanId).label} at{' '}
            {event.timestampMs - trace.startMs} ms
          </span>
          <code>
            {JSON.stringify({
              trace_id: trace.traceId,
              span_id: event.spanId,
              service: event.service,
              severity: event.severity,
              event: event.eventName,
            })}
          </code>
        </p>
      ))}
      <Metrics
        items={[
          ['Request elapsed', `${trace.elapsedMs} ms`, late ? 'signal' : undefined],
          ['Response status', trace.status, trace.status !== 200 ? 'danger' : undefined],
          ['Selected span', `${active.duration} ms`],
          ['Parent', parent?.label ?? 'Root span'],
          ['Critical branch', trace.criticalPath[1] === 'database' ? 'Database' : 'Metadata', 'primary'],
          ['Correlated event', correlated ? correlated.eventName.replaceAll('_', ' ') : 'On another span'],
          ['Good readings', population.good + ' of 100'],
          ['Missing map overlays', population.degraded],
          ['Rank 95', population.p95Ms + ' ms'],
          [
            'Journey result',
            trace.degraded
              ? 'Reading without map overlay'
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
        aria-label={`${population.good} good readings, ${population.degraded} missing map overlays`}
        style={{ width: '100%', maxWidth: 520 }}
      >
        <Outcomes model={population} />
      </svg>
      <p>
        Resource window {sample.windowStartMs} to {sample.windowEndMs} ms, matched by time and component. The
        reading service used {resources['readings-api'].cpuTimeMs} ms of processor time, paused for{' '}
        {resources['readings-api'].gcPauseMs} ms and held {resources['readings-api'].residentMiB} mebibytes in
        memory. The database examined {resources['readings-db'].rowsExamined.toLocaleString('en')}{' '}
        {resources['readings-db'].rowsExamined === 1 ? 'row' : 'rows'}. Transport took{' '}
        {resources['metadata-client'].transportWaitMs} ms. The metadata service recorded{' '}
        {resources['station-metadata'].failedCalls === 1 ? 'one failed call' : 'no failed calls'}.
      </p>
      <Takeaway>{explainTrace(trace, mitigated)}</Takeaway>
      <details>
        <summary>Match the trace and span identifiers</summary>
        <p>
          The trace ID <code style={{ overflowWrap: 'anywhere' }}>{trace.traceId}</code> links the logs to this
          request. Look for the selected span ID <code style={{ overflowWrap: 'anywhere' }}>{active.spanId}</code>{' '}
          to find events on {active.label}.
        </p>
      </details>
      <p className="lab-caption">
        The replay shows the first of 100 requests, with a start every 400 ms. Faults affect every fifth start from
        zero. Rank 95 includes errors. Each good reading must be correct, at most 60 seconds old and within 250 ms.
        A missing optional map overlay must be flagged. The replay runs using a shared logical clock. It assumes
        both branches complete before the response. The metadata handler interval is nested within the client span
        and only the longer parallel branch sets the join time. The model omits clock skew, sampling and unrelated
        background work. The waterfall spans 0–{scale} ms.
      </p>
    </SystemLab>
  );
}
