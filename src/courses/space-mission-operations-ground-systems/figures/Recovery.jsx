import React from 'react';
import { Bar, Bars, Dot, Label, Line, Ruler, EventLanes, Events, Craft, Dish, c } from './parts.jsx';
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
    <EventLanes
      lanes={[
        ['On board', 'Battery alarm', 'Safe mode', 'Science off', 'Charging favoured'],
        ['Ground', 'No contact', null, null, null, 'Next pass', 'Compare reports', 'Cause still open'],
      ]}
    />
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
const causes = {
  transmitter: 'Radio',
  station: 'Station',
  pointing: 'Pointing',
  plan: 'Plan',
  battery: 'Battery',
};
const rows = {
  sband: 'S-band normal',
  wren: 'Wren affected',
  array: 'Solar current low',
  command: 'Full downlink ran',
  attitude: 'Pointing within limits',
  transmitter: 'Transmitter power normal',
  battery: 'Battery current as expected',
};
export const predictionHeight = 454;
export function survivingCauses(ids) {
  return ids.map(id => causes[id]).join(', ') || 'none';
}
export function PredictionGrid({ width = 400, observations = {} }) {
  const { consistent, nextTest } = diagnose(observations);
  const x = i => ((i + 0.5) * width) / hypotheses.length;
  const fontSize = width < 350 ? 12 : 15;
  const style = fill => ({ fill, fontSize, fontWeight: 600, fontFamily: 'var(--font-sans)' });
  return (
    <>
      {hypotheses.map(({ id }, i) => (
        <text
          key={id}
          textAnchor="middle"
          x={x(i)}
          y={22}
          style={style(consistent.includes(id) ? c.ink : c.muted)}
        >
          {causes[id]}
        </text>
      ))}
      {evidenceItems.map(({ id }, i) => {
        const value = observations[id];
        return (
          <g key={id} transform={`translate(0 ${34 + 59 * i})`}>
            {id === nextTest ? (
              <Bar x={3} y={0} w={width - 6} h={55} opacity={0.07} dash="5 4" />
            ) : (
              <Line d={`M4 0H${width - 4}`} color={c.grid} width={1} />
            )}
            <text x={12} y={19} style={style(c.ink)}>
              {rows[id]}
            </text>
            {value === undefined ? (
              <Dot x={width - 20} y={14} open r={5} />
            ) : (
              <text x={width - 20} y={19} textAnchor="middle" style={style(c.ink)}>
                {value ? 'Yes' : 'No'}
              </text>
            )}
            {hypotheses.map(({ id: cause, expects }, j) =>
              value !== undefined && value !== expects[id] ? (
                <Line key={cause} d={`M${x(j) - 5} 34l10 10m0 -10l-10 10`} color={c.accent} />
              ) : (
                <text
                  key={cause}
                  x={x(j)}
                  y={44}
                  textAnchor="middle"
                  style={style(consistent.includes(cause) ? c.primary : c.muted)}
                >
                  {expects[id] ? 'Y' : 'N'}
                </text>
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
  'safe-trigger': [325, Alarm],
  'charge-rise': [230, SunCharge],
  'pass-evidence': [200, Pass],
  'prediction-grid': [predictionHeight, PredictionGrid],
  'charge-gate': [155, Charge],
  'two-passes': [130, Checks],
};
