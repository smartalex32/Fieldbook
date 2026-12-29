import React from 'react';
import { Bar, Bars, Line, Label, Dot, EventLanes, Craft, River, EarthGlyph, Span, Arrow, c } from './parts.jsx';
import { riverSurvey } from '../labs/cases.js';
function Identity() {
  return ['Larkspur', 'Larkspur-B'].map((s, i) => (
    <g key={s} transform={'translate(0 ' + 85 * i + ')'}>
      <Line d="M23 68Q90 2 170 49" color={c.axis} dash="6 4" />
      <Craft x={98} y={30} />
      <Label x={283} y={49}>
        {s} · report 42
      </Label>
    </g>
  ));
}
function Cloud() {
  return ['Larkspur · clear', 'Larkspur-B · cloud'].map((s, i) => (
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
function Approval() {
  return (
    <>
      <Bar x={92} y={10} w={216} h={61} />
      <Label x={200} y={33}>
        Approval
      </Label>
      <Label x={200} y={57}>
        Larkspur · config 8
      </Label>
      {['Larkspur', 'Wren'].map((name, i) => (
        <g key={name}>
          <Arrow x1={200} y1={72} x2={100 + i * 200} y2={105} head={10} />
          <Craft x={100 + i * 200} y={134} />
          <Label x={100 + i * 200} y={177}>
            {name}
          </Label>
          <Label x={100 + i * 200} y={201} color={i ? c.accent : c.secondary}>
            {i ? 'Refused' : 'Accepted'}
          </Label>
        </g>
      ))}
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
      {[20, 206].map((x, j) => (
        <g key={x}>
          <Bar x={x} y={34} w={173} h={36} hatch={!i} color={i ? c.secondary : c.accent} />
          <Label x={x + 86} y={57}>
            {i ? 'Spare' : 'Image ' + (j + 1)}
          </Label>
        </g>
      ))}
    </g>
  ));
}
function Disposal() {
  return (
    <>
      <Label x={200} y={24}>
        Protected up to 2,000 km
      </Label>

      <Label x={98} y={191}>
        Direct re-entry
      </Label>
      <Label x={302} y={191}>
        Decay orbit
      </Label>
      {[98, 302].map(x => (
        <g key={x}>
          <circle cx={x} cy={104} r={65} fill="none" stroke={c.axis} strokeWidth={2} strokeDasharray="5 4" />
          <EarthGlyph cx={x} cy={104} r={34} labelSize={15} />
        </g>
      ))}
      <Arrow x1={50} y1={90} x2={61} y2={106} head={9} color={c.accent} />
      <Line d="M66 67Q50 72 50 90" color={c.accent} />
      <Line d="M302 48a55 55 0 1 1 -1 110a50 50 0 1 1 1 -100a44 44 0 1 1 0 88" color={c.primary} />
      <Arrow x1={302} y1={146} x2={285} y2={142} head={8} />
      <Label x={302} y={214}>
        25 years at most
      </Label>
    </>
  );
}
function CloseOut() {
  return (
    <EventLanes
      lanes={[
        ['Craft · decay orbit', 'Last image', 'Disposal move', 'Check orbit', 'Make energy safe'],
        ['Ground', null, 'Archive receipt', null, null, 'End bookings', 'Revoke access'],
      ]}
    />
  );
}
export default {
  'fleet-identity': [170, Identity],
  'fleet-return': [236, Cloud],
  'identity-lanes': [215, Approval],
  'wren-slot': [210, Move],
  'river-strip': [336, Strip],
  'science-cut': [336, () => <Strip minutes={4} />],
  'reserve-end': [180, Reserve],
  'disposal-orbits': [226, Disposal],
  'archive-end': [288, CloseOut],
};
