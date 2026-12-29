import React from 'react';
import { Arrow, Board, c, Hatch, Label, Line } from './parts.jsx';
import { Bars, Box, curve, Dot, Key, Plot } from './plots.jsx';
import { absorbedHeat, equilibriumTemperature, nadirViewFactor } from '../labs/models.js';
import { emission } from '../labs/experiments.js';

const heat = c.secondary;
const phase = (inSun) => absorbedHeat({ inSun, absorptivity: 0.3, emissivity: 0.8, sunAreaM2: 0.045, earthAreaM2: 0.05, internalW: 12 });
const hot = phase(true);
const dark = phase(false);
const equilibrium = (absorbedW) => equilibriumTemperature({ absorbedW, emissivity: 0.8, radiatingAreaM2: 0.16 }) - 273.15;

function Paths() {
  return (
    <>
      <circle cx={48} cy={52} r={24} fill={c.warning} />
      <Box x={179} y={94} w={137} h={119} color={heat} />
      <Board x={202} y={108} />
      <Arrow x1={267} y1={129} x2={300} y2={129} color={heat} />
      <Label x={248} y={180}>
        Inside · 12 W
      </Label>
      <Arrow x1={72} y1={54} x2={179} y2={104} color={heat} width={4} head={14} />
      <Label x={100} y={42} anchor="start">
        Direct · {hot.solarW.toFixed(2)} W
      </Label>
      <Arrow x1={316} y1={122} x2={388} y2={122} color={heat} width={4} head={14} />
      <Label x={385} y={79} anchor="end">
        Radiated to space
      </Label>
      <Arrow x1={48} y1={79} x2={48} y2={244} color={c.warning} />
      <path d="M8 257Q200 201 392 257V300H8Z" fill={c.primary} opacity=".19" />
      <Arrow x1={50} y1={244} x2={179} y2={133} color={heat} dashed="7 4" />
      <Label x={63} y={126} anchor="start">
        Reflected
      </Label>
      <Label x={63} y={150} anchor="start">
        {hot.albedoW.toFixed(2)} W
      </Label>
      <Arrow x1={184} y1={228} x2={221} y2={194} color={heat} dashed="2 3" />
      <Label x={200} y={278}>
        Earth infrared · {hot.earthIrW.toFixed(2)} W
      </Label>
    </>
  );
}

function EarthView() {
  const factor = nadirViewFactor(550);
  const radius = 85;
  const distance = radius / Math.sqrt(factor);
  const dy = distance * (1 - factor);
  const dx = radius * Math.sqrt(1 - factor);
  return [true, false].map((towards, i) => (
    <g key={i} transform={`translate(${102 + i * 196} 123)`}>
      <Label x={0} y={-96}>
        {towards ? 'Facing Earth' : 'Facing away'}
      </Label>
      <circle cy={distance} r={radius} stroke={c.primary} fill={c.primary} fillOpacity=".14" />
      <Label x={0} y={distance + 6}>
        Earth
      </Label>
      <g transform={towards ? '' : 'scale(1 -1)'}>
        {[-1, 1].map((sign) => (
          <Line key={sign} d={`M0 0L${sign * dx * 2.3} ${dy * 2.3}`} color={heat} dash="5 3" />
        ))}
        <Arrow x1={0} y1={1} x2={0} y2={51} color={heat} head={12} width={3} />
        <path d="M-21 0H21" stroke={c.ink} strokeWidth="6" />
      </g>
      <Label x={0} y={209}>
        View factor {towards ? factor.toFixed(2) : '0'}
      </Label>
    </g>
  ));
}

function Band() {
  const x = (t) => 36 + (t + 50) * 3.6;
  return (
    <>
      <Box x={x(0)} y={72} w={108} h={49} color={heat} />
      <Line d="M36 97H360" />
      {[-50, -25, 0, 30, 40].map((t) => (
        <g key={t}>
          <Line d={`M${x(t)} 92v10`} />
          <Label x={x(t)} y={145}>
            {t}
          </Label>
        </g>
      ))}
      {[dark, hot].map(({ totalW }, i) => {
        const t = equilibrium(totalW);
        return (
          <g key={i}>
            <Line d={`M${x(t)} 53V97`} color={i ? heat : c.danger} />
            <Dot x={x(t)} y={97} color={i ? heat : c.danger} />
            <Label x={i ? 382 : 18} y={35} anchor={i ? 'end' : 'start'}>
              {i ? 'Sunlit' : 'Eclipse'} · {t.toFixed(2)} °C
            </Label>
          </g>
        );
      })}
      <Label x={200} y={182}>
        Temperature (°C)
      </Label>
    </>
  );
}

function Absorption() {
  return (
    <>
      {[0.3, 0.6].map((a, i) => (
        <g key={i} transform={`translate(${105 + 190 * i} 0)`}>
          <Label x={0} y={28}>
            100 W in
          </Label>
          {Array.from({ length: 10 }, (_, j) => (
            <Line key={j} d={`M${-63 + 14 * j} 43V${j < a * 10 ? 116 : 99}`} color={j < a * 10 ? heat : c.warning} width={5} />
          ))}
          <Box x={-75} y={99} w={150} h={19} />
          <rect x={-75} y={132} width={150 * a} height={13} fill={heat} />
          <Label x={0} y={186}>
            {100 * a} W absorbed
          </Label>
          <Label x={0} y={216}>
            Fraction · {a}
          </Label>
        </g>
      ))}
    </>
  );
}

export function Radiation({ temperature = 300, cross = false }) {
  const watts = emission(temperature);
  return (
    <>
      <Plot
        xt={[150, 200, 250, 300, 350]}
        yt={[0, 30, 60, 90, 120, 150]}
        xTitle="Temperature (K)"
        yTitle="Power (W)"
        lines={[
          [curve(150, 350, emission), heat],
          ...(cross
            ? [
                [
                  [
                    [150, 60],
                    [350, 60],
                  ],
                  c.ink,
                  '6 4',
                ],
              ]
            : []),
        ]}
      >
        {(x, y) => (
          <>
            {!cross && <Line d={`M${x(temperature)} 184V${y(watts)}`} color={c.ink} dash="4 3" />}
            <Dot x={x(temperature)} y={y(watts)} color={heat} />
          </>
        )}
      </Plot>
      {cross ? (
        <>
          <Key y={270} color={heat}>
            Emitted
          </Key>
          <Key x={182} y={270} color={c.ink} dash="6 4">
            60 W input
          </Key>
        </>
      ) : (
        <>
          <Box x={27} y={262} w={17} h={53} color={heat} />
          {[270, 288, 306].map((y) => (
            <Arrow key={y} x1={46} y1={y} x2={46 + watts * 1.35} y2={y} color={heat} head={Math.min(8, watts * 0.6)} />
          ))}
          <Label x={380} y={292} anchor="end">
            {watts.toFixed(2)} W out
          </Label>
        </>
      )}
    </>
  );
}

function Node() {
  return (
    <>
      <Bars
        max={45}
        rows={[
          ['Sunlit', hot.totalW, hot.totalW.toFixed(2) + ' W', heat],
          ['Eclipse', dark.totalW, dark.totalW.toFixed(2) + ' W', heat],
        ]}
      />
      <Hatch x={16 + (368 * dark.totalW) / 45} y={31} width={(368 * (hot.totalW - dark.totalW)) / 45} height={16} color={c.ink} />
      <Hatch x={17} y={138} width={24} height={16} color={c.ink} />
      <Label x={53} y={152} anchor="start">
        Direct and reflected sunlight
      </Label>
    </>
  );
}

function Insulation() {
  return (
    <>
      <Label x={118} y={29}>
        Foil layers
      </Label>
      {[0, 8, 16, 24].map((i) => (
        <Line key={i} d={`M218 ${48 + i}H${27 + i}V${207 - i}H218`} color={c.axis} width={2} />
      ))}
      <Board x={80} y={104} />
      <Box x={146} y={114} w={97} h={20} />
      <Arrow x1={149} y1={124} x2={239} y2={124} color={heat} width={5} head={15} />
      <Label x={193} y={104}>
        60 W
      </Label>
      <Box x={243} y={51} w={17} h={151} color={heat} />
      {[76, 126, 176].map((y) => (
        <Arrow key={y} x1={263} y1={y} x2={347} y2={y} color={heat} />
      ))}
      <Label x={186} y={163}>
        Mount
      </Label>
      <Label x={258} y={237}>
        Exposed radiator
      </Label>
    </>
  );
}

function Net() {
  return (
    <>
      <Box x={28} y={24} w={21} h={161} color={heat} />
      <Label x={62} y={48} anchor="start">
        Emitted · 367 W/m²
      </Label>
      <Arrow x1={52} y1={71} x2={364} y2={71} color={heat} width={5} head={15} />
      <Arrow x1={137} y1={128} x2={52} y2={128} color={c.ink} width={5} head={15} />
      <Label x={62} y={164} anchor="start">
        Absorbed · 100 W/m²
      </Label>
      <Label x={200} y={218}>
        Net cooling · 267 W/m²
      </Label>
    </>
  );
}

function Vessels() {
  return (
    <>
      {[10, 20].map((capacity, i) => (
        <g key={i} transform={`translate(${88 + 186 * i} 0)`}>
          <Label x={0} y={27}>
            {capacity} J/K
          </Label>
          <Arrow x1={0} y1={108} x2={0} y2={46} color={heat} />
          <Label x={15} y={79} anchor="start">
            10 J
          </Label>
          <rect x={-capacity * 3.5} y={119} width={capacity * 7} height={64} fill={c.primary} opacity=".25" />
          <Line d={`M${-capacity * 3.5} 100v83h${capacity * 7}v-83m0 18q45 18 0 40`} width={4} />
          <Label x={0} y={219}>
            {10 / capacity} K cooler
          </Label>
        </g>
      ))}
    </>
  );
}

function Cooling() {
  const gap = (t) => 20 * Math.exp(-t);
  return (
    <Plot
      xt={[0, 1, 2, 3, 4]}
      yt={[0, 5, 10, 15, 20]}
      xTitle="Time constants elapsed"
      yTitle="Gap to equilibrium (K)"
      lines={[[curve(0, 4, gap), heat]]}
    >
      {(x, y) => [0, 1, 2].map((t) => <Dot key={t} x={x(t)} y={y(gap(t))} color={heat} />)}
    </Plot>
  );
}

function Rate() {
  return (
    <>
      <Label x={77} y={50}>
        12 W net
      </Label>
      <Arrow x1={16} y1={84} x2={144} y2={84} color={heat} width={5} head={15} />
      <Box x={147} y={27} w={224} h={114} color={heat}>
        4,000 J/K
      </Box>
      <Label x={200} y={185}>
        Initial warming · 0.003 K/s
      </Label>
    </>
  );
}

function Heater() {
  return (
    <>
      <Plot
        xt={[0, 6, 12, 18, 24, 30]}
        yt={[8, 10, 12, 14, 16]}
        yTitle="Temperature (°C)"
        xTitle="Time (min)"
        lines={[
          [
            [
              [0, 12],
              [6, 10],
              [24, 14],
              [30, 12],
            ],
            heat,
          ],
          ...[10, 14].map((t) => [
            [
              [0, t],
              [30, t],
            ],
            c.axis,
            '4 4',
          ]),
        ]}
      >
        {(x, y) => [6, 24].map((t, i) => <Dot key={t} x={x(t)} y={y(i ? 14 : 10)} color={heat} />)}
      </Plot>
      <Box x={122.8} y={258} w={182.4} h={41} color={c.accent}>
        12 W for 18 min
      </Box>
      <Label x={90} y={284}>
        Off
      </Label>
      <Label x={337} y={284}>
        Off
      </Label>
    </>
  );
}

export default {
  'earth-view': [350, EarthView],
  'thermal-control-introduction': [316, Paths],
  'safe-band': [201, Band],
  'plate-absorption': [237, Absorption],
  'fourth-power': [334, Radiation],
  'one-node': [173, Node],
  'heat-cross': [
    290,
    () => <Radiation cross temperature={equilibriumTemperature({ absorbedW: 60, emissivity: 0.8, radiatingAreaM2: 0.2 })} />,
  ],
  'blanket-cut': [257, Insulation],
  'radiator-net': [239, Net],
  'mug-pot': [240, Vessels],
  'cool-curve': [251, Cooling],
  'heat-rate': [205, Rate],
  'heater-band': [319, Heater],
};
