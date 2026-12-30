import React from 'react';
import { Axis, Bar, c, Clock, Cross, Dot, Hundred, Label, Line } from './parts.jsx';
import { meetsStationObjective, replay, replayRequest } from '../capstone/station-model.mjs';
import { callGap } from '../labs/models.js';
import { Screen } from './operations.jsx';

export function Matched() {
  return (
    <>
      {[20, 0].map((late, i) => (
        <g key={late} transform={`translate(0 ${128 * i})`}>
          <Label x={12} y={19} anchor="start">
            {i ? 'Comparison' : 'Affected'} · {late} of 100 late
          </Label>
          <Hundred
            y={40}
            mark={(j) => (j < late ? <Cross x={0} y={0} /> : <Dot x={0} y={0} tone={c.secondary} />)}
          />
        </g>
      ))}
    </>
  );
}
export function Gap({ model }) {
  const calls = model ? [model] : [callGap(60, 40), callGap(260, 40)];
  return (
    <>
      {calls.map(({ client, handler, gap }, i) => (
        <g key={i} transform={`translate(0 ${i * 109})`}>
          <Label x={12} y={20} anchor="start">
            Client {client} ms · handler {handler} ms
          </Label>
          <Bar x={20} y={33} w={client * 1.2} h={37} />
          <Bar x={20 + gap * 0.6} y={41} w={handler * 1.2} h={21} tone={c.violet} fill={0.75} />
          <Label x={12} y={95} anchor="start">
            Outside handler · {gap} ms
          </Label>
        </g>
      ))}
      <Line d={`M20 ${calls.length * 109}h360`} />
      {[0, 100, 200, 300].map((t) => (
        <Label x={20 + t * 1.2} y={calls.length * 109 + 21} key={t}>
          {t}
        </Label>
      ))}
      <Label x={200} y={calls.length * 109 + 45}>
        Milliseconds from call start
      </Label>
    </>
  );
}
function Waterfalls({ cases }) {
  const tones = {
    prepare: c.violet,
    database: c.warning,
    metadata: c.primary,
    handler: c.ink,
    finish: c.secondary,
  };
  const end = cases.length * 89 + 71;
  return (
    <>
      {[
        ['Prepare', tones.prepare],
        ['Database', tones.database],
        ['Return', tones.finish],
        ['Metadata client', tones.metadata],
        ['Handler inside client', tones.handler],
      ].map(([label, tone], i) => {
        const x = [14, 145, 291, 14, 188][i],
          y = i < 3 ? 16 : 41;
        return (
          <g key={label}>
            <Bar x={x} y={y - 8} w={20} h={11} tone={tone} fill={0.7} />
            <Label x={x + 28} y={y + 3} anchor="start" size={14}>
              {label}
            </Label>
          </g>
        );
      })}
      {cases.map(([name, key], i) => {
        const { spans, elapsedMs, evidence } = replayRequest(key, 0);
        const clues = {
          cpu: `CPU ${evidence.cpuMs} ms`,
          memory: `Pause ${evidence.pauseMs} ms`,
          network: `Transport wait ${evidence.transportMs} ms · handler ${evidence.handlerMs} ms`,
          database: `${evidence.rowsExamined.toLocaleString('en')} rows examined`,
          dependency: 'metadata_failed',
        };
        return (
          <g key={key} transform={`translate(0 ${i * 89 + 59})`}>
            <Label x={14} y={14} anchor="start">
              {name} · {elapsedMs} ms
            </Label>
            <Label x={14} y={33} anchor="start" size={14} tone={c.muted}>
              {clues[key]}
            </Label>
            {spans.slice(1).map((s) => {
              const x = 20 + s.start * 1.2,
                w = s.duration * 1.2;
              const handler = s.key === 'handler';
              return (
                <g key={s.key}>
                  <Bar
                    x={x}
                    y={handler ? 65 : s.key === 'metadata' ? 61 : 41}
                    w={w}
                    h={handler ? 8 : 16}
                    tone={tones[s.key]}
                    fill={handler ? 1 : 0.46}
                  />
                  {handler && key === 'dependency' && <Cross x={x + w / 2} y={69} tone={c.danger} />}
                </g>
              );
            })}
          </g>
        );
      })}
      <Line d={`M20 ${end}H380`} />
      {[0, 60, 120, 180, 240, 300].map((t) => (
        <Label key={t} x={20 + t * 1.2} y={end + 21}>
          {t}
        </Label>
      ))}
      <Label x={200} y={end + 46}>
        Milliseconds from request start
      </Label>
    </>
  );
}
export const Same = () => (
  <Waterfalls
    cases={[
      ['CPU work', 'cpu'],
      ['Network delay', 'network'],
    ]}
  />
);
export const Five = () => (
  <Waterfalls
    cases={[
      ['CPU work', 'cpu'],
      ['Memory pressure', 'memory'],
      ['Network delay', 'network'],
      ['Database scan', 'database'],
      ['Dependency error', 'dependency'],
    ]}
  />
);
export function Warm() {
  return (
    <>
      <Clock
        end={30}
        ticks={[0, 5, 10, 15, 20, 25, 30]}
        unit="Seconds from launch"
        rows={[
          ['Starting', 0, 5, c.warning],
          ['Alive', 5, 30, c.primary],
          ['Ready', 20, 30, c.secondary],
        ]}
      />
      <Line d="M151 183v9h134v-9" />
      <Label x={218} y={213}>
        15 seconds warming
      </Label>
    </>
  );
}
export function Blind() {
  return (
    <>
      {['10 visits begin', '9 reports reach the recorder'].map((title, i) => (
        <g key={title}>
          <Label x={18} y={20 + 112 * i} anchor="start">
            {title}
          </Label>
          {Array.from({ length: 10 }, (_, j) => (
            <g key={j}>
              {!i && <Line d={`M${29 + 38 * j} 47v52`} dash={j === 6 ? '3 4' : undefined} tone={c.axis} />}
              {i && j === 6 ? (
                <Cross x={29 + 38 * j} y={99} />
              ) : (
                <Dot x={29 + 38 * j} y={45 + 54 * i} r={8} tone={i ? c.secondary : c.primary} />
              )}
            </g>
          ))}
        </g>
      ))}
    </>
  );
}
export function Outcomes({ model }) {
  return (
    <>
      <Label x={12} y={20} anchor="start">
        {model.degraded
          ? 'Rings mark missing map overlays'
          : model.errors || model.late
            ? 'Crosses are late or failed readings'
            : 'All 100 readings meet the goal'}
      </Label>
      <Hundred
        y={44}
        mark={(i) => {
          const r = model.requests[i];
          return meetsStationObjective(r, i % 2 ? 'south' : 'north') ? (
            <Dot x={0} y={0} open={r.degraded} tone={c.secondary} />
          ) : (
            <Cross x={0} y={0} />
          );
        }}
      />
      <Label x={12} y={153} anchor="start">
        {model.fallback ? `Fallback ${model.fallback} · ` : 'First attempt · '}
        {model.requests[0].elapsedMs} ms · status {model.requests[0].status}
      </Label>
    </>
  );
}
export function Controlled() {
  return (
    <>
      <Outcomes model={replay('dependency', true)} />
      <g transform="translate(4 168)">
        <Screen x={8} omitted />
        <Label x={204} y={76} anchor="start">
          100 good readings
        </Label>
        <Label x={204} y={108} anchor="start">
          20 missing maps
        </Label>
        <Label x={204} y={140} anchor="start">
          20 visible notices
        </Label>
      </g>
    </>
  );
}
export function BrowserShift() {
  const y = (v) => 228 - v * 0.49;
  return (
    <>
      <Label x={12} y={19} anchor="start">
        Delay in milliseconds
      </Label>
      <Label x={386} y={19} anchor="end">
        08:00 · v42
      </Label>
      <Line d="M216 29V232" dash="4 4" />
      <Line d="M45 32V228H388" />
      {[0, 100, 200, 300, 400].map((v) => (
        <g key={v}>
          <Label x={37} y={y(v) + 5} anchor="end" size={13}>
            {v}
          </Label>
          <Line d={`M45 ${y(v)}h6`} />
        </g>
      ))}
      {[180, 340].map((v, i) => (
        <g key={v} transform={`translate(${i ? 318 : 123} 0)`}>
          <Dot x={0} y={y(v)} />
          <Label x={0} y={y(v) - 13} tone={c.primary}>
            Browser · {v}
          </Label>
          <Dot x={0} y={y(90)} tone={c.secondary} open />
          <Label x={0} y={y(90) + 24} tone={c.secondary}>
            Edge · 90
          </Label>
          <Label x={0} y={250}>
            {i ? '08:05' : '07:55'}
          </Label>
        </g>
      ))}
      <Line d={`M246 ${y(340)}h-10V${y(180)}h10`} tone={c.primary} />
      <Label x={256} y={y(260) + 5} anchor="start" tone={c.primary}>
        +160 ms
      </Label>
      <Label x={200} y={278}>
        Browser median · edge p95
      </Label>
    </>
  );
}
export function Heap() {
  return (
    <>
      {[
        [410, 520, 640, 760],
        [12, 15, 40, 95],
        [110, 112, 150, 230],
      ].map((values, i) => (
        <g key={i} transform={`translate(0 ${i * 96})`}>
          <Label x={12} y={17} anchor="start">
            {['Heap after clean-up (MB)', 'Longest pause (ms)', 'Request p95 (ms)'][i]}
          </Label>
          {values.map((v, j) => {
            const h = (42 * v) / [800, 100, 250][i];
            return (
              <g key={j}>
                <Bar x={26 + 95 * j} y={88 - h} w={62} h={h} tone={[c.primary, c.warning, c.secondary][i]} />
                <Label x={57 + 95 * j} y={81 - h}>
                  {v}
                </Label>
              </g>
            );
          })}
        </g>
      ))}
      {[0, 10, 20, 30].map((m, i) => (
        <Label key={i} x={57 + 95 * i} y={304}>
          10:{m || '00'}
        </Label>
      ))}
    </>
  );
}
export function Timeout() {
  return (
    <>
      <Label x={12} y={21} anchor="start">
        09:10:01.200
      </Label>
      <Label x={388} y={21} anchor="end">
        .440 · status 504
      </Label>
      {[10, 20, 200, 10].map((n, i) => (
        <Bar
          key={i}
          x={20 + 1.5 * [0, 10, 30, 230][i]}
          y={54}
          w={1.5 * n}
          h={41}
          tone={[c.axis, c.primary, c.danger, c.secondary][i]}
        />
      ))}
      <Label x={214} y={80}>
        Metadata timeout · 200 ms
      </Label>
      <Label x={12} y={129} anchor="start">
        Queue 10 ms · handler 20 ms · return 10 ms
      </Label>
    </>
  );
}
export function Throttle() {
  return (
    <>
      <Label x={12} y={21} anchor="start">
        One thread · 20 ms to run every 100 ms
      </Label>
      {['Busy', 'Quiet', 'Busy'].map((name, i) => (
        <g key={i} transform={`translate(0 ${43 + 55 * i})`}>
          <Label x={12} y={21} anchor="start">
            {name}
          </Label>
          <Bar x={82} y={0} w={300} h={30} tone={c.axis} fill={0.04} />
          <Bar x={82} y={0} w={i === 1 ? 33 : 60} h={30} fill={0.65} />
          {i !== 1 && <Bar x={142} y={0} w={240} h={30} tone={c.warning} dash="5 3" />}
          <Label x={258} y={21}>
            {i === 1 ? 'Idle after 11 ms' : 'Throttled · 80 ms'}
          </Label>
          <Line d="M142 -6V36" tone={c.ink} width={2} />
        </g>
      ))}
      {[0, 20, 50, 100].map((t) => (
        <Label key={t} x={82 + 3 * t} y={211}>
          {t}
        </Label>
      ))}
      <Label x={222} y={235}>
        Milliseconds into each period
      </Label>
      <Label x={12} y={268} anchor="start">
        Whole node · average processor use
      </Label>
      <Bar y={281} w={376} tone={c.axis} fill={0.04} />
      <Bar y={281} w={376 * 0.3} tone={c.secondary} fill={0.6} />
      <Label x={240} y={298}>
        Unused capacity
      </Label>
    </>
  );
}
export function Peak() {
  return (
    <>
      {[300, 500, 200].map((n, i) => (
        <g key={n} transform={`translate(0 ${54 * i})`}>
          <Label x={12} y={28} anchor="start">
            Task {i + 1}
          </Label>
          <Bar y={10} x={84} w={n * 0.44} tone={i === 1 ? c.violet : c.primary} />
          <Label x={388} y={28} anchor="end">
            {n} MiB
          </Label>
        </g>
      ))}
      <Label x={200} y={185}>
        MaxRSS · 500 MiB
      </Label>
    </>
  );
}
export function OfflineGap() {
  return (
    <>
      <Label x={12} y={20} anchor="start">
        Local completions
      </Label>
      <Line d="M24 43H369M24 145H369" tone={c.axis} />
      {[5, 10].map((v, i) => (
        <g key={v}>
          <Line
            d={`M${24 + 23 * v} 43L369 145`}
            dash={i ? '4 4' : undefined}
            tone={i ? c.secondary : c.primary}
            width={3}
          />
          <Dot x={24 + 23 * v} y={43} tone={i ? c.secondary : c.primary} />
          <Label x={181 + 180 * i} y={93}>
            {15 - v} min
          </Label>
        </g>
      ))}
      <Dot x={369} y={145} />
      <Label x={12} y={131} anchor="start">
        Remote receipt
      </Label>
      {[0, 5, 10, 15].map((v) => (
        <Label x={24 + 23 * v} y={170} key={v}>
          {v}
        </Label>
      ))}
      <Label x={200} y={198}>
        Minutes since disconnection
      </Label>
    </>
  );
}
export function Volume() {
  return (
    <Axis
      xMax={20}
      yMax={72}
      xTicks={[0, 5, 10, 15, 20]}
      yTicks={[0, 18, 36, 54, 72]}
      xTitle="Minutes offline"
      yTitle="Raw megabytes"
    >
      {(x, y) => (
        <>
          <Line d="M60 180L370 40" tone={c.primary} width={3} />
          {[10, 20].map((v) => (
            <g key={v}>
              <Dot x={x(v)} y={y(3.6 * v)} />
              <Label x={x(v) - 22} y={y(3.6 * v) - 9} anchor="end">
                {3.6 * v} MB
              </Label>
            </g>
          ))}
        </>
      )}
    </Axis>
  );
}
export function Offer() {
  return (
    <>
      {['Before', 'After'].map((s, i) => (
        <g key={s} transform={`translate(0 ${89 * i})`}>
          <Label x={12} y={20} anchor="start">
            {s} · 400 ms between starts
          </Label>
          {Array.from({ length: 100 }, (_, j) => (
            <Line
              key={j}
              d={`M${18 + j * 3.65} 71v${j % 5 === 0 ? -37 : -18}`}
              tone={j % 5 === 0 ? c.danger : c.axis}
            />
          ))}
        </g>
      ))}
      <Label x={12} y={189} anchor="start">
        0 ms
      </Label>
      <Label x={388} y={189} anchor="end">
        39,600 ms
      </Label>
    </>
  );
}
export function FastErrors() {
  return (
    <>
      {[false, true].map((after, i) => {
        const { requests, good, p95Ms } = replay('dependency', after);
        return (
          <g key={i} transform={`translate(0 ${i * 118})`}>
            <Label x={12} y={19} anchor="start">
              {after ? 'After' : 'Before'} · {good} good
            </Label>
            <Label x={388} y={19} anchor="end">
              p95 · {p95Ms} ms
            </Label>
            {requests
              .toSorted((a, b) => a.elapsedMs - b.elapsedMs)
              .map(({ elapsedMs, status, degraded }, j) => (
                <Line
                  key={j}
                  d={`M${19 + j * 3.65} 96v-${elapsedMs * 0.65}`}
                  tone={status === 503 ? c.danger : degraded ? c.warning : c.secondary}
                  dash={degraded ? '3 2' : undefined}
                />
              ))}
            <Label x={54} y={49}>
              {after ? 'No map' : '503'}
            </Label>
            <Label x={222} y={38}>
              80 ms · status 200
            </Label>
            <Line d="M362.1 34v68" tone={c.ink} width={3} />
          </g>
        );
      })}
      <Label x={200} y={249}>
        Fastest to slowest · rank 1 to 100
      </Label>
    </>
  );
}

export function Incident() {
  const x = (t) => 52 + t * 16;
  const y = (p) => 200 - p * 5;
  const events = [
    [0, 'Update'],
    [3, 'Detected'],
    [7, 'Roll back'],
    [12, 'Recovery confirmed'],
    [20, 'Cause confirmed'],
  ];
  return (
    <>
      <Label x={12} y={19} anchor="start">
        Late readings in each minute
      </Label>
      <Line d="M52 78V200H372" />
      {[0, 10, 20].map((p) => (
        <Label key={p} x={46} y={y(p) + 5} anchor="end" size={14}>
          {p}%
        </Label>
      ))}
      <Line d="M52 200V100H164V125H180V155H196V180H212V200H372" width={3} tone={c.primary} />
      {events.map(([t, s], i) => {
        const top = [52, 77, 52, 155, 129][i];
        const bottom = i < 3 ? 100 : 200;
        return (
          <g key={s}>
            <Line d={`M${x(t)} ${top + 7}V${bottom}`} tone={c.axis} dash="4 3" />
            <Dot x={x(t)} y={bottom} tone={i < 2 ? c.warning : c.secondary} />
            <Label
              x={x(t) + (i === 3 ? 8 : 0)}
              y={top}
              anchor={i === 4 ? 'end' : i === 3 ? 'start' : 'middle'}
              size={14}
            >
              {s}
            </Label>
            <Label x={x(t)} y={222}>
              {t}
            </Label>
          </g>
        );
      })}
      <Label x={200} y={248}>
        Minutes since the update
      </Label>
    </>
  );
}
