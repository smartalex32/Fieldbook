import React from 'react';
import { Bar, Axis, c, Cross, Dot, Line, Label, Tick, Arrow } from './parts.jsx';
import { capacity, cascade, clocks } from '../labs/models.js';

function Attempts({ seats, retry }) {
  const rows = cascade({ demand: 12, capacity: 8, waitingSlots: seats, retry, intervals: 2 });
  return (
    <>
      {rows.map(({ attempts, served, dropped, queued, retries }, i) => (
        <g key={i} transform={`translate(0 ${110 * i})`}>
          <Label x={12} y={21} anchor="start">
            Round {i + 1} · {i ? rows[0].queued : 0} waiting + 12 new + {retries} retries
          </Label>
          {Array.from({ length: served + queued + dropped }, (_, j) => {
            const x = 24 + j * 23;
            const done = j < served;
            const waiting = !done && j < served + queued;
            return (
              <g key={j}>
                {done ? (
                  <Bar x={x - 8} y={59} w={16} h={6} tone={c.secondary} />
                ) : waiting ? (
                  <Line d={`M${x - 8} 48v11h16v-11M${x} 59v8`} />
                ) : (
                  <Cross x={x} y={54} size={5} />
                )}
                <Dot
                  x={x}
                  y={40}
                  tone={done ? c.secondary : waiting ? c.primary : c.danger}
                  open={j >= served + queued}
                />
              </g>
            );
          })}
          <Label x={12} y={88} anchor="start">
            {attempts} attempts · {served} served · {queued} wait · {dropped} refused
          </Label>
        </g>
      ))}
      {retry && <Arrow x1={252} y1={97} x2={252} y2={113} color={c.danger} />}
    </>
  );
}
export const Waiting = () => <Attempts seats={4} retry={false} />;
export const Retry = () => <Attempts seats={0} retry />;
export function Steady() {
  return (
    <>
      <Axis
        xMax={1}
        yMax={20}
        xTicks={[0, 0.2, 0.4, 0.6, 0.8, 1]}
        yTicks={[0, 5, 10, 15, 20]}
        xTitle="Time in seconds"
        yTitle="Requests per second"
      >
        {(x, y) => (
          <>
            <Bar y={y(10)} x={x(0)} w={x(0.4) - x(0)} h={70} tone={c.secondary} />
            <Line d={`M60 ${y(10)}H370`} tone={c.secondary} width={3} />
            <Label x={121} y={150}>
              10 × 0.4 = 4
            </Label>
            <Label x={370} y={100} anchor="end">
              Steady completions
            </Label>
            <Line d={`M60 ${y(16)}H370`} tone={c.danger} dash="4 4" />
            <Label x={370} y={58} anchor="end">
              Overload · 16 arrivals/s
            </Label>
          </>
        )}
      </Axis>
    </>
  );
}
export function Useful() {
  return (
    <Axis
      xMax={200}
      yMax={200}
      xTicks={[0, 50, 100, 150, 200]}
      yTicks={[0, 50, 100, 150, 200]}
      xTitle="Offered requests per second"
      yTitle="Good readings per second"
    >
      {(x, y) => (
        <>
          <Line d={`M60 180L${x(160)} ${y(160)}H370`} tone={c.secondary} width={3} />
          <Line d={`M${x(180)} ${y(180)}V${y(160)}`} tone={c.danger} width={3} />
          {[80, 150, 180].map((d) => (
            <Dot x={x(d)} y={y(Math.min(d, 160))} key={d} tone={c.secondary} />
          ))}
          <Label x={x(80)} y={y(80) - 14}>
            80
          </Label>
          <Label x={x(150) - 22} y={y(150) - 14}>
            150
          </Label>
          <Label x={x(180)} y={y(160) + 25}>
            160
          </Label>
        </>
      )}
    </Axis>
  );
}
export function Shared({ model }) {
  const { live, database, demand, available } = model ?? capacity(2, 140, 150);
  return (
    <>
      <Label x={12} y={20} anchor="start">
        Requests per second · 80 per live copy
      </Label>
      {Array.from({ length: model ? 4 : 3 }, (_, i) => (
        <g key={i}>
          <Bar
            x={30 + 85 * i}
            y={39}
            w={77}
            h={32}
            tone={i < live ? c.primary : c.axis}
            dash={i < live ? undefined : '3 4'}
          />
          {i < live ? (
            <Label x={68 + 85 * i} y={60}>
              80
            </Label>
          ) : (
            <Cross x={68 + 85 * i} y={55} />
          )}
          {i < live && (
            <Arrow
              x1={68 + 85 * i}
              y1={74}
              x2={30 + (340 * database * (i + 0.5)) / (320 * live)}
              y2={104}
              color={c.primary}
            />
          )}
        </g>
      ))}
      <Bar x={30} y={109} w={(340 * database) / 320} tone={c.violet} />
      <Label x={30} y={154} anchor="start">
        Database · {database}
      </Label>
      <Bar x={30} y={171} w={(340 * available) / 320} tone={c.secondary} />
      <Line d={`M${30 + (340 * demand) / 320} 163v42`} tone={c.danger} width={3} />
      <Label x={30} y={226} anchor="start">
        Useful · {available}
      </Label>
      <Label x={370} y={226} anchor="end">
        Demand · {demand}
      </Label>
    </>
  );
}
export function Screen({ omitted, x }) {
  return (
    <g transform={`translate(${x} 10)`}>
      <rect width="165" height="192" rx="16" stroke={c.ink} fill={c.plot} strokeWidth="2" />
      <Line d="M65 10H100" width={4} />
      <Label x={83} y={39}>
        12:00:00
      </Label>
      <Label x={83} y={71} size={23}>
        18.4 °C
      </Label>
      <Label x={83} y={96}>
        30 seconds old
      </Label>
      <Bar x={15} y={109} h={45} w={135} dash={omitted ? '4 4' : undefined} tone={omitted ? c.axis : c.secondary} />
      {omitted ? (
        <Cross x={83} y={132} />
      ) : (
        <>
          <Line d="M16 139l28 -16 42 25 39 -30 25 15M33 110l28 43M107 110l32 43" tone={c.secondary} />
          <Dot x={82} y={129} />
        </>
      )}
      <Label x={83} y={178}>
        {omitted ? 'Map unavailable' : 'Map shown'}
      </Label>
    </g>
  );
}
export const Degraded = () => (
  <>
    <Screen x={19} />
    <Screen x={215} omitted />
  </>
);
export const atNoon = (n) => `12:${String(n).padStart(2, '0')}`;
export function Recovery({ model = clocks(0, 20) }) {
  const { point, verified, age, duration, ageFits, timeFits } = model;
  const x = (t) => 35 + 11 * t;
  return (
    <>
      <Label x={x(8)} y={20}>
        12:08 · interruption
      </Label>
      <Line d={`M${x(8)} 28V164`} dash="3 3" />
      <Bar x={x(3)} y={36} w={55} h={47} tone={c.secondary} fill={0.07} dash="4 4" />
      <Bar x={x(point)} y={48} w={11 * age} tone={ageFits ? c.secondary : c.danger} />
      <Dot x={x(point)} y={59} tone={ageFits ? c.secondary : c.danger} />
      <Label x={184} y={65} anchor="start">
        Copy {atNoon(point)} · {age} of 5 min
      </Label>
      <Bar x={x(8)} y={104} w={165} h={47} tone={c.secondary} fill={0.07} dash="4 4" />
      <Bar x={x(8)} y={116} w={11 * duration} tone={timeFits ? c.secondary : c.danger} />
      <Dot x={x(verified)} y={127} tone={timeFits ? c.secondary : c.danger} />
      <Line d="M35 164H365" />
      {[0, 8, 15, 23, 30].map((t) => (
        <Label key={t} x={x(t)} y={185}>
          {atNoon(t)}
        </Label>
      ))}
      <Label x={200} y={216}>
        Verified {atNoon(verified)} · {duration} of 15 min
      </Label>
    </>
  );
}
function Records({ restore }) {
  return (
    <>
      {['Original', 'Recovered'].map((name, i) => (
        <g key={name} transform={`translate(0 ${i * 100})`}>
          <Label x={12} y={20} anchor="start">
            {name} · {i ? 'through 12:05' : 'through 12:07'}
          </Label>
          {Array.from({ length: 8 }, (_, j) => (
            <g key={j}>
              <Bar
                y={34}
                x={17 + j * 47}
                w={36}
                h={31}
                tone={i && j > 5 ? c.danger : i && j > 0 ? c.secondary : c.primary}
                dash={i && j > 5 ? '4 4' : undefined}
                fill={i && j > 5 ? 0 : 0.3}
              />
              {i && j > 5 ? <Cross x={35 + j * 47} y={50} /> : <Tick x={35 + j * 47} y={50} tone={c.ink} />}
              <Label x={35 + j * 47} y={85}>
                :{String(j).padStart(2, '0')}
              </Label>
            </g>
          ))}
        </g>
      ))}
      {restore ? (
        <Label x={200} y={220}>
          Read at 12:20 · no 12:07 record
        </Label>
      ) : (
        <>
          <Line d="M64 195v9h224v-9" tone={c.secondary} />
          <Label x={176} y={226}>
            From the replay log
          </Label>
        </>
      )}
    </>
  );
}
export const ReplayPoint = () => <Records />;
export const RestoreCheck = () => <Records restore />;
