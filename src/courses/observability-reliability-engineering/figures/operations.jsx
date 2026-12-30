import React from 'react';
import { Bar, Axis, c, Cross, Dot, Line, Label, Tick, Arrow } from './parts.jsx';
import { capacity, cascade, clocks } from '../labs/models.js';

function Attempts({ seats, retry }) {
  const rows = cascade({ demand: 12, capacity: 8, waitingSlots: seats, retry, intervals: 2 });
  const x = (i) => 22 + 23.5 * i;
  return (
    <>
      <Bar x={14} y={10} w={12} h={12} tone={c.violet} fill={0.8} />
      <Label x={36} y={22} anchor="start">
        {retry ? 'Four callers refused in round 1' : 'Four callers who took chairs'}
      </Label>
      {rows.map(({ attempts, served, dropped, queued, retries }, round) => {
        const start = round === 0 ? 8 : retry ? 12 : 0;
        const base = round ? 186 : 82;
        return (
          <g key={round}>
            <Label x={12} y={round ? 251 : 48} anchor="start">
              Round {round + 1} · {round ? rows[0].queued : 0} waiting + 12 new + {retries} retries
            </Label>
            <Label x={12} y={round ? 276 : 69} anchor="start">
              {attempts} attempts · {served} served · {queued} wait · {dropped} refused
            </Label>
            {Array.from({ length: served + queued + dropped }, (_, j) => {
              const done = j < served,
                waiting = j >= served && j < served + queued;
              return (
                <g key={j} transform={`translate(${x(j)} ${base})`}>
                  {j >= start && j < start + 4 ? (
                    <Bar x={-6} y={-6} w={12} h={12} tone={c.violet} fill={0.8} />
                  ) : (
                    <Dot
                      x={0}
                      y={0}
                      tone={done ? c.secondary : waiting ? c.primary : c.danger}
                      open={!done && !waiting}
                    />
                  )}
                  {done ? (
                    <Bar x={-8} y={16} w={16} h={6} tone={c.secondary} />
                  ) : waiting ? (
                    <Line d="M-8 10v11h16v-11M0 21v8" />
                  ) : (
                    <Cross x={0} y={18} size={5} />
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
      {[0, 1, 2, 3].map((j) => (
        <Arrow key={j} x1={x(8 + j)} y1={116} x2={x((retry ? 12 : 0) + j)} y2={174} color={c.violet} width={2} />
      ))}
    </>
  );
}
export const Waiting = () => <Attempts seats={4} retry={false} />;
export const Retry = () => <Attempts seats={0} retry />;
export function RetryTiming() {
  return (
    <>
      {['Same waits', 'Growing, randomised waits'].map((s, i) => (
        <g key={s} transform={`translate(0 ${i * 143})`}>
          <Label x={14} y={21} anchor="start">
            {s}
          </Label>
          {[
            [1, 3],
            [1.5, 4.5],
            [2, 6],
            [2.5, 7.5],
          ].map(([a, b], j) => (
            <g key={j} transform={`translate(0 ${44 + 24 * j})`}>
              <Label x={26} y={5}>
                {'ABCD'[j]}
              </Label>
              <Line d="M55 0H375" tone={c.grid} />
              <Cross x={55} y={0} size={6} />
              <Dot x={55 + (i ? a : 2) * 40} y={0} />
              <Dot x={55 + (i ? b : 4) * 40} y={0} tone={c.violet} />
            </g>
          ))}
        </g>
      ))}
      {[0, 2, 4, 6, 8].map((t) => (
        <Label key={t} x={55 + t * 40} y={295}>
          {t}
        </Label>
      ))}
      <Label x={200} y={321}>
        Seconds after the first failure
      </Label>
    </>
  );
}
export function Steady() {
  return (
    <>
      <Label x={200} y={20}>
        Steady traffic · 0.4 s inside on average
      </Label>
      <rect
        x={93}
        y={40}
        width={214}
        height={78}
        rx={12}
        fill="none"
        stroke={c.axis}
        strokeWidth={2}
        strokeDasharray="5 3"
      />
      {[0, 1, 2, 3].map((i) => (
        <Dot key={i} x={125 + 50 * i} y={79} r={12} tone={c.secondary} />
      ))}
      <Arrow x1={15} x2={80} y1={79} y2={79} color={c.primary} />
      <Arrow x1={320} x2={385} y1={79} y2={79} color={c.primary} />
      <Label x={47} y={61}>
        10/s
      </Label>
      <Label x={353} y={61}>
        10/s
      </Label>
      <Label x={200} y={144}>
        10 per second × 0.4 seconds = 4 inside
      </Label>
      <Label x={200} y={185}>
        16 in and 10 out each second
      </Label>
      {Array.from({ length: 6 }, (_, j) => (
        <Dot key={j} x={21 + j * 22} y={211} tone={c.warning} />
      ))}
      <Label x={148} y={216} anchor="start">
        6 more waiting each second
      </Label>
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
          <Label x={x(80)} y={y(80) - 24}>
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
      {Array.from({ length: Math.max(3, live) }, (_, i) => (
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
      <Label x={149} y={65} anchor="start">
        Copy {atNoon(point)} · {age} min old, limit 5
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
        Verified {atNoon(verified)} · {duration} min, limit 15
      </Label>
    </>
  );
}
export function ReplayPoint() {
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
      <Line d="M64 195v9h224v-9" tone={c.secondary} />
      <Label x={176} y={226}>
        From the replay log
      </Label>
    </>
  );
}

function Copy({ x, label, gone }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <Label x={0} y={20}>
        {label}
      </Label>
      <path d="M-45 47V99Q0 118 45 99V47" fill="none" stroke={c.axis} strokeWidth={2} />
      <ellipse cx={0} cy={47} rx={45} ry={10} stroke={c.axis} fill={c.plot} strokeWidth={2} />
      {gone ? (
        <Cross x={0} y={81} size={11} />
      ) : (
        <>
          <Bar x={-29} y={67} w={58} h={26} tone={c.secondary} />
          <Label x={0} y={86}>
            18.4°
          </Label>
        </>
      )}
    </g>
  );
}
export function Copies() {
  return (
    <>
      <Copy x={64} label="Primary" gone />
      <Copy x={199} label="Replica" />
      <Copy x={334} label="Noon copy" />
      <Label x={12} y={134} anchor="start">
        Primary offline
      </Label>
      <Arrow x1={199} x2={199} y1={111} y2={150} color={c.secondary} />
      <Label x={199} y={173}>
        Replica serves the reading
      </Label>
      <Line d="M12 191H388" />
      <g transform="translate(0 204)">
        <Copy x={64} label="Primary" gone />
        <Copy x={199} label="Replica" gone />
        <Copy x={334} label="Noon copy" />
        <Arrow x1={111} x2={150} y1={80} y2={80} color={c.danger} />
        <Label x={133} y={137}>
          Deletion reaches both
        </Label>
        <Label x={333} y={137}>
          Still saved
        </Label>
      </g>
    </>
  );
}
export function RestoreCheck() {
  return (
    <>
      <Label x={12} y={21} anchor="start">
        Public traffic
      </Label>
      <Label x={249} y={21}>
        Isolated restore
      </Label>
      <Line d="M66 33V67" tone={c.danger} />
      <Cross x={66} y={80} />
      <Label x={66} y={111}>
        12:08
      </Label>
      <Label x={66} y={132}>
        Stopped
      </Label>
      <rect
        x={121}
        y={33}
        width={268}
        height={239}
        rx={13}
        fill="none"
        stroke={c.axis}
        strokeWidth={2}
        strokeDasharray="5 4"
      />
      {['Record values match', 'Newest record · 12:05', '3 min lost · limit 5 · pass', 'Test reading · 18.4°C'].map(
        (s, i) => (
          <g key={s} transform={`translate(147 ${62 + 45 * i})`}>
            {i < 3 && <Arrow x1={0} x2={0} y1={11} y2={32} color={c.secondary} />}
            <Tick x={0} y={0} tone={c.secondary} />
            <Label x={21} y={5} anchor="start">
              {s}
            </Label>
          </g>
        ),
      )}
      <Label x={255} y={248} tone={c.warning}>
        Missing · 12:06 and 12:07
      </Label>
      <Line d="M66 149V301H225" tone={c.axis} dash="4 5" />
      <Arrow x1={255} x2={255} y1={274} y2={296} color={c.secondary} />
      <Dot x={255} y={302} tone={c.secondary} />
      <Label x={200} y={332}>
        12:20 · admit traffic after checks pass
      </Label>
    </>
  );
}
