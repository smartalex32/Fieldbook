import React from 'react';
import { Arrow, Axis, Bar, c, Cross, Dot, Label, Line } from './parts.jsx';
import { exportQueue, pooled, offlineQueue } from '../labs/models.js';

export function Pipeline() {
  return (
    <>
      <Label x={10} y={19} anchor="start">
        Reading service · SDK emits
      </Label>
      <rect x={12} y={28} width={376} height={74} rx={8} fill="none" stroke={c.axis} strokeWidth={2} />
      <rect x={12} y={135} width={376} height={239} rx={8} fill="none" stroke={c.axis} strokeWidth={2} />
      <Label x={25} y={160} anchor="start">
        Collector
      </Label>
      {['Point', 'Log record', 'Span'].map((name, i) => {
        const x = 77 + 123 * i,
          tone = [c.primary, c.secondary, c.violet][i];
        return (
          <g key={name} transform={`translate(${x} 0)`}>
            <Label x={0} y={52}>
              {name}
            </Label>
            {i === 0 ? (
              <Dot x={0} y={76} />
            ) : i === 1 ? (
              [0, 1, 2].map((j) => <Line key={j} d={`M-23 ${68 + j * 8}h${j === 2 ? 30 : 46}`} tone={tone} />)
            ) : (
              <Bar x={-30} y={70} w={60} h={12} tone={tone} />
            )}
            <Arrow x1={0} x2={0} y1={93} y2={130} color={tone} />
            <Line d="M-47 171L-26 186H26L47 171" tone={tone} />
            <Label x={0} y={210}>
              Receive
            </Label>
            <Arrow x1={0} x2={0} y1={218} y2={235} color={tone} />
            <Label x={0} y={254}>
              {['Group', 'Filter', 'Batch'][i]}
            </Label>
            <Arrow x1={0} x2={0} y1={262} y2={279} color={tone} />
            {[0, 1, 2, 3, 4].map((j) => (
              <Bar key={j} x={-48 + 20 * j} y={284} w={16} h={22} tone={tone} fill={j < 3 - (i % 2) ? 0.58 : 0} />
            ))}
            <Label x={0} y={327}>
              Queue
            </Label>
            <Label x={0} y={357}>
              Export
            </Label>
            <Arrow x1={0} x2={0} y1={363} y2={397} color={tone} />
            <path d="M-52 414v35q52 18 104 0V414" fill="none" stroke={tone} strokeWidth={2} />
            <ellipse cx={0} cy={414} rx={52} ry={10} stroke={tone} strokeWidth={2} fill={c.plot} />
            <Label x={0} y={446}>
              {['Metrics', 'Logs', 'Traces'][i]}
            </Label>
          </g>
        );
      })}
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
        Lost by {end} {offline ? 'min' : 's'} · {Number(losses(end).toFixed(2)).toLocaleString('en')}{' '}
        {offline ? 'MB' : 'spans'}
      </Label>
    </>
  );
}
export function Sampling() {
  return (
    <>
      <Label x={14} y={20} anchor="start">
        Head · choose at the start
      </Label>
      <Label x={14} y={170} anchor="start">
        Tail · buffer the spans that arrive
      </Label>
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(0 ${i * 150})`}>
          {['A', 'B'].map((trace, j) => {
            const y = 58 + j * 51;
            return (
              <g key={trace}>
                <Label x={19} y={y + 5}>
                  {trace}
                </Label>
                {i && j ? (
                  <>
                    <Line d={`M80 ${y}H350`} dash="3 5" />
                    <Label x={214} y={y - 11}>
                      Dropped upstream · no spans
                    </Label>
                  </>
                ) : (
                  <>
                    <Bar
                      x={80}
                      y={y - 6}
                      w={180}
                      h={12}
                      tone={j ? c.axis : c.primary}
                      dash={j ? '4 4' : undefined}
                    />
                    {i === 1 && <Line d={`M260 ${y}H350`} dash="4 4" />}
                    <Cross x={260} y={y} />
                    <Label x={260} y={y - 16}>
                      Failure
                    </Label>
                    <Dot x={i ? 350 : 80} y={y} tone={j ? c.danger : c.secondary} open={!!j} />
                    <Label x={i ? 350 : 80} y={y - 16}>
                      {j ? 'Drop' : 'Keep'}
                    </Label>
                  </>
                )}
              </g>
            );
          })}
        </g>
      ))}
      <Line d="M80 282H350" />
      {[0, 50, 100, 150].map((t) => (
        <Label key={t} x={80 + 1.8 * t} y={304}>
          {t}
        </Label>
      ))}
      <Label x={200} y={330}>
        Milliseconds since request start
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
            {s} · {(a + b).toLocaleString('en')}
          </Label>
          <Bar y={36} w={(376 * a) / (a + b)} tone={c.danger} />
          <Bar x={12 + (376 * a) / (a + b)} y={36} w={(376 * b) / (a + b)} tone={c.secondary} />
          <Label x={12} y={79} anchor="start">
            100 failures
          </Label>
          <Label x={388} y={79} anchor="end">
            {b.toLocaleString('en')} successes
          </Label>
        </g>
      ))}
    </>
  );
}
export function Exemplar() {
  return (
    <>
      <Label x={14} y={21} anchor="start">
        Six requests · 350 ms each
      </Label>
      <Bar x={16} y={31} w={368} h={53} tone={c.axis} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Dot
          key={i}
          x={110 + (i % 3) * 30}
          y={46 + Math.floor(i / 3) * 23}
          r={8}
          open={i !== 5}
          tone={i === 5 ? c.accent : c.axis}
        />
      ))}
      <Label x={196} y={51} anchor="start">
        Above 250 ms
      </Label>
      <Label x={196} y={73} anchor="start">
        Up to 500 ms
      </Label>
      <Arrow x1={170} x2={170} y1={79} y2={118} color={c.accent} />
      <Label x={184} y={101} anchor="start">
        Exemplar · trace T
      </Label>
      <Label x={16} y={142} anchor="start">
        Trace T · 350 ms
      </Label>
      <Bar x={16} y={155} w={350} h={13} />
      <Bar x={36} y={177} w={300} h={22} tone={c.violet} />
      <Label x={186} y={193}>
        Database span B · 300 ms
      </Label>
      <Arrow x1={186} x2={186} y1={204} y2={237} color={c.violet} />
      <Label x={200} y={260}>
        Log · T / B · slow database read
      </Label>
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
              <>
                <Line d="M12 42H263" dash={coverage === 'Missing' ? '3 5' : undefined} />
                <Label x={12} y={69} anchor="start" size={14}>
                  Saved setting for B · {timely} of 40 if measured
                </Label>
              </>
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
      xMax={10}
      yMax={32}
      xTicks={[0, 2, 4, 6, 7, 8, 10]}
      yTicks={[0, 8, 16, 24, 32]}
      xTitle="Days stored"
      yTitle="Raw gigabytes"
    >
      {(x, y) => (
        <>
          {[30.24, 15.12].map((v, i) => (
            <g key={v}>
              <Line
                d={`M60 180L${x(7)} ${y(v)}H370`}
                tone={i ? c.secondary : c.primary}
                width={3}
                dash={i ? '6 3' : undefined}
              />
              <Dot x={x(7)} y={y(v)} tone={i ? c.secondary : c.primary} />
              <Label x={370} y={y(v) + 22} anchor="end" tone={i ? c.secondary : c.primary}>
                {v} GB
              </Label>
            </g>
          ))}
        </>
      )}
    </Axis>
  );
}
export const OfflineChart = ({ model = offlineQueue(20, 72, 60) }) => <BufferPlot model={model} offline />;
