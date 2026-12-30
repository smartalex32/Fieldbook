import React from 'react';
import { Arrow, Axis, Bar, c, Dot, Label, Line } from './parts.jsx';
import { exportQueue, pooled, offlineQueue } from '../labs/models.js';

export function Pipeline() {
  return (
    <>
      <Label x={184} y={20}>
        Collector pipelines
      </Label>
      {['Metrics', 'Logs', 'Traces'].map((s, i) => (
        <g key={s} transform={`translate(0 ${52 + i * 71})`}>
          <Label x={48} y={-13}>
            {s}
          </Label>
          {i === 0 && [0, 1, 2, 3].map((j) => <Dot key={j} x={19 + j * 19} y={[13, 6, 10, 1][j]} />)}
          {i === 1 &&
            [32, 50, 45].map((n, j) => <Line key={n} d={`M20 ${j * 8}h${n}`} tone={c.secondary} width={4} />)}
          {i === 2 &&
            [0, 1, 2].map((j) => <Bar key={j} x={12 + 10 * j} y={8 * j} w={68 - 20 * j} h={5} tone={c.violet} />)}
          <Arrow x1={87} x2={119} y1={7} y2={7} color={c.axis} />
          <Bar x={121} y={-12} w={165} h={40} tone={[c.primary, c.secondary, c.violet][i]} dash="4 4" fill={0.04} />
          {i < 2 ? (
            <Label x={204} y={13}>
              {i ? 'Filter log fields' : 'Group samples'}
            </Label>
          ) : (
            [0, 1, 2, 3, 4].map((j) => (
              <Bar key={j} x={130 + j * 30} y={-4} w={26} h={25} tone={c.violet} fill={j < 3 ? 0.6 : 0} />
            ))
          )}
          <Arrow x1={289} x2={321} y1={7} y2={7} color={c.axis} />
          <path d="M327 -3v26q29 14 60 0V-3" fill="none" stroke={c.axis} strokeWidth="2" />
          <ellipse cx={357} cy={-3} rx={30} ry={8} stroke={c.axis} fill={c.plot} />
        </g>
      ))}
      <Label x={200} y={247}>
        Trace queue · 4,000 spans per segment
      </Label>
    </>
  );
}

export function BufferPlot({ model = exportQueue(12, 2000), offline = false }) {
  const { outage, capacity, depth, losses } = model;
  const end = offline ? 90 : 40;
  const max = offline ? 108 : 20000;
  const step = offline ? 15 : 10;
  return (
    <>
      <Axis
        xTitle={offline ? 'Minutes since disconnection' : 'Seconds since interruption'}
        yTitle={offline ? 'Stored megabytes' : 'Spans waiting'}
        xMax={end}
        yMax={max}
        xTicks={Array.from({ length: end / step + 1 }, (_, i) => i * step)}
        yTicks={offline ? [0, 36, 72, 108] : [0, 5000, 10000, 15000, 20000]}
      >
        {(x, y) => (
          <>
            <Line d={`M60 ${y(capacity)}H370`} tone={c.danger} dash="4 4" />
            <Line d={`M${x(outage)} 34V180`} tone={c.axis} dash="3 4" />
            <Line
              d={Array.from(
                { length: end * 2 + 1 },
                (_, i) => `${i ? 'L' : 'M'}${x(i / 2)} ${y(depth(i / 2))}`,
              ).join(' ')}
              tone={c.primary}
              width={3}
            />
            <Dot x={x(outage)} y={y(depth(outage))} tone={c.accent} />
          </>
        )}
      </Axis>
      <Label x={200} y={254}>
        Lost by {end} {offline ? 'min' : 's'} · {Number(losses(end).toFixed(2))} {offline ? 'MB' : 'spans'}
      </Label>
    </>
  );
}
export function Bias() {
  return (
    <>
      {[
        ['All requests', 100, 9900],
        ['Kept traces', 100, 99],
      ].map(([s, a, b], i) => (
        <g key={s} transform={`translate(0 ${i * 95})`}>
          <Label x={12} y={20} anchor="start">
            {s} · {a + b}
          </Label>
          <Bar y={36} w={(376 * a) / (a + b)} tone={c.danger} />
          <Bar x={12 + (376 * a) / (a + b)} y={36} w={(376 * b) / (a + b)} tone={c.secondary} />
          <Label x={12} y={79} anchor="start">
            100 failures
          </Label>
          <Label x={388} y={79} anchor="end">
            {b} successes
          </Label>
        </g>
      ))}
    </>
  );
}
export function Sources({ model = pooled(37, 'Complete') }) {
  const { timely, coverage } = model;
  return (
    <>
      {['A', 'B'].map((n, i) => {
        const total = i ? 40 : 60,
          good = i ? timely : 57;
        const show = !i || coverage === 'Complete';
        return (
          <g key={n} transform={`translate(0 ${i * 86})`}>
            <Label x={12} y={21} anchor="start">
              {n} · {show ? `${good} of ${total} on time` : coverage === 'Missing' ? 'No samples' : 'No attempts'}
            </Label>
            {show && (
              <Label x={388} y={21} anchor="end">
                {(good * 100) / total}%
              </Label>
            )}
            {show ? (
              Array.from({ length: total }, (_, j) => (
                <Bar
                  key={j}
                  x={12 + j * 6.25}
                  w={4}
                  y={35}
                  h={29}
                  tone={j < good ? c.secondary : c.danger}
                  fill={j < good ? 0.55 : 0}
                />
              ))
            ) : (
              <Line d="M12 49H263" dash={coverage === 'Missing' ? '3 5' : undefined} />
            )}
          </g>
        );
      })}
    </>
  );
}
export function Absent() {
  return (
    <>
      {['Idle · 0 of 0', 'Missing samples', 'Measured · 4 of 40'].map((s, i) => (
        <g key={s} transform={`translate(0 ${i * 67})`}>
          <Label x={12} y={21} anchor="start">
            {s}
          </Label>
          <Label x={388} y={21} anchor="end">
            {['Undefined', 'Unknown', '10%'][i]}
          </Label>
          <Line d="M20 42H380" tone={c.grid} />
          {[0, 1, 2, 3, 4, 5].map((j) => (
            <Dot key={j} x={20 + 72 * j} y={42} tone={i === 1 ? c.axis : c.primary} open={i === 1} />
          ))}
        </g>
      ))}
      <Label x={200} y={211}>
        Five minutes · marks show sample coverage
      </Label>
    </>
  );
}
export function Retention() {
  return (
    <Axis
      xMax={7}
      yMax={32}
      xTicks={[0, 1, 2, 3, 4, 5, 6, 7]}
      yTicks={[0, 8, 16, 24, 32]}
      xTitle="Days before expiry"
      yTitle="Raw gigabytes"
    >
      {(x, y) => (
        <>
          {[30.24, 15.12].map((v, i) => (
            <g key={v}>
              <Line
                d={`M60 180L370 ${y(v)}`}
                tone={i ? c.secondary : c.primary}
                width={3}
                dash={i ? '6 3' : undefined}
              />
              <Dot x={370} y={y(v)} tone={i ? c.secondary : c.primary} />
              <Label x={343} y={y(v) + (i ? 26 : -9)} anchor="end">
                {i ? 250 : 500} B · {v} GB
              </Label>
            </g>
          ))}
        </>
      )}
    </Axis>
  );
}
export const OfflineChart = ({ model = offlineQueue(20, 72, 60) }) => <BufferPlot model={model} offline />;
