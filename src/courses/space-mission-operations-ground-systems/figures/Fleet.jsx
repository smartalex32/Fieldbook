import React from 'react';
import { Bar, Bars, Line, Label, Dot, Events, Craft, River, Dish, Span, Arrow, c } from './parts.jsx';
import { riverSurvey } from '../labs/cases.js';
function Identity() {
  return ['A', 'B'].map((s, i) => (
    <g key={s} transform={'translate(0 ' + 85 * i + ')'}>
      <Line d="M23 68Q90 2 170 49" color={c.axis} dash="6 4" />
      <Craft x={98} y={30} />
      <Label x={283} y={49}>
        Larkspur {s} · report 42
      </Label>
    </g>
  ));
}
function Cloud() {
  return ['A · clear', 'B · cloud'].map((s, i) => (
    <g key={s} transform={'translate(0 ' + 113 * i + ')'}>
      <Label x={21} y={22} anchor="start">
        {s}
      </Label>
      <River y={36} />
      {!!i && (
        <path
          d="M139 92C106 92 110 53 143 57C160 22 215 28 221 55C262 37 293 93 250 93Z"
          fill={c.plot}
          stroke={c.muted}
          strokeWidth={2}
        />
      )}
    </g>
  ));
}
function Bookings() {
  return (
    <>
      {['Wren', 'Larkspur'].map((s, i) => (
        <g key={s}>
          <Label x={88} y={27 + i * 114}>
            {s} · 10:00
          </Label>
          <Craft x={88} y={62 + i * 114} />
          <Arrow
            x1={135}
            y1={62 + i * 114}
            x2={247}
            y2={105 + i * 24}
            color={i ? c.primary : c.secondary}
            head={10}
          />
        </g>
      ))}
      <Dish x={306} y={115} scale={1.3} />
      <Label x={306} y={179}>
        Highmoor
      </Label>
    </>
  );
}
function Move() {
  return (
    <>
      <Bars max={14} limit={12} rows={[['Wren without Highmoor · 14 h', 14, c.accent]]} />
      <Label x={370} y={94} anchor="end">
        12 h limit
      </Label>
      <Span x={66} end={334} y={155}>
        Larkspur · 90 min later
      </Span>
      {['10:00', '11:30'].map((s, i) => (
        <g key={s}>
          <Dot x={66 + 268 * i} y={155} open={!i} />
          <Label x={66 + 268 * i} y={188}>
            {s}
          </Label>
        </g>
      ))}
    </>
  );
}
export function Strip({ width = 400, minutes = 6 }) {
  const step = (width - 40) / 6;
  const { data } = riverSurvey(minutes);
  return (
    <>
      <Span x={20} end={20 + 4 * step} y={43}>
        Priority · 4 min
      </Span>
      <River y={61} w={width - 40} h={81} />
      {minutes < 6 && (
        <Bar x={20 + step * minutes} y={61} w={(6 - minutes) * step} h={81} hatch color={c.accent} />
      )}
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          <Line d={'M' + (20 + i * step) + ' 61v81'} color={c.muted} width={1} />
          <Label x={20 + step * (i + 0.5)} y={166}>
            {i + 1}
          </Label>
        </g>
      ))}
      <Label x={width / 2} y={193}>
        Minute of strip
      </Label>
      <g transform="translate(-4 0)">
        <Bars
          width={width + 8}
          top={190}
          max={36}
          rows={[
            [minutes + ' min · ' + data + ' Gbit', data],
            ['Contact · 24 Gbit', 24, c.secondary],
          ]}
        />
      </g>
    </>
  );
}
function Reserve() {
  return ['Extend · 0 spare', 'Reserve · 2 spare'].map((s, i) => (
    <g key={s} transform={'translate(0 ' + 88 * i + ')'}>
      <Label x={21} y={23} anchor="start">
        {s}
      </Label>
      {[20, 206].map(x => (
        <Bar key={x} x={x} y={42} w={173} h={25} hatch={!i} color={i ? c.secondary : c.accent} />
      ))}
    </g>
  ));
}
export default {
  'fleet-identity': [170, Identity],
  'fleet-return': [236, Cloud],
  'identity-lanes': [215, Bookings],
  'wren-slot': [210, Move],
  'river-strip': [336, Strip],
  'science-cut': [336, () => <Strip minutes={4} />],
  'reserve-end': [180, Reserve],
  'archive-end': [
    135,
    () => (
      <Events
        items={[
          ['Last image', 'Capture'],
          ['Contact', 'Check 1', 'decision'],
          ['Archive', 'Check 2', 'decision'],
        ]}
      />
    ),
  ],
};
