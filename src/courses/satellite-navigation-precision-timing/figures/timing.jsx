import React from 'react';
import { Arrow, c, Craft, Dot, Label, Line, Ruler, Span, Station, Sticks } from './parts.jsx';
import { axes, Curve, Grid } from './plots.jsx';
import { Pair } from './corrections.jsx';
import { checkedClockObservations, holdoverBudget } from '../labs/models.js';
import { clockOffset, commonView } from '../labs/observations.js';

function Edges({ seconds = false }) {
  const x = (t) => 125 + t * (seconds ? 110 : 15);
  const ticks = seconds ? [0, 1, 2] : [0, 4, 8, 12, 16];
  return (
    <>
      {(seconds ? ['Pulse', 'Label'] : ['Sensor', 'Recorder']).map((name, i) => (
        <g key={name}>
          <Label x={seconds ? 73 : 102} y={57 + (seconds ? 56 : 75) * i} anchor="end">
            {name}
          </Label>
          {seconds ? (
            [0, 1, 2].map((t) => (
              <g key={t}>
                {!i && <path d={`M${x(t)} 68V89M${x(t)} 124V164`} stroke={c.axis} strokeDasharray="4 4" />}
                {i ? (
                  <Label x={x(t)} y={113}>
                    {'12:00:0' + t}
                  </Label>
                ) : (
                  <path d={`M${x(t) - 17} 68h17v-40h13v40h23`} fill="none" stroke={c.primary} strokeWidth="3" />
                )}
              </g>
            ))
          ) : (
            <>
              <path
                d={`M112 ${70 + 75 * i}H${x(4 + i * 8)}v-37H365`}
                stroke={i ? c.secondary : c.primary}
                strokeWidth="3"
                fill="none"
              />
              <Line from={[x(4 + i * 8), 71 + 75 * i]} to={[x(4 + i * 8), 175]} dash="5 4" />
            </>
          )}
        </g>
      ))}
      {!seconds && <Span x1={x(4)} x2={x(12)} y={158} />}
      <Ruler x={x} ticks={ticks} y={175} label={seconds ? 'Elapsed time (s)' : 'Time (ns)'} />
    </>
  );
}

export function RateTrace({ rate = 2, time = 60, short = false }) {
  const plot = short
    ? axes([0, 17.5, 30, 45, 60], [-50, 0, 50, 100])
    : axes([0, 30, 60, 90, 120], [-650, -350, 0, 300, 600]);
  return (
    <>
      <Grid plot={plot} vertical="Offset (ns)" horizontal="Time (s)" />
      <Curve plot={plot} fn={(t) => clockOffset(t, rate)} />
      <Line
        from={plot.point([time, clockOffset(time, rate)])}
        to={[plot.x(time), plot.bottom]}
        color={c.accent}
        dash="5 3"
      />
      {short && <Dot at={plot.point([17.5, 0])} color={c.secondary} r={6} />}
      <Dot at={plot.point([time, clockOffset(time, rate)])} color={c.accent} r={7} />
    </>
  );
}

function ClockSlope() {
  const plot = axes([0, 10, 20, 30], [0, 20, 40, 60]);
  return (
    <>
      <Grid plot={plot} vertical="Offset (ns)" horizontal="Elapsed time (s)" />
      <Curve plot={plot} fn={(t) => 2 * t} />
      <Curve plot={plot} fn={() => 0} dash="6 4" color={c.secondary} />
      <Dot at={plot.point([30, 60])} />
      <Dot at={plot.point([30, 0])} color={c.secondary} />
    </>
  );
}

function OneWay({ timing = false }) {
  return (
    <>
      <Craft at={[56, 41]} />
      <Arrow x1={73} y1={53} x2={242} y2={149} width={3} head={12} />
      <Station x={252} y={156} />
      {timing ? (
        <>
          <path d="M252 174v22h94v-42" fill="none" stroke={c.accent} strokeWidth="3" />
          <path d="M325 145h18v-28h15v28h25" fill="none" stroke={c.secondary} strokeWidth="3" />
          <Label x={296} y={223}>
            Cable
          </Label>
          <Label x={222} y={48}>
            29.979 m · 100 ns
          </Label>
        </>
      ) : (
        <>
          <Line from={[252, 156]} to={[325, 197]} width={3} color={c.accent} dash="5 4" />
          <Station x={325} y={197} color={c.accent} />
          <Label x={328} y={153}>
            3 m
          </Label>
          <Label x={196} y={205}>
            Actual
          </Label>
          <Label x={323} y={242}>
            Assumed
          </Label>
          <Label x={213} y={44}>
            Extra time · 10 ns
          </Label>
        </>
      )}
      <Label x={60} y={83}>
        Satellite
      </Label>
    </>
  );
}

function OrbitClock() {
  return (
    <>
      <Label x={200} y={29}>
        Rate effects · direction only
      </Label>
      <Arrow x1={200} y1={62} x2={351} y2={62} width={3} head={12} />
      <Arrow x1={200} y1={113} x2={49} y2={113} width={3} head={12} color={c.accent} />
      <Label x={182} y={68} anchor="end">
        Gravity · faster
      </Label>
      <Label x={221} y={118} anchor="start">
        Motion · slower
      </Label>
      {[1, 2].map((d) => (
        <g key={d}>
          <Label x={33} y={130 + d * 47} anchor="start">
            Day {d}
          </Label>
          <Line from={[109, 125 + d * 47]} to={[109 + 85 * d, 125 + d * 47]} width={12} color={c.secondary} />
          <Label x={290} y={130 + d * 47} anchor="start">
            +{38 * d} µs
          </Label>
        </g>
      ))}
    </>
  );
}

export function Calibration({ delay = 8 }) {
  const { raw, corrected, spread } = commonView(delay);
  const x = (t) => 40 + 5.3 * t;
  return (
    <>
      <Label x={36} y={31} anchor="start">
        Indicated · +33 ns
      </Label>
      <Line from={[40, 56]} to={[358, 56]} />
      <Dot at={[x(raw), 56]} r={7} />
      <Line from={[x(raw), 67]} to={[x(raw), 117]} dash="4 4" />
      <Arrow
        x1={x(raw)}
        y1={117}
        x2={x(corrected)}
        y2={117}
        color={c.accent}
        width={3}
        head={Math.min(11, 5 * Math.abs(delay))}
      />
      <Dot at={[x(corrected), 117]} color={c.accent} />
      <Line from={[x(corrected), 123]} to={[x(corrected), 163]} dash="4 4" />
      <Span x1={x(corrected - spread)} x2={x(corrected + spread)} y={169} color={c.secondary} />
      <Dot at={[x(corrected), 169]} color={c.secondary} r={7} />
      <Label x={206} y={202}>
        Corrected · +{corrected} ns ± {spread} ns
      </Label>
      <Ruler x={x} ticks={[0, 10, 20, 30, 40, 50, 60]} label="A minus B (ns)" y={224} />
    </>
  );
}

export function Envelope({ checks = false }) {
  const plot = axes([0, 10, 20, 30, 40, 50], [-120, -60, 0, 60, 120]);
  const upper = (t) => holdoverBudget(t, 2).allowanceNs;
  return (
    <>
      <Grid plot={plot} vertical="Clock offset (ns)" horizontal="Time since update (s)" />
      <polygon
        points={[
          [0, 20],
          [50, 120],
          [50, -120],
          [0, -20],
        ]
          .map(plot.point)
          .join(' ')}
        fill={c.primary}
        fillOpacity=".12"
      />
      {[-1, 1].map((k) => (
        <g key={k}>
          <Curve plot={plot} fn={(t) => k * upper(t)} />
          {!checks && (
            <>
              <Curve plot={plot} fn={() => k * 100} color={c.accent} dash="7 4" />
              <Dot at={plot.point([40, k * 100])} color={c.accent} />
            </>
          )}
        </g>
      ))}
      {checks &&
        checkedClockObservations.map((o) => (
          <Dot key={o.elapsedS} at={plot.point([o.elapsedS, o.offsetNs])} color={c.accent} r={7} />
        ))}
    </>
  );
}

export default {
  'event-delay': [
    247,
    Edges,
    'The edge reaches the recorder later',
    'The sensor switches at 4 ns and the recorder responds at 12 ns. The same event acquires an 8 ns delay.',
  ],
  'clock-slope': [
    276,
    ClockSlope,
    'A steady gain separates two clocks',
    'The dashed reference remains at zero. Gaining 2 ns every second puts the other clock 60 ns ahead in 30 seconds.',
  ],
  'path-time': [
    260,
    OneWay,
    'Antenna position changes the path',
    'Three extra metres along the ray add about 10 ns to the predicted time. The position error is enlarged.',
  ],
  'rate-cross': [
    276,
    () => <RateTrace short />,
    'The watch is right for an instant',
    'A clock that starts 35 ns behind and gains 2 ns each second catches up at 17.5 s. It is 85 ns ahead at 60 s.',
  ],
  'orbit-rate': [
    251,
    OrbitClock,
    'Opposing effects on an unadjusted clock',
    'The net gain for the example orbit is about 38 microseconds a day, or 76 in two days. The arrows show direction only.',
  ],
  'one-way': [
    248,
    () => <OneWay timing />,
    'The path continues past the antenna',
    'A remaining clock range of 29.979 m represents about 100 ns. The cable adds its own delay before the output pulse.',
  ],
  'common-difference': [
    235,
    () => <Pair timing />,
    'Two views at one instant',
    'Subtracting 19 ns from 52 ns cancels the shared clock. Removing the extra 8 ns at A leaves 25 ns.',
  ],
  'pulse-label': [
    247,
    () => <Edges seconds />,
    'Pair each pulse with its second',
    'The rising edge marks the boundary. The label tells us which second began. Independent uncertainties of 3 and 4 ns combine to 5 ns.',
  ],
  'clock-coast': [
    276,
    () => <Envelope checks />,
    'Independent checks during holdover',
    'The 10 ns and 62 ns readings sit inside the 20 ns and 80 ns allowances at zero and 30 seconds.',
  ],
  'bound-wedge': [
    276,
    Envelope,
    'Both limits are reached at 40 seconds',
    'The allowance grows by 2 ns each second. The 80 ns margin lasts 40 seconds, including the instant the blue lines reach the dashed limits.',
  ],
  'clock-status': [
    172,
    () => (
      <Sticks
        rows={[
          ['40 s', 100],
          ['41 s', 102, c.accent],
        ]}
        ticks={[0, 30, 60, 90, 120]}
        right={296}
        unit="Allowance (ns)"
        signed={false}
      />
    ),
    'The first tick outside the limit',
    'The station accepts 100 ns at 40 s. One second later the allowance is 102 ns, so the station withholds the timestamp.',
  ],
};
