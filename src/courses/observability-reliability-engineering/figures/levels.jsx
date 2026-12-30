import React from 'react';
import { Axis, Bar, c, Clock, Cross, Dot, Label, Line, Tick } from './parts.jsx';
import { cycleAvailability, fastBurn, serviceLevel } from '../labs/models.js';

export function Shift() {
  return (
    <>
      <Label x={12} y={21} anchor="start">
        First shift · hours 0 to 8
      </Label>
      {[4, 90].map((t, i) => (
        <g key={t} transform={`translate(0 ${i * 74})`}>
          <Bar y={40} w={376} tone={c.secondary} />
          <Bar y={40} x={12 + t * 3.76} w={3.76} tone={c.danger} fill={1} />
          <Label x={200} y={86}>
            Outage at hour {t} · {i ? 'shift complete' : 'shift interrupted'}
          </Label>
        </g>
      ))}
      <Line d="M12 32H42.08V146H12Z" dash="3 4" tone={c.ink} />
      <Label x={200} y={190}>
        Each strip covers 100 hours
      </Label>
    </>
  );
}
export function Diagnosis() {
  return (
    <>
      <Label x={200} y={18}>
        Last hour of a 100-hour cycle
      </Label>
      <Bar x={36} y={65} w={82} tone={c.warning} />
      <Bar x={118} y={65} w={246} tone={c.secondary} />
      {[
        [36, '99', 'Failure'],
        [118, '99.25', 'Diagnosis'],
        [364, '100', 'Return'],
      ].map(([x, t, s]) => (
        <g key={t}>
          <Label x={x} y={52}>
            {s}
          </Label>
          <Label x={x} y={110}>
            {t} h
          </Label>
        </g>
      ))}
      <Line d="M36 121v10h328v-10" />
      <Label x={200} y={154}>
        1 hour to verified return
      </Label>
    </>
  );
}
export function Fraction() {
  return (
    <Axis
      xMax={48}
      yMax={100}
      xTicks={[0, 12, 24, 36, 48]}
      yTicks={[0, 25, 50, 75, 100]}
      xTitle="Restoration time in hours"
      yTitle="Available time (%) · 99 h operating"
    >
      {(x, y) => (
        <>
          <Line
            d={Array.from(
              { length: 49 },
              (_, i) => `${i ? 'L' : 'M'}${x(i)} ${y(100 * cycleAvailability(99, i))}`,
            ).join(' ')}
            tone={c.primary}
            width={3}
          />
          {[1, 3].map((n) => (
            <Dot
              key={n}
              x={x(n)}
              y={y(100 * cycleAvailability(99, n))}
              r={4}
              tone={n === 1 ? c.primary : c.secondary}
            />
          ))}
          <Label x={86} y={106} anchor="start">
            1 h · 99%
          </Label>
          <Label x={86} y={133} anchor="start">
            3 h · 97.06%
          </Label>
        </>
      )}
    </Axis>
  );
}
export function Qualify() {
  return (
    <>
      <Label x={200} y={20}>
        Deadline · 250 milliseconds
      </Label>
      {[250, 251, 90].map((n, i) => (
        <g key={n} transform={`translate(0 ${43 + i * 56})`}>
          <Label x={10} y={17} anchor="start">
            {i === 2 ? 'Stale' : 'Fresh'}
          </Label>
          <Bar x={84} y={0} w={n} tone={i ? c.danger : c.secondary} />
          <Label x={131} y={16}>
            {n} ms
          </Label>
          {i ? <Cross x={374} y={11} /> : <Tick x={374} y={11} />}
        </g>
      ))}
      <Line d="M334 32V190" dash="3 3" tone={c.ink} />
    </>
  );
}
export function Budget() {
  const { allowed, remaining } = serviceLevel(50000, 35, 999000);
  return (
    <>
      <Label x={200} y={21}>
        50 allowed failures · 50,000 attempts
      </Label>
      {Array.from({ length: allowed }, (_, i) => (
        <Dot
          key={i}
          x={33 + 37 * (i % 10)}
          y={49 + 24 * Math.floor(i / 10)}
          r={8}
          tone={c.primary}
          open={i >= allowed - remaining}
        />
      ))}
      <Label x={200} y={183}>
        35 used · {remaining} still open
      </Label>
    </>
  );
}
export function Rolling() {
  return (
    <>
      <Label x={12} y={20} anchor="start">
        Days 1 to 30 · 35 failures
      </Label>
      <Bar x={14} y={34} w={360} />
      <Bar x={14} y={34} w={12} tone={c.danger} fill={0.8} />
      <Bar x={26} y={98} w={360} />
      <Bar x={374} y={98} w={12} tone={c.secondary} fill={0.8} />
      <Label x={14} y={83} anchor="start">
        3 leave
      </Label>
      <Label x={386} y={83} anchor="end">
        1 enters
      </Label>
      <Label x={386} y={150} anchor="end">
        Days 2 to 31 · 33 failures
      </Label>
    </>
  );
}
export function Pace() {
  return (
    <>
      <Label x={200} y={20}>
        30 days · 720 hourly shares
      </Label>
      {Array.from({ length: 30 }, (_, i) => (
        <Bar key={i} y={39} x={20 + i * 12} w={12} h={38} tone={c.axis} fill={0.08} />
      ))}
      <Bar x={20} y={39} w={7.2} h={38} tone={c.danger} fill={0.9} />
      <Line d="M20 80V120M32 80L380 120" dash="4 4" />
      {[...Array(24)].map((_, i) => (
        <Bar key={i} x={20 + i * 15} y={124} w={15} h={33} tone={c.axis} fill={0} />
      ))}
      <Bar x={20} y={124} w={216} h={33} tone={c.danger} />
      <Label x={200} y={184}>
        One day enlarged · 14.4 shares spent
      </Label>
    </>
  );
}
export function Uneven() {
  return (
    <>
      {[
        [72000, 1200],
        [7200, 120],
      ].map(([n, f], i) => (
        <g key={n} transform={`translate(0 ${i * 91})`}>
          <Label x={12} y={20} anchor="start">
            {f} failures in {n} attempts
          </Label>
          <Label x={388} y={20} anchor="end">
            16.67×
          </Label>
          <Bar y={34} w={(376 * f) / 1200} tone={c.danger} />
          <Label x={12} y={77} anchor="start">
            {((100 * f) / 25920).toFixed(2)}% of monthly budget
          </Label>
        </g>
      ))}
    </>
  );
}
export function NestedBurn() {
  const { short, long } = fastBurn(20, 160);
  return (
    <>
      <Bar y={29} w={330} />
      <Bar y={29} x={342} w={30} tone={c.accent} />
      <Label x={175} y={21}>
        55 min · 160 failures
      </Label>
      <Label x={373} y={72} anchor="end">
        5 min · 20 failures
      </Label>
      {[short, long].map((v, i) => (
        <g key={v} transform={`translate(0 ${102 + 52 * i})`}>
          <Label x={10} y={16} anchor="start">
            {i ? 'Hour' : '5 min'}
          </Label>
          <Bar x={86} y={0} w={12 * v} tone={i ? c.primary : c.accent} />
          <Label x={386} y={17} anchor="end">
            {v}×
          </Label>
        </g>
      ))}
      <Line d="M258.8 91V187" tone={c.danger} dash="3 4" />
      <Label x={259} y={207}>
        14.4×
      </Label>
    </>
  );
}
