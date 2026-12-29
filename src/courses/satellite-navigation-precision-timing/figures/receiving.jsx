import React from 'react';
import { Arrow, c, Craft, Dot, Label, Line, Ruler, Span, Station, Sticks } from './parts.jsx';
import { rangeReading } from '../labs/models.js';
import { skyPoint, visibility } from '../labs/observations.js';

function River() {
  return (
    <>
      <path d="M-10 120C110 -15 280 236 420 94" stroke={c.secondary} strokeOpacity=".24" strokeWidth="62" fill="none" />
      <path d="M-10 120C110 -15 280 236 420 94" stroke={c.secondary} strokeDasharray="5 6" strokeWidth="2" fill="none" />
      <Arrow x1={149} y1={95} x2={225} y2={128} width={4} head={14} />
      {[
        [82, 73, 'A · 10:00'],
        [319, 144, 'B · 10:05'],
      ].map(([x, y, name], i) => (
        <g key={name}>
          <path
            d={`M${x + 4} ${y - 25}q-16 13 0 26t0 25`}
            stroke={c.accent}
            fill="none"
            strokeWidth="4"
            strokeDasharray={i ? '6 3' : undefined}
          />
          <Dot at={[x, y - 32]} color={c.ink} />
          <Label x={x} y={y - 47}>
            {name}
          </Label>
        </g>
      ))}
      <Label x={160} y={183}>
        Crest · 5 min later
      </Label>
    </>
  );
}

function Broadcast() {
  return (
    <>
      <Craft at={[196, 38]} />
      <Label x={239} y={43} anchor="start">
        Satellite
      </Label>
      <Arrow x1={54} y1={157} x2={178} y2={50} color={c.secondary} head={12} width={3} />
      <Label x={71} y={91} fill={c.secondary}>
        Update
      </Label>
      <path d="M187 86Q229 96 245 67M182 112Q238 124 266 85" stroke={c.primary} fill="none" strokeWidth="2" />
      {[197, 346].map((x) => (
        <Arrow key={x} x1={196} y1={53} x2={x} y2={158} head={10} width={2.5} />
      ))}
      <Label x={330} y={95}>
        Broadcast
      </Label>
      {[48, 197, 346].map((x, i) => (
        <g key={x}>
          <Station x={x} y={170} />
          <Label x={x} y={213}>
            {['Control', 'Gauge A', 'Gauge B'][i]}
          </Label>
        </g>
      ))}
    </>
  );
}

function SkyTime() {
  return [15, 30].map((e, i) => {
    const x = 98 + 204 * i;
    const p = skyPoint(x, 128, 75, 90, e);
    return (
      <g key={e}>
        <Label x={x} y={24}>
          {i ? 'One hour later' : 'Start'}
        </Label>
        {[75, 50, 25].map((r) => (
          <circle key={r} cx={x} cy={128} r={r} fill="none" stroke={r === 75 ? c.axis : c.grid} strokeWidth="2" />
        ))}
        <Line from={[x, 128]} to={p} color={c.primary} width={3} />
        <Dot at={[x, 128]} color={c.ink} r={3} />
        <Dot at={p} r={7} />
        <Label x={x} y={47}>
          N
        </Label>
        <Label x={x + 88} y={133}>
          E
        </Label>
        <Label x={x} y={230}>
          East · {e}°
        </Label>
      </g>
    );
  });
}

function Bearing() {
  return (
    <>
      <circle cx="93" cy="109" r="65" stroke={c.axis} strokeWidth="2" fill="none" />
      <Line from={[93, 109]} to={[93, 45]} dash="4 4" />
      <Arrow x1={93} y1={109} x2={93} y2={174} head={13} width={3} />
      <path d="M93 62a47 47 0 0 1 6 94" fill="none" stroke={c.accent} strokeWidth="3" />
      <Arrow x1={106} y1={155} x2={96} y2={156} color={c.accent} head={10} />
      <Label x={93} y={34}>
        N
      </Label>
      <Label x={93} y={196}>
        S
      </Label>
      <Label x={174} y={114}>
        E
      </Label>
      <Line from={[211, 159]} to={[379, 159]} />
      <Arrow x1={211} y1={159} x2={357} y2={75} width={3} head={12} />
      <path d="M271 159a60 60 0 0 0 -8 -30" fill="none" stroke={c.accent} strokeWidth="3" />
      <Station x={211} y={159} />
      <Craft at={[365, 68]} />
      <Label x={344} y={184}>
        South
      </Label>
      <Label x={93} y={228}>
        Bearing · 180°
      </Label>
      <Label x={301} y={228}>
        Elevation · 30°
      </Label>
    </>
  );
}

export function Mask({ bearing, elevation = 15 }) {
  const point = (a, e) => [
    200 + (a === 90 ? 1 : -1) * 166 * Math.cos((e * Math.PI) / 180),
    205 - 166 * Math.sin((e * Math.PI) / 180),
  ];
  return (
    <>
      <path d="M34 205a166 166 0 0 1 332 0" fill="none" stroke={c.axis} strokeWidth="2" />
      <Line from={[26, 205]} to={[374, 205]} />
      <Line from={[200, 205]} to={[200, 39]} dash="5 4" />
      {[270, 90].map((a) => {
        const { cutoff } = visibility(a, elevation);
        const edge = point(a, cutoff);
        return (
          <g key={a}>
            <path d={`M200 205L${edge}A166 166 0 0 ${a === 90 ? 1 : 0} ${point(a, 0)}Z`} fill={c.accent} fillOpacity=".2" />
            <Line from={[200, 205]} to={edge} color={c.accent} width={3} dash="6 4" />
            {(!bearing || a === bearing) && (
              <>
                <Line from={[200, 205]} to={point(a, elevation)} color={c.primary} width={3} />
                <Dot at={point(a, elevation)} r={7} />
              </>
            )}
            <Label x={a === 90 ? 317 : 83} y={247}>
              {a === 90 ? 'East' : 'West'} · {cutoff}° limit
            </Label>
          </g>
        );
      })}
      <Station x={200} y={205} />
      <Label x={200} y={21}>
        Overhead
      </Label>
    </>
  );
}

function Pattern() {
  const x = (t) => 48 + 1.55 * t;
  return (
    <>
      {[0, 70].map((t, i) => (
        <g key={t}>
          <Label x={x(t)} y={32 + 80 * i} anchor="start">
            {i ? 'Arrival · 70 ms' : 'Sent · 0 ms'}
          </Label>
          <path
            d={`M${x(t)} ${74 + 80 * i}v-27h19v27h23v-27h10v27h41v-27h19v27h23v-27h10v27h41`}
            stroke={i ? c.secondary : c.primary}
            strokeWidth="3"
            fill="none"
          />
          <Line from={[x(t), 75 + 80 * i]} to={[x(t), 195]} dash="4 4" />
        </g>
      ))}
      <Span x1={x(0)} x2={x(70)} y={174} />
      <Ruler x={x} ticks={[0, 70, 140, 210]} label="Time (ms)" y={195} />
    </>
  );
}

function Records() {
  return (
    <>
      {['Code lag (ms)', 'Phase change (turns)', 'Frequency shift (Hz)'].map((name, i) => {
        const y = 58 + i * 88;
        const max = [100, 3, 500][i];
        const v = [70, 2.25, 400][i];
        const x = (t) => 35 + (t / max) * 322;
        return (
          <g key={name}>
            <Label x={35} y={y - 28} anchor="start">
              {name}
            </Label>
            <Label x={357} y={y - 28} anchor="end">
              {i === 2 ? '+' : ''}
              {v}
            </Label>
            <Ruler x={x} y={y} ticks={i === 1 ? [0, 1, 2, 3] : [0, max / 2, max]} />
            {i === 1 ? (
              <polyline
                points={Array.from({ length: 91 }, (_, j) => [x(j / 40), y - 10 * Math.sin((j * Math.PI) / 20)]).join(' ')}
                fill="none"
                stroke={c.primary}
                strokeWidth="3"
              />
            ) : (
              <Line from={[35, y]} to={[x(v), y]} color={c.primary} width={4} />
            )}
            <Dot at={[x(v), i === 1 ? y - 10 : y]} r={6} />
          </g>
        );
      })}
    </>
  );
}

export function Trip({ flight = 70, progress = 1 }) {
  const x = (ms) => 36 + 3.58 * ms;
  return (
    <>
      <Label x={36} y={28} anchor="start">
        Sent
      </Label>
      <Label x={x(flight)} y={28} anchor="end">
        Arrival · {flight} ms
      </Label>
      <Craft at={[36, 58]} />
      <Station x={x(flight)} y={58} />
      <Arrow x1={61} y1={58} x2={x(flight) - 16} y2={58} head={12} width={3} />
      <Dot at={[x(flight * progress), 58]} color={c.accent} r={6} />
      <Ruler x={x} ticks={[0, 30, 60, 90]} y={98} label="One-way time (ms)" />
      <Line from={[x(flight * progress), 69]} to={[x(flight * progress), 98]} dash="4 3" color={c.accent} />
      <Label x={200} y={182}>
        {(rangeReading(flight, 0).geometricM / 1000).toLocaleString('en-GB',{minimumFractionDigits:5,maximumFractionDigits:5})} km
      </Label>
    </>
  );
}

export function ClockInset({ offset = 100 }) {
  const x = (t) => 200 + t * 0.77;
  return (
    <>
      <Label x={32} y={29} anchor="start">
        True arrival
      </Label>
      <Label x={368} y={29} anchor="end">
        0 ns
      </Label>
      <Line from={[46, 51]} to={[354, 51]} />
      <Dot at={[200, 51]} />
      <Line from={[200, 51]} to={[200, 144]} dash="4 4" />
      <Label x={32} y={98} anchor="start">
        Receiver
      </Label>
      <Label x={368} y={98} anchor="end">
        {offset > 0 ? '+' : ''}
        {offset} ns
      </Label>
      <Line from={[46, 119]} to={[354, 119]} />
      <Line from={[200, 119]} to={[x(offset), 119]} width={4} color={c.accent} />
      <Dot at={[x(offset), 119]} color={c.accent} r={7} />
      <Ruler x={x} ticks={[-200, -100, 0, 100, 200]} y={144} label="Offset at arrival (ns) · enlarged" />
    </>
  );
}

export default {
  'river-pulse': [
    207,
    River,
    'One crest at two gauges',
    'The mark tells us where to return. Subtracting 10:00 from 10:05 gives five minutes between sightings.',
  ],
  'broadcast-route': [
    231,
    Broadcast,
    'One broadcast reaches both gauges',
    'Ground control updates the satellite. The receivers listen and work out their own positions.',
  ],
  'sky-time': [
    247,
    SkyTime,
    'The same satellite one hour apart',
    'The satellite rises by 15°. It moves towards the centre of the sky map, so a single view cannot establish continuous coverage.',
  ],
  'bearing-ray': [
    245,
    Bearing,
    'Look south, then look up',
    'The map shows the half-turn from north. The side view shows the separate 30° rise above the horizon.',
  ],
  'east-mask': [
    264,
    Mask,
    'Two rays at 15° elevation',
    'The solid ray falls 5° below the dashed cutoff in the east and clears it by 5° in the west.',
  ],
  'pattern-shift': [
    264,
    Pattern,
    'Two copies of the same pattern',
    'Matching the marked starts gives a delay of 70 ms. Another repeat could also match without a time label.',
  ],
  'three-records': [
    277,
    Records,
    'Three readings on different scales',
    'The code lags by 70 ms. Phase changes by two whole turns and a quarter. The frequency is 400 cycles per second above the reference.',
  ],
  'one-trip': [
    201,
    Trip,
    'One radio journey',
    'Light travels 299,792.458 km each second. In 0.070 seconds it covers 20,985.47206 km. This signal makes no return trip.',
  ],
  'late-clock': [
    214,
    ClockInset,
    'One arrival with two time labels',
    'The extra 100 ns changes the label from 70 to 70.0001 ms. The physical arrival stays put.',
  ],
  'range-sign': [
    198,
    () => (
      <Sticks
        rows={[
          ['Receiver', 60],
          ['Satellite', -20, c.accent],
          ['Net', 40, c.secondary],
        ]}
        ticks={[-20, 0, 20, 40, 60]}
        unit="Effect on trip time (ns)"
      />
    ),
    'Subtract the satellite offset',
    'The 60 ns receiver advance adds time. The 20 ns satellite advance takes time away. The remaining 40 ns adds 11.99 m.',
  ],
};
