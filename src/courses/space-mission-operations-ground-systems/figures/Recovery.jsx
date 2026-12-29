import React from 'react';
import { Bar, Bars, Dot, Label, Line, Ruler, Events, Craft, Dish, c } from './parts.jsx';
import { hypotheses, evidenceItems, diagnose } from '../labs/models.js';
function Split() {
  return (
    <>
      <Label x={200} y={26}>
        Weak return · 12 Gbit
      </Label>
      <Line d="M200 41V53L86 89M200 53L313 89" dash="5 5" />
      <Dish x={86} y={131} tilt={24} />
      <Craft x={313} y={121} />
      <Label x={86} y={184}>
        Shared dish?
      </Label>
      <Label x={313} y={184}>
        Transmitter?
      </Label>
    </>
  );
}
function Alarm() {
  return (
    <>
      <Label x={200} y={25}>
        Report time · 02:15
      </Label>
      <Line d="M200 42V143" dash="4 5" />
      {['Battery alarm', 'Safe mode'].map((s, i) => (
        <g key={s}>
          <Label x={166} y={73 + i * 50} anchor="end">
            {s}
          </Label>
          <Dot x={200} y={68 + i * 50} color={i ? c.secondary : c.accent} r={7} />
        </g>
      ))}
    </>
  );
}
function SunCharge() {
  return (
    <>
      <Dot x={50} y={43} r={15} color={c.accent} />
      {[26, 43, 60].map(y => (
        <Line key={y} d={'M82 ' + y + 'h55'} color={c.accent} />
      ))}
      <Craft x={188} y={44} />
      <Label x={311} y={48}>
        Science off
      </Label>
      <Bars
        top={81}
        max={100}
        rows={[
          ['Start · 72%', 72],
          ['Next pass · 78%', 78, c.secondary],
        ]}
      />
    </>
  );
}
function Pass() {
  return (
    <>
      <Label x={20} y={24} anchor="start">
        Pass 7
      </Label>
      {['Start reported', 'S-band normal', 'X-band · 12 of 24 Gbit'].map((s, i) => (
        <g key={s}>
          <Label x={20} y={67 + i * 51} anchor="start">
            {s}
          </Label>
          <Line d={'M205 ' + (62 + i * 51) + 'H370'} color={c.grid} />
          {i === 0 ? (
            <Dot x={205} y={62} />
          ) : i === 1 ? (
            <Line d="M205 113H370" color={c.secondary} width={4} />
          ) : (
            <>
              <Bar x={205} y={156} w={165} dash="4 4" opacity={0} />
              <Bar x={205} y={156} w={82.5} color={c.accent} />
            </>
          )}
        </g>
      ))}
    </>
  );
}
const names = ['Transmitter', 'Station', 'Pointing', 'Plan', 'Battery'];
export function PredictionGrid({ width = 400, observations = {} }) {
  const { consistent, nextTest } = diagnose(observations);
  const x = i => 105 + (i * (width - 125)) / 6;
  const size = width < 345 ? 12 : 15;
  return (
    <>
      <Label x={10} y={27} anchor="start" size={size}>
        Claim
      </Label>
      <Label x={10} y={64} anchor="start" size={size}>
        Observed
      </Label>
      {evidenceItems.map(({ id }, i) => (
        <g key={id}>
          <Label x={x(i)} y={27} size={size}>
            {i + 1}
          </Label>
          {observations[id] === undefined ? (
            <Dot x={x(i)} y={59} open r={5} />
          ) : (
            <Label x={x(i)} y={64} size={size}>
              {observations[id] ? 'Y' : 'N'}
            </Label>
          )}
          {id === nextTest && <Bar x={x(i) - 10} y={80} w={20} h={184} dash="5 4" opacity={0.05} />}
        </g>
      ))}
      {hypotheses.map(({ id, expects }, row) => {
        const y = 103 + row * 35;
        const fit = consistent.includes(id);
        return (
          <g key={id}>
            <Label x={10} y={y + 5} anchor="start" size={size} color={fit ? c.ink : c.muted}>
              {names[row]}
            </Label>
            {evidenceItems.map(({ id: key }, i) =>
              observations[key] !== undefined && observations[key] !== expects[key] ? (
                <Line key={key} d={`M${x(i) - 5} ${y - 5}l10 10m0 -10l-10 10`} color={c.accent} />
              ) : (
                <Label key={key} x={x(i)} y={y + 5} size={size} color={fit ? c.primary : c.muted}>
                  {expects[key] ? 'Y' : 'N'}
                </Label>
              ),
            )}
          </g>
        );
      })}
    </>
  );
}
export function Charge({ width = 400, value = 78 }) {
  const x = v => 25 + ((width - 50) * (v - 70)) / 20;
  return (
    <>
      <Label x={width / 2} y={24}>
        Charge · {value}%
      </Label>
      <Line d={'M25 61H' + x(90)} color={c.grid} width={6} />
      <Line d={'M' + x(80) + ' 40v40'} dash="4 4" color={c.accent} width={3} />
      <Dot x={x(value)} y={61} r={7} />
      <Ruler width={width} y={86} x={x} values={[70, 75, 80, 85, 90]} label="Battery charge (%)" />
    </>
  );
}
export function Checks({ width = 400, passes = 1, approved = true }) {
  return (
    <Events
      width={width}
      items={['Prior', 'Latest', 'Approval'].map((name, i) => {
        const ok = i === 2 ? approved : passes >= 2 - i;
        return [name, ok ? (i === 2 ? 'Granted' : 'Valid') : 'Missing', ok ? 'decision' : 'open'];
      })}
    />
  );
}
export default {
  'short-return': [
    150,
    () => (
      <Bars
        max={24}
        rows={[
          ['Planned · 24 Gbit', 24, c.axis, '6 4'],
          ['Received · 12 Gbit', 12],
        ]}
      />
    ),
  ],
  'explanation-split': [205, Split],
  'safe-trigger': [165, Alarm],
  'charge-rise': [230, SunCharge],
  'pass-evidence': [200, Pass],
  'prediction-grid': [280, PredictionGrid],
  'charge-gate': [155, Charge],
  'two-passes': [130, Checks],
};
