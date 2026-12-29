import React from 'react';
import { Bar, Bars, Line, Label, Dot, Dish, Desk, Events, Arrow, Ruler, Span, c } from './parts.jsx';
import { guardCheck, temperature } from '../labs/cases.js';
function Team({ x, y }) {
  return [-15, 15].map(dx => (
    <g key={dx} transform={`translate(${x + dx} ${y})`}>
      <Dot x={0} y={-11} r={7} color={c.secondary} />
      <Line d="M-12 18V10Q0 -8 12 10V18" color={c.secondary} width={3} />
    </g>
  ));
}
function Coverage() {
  return (
    <>
      {[0, 1].map(i => (
        <g key={i} transform={'translate(0 ' + 120 * i + ')'}>
          <Label x={21} y={23} anchor="start">
            {i ? 'Full drill · 3 parts' : 'Radio test · 1 part'}
          </Label>
          <Dish x={70} y={75} tilt={20} scale={0.8} />
          {i ? (
            <>
              <Line d="M110 71H155M245 71H288" dash="4 5" />
              <Desk x={200} y={70} />
              <Team x={330} y={72} />
            </>
          ) : null}
        </g>
      ))}
      {['Radio', 'Desk', 'Team'].map((s, i) => (
        <Label key={s} x={70 + i * 130} y={240}>
          {s}
        </Label>
      ))}
    </>
  );
}
function Drill() {
  return (
    <>
      <Bars
        max={9}
        rows={[
          ['Radio · 9 min', 9],
          ['Network · 4 min', 4, c.secondary],
        ]}
      />
      <Bar x={24 + (352 * 4) / 9} y={107} w={(352 * 5) / 9} color={c.accent} hatch />
      <Span x={24 + (352 * 4) / 9} end={376} y={170}>
        Stored · 5 min
      </Span>
    </>
  );
}
function Trace() {
  const x = t => 25 + 39 * t;
  return (
    <>
      <Span x={x(4)} end={x(9)} y={49}>
        Age · 5 min
      </Span>
      <Bar x={x(4)} y={78} w={78} color={c.secondary} />
      <Bar x={x(6)} y={78} w={117} color={c.accent} hatch />
      <Dot x={x(4)} y={86} />
      <Ruler x={x} values={[0, 3, 6, 9]} y={117} label="Pass minute" />
    </>
  );
}
function Source() {
  return (
    <>
      <Label x={200} y={26}>
        Count 2731 · version 7
      </Label>
      {[95, 305].map((x, i) => (
        <g key={x}>
          <Arrow x1={200} y1={42} x2={x} y2={89} color={c.axis} head={10} />
          {i ? (
            <Desk x={x} y={128} />
          ) : (
            <>
              {[108, 123, 138].map(y => (
                <Bar key={y} x={x - 29} y={y} w={58} h={12} />
              ))}
            </>
          )}
          <Label x={x} y={187}>
            {i ? 'Console' : 'Archive'} · {temperature(2731).toFixed(2)} °C
          </Label>
        </g>
      ))}
    </>
  );
}
function Release() {
  return (
    <>
      <Bar x={20} y={66} w={180} />
      <Bar x={200} y={66} w={180} color={c.secondary} />
      <Line d="M200 34V118" dash="5 4" color={c.accent} width={3} />
      {[7, 8].map((v, i) => (
        <g key={v}>
          <Label x={110 + 180 * i} y={41}>
            Version {v}
          </Label>
          <Dot x={110 + 180 * i} y={74} color={i ? c.secondary : c.primary} />
          <Label x={110 + 180 * i} y={120}>
            {i ? 'Later' : 'Earlier'} sample
          </Label>
        </g>
      ))}
    </>
  );
}
export function Guards({ width = 400, plan = true, station = true, age = null }) {
  const { ready } = guardCheck(plan, station, age);
  return (
    <>
      {['Plan', 'Station', 'Age'].map((name, i) => {
        const states = [
          plan ? 'Approved' : 'Missing',
          station ? 'Ready' : 'Unavailable',
          age === null ? 'Unknown' : age + ' min',
        ];
        const y = 24 + i * 39;
        return (
          <g key={name}>
            <Dot x={25} y={y} open={!ready[i]} color={ready[i] ? c.secondary : c.accent} r={7} />
            <Label x={43} y={y + 5} anchor="start">
              {name}
            </Label>
            <Label x={width - 20} y={y + 5} anchor="end">
              {states[i]}
            </Label>
          </g>
        );
      })}
    </>
  );
}
export function Age({ width = 400, age = 7, station = true }) {
  const x = v => 24 + (v * (width - 48)) / 10;
  return (
    <>
      <Label x={23} y={24} anchor="start">
        Sample age · {age === null ? 'unknown' : age + ' min'}
      </Label>
      <Line d={'M24 56H' + x(10)} color={c.grid} width={6} />
      <Line d={'M' + x(2) + ' 38v36'} color={c.accent} dash="5 4" width={3} />
      {age !== null && <Dot x={x(age)} y={56} r={7} />}
      <Ruler x={x} values={[0, 2, 4, 6, 8, 10]} y={81} width={width} label="Minutes since reading" />
      <Label x={width / 2} y={167}>
        {station ? 'Reception continues' : 'No reception'}
      </Label>
      {station ? (
        <Arrow x1={24} y1={190} x2={width - 24} y2={190} color={c.secondary} head={10} />
      ) : (
        <Label x={width / 2} y={192}>
          Station unavailable
        </Label>
      )}
    </>
  );
}
export default {
  'rehearsal-time': [
    136,
    () => (
      <Events
        items={[
          ['Drill', '−3 months'],
          ['Correct', '−2 months'],
          ['Repeat', '−1 month'],
          ['Launch', 'Month 0', 'decision'],
        ]}
      />
    ),
  ],
  'test-coverage': [260, Coverage],
  'drill-lanes': [195, Drill],
  'decision-trace': [190, Trace],
  'source-branches': [210, Source],
  'release-cut': [145, Release],
  'auto-gates': [136, Guards],
  'age-rule': [212, Age],
};
