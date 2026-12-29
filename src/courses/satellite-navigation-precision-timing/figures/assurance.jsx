import React from 'react';
import { Arrow, c, Dot, Label, Line, Ruler, Station } from './parts.jsx';
import { axes, Curve, Grid } from './plots.jsx';
import { Lanes } from './corrections.jsx';
import { audit, inertialGap, outage, sampleErrors } from '../labs/assurance.js';

function Limit() {
  const x = (t) => 37 + 2.32 * t;
  return (
    <>
      <Label x={37} y={29} anchor="start">
        Recorded error · 120 ns
      </Label>
      <Line from={[37, 63]} to={[x(120), 63]} width={5} color={c.primary} />
      <Line from={[x(100), 42]} to={[x(100), 109]} width={3} color={c.accent} dash="5 4" />
      <Dot at={[x(120), 63]} r={7} />
      <Ruler x={x} ticks={[0, 50, 100, 120, 140]} label="Error magnitude (ns)" y={110} />
    </>
  );
}

function Service({ values: [start] }) {
  const other = 1;
  return (
    <Lanes
      rows={[
        ['Job', [[2, 7]], c.secondary],
        ['Gap at ' + start, outage(start).available],
        ['Fixed at ' + other, outage(other).available, c.violet],
      ]}
    />
  );
}

export function Drift({ bias = 0.02, time = 10, area = false, live = false }) {
  const plot = axes(
    live ? [0, 5, 10, 15, 20, 25, 30] : [0, 2, 4, 6, 8, 10],
    live ? [-1.5,-0.75,0,0.75,1.5] : [0, 0.05, 0.1, 0.15, 0.2],
    73,
    369,
    49,
    216,
  );
  const v = (t) => inertialGap(t, bias).velocity;
  const drift = inertialGap(time, bias).drift;
  const range = Math.abs(drift) <= 5 ? 5 : 25;
  const position = (m) => 200 + (155 * m) / range;
  return (
    <>
      <Grid plot={plot} vertical="Velocity error (m/s)" horizontal="Gap (s)" formatY={(v) => Number(v.toFixed(3))} />
      {area && (
        <polygon
          points={[
            [0, 0],
            [time, 0],
            [time, v(time)],
          ]
            .map(plot.point)
            .join(' ')}
          fill={c.secondary}
          fillOpacity=".32"
        />
      )}
      <Curve plot={plot} fn={v} />
      <Line from={plot.point([time, 0])} to={plot.point([time, v(time)])} color={c.secondary} width={3} />
      <Dot at={plot.point([time, v(time)])} r={7} />
      {live && (
        <>
          <Label x={200} y={308}>
            Drift · {drift.toFixed(3)} m
          </Label>
          <Line from={[200, 332]} to={[position(drift), 332]} color={c.secondary} width={5} />
          <Dot at={[position(drift), 332]} color={c.secondary} r={7} />
          <Ruler x={position} ticks={[-range, 0, range]} y={351} label="Position error (m)" />
        </>
      )}
    </>
  );
}

function Sources() {
  return [false, true].map((independent, i) => {
    const x = 102 + 196 * i;
    return (
      <g key={x}>
        <Label x={x} y={30}>
          {i ? 'Separate sensors' : 'Shared sensor'}
        </Label>
        {[-1, 1].map((side) => {
          const u = x + side * 45;
          return (
            <g key={side}>
              <Arrow x1={independent ? u : x} y1={95} x2={u} y2={157} head={11} width={3} />
              <rect x={u - 29} y={161} width="58" height="40" rx="4" stroke={c.axis} strokeWidth="2" fill="none" />
              <path d={`M${u - 19} 185h9l6 -13 8 19 7 -9h9`} stroke={c.primary} strokeWidth="2" fill="none" />
              {(independent || side === 1) && <Station x={independent ? u : x} y={70} />}
            </g>
          );
        })}
      </g>
    );
  });
}

function Conflict() {
  return <>
    <Label x={32} y={25} anchor="start">Time offset · schematic</Label>
    <Line from={[40,45]} to={[40,186]} />
    <Line from={[40,186]} to={[365,186]} />
    <circle cx={95} cy={116} r={10} stroke={c.secondary} strokeWidth={3} fill="none" />
    <Dot at={[95,116]} />
    <Label x={95} y={92}>Agree</Label>
    <Dot at={[252,66]} />
    <circle cx={252} cy={161} r={9} stroke={c.secondary} strokeWidth={3} fill="none" />
    <Label x={233} y={71} anchor="end">Receiver</Label>
    <Label x={233} y={166} anchor="end">Logger</Label>
    <path d="M266 66h10v95h-10" stroke={c.muted} strokeWidth="2" fill="none" />
    <Label x={283} y={118} anchor="start">Disagree</Label>
    <Label x={95} y={215}>0 s</Label>
    <Label x={252} y={215}>45 s</Label>
  </>;
}

function Innovation() {
  const x=v=>48+50*(v-99);
  return <>
    <Label x={x(101)} y={27}>Predicted · 101 m</Label>
    <Label x={x(104)} y={57}>Fix · 104 m</Label>
    <rect x={x(100)} y="76" width="100" height="44" fill={c.secondary} fillOpacity=".2" />
    <Line from={[x(99),98]} to={[x(105),98]} />
    <Arrow x1={x(101)} y1={98} x2={x(104)-8} y2={98} color={c.accent} width={3} />
    <Dot at={[x(101),98]} /><Dot at={[x(104),98]} color={c.accent} />
    <Label x={x(101)} y={147}>Spread · ±1 m</Label>
    <Ruler x={x} ticks={[99,100,101,102,103,104,105]} y={174} label="East position (m)" />
  </>;
}

function Recovery() {
  return (
    <>
      <Line from={[58, 78]} to={[342, 78]} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <circle
            cx={70 + 130 * i}
            cy="78"
            r="23"
            fill={c.plot}
            stroke={i === 2 ? c.axis : c.secondary}
            strokeWidth="3"
            strokeDasharray={i === 2 ? '5 4' : undefined}
          />
          {i < 2 && <path d={`M${58 + 130 * i} 78l9 9 16 -18`} stroke={c.secondary} strokeWidth="4" fill="none" />}
          <Label x={70 + 130 * i} y={136}>
            {i === 2 ? 'Outstanding' : 'Agrees'}
          </Label>
        </g>
      ))}
      <Label x={200} y={28}>
        Three checks required
      </Label>
    </>
  );
}

export function Reports({ alert = 3, plain = false }) {
  const { reports } = audit(alert);
  const y = (v) => 161 - v * 0.9;
  return (
    <>
      <Label x={25} y={26} anchor="start">
        Signed error (ns)
      </Label>
      {!plain && (
        <>
          <rect x="74" y={y(100)} width={242} height={180} fill={c.secondary} fillOpacity=".12" />
          {[-100, 100].map((t) => (
            <g key={t}>
              <Line from={[74, y(t)]} to={[316, y(t)]} color={c.accent} dash="7 4" width={2.5} />
              <Label x={61} y={y(t) + 5} anchor="end">
                {t}
              </Label>
            </g>
          ))}
        </>
      )}
      <Line from={[74, 161]} to={[316, 161]} />
      <Label x={61} y={166} anchor="end">
        0
      </Label>
      {reports.map(({ error, warned }, i) => {
        const x = 113 + i * 78;
        return (
          <g key={i}>
            {error === null ? (
              <>
                <circle cx={x} cy={115} r="9" fill="none" stroke={c.axis} strokeWidth="2.5" />
                <Label x={x} y={149}>
                  Missing
                </Label>
              </>
            ) : (
              <>
                <Line from={[x, 161]} to={[x, y(error)]} color={c.primary} width={4} />
                <Dot at={[x, y(error)]} r={6} />
                {warned && !plain && <circle cx={x} cy={y(error)} r={12} fill="none" stroke={c.accent} strokeWidth="3" />}
                <Label x={error < 0 ? x + 33 : x} y={error === 120 ? 32 : error < 0 ? y(error) + 5 : y(error) - 22}>
                  {error > 0 ? '+' : ''}
                  {error}
                </Label>
              </>
            )}
            <Label x={x} y={282}>
              #{i + 1}
            </Label>
          </g>
        );
      })}
      {!plain && (
        <>
          <circle cx="100" cy="314" r="10" fill="none" stroke={c.accent} strokeWidth="3" />
          <Label x={121} y={320} anchor="start">
            Timely warning
          </Label>
        </>
      )}
    </>
  );
}

function Squares() {
  return sampleErrors.slice(0, 3).map((v, i) => {
    const side = Math.abs(v) * 0.8,
      x = 71 + i * 130;
    return (
      <g key={v}>
        <Label x={x} y={30}>
          {v > 0 ? '+' : ''}
          {v} ns
        </Label>
        <Line from={[x - 45, 110]} to={[x + 45, 110]} />
        <Line from={[x, 110]} to={[x, 110 - v * 0.45]} color={c.primary} width={5} />
        <Dot at={[x, 110 - v * 0.45]} />
        <rect
          x={x - side / 2}
          y={269 - side}
          width={side}
          height={side}
          fill={c.secondary}
          fillOpacity=".24"
          stroke={c.secondary}
          strokeWidth="2"
        />
        <Label x={x} y={297}>
          {v * v} ns²
        </Label>
      </g>
    );
  });
}

export default {
  'accuracy-alert': [
    183,
    Limit,
    'Beyond the 100 ns limit',
    'A 120 ns error exceeds the limit by 20 ns. To protect the job a warning must also meet the stated deadline.',
  ],
  'availability-strip': [
    254,
    Service,
    'One minute lost in ten',
    (start) =>
      'Both service strips cover 90% of the record. The bottom gap stays at minute 1. A gap starting at minute ' +
      start +
      (outage(start).interrupted ? ' interrupts' : ' misses') +
      ' the job from minute 2 up to minute 7. Move the first gap to compare. One record cannot predict the next.',
    [{ name: 'First outage starts at', min: 0, max: 9, initial: 4, unit: ' min' }],
  ],
  'velocity-bias': [
    292,
    Drift,
    'A steady bias builds up speed error',
    'At 0.02 m/s² the velocity error grows by 0.02 m/s each second. It reaches 0.20 m/s in ten seconds.',
  ],
  'distance-area': [
    292,
    () => <Drift area />,
    'Distance is the area under the line',
    'The triangle has base 10 s and height 0.20 m/s. Half their product gives 1 m of position drift.',
  ],
  'innovation': [
    245, Innovation, 'Check a new fix against the prediction',
    'At the same time and in the same frame, the fix is 3 m farther east than predicted. That is three times the expected spread of the difference. Inspect it before accepting the update.',
  ],
  'shared-source': [
    224,
    Sources,
    'Count the sources behind two displays',
    'Two screens can repeat one sensor’s mistake. Separate sensors can check each other if they do not share the same source of error.',
  ],
  'logger-pair': [
    245,
    Conflict,
    'One disagreement at 45 seconds',
    'The station accepted the first update. The later receiver report conflicts with the independent check. Neither record identifies the cause. Only the two observed instants are shown.',
  ],
  'withhold-mark': [
    207,
    () => (
      <Lanes
        rows={[
          ['Raw', [[0, 60]]],
          ['Trusted', [[0, 40]], c.secondary],
        ]}
        ticks={[0, 20, 40, 60]}
        label="Time since update (s)"
      />
    ),
    'Keep the record after trust expires',
    'The allowance reaches 100 ns at 40 s. By 45 s it is 110 ns. Raw records continue while the station withholds trusted times.',
  ],
  'recheck-interval': [
    161,
    Recovery,
    'Two agreements in a three-check rule',
    'This example still needs one more agreement. A normal display alone cannot supply the missing check.',
  ],
  'held-samples': [
    304,
    () => <Reports plain />,
    'Four requests yield three readings',
    'The fourth request has no error measurement. Include it in the service count and leave it out of the three-reading error calculation.',
  ],
  'error-size': [
    319,
    Squares,
    'Opposite errors can cancel in the mean',
    'The signed sum is 80 ns, giving a mean of 26.67 ns. The squares sum to 20,200 ns². Dividing by three and taking the square root gives 82.06 ns.',
  ],
  'alert-matrix': [
    342,
    Reports,
    'A warning on the wrong report',
    'The ring marks a false alert at −70 ns. The +120 ns error has no timely alert. Only the first request is confirmed usable.',
  ],
};
