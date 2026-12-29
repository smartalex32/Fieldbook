import React from 'react';
import { Battery, Label, Line, c } from './parts.jsx';
import { Box, Dot, Key, Plot } from './plots.jsx';
import { recorder, shiftMm } from '../labs/experiments.js';
import { LARKSPUR_MODES, powerModes } from '../labs/models.js';

export function Balance({ offset = 0.2 }) {
  const shift = shiftMm(offset);
  const x = 200 + shift * 40;
  return (
    <>
      <Label x={16} y={25} anchor="start">
        Battery travel
      </Label>
      <Label x={384} y={25} anchor="end">
        {offset.toFixed(2)} m
      </Label>
      <Box x={22} y={40} w={356} h={62} />
      <Line d="M40 53H360M40 90H360" />
      <Line d="M200 36V115" dash="5 4" color={c.ink} />
      <Battery x={178 + offset * 635} y={58} fraction={1} />
      <path d="M200 104l-11 16h22Z" fill={c.ink} />
      <Label x={200} y={143}>
        Original support
      </Label>
      <Label x={16} y={185} anchor="start">
        Balance shift (mm)
      </Label>
      <Label x={384} y={185} anchor="end">
        {shift.toFixed(2)} mm
      </Label>
      <Line d="M40 216H360" />
      {[-4, -2, 0, 2, 4].map(t => (
        <g key={t}>
          <Line d={`M${200 + 40 * t} 210v12`} />
          <Label x={200 + 40 * t} y={245}>
            {t}
          </Label>
        </g>
      ))}
      <Line d={`M200 216H${x}`} color={c.primary} width={5} />
      <Dot x={x} y={216} />
    </>
  );
}

function Inertia() {
  return (
    <>
      {[0, 1].map(i => (
        <g key={i} transform={`translate(${104 + i * 192} 100)`}>
          <Label x={0} y={-73}>
            {i ? 'Side axis' : 'Long axis'}
          </Label>
          <Box x={-39} y={i ? -52 : -39} w={78} h={i ? 104 : 78} color={c.primary} />
          <Dot x={0} y={0} />
          <circle r="1.8" fill={c.ink} />
          <Line d="M-39 61v6H39v-6" />
          <Label x={0} y={88}>
            0.6 m
          </Label>
          <Label x={0} y={-13}>
            {i ? '0.8 m' : '0.6 m'}
          </Label>
          <Label x={0} y={123}>
            {i ? '6.80' : '4.90'} kg·m²
          </Label>
        </g>
      ))}
    </>
  );
}

function LoadArea() {
  let time = 0;
  const points = LARKSPUR_MODES.flatMap(({ minutes, powerW }) => [
    [time, powerW],
    [(time += minutes), powerW],
  ]);
  return (
    <>
      <Plot
        xt={[0, 20, 40, 60, 80, 95.6]}
        yt={[0, 30, 60, 90]}
        yTitle="Power (W)"
        xTitle="Minutes from sunrise"
        lines={[[points, c.accent]]}
      >
        {(x, y) => (
          <path d={`M62 184L${points.map(([t, p]) => [x(t), y(p)].join(' ')).join('L')}V184Z`} fill={c.accent} opacity=".19" />
        )}
      </Plot>
      <Label x={200} y={269}>
        Area under the steps · 82.68 Wh
      </Label>
    </>
  );
}

function MeanPeak() {
  const { orbitAverageW, peakW } = powerModes({ modes: LARKSPUR_MODES });
  return (
    <>
      <Plot
        xt={[48, 50, 52, 54, 56, 58, 60]}
        yt={[40, 50, 60, 70, 80, 90]}
        xTitle="Minutes from sunrise"
        yTitle="Power (W)"
        lines={[
          [
            [
              [48, 48],
              [50, 48],
              [50, peakW],
              [56, peakW],
              [56, 78],
              [60, 78],
            ],
            c.accent,
          ],
          [
            [
              [48, orbitAverageW],
              [60, orbitAverageW],
            ],
            c.ink,
            '6 4',
          ],
        ]}
      />
      <Key y={271} color={c.accent}>
        Peak 90 W
      </Key>
      <Key x={167} y={271} color={c.ink} dash="6 4">
        Orbit mean {orbitAverageW.toFixed(2)} W
      </Key>
    </>
  );
}

function ImageFill() {
  return (
    <>
      <Label x={18} y={28} anchor="start">
        One image
      </Label>
      <Label x={382} y={28} anchor="end">
        7,200 Mbit
      </Label>
      {Array.from({ length: 6 }, (_, i) => (
        <Box key={i} x={18 + i * 61} y={43} w={58} h={38} color={c.primary}>
          {i + 1}
        </Box>
      ))}
      <Label x={200} y={106}>
        Minutes at 20 Mbit/s
      </Label>
      <Line d="M18 119V139H39L382 119" dash="4 4" />
      {Array.from({ length: 15 }, (_, i) => (
        <rect key={i} x={18 + i * 24.4} y="144" width="21" height="40" fill={c.primary} opacity={i ? 0.48 : 1} />
      ))}
      <Label x={18} y={212} anchor="start">
        15 whole orbits
      </Label>
      <Label x={382} y={212} anchor="end">
        108 Gbit
      </Label>
    </>
  );
}

export function Queue({ after = 4 }) {
  const { events } = recorder(after);
  const points = events.flatMap(([, v], i) => [
    [i, v],
    [i + 1, v],
  ]);
  return (
    <>
      <Plot
        xt={[0, 1, 2, 3, 4, 5]}
        yt={[0, 7.2, 14.4, 21.6, 28.8]}
        xTitle="Event number (0 = start)"
        yTitle="Stored data (Gbit)"
        lines={[[points.slice(0, -1)]]}
      >
        {(x, y) => (
          <>
            <Line d={`M${x(after + 1)} ${y(events[after][1])}V184`} color={c.secondary} width={4} />
            {events.map(([name, value], i) => (
              <Dot key={name} x={x(i)} y={y(value)} color={i === after + 1 ? c.secondary : c.primary} />
            ))}
          </>
        )}
      </Plot>
      <Key y={269}>Image added</Key>
      <Key x={199} y={269} color={c.secondary}>
        Contact at {after + 1}
      </Key>
    </>
  );
}

export default {
  'battery-move': [260, Balance],
  'inertia-box': [240, Inertia],
  'load-area': [288, LoadArea],
  'mean-peak': [290, MeanPeak],
  'image-fill': [230, ImageFill],
  'queue-peak': [286, Queue],
};
