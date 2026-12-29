import React from 'react';
import { Arrow, Bar, Craft, Dot, Graph, Label, Line, River, Span, c } from './parts.jsx';
import { clockCorrelation } from '../labs/models.js';

function Motion() {
  return (
    <>
      <Craft x={71} y={73} />
      <Craft x={329} y={73} />
      <Label x={71} y={30}>
        0 ms
      </Label>
      <Label x={329} y={30}>
        7 ms
      </Label>
      <Arrow x1={120} y1={73} x2={277} y2={73} head={13} />
      <Line d="M71 101V174M329 101V174" dash="4 4" />
      <Span x={71} end={329} y={186}>
        52.5 m along track
      </Span>
    </>
  );
}

function Drift() {
  return (
    <>
      {['Onboard · 86,400 s', 'Reference · 86,400.2592 s'].map((name, i) => (
        <g key={i}>
          <Label x={22} y={30 + i * 75} anchor="start">
            {name}
          </Label>
          <Line d={`M22 ${47 + i * 75}h${248 + i * 94}`} color={i ? c.secondary : c.primary} width={3} />
          {Array.from({ length: 9 }, (_, k) => (
            <Line key={k} d={`M${22 + k * 31} ${47 + i * 75}v10`} />
          ))}
        </g>
      ))}
      <Span x={270} end={364} y={186}>
        0.2592 s
      </Span>
    </>
  );
}

function Delay() {
  return (
    <>
      <Label x={34} y={26} anchor="start">
        Event · 1000.00300 s
      </Label>
      <Label x={364} y={141} anchor="end">
        Arrival · 1000.00850 s
      </Label>
      <Arrow x1={364} y1={77} x2={277} y2={77} head={12} color={c.accent} />
      <Arrow x1={271} y1={77} x2={34} y2={77} head={12} />
      <Label x={151} y={106}>
        Travel · 4.00 ms
      </Label>
      <Label x={308} y={52}>
        Station · 1.50 ms
      </Label>
    </>
  );
}

function Fit() {
  const result = clockCorrelation();
  const used = result.rows.filter(row => row.used);
  const last = used.at(-1).count / 3600;
  const at = h => result.offsetMs * 1000 + 3600 * h * (result.driftPpm - 3);
  return (
    <Graph top="Clock error (µs)" bottom="Onboard count (h)" x={[0, 10, 20, 30, 40]} y={[-60, 0, 60, 120]}>
      {(x, y) => (
        <>
          <Line d={`M51 ${y(at(0))}L${x(last)} ${y(at(last))}`} color={c.primary} width={3} />
          <Line
            d={`M${x(last)} ${y(at(last))}L${x(last + 24)} ${y(at(last + 24))}`}
            color={c.primary}
            dash="5 4"
          />
          {used.map(r => (
            <Dot
              key={r.count}
              x={x(r.count / 3600)}
              y={y((r.estimate - r.truth) * 1e6)}
              r={3.5}
              color={c.secondary}
            />
          ))}
          <Arrow x1={x(last + 24)} y1={y(0)} x2={x(last + 24)} y2={y(at(last + 24))} color={c.accent} head={12} />
        </>
      )}
    </Graph>
  );
}

function Missing() {
  return (
    <>
      <River y={62} h={108} />
      <rect x={140} y={60} width={120} height={112} fill={c.plot} />
      <Bar x={140} y={62} w={120} h={108} hatch color={c.accent} />
      {['Strip 1', 'Missing', 'Strip 3'].map((name, i) => (
        <Label x={80 + i * 120} y={37} key={name}>
          {name}
        </Label>
      ))}
    </>
  );
}

function Cells() {
  return ['1B · Radiance', '2 · Water', '3 · Grid'].map((name, i) => (
    <g key={name}>
      <Label x={69 + i * 131} y={30}>
        {name}
      </Label>
      <g transform={`translate(${69 + i * 131} 112) rotate(${i === 2 ? 0 : -13})`}>
        {[0, 1, 2, 3].map(k =>
          !i && k < 3 ? (
            <rect
              key={k}
              x={(k % 2) * 47 - 46}
              y={Math.floor(k / 2) * 47 - 46}
              width={43}
              height={43}
              fill={['#343434', '#555555', '#dbdbdb'][k]}
              stroke={c.ink}
              strokeWidth={1.6}
            />
          ) : (
            <Bar
              key={k}
              x={(k % 2) * 47 - 46}
              y={Math.floor(k / 2) * 47 - 46}
              h={43}
              w={43}
              color={k === 3 ? c.accent : !i ? c.ink : k === 2 ? c.axis : c.primary}
              opacity={k === 2 ? 0.16 : 0.8}
              hatch={k === 3}
            />
          ),
        )}
      </g>
    </g>
  ));
}

export function Exchange({ width = 400, received = false, next = 'B' }) {
  const right = width - 49;
  const retry = !received || next === 'C';
  return (
    <>
      <Label x={49} y={24}>
        Archive
      </Label>
      <Label x={right} y={24}>
        Agency
      </Label>
      <Line d={`M49 36V248M${right} 36V248`} dash="4 5" />
      {[0, 1].map(i => (
        <g key={i} transform={`translate(0 ${112 * i})`}>
          {i && !retry ? (
            <Label x={width / 2} y={82}>
              No retry
            </Label>
          ) : (
            <>
              <Label x={width / 2} y={58}>
                F17 {i ? next : 'B'}
              </Label>
              <Arrow x1={49} y1={72} x2={right} y2={72} head={12} />
              <Label x={width / 2} y={108} color={!i && !received ? c.accent : c.secondary}>
                {!i && !received ? 'Lost reply' : 'Receipt'}
              </Label>
              {!i && !received ? (
                <>
                  <Line d={`M${right} 124H${width / 2}`} dash="5 4" color={c.accent} />
                  <Line d={`M${width / 2 - 7} 117l14 14m0 -14l-14 14`} color={c.accent} />
                </>
              ) : (
                <Arrow x1={right} y1={124} x2={49} y2={124} head={12} color={c.secondary} />
              )}
            </>
          )}
        </g>
      ))}
    </>
  );
}

function Revisions() {
  return (
    <>
      {['B', 'B', 'C'].map((v, i) => (
        <g key={i}>
          <Label x={70 + 130 * i} y={36}>
            Sent · {v}
          </Label>
          <Arrow x1={70 + i * 130} x2={i === 2 ? 330 : 123 + i * 24} y1={57} y2={134} head={12} />
        </g>
      ))}
      <Dot x={135} y={150} r={7} color={c.secondary} />
      <Dot x={330} y={150} r={7} color={c.secondary} />
      <Label x={135} y={189}>
        One B stored
      </Label>
      <Label x={330} y={189}>
        One C stored
      </Label>
    </>
  );
}

export default {
  'time-offset': [210, Motion],
  'offset-drift': [210, Drift],
  'delay-ruler': [165, Delay],
  'fit-extension': [240, Fit],
  'strip-gap': [197, Missing],
  'water-grid': [198, Cells],
  'delivery-retry': [267, Exchange],
  'revision-line': [215, Revisions],
};
