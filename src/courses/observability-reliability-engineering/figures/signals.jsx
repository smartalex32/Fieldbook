import React from 'react';
import { Arrow, Axis, Bar, c, Clock, Dot, exchangeTone, Fields, Label, Line } from './parts.jsx';
import { seriesCount, histogram } from '../labs/models.js';
import { isCriticalSpan, replayRequest } from '../capstone/station-model.mjs';

export function Journey() {
  const lanes = [40, 126, 219, 308];
  return (
    <>
      {lanes.map((x, i) => (
        <g key={x}>
          <Label x={x} y={19}>
            {['Browser', 'Edge', 'Readings', 'Source'][i]}
          </Label>
          <Line d={`M${x} 29V${i === 0 ? 229 : 200 - i * 26}`} dash="4 4" />
          {i < 3 && (
            <>
              <Arrow x1={x} x2={lanes[i + 1]} y1={42 + i * 26} y2={42 + i * 26} color={exchangeTone.request} />
              <Arrow x1={lanes[i + 1]} x2={x} y1={174 - i * 26} y2={174 - i * 26} color={exchangeTone.reply} />
            </>
          )}
        </g>
      ))}
      <Line d="M330 42h10v132h-10" tone={c.secondary} />
      <Line d="M361 42h13v186h-13" tone={c.primary} />
      <Dot x={40} y={174} tone={c.secondary} />
      <Label x={54} y={195} anchor="start">
        Reply · 2,000 successes
      </Label>
      <Dot x={40} y={228} />
      <Label x={54} y={233} anchor="start">
        Display · 120 stale
      </Label>
    </>
  );
}
export function Slow() {
  return (
    <>
      <Label x={200} y={19}>
        One reading · 350 ms
      </Label>
      <Line d="M350 33v128" tone={c.axis} dash="3 4" />
      <Label x={12} y={59} anchor="start">
        Counter
      </Label>
      <Line d="M106 62H350V40H382" tone={c.primary} width={3} />
      <Label x={317} y={49}>
        +1
      </Label>
      <Label x={12} y={105} anchor="start">
        Log
      </Label>
      <Dot x={350} y={100} tone={c.warning} />
      <Label x={331} y={105} anchor="end">
        Warning
      </Label>
      <Label x={12} y={151} anchor="start">
        Span
      </Label>
      <Bar x={106} y={135} w={244} tone={c.secondary} />
      <Label x={106} y={181}>
        0 ms
      </Label>
      <Label x={350} y={181}>
        350 ms
      </Label>
    </>
  );
}
export function Pool() {
  return (
    <>
      {['Web workers · 2 of 8 busy', 'Database · 8 of 8 busy'].map((s, i) => (
        <g key={s} transform={`translate(0 ${i * 80})`}>
          <Label x={12} y={20} anchor="start">
            {s}
          </Label>
          {Array.from({ length: 8 }, (_, j) => (
            <Bar
              key={j}
              x={12 + j * 47}
              y={32}
              w={39}
              h={30}
              tone={i || j < 2 ? c.primary : c.axis}
              fill={i || j < 2 ? 0.45 : 0}
              dash={i || j < 2 ? undefined : '4 4'}
            />
          ))}
        </g>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Dot key={i} x={38 + i * 41} y={176} r={8} tone={c.accent} />
      ))}
      <Arrow x1={38} x2={38} y1={167} y2={145} color={c.accent} />
      <Label x={199} y={181} anchor="start">
        4 waiting for a slot
      </Label>
    </>
  );
}
export function Gauge() {
  return (
    <>
      <Label x={12} y={18} anchor="start">
        Connections
      </Label>
      {[1, 2, 3].map((n) => (
        <g key={n}>
          <Label x={17} y={188 - 45 * n}>
            {n}
          </Label>
          <Line d={`M31 ${183 - 45 * n}H372`} tone={c.grid} />
        </g>
      ))}
      <Line d="M57 138H151V93H339V48" tone={c.primary} width={3} />
      <Line d="M57 138H151V93H245V138H339V93" tone={c.secondary} dash="6 4" width={3} />
      {[1, 2, 2, 3].map((n, i) => (
        <g key={i}>
          <Dot x={57 + i * 94} y={183 - 45 * n} r={7} />
          <Dot x={57 + i * 94} y={183 - 45 * [1, 2, 1, 2][i]} tone={c.secondary} open r={4} />
          <Label x={57 + i * 94} y={176}>
            {i === 2 ? 'Release' : 'Take'}
          </Label>
        </g>
      ))}
      <Label x={258} y={71} tone={c.primary}>
        Counter · taken
      </Label>
      <Line d="M124 18h40" tone={c.secondary} dash="6 4" width={3} />
      <Label x={174} y={23} anchor="start" tone={c.secondary}>
        UpDownCounter · busy
      </Label>
    </>
  );
}
export function Reset() {
  return (
    <Axis
      xTitle="Seconds"
      yTitle="Requests since start"
      xMax={120}
      yMax={600}
      xTicks={[0, 60, 120]}
      yTicks={[0, 200, 400, 600]}
    >
      {(x, y) => (
        <>
          <Line d={`M60 ${y(400)}L215 ${y(520)}`} tone={c.primary} width={3} />
          <Line d={`M215 ${y(520)}V180`} tone={c.danger} dash="4 4" />
          <Line d={`M215 180L370 ${y(30)}`} tone={c.secondary} width={3} />
          {[
            [0, 400],
            [60, 520],
            [120, 30],
          ].map(([a, b]) => (
            <Dot key={a} x={x(a)} y={y(b)} />
          ))}
          <Label x={228} y={64} anchor="start">
            520
          </Label>
          <Label x={225} y={113} anchor="start">
            Restart
          </Label>
          <Label x={368} y={156}>
            30
          </Label>
        </>
      )}
    </Axis>
  );
}
export function Series({ model = seriesCount(4, 3, 5, 1) }) {
  const { routes, outcomes, instances, stations } = model;
  return (
    <>
      <Label x={12} y={20} anchor="start">
        {routes} {routes === 1 ? 'route' : 'routes'} × {outcomes} {outcomes === 1 ? 'outcome' : 'outcomes'}
      </Label>
      {Array.from({ length: instances }, (_, i) => (
        <rect
          key={i}
          x={12 + 7 * (instances - 1 - i)}
          y={90 - 6 * (instances - 1 - i)}
          width={155}
          height={100}
          stroke={c.primary}
          fill={c.plot}
          strokeWidth="1.5"
        />
      ))}
      {Array.from({ length: routes * outcomes }, (_, i) => (
        <Dot
          key={i}
          x={12 + (((i % routes) + 0.5) * 155) / routes}
          y={90 + ((Math.floor(i / routes) + 0.5) * 100) / outcomes}
          r={5}
        />
      ))}
      <Label x={92} y={212}>
        {instances} {instances === 1 ? 'instance' : 'instances'}
      </Label>
      {Array.from({ length: 12 }, (_, i) => (
        <rect
          key={i}
          x={255 + 5 * (11 - i)}
          y={91 - 4 * (11 - i)}
          width={76}
          height={87}
          stroke={stations === 1 ? c.axis : c.secondary}
          fill={c.plot}
          strokeDasharray={stations === 1 ? '4 4' : undefined}
        />
      ))}
      <Label x={293} y={139} size={18}>
        ×{stations}
      </Label>
      <Label x={311} y={212}>
        {stations === 1 ? 'No station label' : '200 stations'}
      </Label>
    </>
  );
}
export function Buffered() {
  return (
    <>
      <Line d="M20 72H380" />
      <Line d="M260 51V39H332V51" tone={c.axis} />
      <Label x={296} y={24}>
        60 ms delay
      </Label>
      <Dot x={260} y={72} r={6} />
      <Dot x={332} y={72} r={6} tone={c.secondary} />
      <Line d="M260 80v14h-25" tone={c.primary} />
      <Label x={227} y={99} anchor="end" tone={c.primary}>
        Happened · 200 ms
      </Label>
      <Line d="M332 80v40h-25" tone={c.secondary} />
      <Label x={299} y={125} anchor="end" tone={c.secondary}>
        First seen · 260 ms
      </Label>
      <Label x={20} y={62} anchor="start">
        Request starts · 0 ms
      </Label>
    </>
  );
}
export function Parent() {
  return (
    <>
      {['A', 'B', 'C'].map((s, i) => (
        <g key={s} transform={`translate(0 ${i * 125})`}>
          <Bar x={14} y={5} w={138} h={33} tone={c.axis} />
          <Label x={83} y={27}>
            Service {s}
          </Label>
          {i < 2 && (
            <>
              <Label x={257} y={27} tone={c.accent}>
                Span {s}
              </Label>
              <Arrow x1={257} x2={257} y1={32} y2={58} color={c.accent} />
              <Arrow x1={83} x2={83} y1={39} y2={128} color={c.primary} />
              <Fields
                x={28}
                y={60}
                w={333}
                items={['00', 'Trace T', 'Parent ' + s, 'Flags'].map((label, j) => ({
                  label,
                  size: [1, 2.6, 2, 1.1][j],
                  tone: j === 2 ? c.accent : c.primary,
                }))}
              />
            </>
          )}
        </g>
      ))}
      <Label x={200} y={315}>
        Field lengths · 2, 32, 16, 2 hex characters
      </Label>
    </>
  );
}
export function Join() {
  return (
    <>
      <Bar y={14} w={376} h={32} />
      <Label x={200} y={35}>
        Trace T
      </Label>
      <Bar x={20} y={70} w={143} h={34} tone={c.axis} />
      <Label x={91} y={92}>
        Database A
      </Label>
      <Bar x={191} y={70} w={185} h={34} tone={c.secondary} />
      <Label x={283} y={92}>
        Database B
      </Label>
      <Arrow x1={283} x2={283} y1={141} y2={105} color={c.accent} />
      <Label x={283} y={163}>
        T/B · database_timeout
      </Label>
    </>
  );
}
export function Tail({ model = histogram(6, false) }) {
  const { p95, mean, bins } = model;
  const fast = bins[0].count;
  return (
    <Axis
      xMax={100}
      yMax={400}
      xTicks={[1, 25, 50, 75, 95]}
      yTicks={[0, 90, 200, 350]}
      xTitle="Rank, shortest first"
      yTitle="Wait in milliseconds"
    >
      {(x, y) => (
        <>
          <Line d={`M60 ${y(mean)}H370`} dash="5 3" tone={c.secondary} />
          {fast > 0 && <Line d={`M${x(1)} ${y(90)}H${x(fast)}`} tone={c.primary} width={4} />}
          {fast < 100 && <Line d={`M${x(fast + 1)} ${y(350)}H370`} tone={c.primary} width={4} />}
          <Line d={`M${x(95)} 37V181`} dash="3 4" tone={c.accent} />
          <Dot x={x(95)} y={y(p95)} tone={c.accent} />
          <Label x={333} y={43} anchor="end">
            Rank 95 · {p95} ms
          </Label>
          <Label x={169} y={y(mean) - 12}>
            Mean · {mean.toFixed(1)} ms
          </Label>
        </>
      )}
    </Axis>
  );
}
export function Differences() {
  return (
    <>
      {['Upper ms', 'Total', 'In range'].map((s, i) => (
        <Label key={s} x={68 + i * 132} y={20}>
          {s}
        </Label>
      ))}
      {['100', '250', '500', '+Inf'].map((s, i) => (
        <g key={s} transform={`translate(0 ${49 + i * 45})`}>
          <Label x={68} y={5}>
            {s}
          </Label>
          <Dot x={166} y={0} tone={c.primary} />
          <Label x={202} y={5}>
            {i < 2 ? 94 : 100}
          </Label>
          {i !== 0 && <Line d="M166 -37V-8" tone={c.primary} />}
          <Label x={288} y={5} anchor="end">
            +
          </Label>
          <Bar x={300} y={-11} w={[94, 0, 6, 0][i] * 0.86} tone={c.secondary} />
          <Label x={342} y={5}>
            {[94, 0, 6, 0][i]}
          </Label>
        </g>
      ))}
    </>
  );
}
export function Hidden() {
  return (
    <>
      <Label x={200} y={19}>
        Same bucket · above 100 to 500 ms
      </Label>
      {['94% on time', '100% on time'].map((s, i) => (
        <g key={s} transform={`translate(0 ${i * 75})`}>
          <Bar x={92} y={44} w={280} h={40} tone={c.violet} />
          {Array.from({ length: 6 }, (_, j) => (
            <Dot key={j} r={3.3} x={i ? 162 : 267} y={48 + j * 6.4} tone={c.primary} />
          ))}
          <Label x={i ? 295 : 101} y={69} anchor={i ? 'middle' : 'start'}>
            {s}
          </Label>
        </g>
      ))}
      <Line d="M197 32V170" tone={c.danger} dash="4 4" />
      {[100, 200, 250, 350, 500].map((v) => (
        <Label key={v} x={92 + (v - 100) * 0.7} y={188} size={13}>
          {v}
        </Label>
      ))}
      <Label x={213} y={212}>
        Wait in milliseconds
      </Label>
    </>
  );
}
function Lookup({ scenario = 'baseline', nested = false }) {
  const trace = replayRequest(scenario, 0);
  const names = nested
    ? { api: 'Request', metadata: 'Client', handler: 'Handler' }
    : { prepare: 'Prepare', database: 'Database', metadata: 'Metadata', finish: 'Return' };
  const rows = trace.spans
    .filter((s) => names[s.key])
    .map((s) => [
      names[s.key],
      s.start,
      s.start + s.duration,
      isCriticalSpan(trace, s.key) ? c.primary : c.secondary,
    ]);
  return (
    <Clock rows={rows} end={300} ticks={[0, 50, 100, 150, 200, 250, 300]} limit={{ at: 250, label: 'Deadline' }} />
  );
}
export function Nested() {
  return <Lookup nested />;
}
export function Parallel() {
  return <Lookup />;
}
export function Shifted() {
  return <Lookup scenario="database" />;
}
