import React from 'react';
import { Bar, Arrow, Craft, Desk, Dish, Dot, Label, Line, River, Ruler, Span, c } from './parts.jsx';
import { deliveryBatch } from '../labs/cases.js';
import { stations } from '../labs/models.js';

function Request() {
  return (
    <>
      <Span x={61} end={326} y={42}>
        4 h 40 min
      </Span>
      <Label x={61} y={73}>
        09:00
      </Label>
      <Label x={326} y={73}>
        13:40
      </Label>
      <Bar x={42} y={92} w={38} h={47} />
      <Line d="M49 104h24m-24 10h24m-24 10h16" color={c.ink} />
      <Desk x={192} y={113} />
      <Craft x={326} y={102} />
      <River x={274} y={131} w={104} h={21} />
      <Arrow x1={95} x2={146} y1={115} y2={115} />
      <Arrow x1={236} x2={279} y1={115} y2={115} />
      {['Request', 'Control team', 'Capture'].map((s, i) => (
        <Label x={61 + 132 * i} y={180} key={s}>
          {s}
        </Label>
      ))}
      <Arrow x1={326} x2={326} y1={194} y2={224} />
      <Label x={233} y={216}>
        Later
      </Label>
      <Dish x={326} y={272} tilt={0} />
      <Desk x={192} y={267} />
      <River x={25} y={243} w={72} h={47} />
      <Line d="M25 243h72v47H25zM49 243v47m24 0v-47" />
      {[287, 148].map(x => (
        <Arrow key={x} x1={x} x2={x - 40} y1={266} y2={266} />
      ))}
      {['Map delivered', 'Science team', 'Station'].map((s, i) => (
        <Label x={61 + 132 * i} y={328} key={s}>
          {s}
        </Label>
      ))}
    </>
  );
}

function Globe() {
  return (
    <>
      <circle
        cx={126}
        cy={134}
        r={101}
        stroke={c.secondary}
        strokeWidth={2}
        fill={c.secondary}
        fillOpacity={0.08}
      />
      <Line d="M126 33C31 33 31 235 126 235S221 33 126 33M25 134H227" />
      <Line d="M15 134a111 111 0 0 1 222 0" color={c.primary} dash="6 5" />
      <Label x={251} y={139} anchor="start">
        Equator
      </Label>
      <Label x={126} y={264} color={c.primary}>
        Orbit · 600 km
      </Label>
      {Object.values(stations).map(({ name, latDeg }) => {
        const lat = (latDeg * Math.PI) / 180,
          x = 126 + 101 * Math.cos(lat),
          y = 134 - 101 * Math.sin(lat);
        return (
          <g key={name}>
            <Line d={`M${252 - x} ${y}H${x}`} dash="3 4" width={1.4} />
            <Line d={`M${x} ${y}H244`} />
            <Dot x={x} y={y} />
            <Label x={252} y={y + 5} anchor="start" size={14}>
              {name} · {Math.abs(latDeg)}° {latDeg > 0 ? 'N' : 'S'}
            </Label>
          </g>
        );
      })}
    </>
  );
}

function Phases() {
  return (
    <>
      <Label x={128} y={24}>
        Launch
      </Label>
      <Line d="M128 36V204" dash="4 4" color={c.accent} />
      {['NASA', 'ECSS'].map((name, i) => (
        <g key={name} transform={'translate(0 ' + (68 + i * 80) + ')'}>
          <Label x={20} y={12} anchor="start">
            {name}
          </Label>
          <Bar x={80} y={0} w={i ? 48 : 192} color={c.muted} />
          <Bar x={i ? 128 : 272} y={0} w={i ? 252 : 108} />
          <Label x={i ? 104 : 176} y={-12}>
            D
          </Label>
          {i ? (
            <>
              <Line d="M272 0V17" color={c.primary} />
              <Label x={200} y={-12}>
                E1
              </Label>
              <Label x={326} y={-12}>
                E2
              </Label>
            </>
          ) : (
            <Label x={326} y={-12}>
              Phase E
            </Label>
          )}
        </g>
      ))}
      {['Early', 'Tests', 'Routine'].map((name, i) => (
        <g key={name}>
          <Bar x={128 + i * 72} y={205} w={i === 2 ? 108 : 72} color={i === 2 ? c.secondary : c.accent} />
          <Label x={i === 2 ? 326 : 164 + 72 * i} y={249}>
            {name}
          </Label>
        </g>
      ))}
    </>
  );
}

function Staffing() {
  const x = d => 28 + d * 11.4;
  return (
    <>
      {[
        [0, 4, 'First checks · 0–3'],
        [4, 26, 'Camera tests · 4–25'],
        [26, 30, 'Routine · 26 onwards'],
      ].map(([a, b, name], i) => (
        <g key={name}>
          <Label x={i === 2 ? 370 : 28} y={25 + i * 58} anchor={i === 2 ? 'end' : 'start'}>
            {name}
          </Label>
          <Bar x={x(a)} y={35 + i * 58} w={x(b) - x(a)} color={i === 2 ? c.secondary : c.primary} />
        </g>
      ))}
      <Ruler x={x} y={185} values={[0, 5, 10, 15, 20, 25, 30]} label="Day since launch" />
    </>
  );
}

function DeliveryClock() {
  return (
    <>
      <Span x={44} end={356} y={56}>
        6 hours
      </Span>
      {Array.from({ length: 6 }, (_, i) => (
        <Bar key={i} x={44 + i * 52} y={78} w={52} />
      ))}
      <Label x={44} y={125} anchor="start">
        Capture · 13:40
      </Label>
      <Label x={356} y={125} anchor="end">
        Due · 19:40
      </Label>
    </>
  );
}

export function Deliveries({ width = 400, batch = deliveryBatch(1) }) {
  const x = h => 24 + ((width - 48) * h) / 12;
  return (
    <>
      <Label x={x(6)} y={24}>
        6 h deadline
      </Label>
      <Line d={`M${x(6)} 36V205`} color={c.accent} dash="5 4" />
      {batch.hours.map((hours, i) => (
        <Dot key={i} x={x(hours)} y={190 - 15 * i} color={hours <= 6 ? c.primary : c.accent} open={hours > 6} />
      ))}
      <Ruler width={width} y={206} values={[0, 3, 6, 9, 12]} x={x} label="Hours after capture" />
    </>
  );
}

function Poll({ shift = false }) {
  return (
    <>
      <Label x={29} y={26} anchor="start">
        13:50
      </Label>
      <Label x={371} y={26} anchor="end">
        Pass · 14:02
      </Label>
      <Line d="M29 46H371" />
      <Dot x={371} y={46} />
      {shift ? (
        <>
          <Label x={200} y={26}>
            13:56
          </Label>
          <Line d="M200 35V193" color={c.secondary} dash="4 4" />
          <Label x={110} y={87}>
            6 min
          </Label>
          <Label x={285} y={87}>
            6 min
          </Label>
          <Line d="M66 123H333" dash="5 5" color={c.accent} />
          {[66, 333].map(x => (
            <Dot key={x} x={x} y={123} open color={c.accent} />
          ))}
          <Label x={104} y={163}>
            Check open
          </Label>
          <Label x={296} y={163}>
            Still open
          </Label>
        </>
      ) : (
        <>
          <Line d="M29 46V155" />
          {[0, 1, 2, 3].map(i => (
            <Dot key={i} x={29} y={46 + i * 35} />
          ))}
          <Label x={57} y={112} anchor="start">
            4 reports
          </Label>
          <path d="M200 34l12 12-12 12-12 -12Z" fill={c.secondary} />
          <Label x={200} y={85}>
            Go or hold
          </Label>
          <Span x={29} end={371} y={201}>
            12 min
          </Span>
        </>
      )}
    </>
  );
}

export default {
  'river-request': [355, Request],
  'station-globe': [282, Globe],
  'phase-strip': [270, Phases],
  'staffing-strip': [255, Staffing],
  'delivery-clock': [151, DeliveryClock],
  'timely-share': [275, Deliveries],
  'poll-clock': [225, Poll],
  'handover-ticks': [223, () => <Poll shift />],
};
