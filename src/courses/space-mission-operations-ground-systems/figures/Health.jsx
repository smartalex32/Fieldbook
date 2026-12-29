import React from 'react';
import { Bar, Bars, Dot, Span, Label, Line, Graph, Ruler, c } from './parts.jsx';
import { modeCheck } from '../labs/cases.js';
function Fresh() {
  return (
    <>
      <Bars
        rows={[
          ['Minute 0 · age 7 min', 7, c.accent],
          ['Minute 6 · age 1 min', 1, c.secondary],
        ]}
        max={7}
        limit={2}
      />
      <Label x={124} y={157}>
        2 min limit
      </Label>
    </>
  );
}
function Spike() {
  return (
    <>
      <Label x={20} y={26} anchor="start">
        Hour · mean 20.2 °C
      </Label>
      <Line d="M20 72H197V43H203V72H380" color={c.primary} width={3} />
      <Line d="M197 82L141 116M203 82L259 116" dash="4 4" />
      <Span x={141} end={259} y={133}>
        1 min
      </Span>
      <Line d="M20 203H141V156H259V203H380" color={c.primary} width={3} />
      <Label x={200} y={184}>
        32 °C
      </Label>
      <Label x={66} y={188}>
        20 °C
      </Label>
    </>
  );
}
export function Wait({ elapsed = 1, width = 400 }) {
  const x = t => 24 + ((width - 48) * t) / 15;
  return (
    <>
      <Label x={22} y={24} anchor="start">
        Settling · 0–10 min
      </Label>
      <Bar x={24} y={43} w={x(10) - 24} color={c.accent} hatch />
      <Line d={'M24 51H' + x(15)} />
      <Dot x={x(elapsed)} y={51} r={7} />
      <Ruler width={width} x={x} values={[0, 5, 10, 15]} y={78} label="Minutes since switch" />
    </>
  );
}
export function ModeLimits({ width = 400, safe }) {
  return (
    <>
      <Bars
        width={width}
        rows={[false, true]
          .filter(v => safe === undefined || v === safe)
          .map(v => {
            const { limit } = modeCheck(v, 10);
            return [(v ? 'Safe' : 'Imaging') + ' limit · ' + limit + ' °C', limit, v ? c.accent : c.secondary];
          })}
        max={35}
        limit={27}
      />
      <Label x={width - 23} y={safe === undefined ? 157 : 91} anchor="end">
        Reading · 27 °C
      </Label>
    </>
  );
}
function Samples({ runs = false }) {
  const values = [25, 27, 25, 27, 28, 29];
  let count = 0;
  const data = runs ? values.map(v => (count = v > 26 ? count + 1 : 0)) : values;
  return (
    <Graph
      top={runs ? 'Consecutive high readings' : 'Temperature (°C)'}
      bottom="Minute"
      x={[0, 1, 2, 3, 4, 5]}
      y={runs ? [0, 1, 2, 3] : [24, 26, 28, 30]}
    >
      {(x, y) => (
        <>
          <Line d={'M51 ' + y(runs ? 3 : 26) + 'H366'} color={c.accent} dash="5 5" />
          {data.map((v, i) => (
            <g key={i}>
              <Line d={'M' + x(i) + ' 171V' + y(v)} width={4} color={c.primary} />
              <Dot x={x(i)} y={y(v)} color={v >= (runs ? 3 : 27) ? c.accent : c.primary} />
            </g>
          ))}
        </>
      )}
    </Graph>
  );
}
function Trend({ pivot = false }) {
  return (
    <Graph
      top="Daily mean (°C)"
      bottom="Day"
      x={pivot ? [50, 70, 90, 110] : [0, 25, 50, 75, 100]}
      y={pivot ? [23, 24, 25, 26, 27] : [20, 22, 24, 26, 28]}
    >
      {(x, y) => (
        <>
          <Line d={'M51 ' + y(26) + 'H366'} color={c.axis} dash="7 4" />
          {(pivot ? [0.05, 0.07] : [0.06]).map(b => {
            const start = pivot ? 54.5 : 0,
              end = start + (pivot ? 2.73 : 6) / b;
            return (
              <g key={b}>
                <Line
                  d={'M' + x(start) + ' ' + y(pivot ? 23.27 : 20) + 'L' + x(end) + ' ' + y(26)}
                  color={b === 0.05 ? c.secondary : c.primary}
                  width={3}
                  dash={b === 0.05 ? '3 5' : undefined}
                />
                <Dot x={x(end)} y={y(26)} color={b === 0.05 ? c.secondary : c.primary} />
              </g>
            );
          })}
          <Dot x={x(pivot ? 54.5 : 59)} y={y(pivot ? 23.27 : 23.54)} color={c.accent} />
        </>
      )}
    </Graph>
  );
}
export default {
  'old-sample': [180, Fresh],
  'time-zoom': [226, Spike],
  'settle-window': [150, Wait],
  'mode-limit': [180, ModeLimits],
  'threshold-stair': [240, Samples],
  'run-counter': [240, () => <Samples runs />],
  'trend-line': [240, Trend],
  'slope-pivot': [240, () => <Trend pivot />],
};
