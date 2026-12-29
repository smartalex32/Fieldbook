import React from 'react';
import { Arrow, c, Camera, Label, Line } from './parts.jsx';
import { Box, curve, Dot, Key, Plot } from './plots.jsx';
import { AimTriangle } from './lake.jsx';
import { pointingOffset } from '../labs/mission.js';
import { minimumSlewTime, pdGains } from '../labs/models.js';
import { gyroError } from '../labs/experiments.js';

function Opposed({ values = false }) {
  return (
    <>
      <g transform="translate(200 112)">
        <Box x={-91} y={-65} w={182} h={130} />
        <circle r="46" fill={c.primary} fillOpacity=".12" stroke={c.primary} strokeWidth="2" />
        <circle r="9" fill={c.primary} />
        <Line d="M-39 0H39M0 -39V39" color={c.primary} />
        <Line d="M-51 0A51 51 0 0 1 51 0" color={c.primary} width={4} />
        <Arrow x1={51} y1={0} x2={48} y2={18} head={15} color={c.primary} width={4} />
        <Line d="M106 12A106 106 0 0 0 -106 12" color={c.accent} width={4} />
        <Arrow x1={-106} y1={12} x2={-103} y2={35} head={16} color={c.accent} width={4} />
      </g>
      <Key y={211} color={c.accent}>
        {values ? 'Body · +0.4 N·m·s' : 'Body turns towards target'}
      </Key>
      <Key y={243}>{values ? 'Wheel · −0.4 N·m·s' : 'Wheel turns the other way'}</Key>
    </>
  );
}

function Feedback() {
  return (
    <>
      <Opposed />
      <Label x={18} y={287} anchor="start">
        Measured 29°
      </Label>
      <Arrow x1={151} y1={281} x2={250} y2={281} />
      <Label x={201} y={303}>
        +1°
      </Label>
      <Label x={382} y={287} anchor="end">
        Target 30°
      </Label>
    </>
  );
}

function Roll() {
  return (
    <>
      {[0, 90].map((angle, i) => (
        <g key={i} transform={`translate(${102 + i * 196} 111)`}>
          <Box x={-79} y={-78} w={158} h={156} color={c.secondary} />
          <path d="M-78 -77H6Q-34 -46 18 -15T14 35L-6 77H-78Z" fill={c.primary} opacity=".32" />
          <g transform={`rotate(${angle})`}>
            <Line d="M-59 -38H59V38H-59Z" color={c.ink} width={2} />
            <Line d="M-59 -38H59" color={c.accent} width={6} />
            <Arrow x1={0} y1={0} x2={0} y2={-31} color={c.accent} />
          </g>
          <Dot x={0} y={0} />
          <Label x={0} y={220 - 111}>
            {angle}° roll
          </Label>
        </g>
      ))}
    </>
  );
}

function Jitter() {
  return (
    <>
      <Box x={52} y={28} w={296} h={178} color={c.primary} />
      <Line d="M200 28V206" dash="4 4" />
      <Line d="M176.3 117H223.7" width={9} color={c.accent} />
      <Dot x={176.3} y={117} color={c.accent} />
      <Dot x={223.7} y={117} color={c.accent} />
      <Label x={200} y={86} halo={c.plot}>
        9.60 m
      </Label>
      <Arrow x1={52} x2={348} y1={224} y2={224} doubleEnded />
      <Label x={200} y={254}>
        One pixel · 60 m
      </Label>
    </>
  );
}

function Stop() {
  return (
    <Plot
      xt={[0, 5, 10, 15, 20]}
      yt={[-0.05, 0, 0.05]}
      xTitle="Time (s)"
      yTitle="Torque (N·m)"
      lines={[
        [
          [
            [0, 0.05],
            [10, 0.05],
            [10, -0.05],
            [20, -0.05],
            [20, 0],
          ],
        ],
      ]}
    >
      {(x, y) => (
        <>
          <Box x={x(0)} y={y(0.05)} w={152} h={67.5} color={c.primary}>
            Speed up
          </Box>
          <Box x={x(10)} y={y(0)} w={152} h={67.5} color={c.accent}>
            Brake
          </Box>
        </>
      )}
    </Plot>
  );
}

function Response() {
  const angle = t => (t < 10 ? 16.5 * (1 - Math.cos((Math.PI * t) / 10)) : 30 + 3 * Math.exp(-((t - 10) ** 2) / 30));
  return (
    <>
      <Plot
        xt={[0, 5, 10, 15, 20, 25]}
        yt={[0, 10, 20, 30, 40]}
        yTitle="Angle (degrees)"
        xTitle="Time (s)"
        lines={[
          [curve(0, 25, angle)],
          [
            [
              [0, 30],
              [25, 30],
            ],
            c.ink,
            '6 4',
          ],
        ]}
      >
        {(x, y) => <Dot x={x(10)} y={y(33)} />}
      </Plot>
      <Key y={271}>Peak 33°</Key>
      <Key x={189} y={271} color={c.ink} dash="6 4">
        Target 30°
      </Key>
    </>
  );
}

function SlewTime() {
  const { timeS, peakRate } = minimumSlewTime({ inertia: 15, angleRad: Math.PI / 6, maxTorque: 0.05 });
  return (
    <Plot
      xt={[0, 5, 10, 15, 20, 25.1]}
      yt={[0, 10, 20, 30, 40, 50]}
      yTitle="Turning rate (milliradians/s)"
      xTitle="Time (s)"
      lines={[
        [
          [
            [0, 0],
            [timeS / 2, peakRate * 1000],
            [timeS, 0],
          ],
        ],
      ]}
    >
      {(x, y) => <path d={`M62 184L${x(timeS / 2)} ${y(peakRate * 1000)}L${x(timeS)} 184Z`} fill={c.primary} opacity=".2" />}
    </Plot>
  );
}

function Gains() {
  const { kp, kd } = pdGains({ inertia: 15, naturalFrequency: 0.16, dampingRatio: 0.7 });
  return (
    <>
      <Plot
        xt={[0, 10, 20, 30, 40, 50, 60]}
        yt={[-0.3, -0.15, 0, 0.15, 0.3]}
        yTitle="Requested torque (N·m)"
        xTitle="Rate (milliradians/s)"
        lines={[[curve(0, 60, () => (kp * Math.PI) / 6)], [curve(0, 60, t => (-kd * t) / 1000), c.accent, '6 4']]}
      />
      <Key y={272}>30° error</Key>
      <Key x={190} y={272} color={c.accent} dash="6 4">
        Braking term
      </Key>
    </>
  );
}

function Offset() {
  return (
    <>
      {[0, 1].map(i => (
        <g key={i} transform={`translate(0 ${i * 134})`}>
          <Box x={126} y={20} w={149} h={110} />
          <Dot x={200} y={75} />
          <Arrow x1={22} x2={126} y1={75 - 39 * i} y2={75 - 39 * i} head={15} color={c.accent} width={4} />
          <Line d={`M126 ${75 - 39 * i}H274`} dash="4 3" />
          {i === 1 && (
            <>
              <Line d="M200 36V70" color={c.primary} />
              <Label x={211} y={60} anchor="start">
                0.08 m
              </Label>
            </>
          )}
          <Label x={334} y={80}>
            {i ? 'Turns' : 'No turn'}
          </Label>
        </g>
      ))}
    </>
  );
}

function Ramp({ limit = false }) {
  const end = limit ? 7500 : 5739;
  return (
    <>
      <Plot
        xt={limit ? [0, 2500, 5000, end] : [0, 2000, 4000, end]}
        yt={[0, 0.05, 0.1, 0.15]}
        xTitle="Time (s)"
        yTitle="Momentum (N·m·s)"
        lines={[
          [
            [
              [0, 0],
              [end, end * 2e-5],
            ],
          ],
          [
            limit
              ? [
                  [0, 0.15],
                  [end, 0.15],
                ]
              : [
                  [0, 0],
                  [end / 2, end * 1e-5],
                  [end, 0],
                ],
            c.accent,
            '6 4',
          ],
        ]}
      >
        {(x, y) => <Dot x={x(end)} y={y(end * 2e-5)} />}
      </Plot>
      <Key y={272}>Steady push</Key>
      <Key x={181} y={272} color={c.accent} dash="6 4">
        {limit ? 'Wheel limit' : 'Reverses halfway'}
      </Key>
    </>
  );
}

function Stars() {
  return (
    <>
      {[
        [65, 35],
        [132, 54],
        [249, 29],
        [321, 58],
      ].map(([x, y]) => (
        <g key={x}>
          <Line d={`M${x} ${y}L196 142`} color={c.primary} dash="4 4" />
          <Line d={`M${x - 7} ${y}h14m-7 -7v14`} width={3} color={c.ink} />
        </g>
      ))}
      <Camera x={196} y={139} />
      <Label x={196} y={191}>
        Star camera fix
      </Label>
      <Line d="M36 222H364" />
      {Array.from({ length: 13 }, (_, i) => (
        <Line key={i} d={`M${36 + (i * 328) / 12} 211v22`} color={i ? c.axis : c.primary} width={i ? 2 : 6} />
      ))}
      <Label x={202} y={265}>
        Gyro samples over time
      </Label>
    </>
  );
}

export function Drift({ gap = 10, bias = 0.002, camera = false }) {
  const error = gyroError(gap, bias);
  return (
    <>
      <Plot
        xt={[0, 5, 10, 15, 20]}
        yt={camera ? [0, 0.02, 0.04, 0.06, 0.08] : [0, 0.01, 0.02, 0.03, 0.04]}
        xTitle="Seconds since last fix"
        yTitle="Error (degrees)"
        lines={[
          [curve(0, 20, t => gyroError(t, bias))],
          [
            [
              [0, 0.006],
              [20, 0.006],
            ],
            c.accent,
            '6 4',
          ],
        ]}
      >
        {(x, y) => <Dot x={x(gap)} y={y(error)} />}
      </Plot>
      <Key y={274} color={c.accent} dash="6 4">
        0.006° allowance
      </Key>
      {camera && (
        <>
          <g transform={`rotate(${error * 750} 122 394)`}>
            <Line d="M122 394V309" color={c.primary} width={3} />
          </g>
          <Line d="M122 394V309" dash="5 4" color={c.ink} width={2} />
          <Camera x={122} y={419} />
          <Label x={104} y={325} anchor="end">True</Label>
          <Label x={248} y={326} fill={c.primary}>Estimated</Label>
          <Label x={380} y={381} anchor="end">
            Angle ×750
          </Label>
        </>
      )}
    </>
  );
}

export default {
  'attitude-control-introduction': [276, () => <AimTriangle angleDeg={0.006} offset={pointingOffset(0.006)} />],
  'aim-loop': [320, Feedback],
  'camera-roll': [240, Roll],
  'jitter-track': [273, Jitter],
  'turn-stop': [253, Stop],
  'response-mark': [290, Response],
  'slew-triangle': [251, SlewTime],
  'brake-gain': [292, Gains],
  'offset-force': [284, Offset],
  'momentum-ramp': [292, Ramp],
  'attitude-sensors': [285, Stars],
  'gyro-ramp': [294, Drift],
  'wheel-body': [263, () => <Opposed values />],
  'wheel-limit': [292, () => <Ramp limit />],
};
