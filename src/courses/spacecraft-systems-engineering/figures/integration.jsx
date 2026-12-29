import React from 'react';
import { cameraCurrent, cameraStart } from '../labs/experiments.js';
import { Arrow, Battery, c, Camera, Label, Line } from './parts.jsx';
import { Bars, Box, curve, Dot, Key, Plot } from './plots.jsx';

function Join() {
  return (
    <>
      <g transform="translate(59 116) rotate(-90)">
        <Battery x={0} y={0} fraction={1} />
      </g>
      <Line d="M71 67V40H316V66M71 116V150H316V115" color={c.accent} width={3} />
      <Camera x={316} y={90} />
      <Arrow x1={144} y1={40} x2={249} y2={40} color={c.accent} width={3} head={13} />
      <Label x={196} y={26}>
        {cameraCurrent.toFixed(2)} A
      </Label>
      <Label x={71} y={186}>
        28 V supply
      </Label>
      <Label x={316} y={186}>
        50 W load
      </Label>
      <Line d="M201 32V163" dash="5 3" />
      {[40, 150].map((y) => (
        <Dot key={y} x={201} y={y} color={c.accent} />
      ))}
      <Label x={187} y={101} anchor="end">
        Connector
      </Label>
      <Arrow x1={248} y1={150} x2={144} y2={150} head={13} color={c.accent} width={3} />
      <Label x={197} y={187}>
        {cameraCurrent.toFixed(2)} A
      </Label>
    </>
  );
}

function Evidence() {
  return (
    <>
      <Battery x={61} y={28} fraction={1} />
      <Camera x={305} y={39} />
      <Label x={83} y={96}>
        1 · Supply
      </Label>
      <Label x={305} y={96}>
        2 · Camera
      </Label>
      <Line d="M83 109V127H305V109M195 127V154" />
      <g transform="translate(0 155)">
        <Plot
          xt={[0, 50, 100, 150, 200]}
          yt={[0, 1, 2, 3]}
          bottom={165}
          xTitle="Time (ms)"
          yTitle="3 · Current at switch-on (A)"
          lines={[[cameraStart(200), c.accent]]}
        />
      </g>
    </>
  );
}

function Pins() {
  return (
    <>
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${104 + i * 192} 110)`}>
          <Label x={0} y={-78}>
            {i ? 'Socket face' : 'Plug face'}
          </Label>
          <circle r="62" fill="none" stroke={c.axis} strokeWidth="3" />
          <Line d="M-9 -60v12H9v-12" />
          {[1, 2].map((n) => {
            const x = (n === 1 ? -26 : 26) * (i ? -1 : 1);
            return (
              <g key={n}>
                <circle cx={x} r="15" fill={i ? c.plot : c.surfaceMuted} stroke={n === 1 ? c.accent : c.primary} strokeWidth={i ? 4 : 2} />
                <Label x={x} y={6}>
                  {n}
                </Label>
              </g>
            );
          })}
        </g>
      ))}
      <Key y={213} color={c.accent}>
        1 · Supply
      </Key>
      <Key x={215} y={213}>
        2 · Return
      </Key>
    </>
  );
}

function Limits() {
  return (
    <>
      <Box x={74} y={52} w={252} h={29} color={c.secondary} />
      <Line d="M12 67H388" />
      {[24, 28, 32].map((v, i) => (
        <g key={v}>
          <Line d={`M${74 + 126 * i} 47v39`} />
          <Label x={74 + 126 * i} y={108}>
            {v} V
          </Label>
        </g>
      ))}
      <Label x={200} y={29}>
        Operating voltage
      </Label>
      <g transform="translate(0 135)">
        <Plot
          xt={[0, 50, 100, 150, 200]}
          yt={[0, 1, 2, 3]}
          bottom={159}
          xTitle="Time since start (ms)"
          yTitle="Start current at 28 V (A)"
          lines={[
            [cameraStart(200), c.accent],
            [
              [
                [0, 2.5],
                [100, 2.5],
              ],
              c.ink,
              '6 4',
            ],
          ]}
        >
          {(x, y) => <Dot x={x(100)} y={y(2.5)} color={c.ink} />}
        </Plot>
      </g>
    </>
  );
}

function Mark() {
  return (
    <Bars
      max={0.007}
      limit={0.006}
      rows={[
        ['Measured error', 0.005, '0.005°'],
        ['Allowed error', 0.006, '0.006°', c.axis],
      ]}
    />
  );
}

function Units() {
  const cases = [
    ['Qualification', 'Prototype', 2],
    ['Protoflight', 'Flight unit', 1],
    ['Acceptance', 'Flight unit', 1],
  ];
  return (
    <>
      <Label x={16} y={24} anchor="start">
        Random vibration per axis
      </Label>
      {cases.map(([name, unit, minutes], i) => (
        <g key={name} transform={`translate(0 ${62 + i * 87})`}>
          <Label x={16} y={0} anchor="start">
            {name}
          </Label>
          <Label x={16} y={24} anchor="start" size={15}>
            {unit}
          </Label>
          <Label x={155} y={0} anchor="start">
            {i === 2 ? 'Expected level' : 'Expected + 3 dB'}
          </Label>
          <Label x={382} y={0} anchor="end">
            {minutes} min
          </Label>
          <rect x={155} y={11} width={minutes * 112} height={14} fill={i === 2 ? c.secondary : c.primary} />
        </g>
      ))}
    </>
  );
}

function ThermalTests() {
  return (
    <>
      <Plot
        xt={[0, 1, 2, 3, 4]}
        yt={[-10, 0, 10, 20, 30]}
        yTitle="Operation in vacuum (°C)"
        xTitle="Time (hours)"
        bottom={145}
        lines={[
          [
            [
              [0, 10],
              [1, 30],
              [2, 30],
              [3, -10],
              [4, -10],
            ],
          ],
        ]}
      >
        {(x, y) => (
          <>
            <Dot x={x(1.5)} y={y(30)} />
            <Dot x={x(3.5)} y={y(-10)} />
            <Label x={x(1.5)} y={y(30) + 25}>
              Hot check
            </Label>
            <Label x={x(3.5)} y={y(-10) - 19}>
              Cold check
            </Label>
          </>
        )}
      </Plot>
      <g transform="translate(0 232)">
        <Plot
          xt={[0, 1, 2, 3, 4]}
          yt={[10, 15, 20, 25]}
          yTitle="Thermal balance (°C)"
          xTitle="Time (hours)"
          bottom={145}
          lines={[
            [
              [
                [0, 20],
                [4, 20],
              ],
              c.ink,
              '5 4',
            ],
          ]}
        >
          {(x, y) => [12, 16, 18, 18, 18].map((t, i) => <Dot key={i} x={x(i)} y={y(t)} />)}
        </Plot>
        <Key y={234} color={c.ink} dash="5 4">
          Prediction
        </Key>
        <Dot x={218} y={229} />
        <Label x={234} y={234} anchor="start">
          Measured
        </Label>
      </g>
    </>
  );
}

function Sweep() {
  const response = (peak) => curve(16, 30, (t) => 1 + 4 / (1 + ((t - peak) / 0.8) ** 2), 140);
  return (
    <>
      <Plot
        xt={[16, 19, 22, 25, 28, 30]}
        yt={[0, 2, 4, 6]}
        yTitle="Response ÷ input"
        xTitle="Frequency (Hz)"
        lines={[
          [response(22.4)],
          [response(21), c.accent, '6 4'],
          [
            [
              [25, 0],
              [25, 6],
            ],
            c.ink,
            '3 3',
          ],
        ]}
      >
        {(x, y) => (
          <>
            <Dot x={x(22.4)} y={y(5)} />
            <Dot x={x(21)} y={y(5)} color={c.accent} />
          </>
        )}
      </Plot>
      <Key y={272}>Before · 22.4 Hz</Key>
      <Key x={213} y={272} color={c.accent} dash="6 4">
        After · 21 Hz
      </Key>
    </>
  );
}

function Shift() {
  return (
    <>
      <Line d="M58 123H153M75 123V102M130 123V103" width={4} color={c.ink} />
      <Camera x={103} y={90} />
      <Line d="M139 96H375" dash="6 4" />
      <Line d="M139 96L375 42" color={c.danger} width={3} />
      <Label x={316} y={23}>
        After · 0.010°
      </Label>
      <Label x={317} y={124}>
        Before
      </Label>
      <Label x={200} y={178}>
        Angle enlarged · limit 0.006°
      </Label>
    </>
  );
}

export default {
  'plug-load': [207, Join],
  'join-evidence': [387, Evidence],
  'pin-match': [235, Pins],
  'inrush-envelope': [365, Limits],
  'verification-mark': [124, Mark],
  'assembly-integration-and-verification': [283, Units],
  'thermal-tests': [487, ThermalTests],
  'sweep-peak': [294, Sweep],
  'alignment-shift': [199, Shift],
};
