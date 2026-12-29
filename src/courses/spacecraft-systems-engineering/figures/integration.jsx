import React from 'react';
import { cameraCurrent, cameraStart } from '../labs/experiments.js';
import { Arrow, Battery, c, Camera, Label, Line, Satellite } from './parts.jsx';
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
          yTitle="Start current (A)"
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
  return (
    <>
      {[0, 1].map(i => (
        <g key={i} transform={`translate(${104 + 192 * i} 0)`}>
          <Label x={0} y={29}>
            {i ? 'Flight unit' : 'Test unit'}
          </Label>
          <Camera x={0} y={83} />
          <Arrow x1={0} y1={116} x2={0} y2={151} />
          <Satellite x={0} y={185} scale={0.74} />
          {i === 0 && <Line d="M-83 152v71H83v-71Z" dash="6 4" />}
          <Label x={0} y={254}>
            {i ? 'Workmanship' : 'Design limits'}
          </Label>
        </g>
      ))}
    </>
  );
}

function Sweep() {
  const response = peak => curve(16, 30, t => 1 + 4 / (1 + ((t - peak) / 0.8) ** 2), 140);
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
      <rect x="21" y="51" width="197" height="166" rx="46" fill="none" stroke={c.axis} strokeWidth="4" />
      <Label x={120} y={31}>
        Vacuum chamber
      </Label>
      <Box x={208} y={101} w={20} h={69} color={c.primary} />
      <Camera x={103} y={130} />
      <Line d="M139 136H375" dash="6 4" />
      <Line d="M139 136L375 82" color={c.danger} width={3} />
      <Label x={316} y={63}>
        After · 0.010°
      </Label>
      <Label x={317} y={164}>
        Before
      </Label>
      <Label x={200} y={250}>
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
  'assembly-integration-and-verification': [275, Units],
  'sweep-peak': [294, Sweep],
  'alignment-shift': [272, Shift],
};
