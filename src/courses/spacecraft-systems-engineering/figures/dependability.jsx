import React from 'react';
import { Arrow, Battery, Board, c, Label, Line } from './parts.jsx';
import { Bars, Box, Dot, Key, Plot } from './plots.jsx';
import { lowRuns } from '../labs/experiments.js';

function Radio() {
  return (
    <>
      <Battery x={22} y={95} fraction={0.8} />
      <Line d="M73 107H109" color={c.accent} width={3} />
      <Line d="M115 98l18 18m0 -18l-18 18" color={c.danger} width={4} />
      <Line d="M140 107H186V52H253M186 107V163H253" dash="5 5" />
      {[32, 143].map((y, i) => (
        <g key={i}>
          <Board x={253} y={y} color={c.axis} />
          <Line d={`M317 ${y + 19}h26v-18l-9 -12m9 12l9 -12`} />
          <Label x={285} y={y + 67}>
            Radio {i + 1} off
          </Label>
        </g>
      ))}
      <Label x={93} y={148}>
        Supply lost
      </Label>
    </>
  );
}

function Fade() {
  return (
    <>
      <Plot
        xt={[0, 1, 2, 3, 4, 5]}
        yt={[85, 90, 95, 100, 105]}
        yTitle="Power (W)"
        xTitle="Years in service"
        lines={[
          [
            [
              [0, 100],
              [5, 90],
            ],
            c.accent,
          ],
          [
            [
              [0, 95],
              [5, 95],
            ],
            c.ink,
            '5 4',
          ],
        ]}
      />
      <Key y={272} color={c.accent}>
        Available
      </Key>
      <Key x={192} y={272} color={c.ink} dash="5 4">
        Demand
      </Key>
    </>
  );
}

function Parallel({ shared = false }) {
  const left = shared ? 154 : 80;
  return (
    <>
      <Line d={`M16 111H${left}V49H313V173H${left}V111M313 111H363`} color={c.primary} width={3} />
      <Arrow x1={356} x2={386} y1={111} y2={111} />
      {shared && (
        <>
          <rect x="32" y="94" width="82" height="32" fill={c.plot} />
          <Line d="M32 111H114" color={c.accent} width={4} />
          <Dot x={32} y={111} color={c.accent} />
          <Dot x={114} y={111} color={c.accent} />
          <Label x={73} y={88}>
            Switch
          </Label>
          <Label x={73} y={145}>
            0.95
          </Label>
        </>
      )}
      {[49, 173].map((y, i) => (
        <g key={i}>
          <rect x={left + 14} y={y - 22} width={299 - left} height={44} fill={c.plot} />
          <Box x={left + 14} y={y - 22} w={299 - left} h={44} color={c.primary}>
            Unit {i + 1} · 0.90
          </Box>
        </g>
      ))}
      <Label x={200} y={234}>
        {shared ? 'Switch and either unit · 0.9405' : 'At least one works · 0.99'}
      </Label>
    </>
  );
}

function Dose() {
  return (
    <>
      <Plot
        xt={[0, 1, 2, 3, 4, 5]}
        yt={[0, 5, 10, 15, 20, 25]}
        yTitle="Silicon dose (krad)"
        xTitle="Years of exposure"
        lines={[
          [
            [
              [0, 0],
              [1, 0],
              [1, 1],
              [2, 1],
              [2, 4],
              [3, 4],
              [3, 5],
              [4, 5],
              [4, 8],
              [5, 8],
              [5, 10],
            ],
          ],
          [
            [
              [0, 25],
              [5, 25],
            ],
            c.ink,
            '5 4',
          ],
        ]}
      />
      <Key y={271}>Expected</Key>
      <Key x={187} y={271} color={c.ink} dash="5 4">
        Test level
      </Key>
    </>
  );
}

function Upset() {
  return (
    <>
      <Line d="M28 63H182L191 20L202 63H372" width={3} color={c.danger} />
      <Label x={267} y={37}>
        Particle
      </Label>
      <Arrow x1={191} y1={74} x2={191} y2={112} color={c.danger} />
      {['010', '000'].map((bits, i) => (
        <g key={bits} transform={`translate(${109 + 185 * i} 0)`}>
          {[...bits].map((bit, j) => (
            <Box key={j} x={-72 + 49 * j} y={119} w={44} h={48} color={j === 1 ? c.danger : c.primary}>
              {bit}
            </Box>
          ))}
          <Label x={0} y={202}>
            {i ? 'After' : 'Before'}
          </Label>
        </g>
      ))}
      <Arrow x1={186} y1={143} x2={215} y2={143} />
    </>
  );
}

function Fault() {
  return (
    <>
      <Battery x={22} y={93} fraction={1} />
      <Line d="M73 105H180M180 105V51H239M180 105V166H239" width={3} color={c.accent} />
      <Dot x={91} y={105} />
      <Dot x={143} y={105} />
      <Label x={115} y={83}>
        Switch
      </Label>
      <Box x={240} y={27} w={139} h={48} color={c.primary}>
        Sensor
      </Box>
      <Box x={240} y={142} w={139} h={48} color={c.accent}>
        Load
      </Box>
      <Label x={309} y={100}>
        Reading low
      </Label>
      <Label x={309} y={218}>
        Drawing more?
      </Label>
    </>
  );
}

export function Samples({ samples = ['low', 'low', 'low'], compare = false }) {
  const runs = lowRuns(samples);
  return (
    <>
      {[0, 1, 2].map(i => (
        <g key={i} transform={`translate(${78 + 122 * i} 0)`}>
          <Label x={0} y={25}>
            {i} s
          </Label>
          <Box x={-51} y={46} w={102} h={44} color={samples[i] === 'low' ? c.accent : c.secondary}>
            {samples[i] === 'low' ? 'Low' : 'Normal'}
          </Box>
          <rect x={-28} y={209 - 33 * runs[i]} width="56" height={33 * runs[i]} fill={c.primary} opacity=".62" />
          <Label x={0} y={237}>
            {runs[i]}
          </Label>
        </g>
      ))}
      <Line d="M22 209H378" />
      <Line d="M22 110H378" dash="6 4" color={c.ink} />
      <Label x={200} y={267}>
        Consecutive low readings
      </Label>
      {compare && (
        <Label x={200} y={304}>
          Low, normal, normal gives 1, 0, 0
        </Label>
      )}
    </>
  );
}

function Late() {
  return (
    <>
      <Bars
        max={104}
        limit={100}
        rows={[
          ['Available', 100, '100 Wh', c.secondary],
          ['Science', 95, '95 Wh', c.accent],
          ['Science and shutdown', 103, '103 Wh', c.accent],
        ]}
      />
      <Label x={200} y={201}>
        5 Wh left · 8 Wh needed
      </Label>
    </>
  );
}

function Last() {
  return (
    <>
      <Arrow x1={22} y1={92} x2={382} y2={92} />
      {['Last image', 'Disposal check', 'Shutdown'].map((label, i) => (
        <g key={label}>
          <Label x={69 + 132 * i} y={53}>
            {label}
          </Label>
          <Dot x={69 + 132 * i} y={92} />
          <Line d={`M${69 + 132 * i} 98V145`} dash="4 4" />
        </g>
      ))}
      <Line d="M24 145H333" width={9} color={c.primary} />
      <Label x={179} y={181}>
        Radio contact until confirmation
      </Label>
    </>
  );
}

export default {
  'shared-radio': [233, Radio],
  'age-margin': [292, Fade],
  'reliability-and-redundancy': [255, Parallel],
  'shared-switch': [255, () => <Parallel shared />],
  'dose-meter': [292, Dose],
  'bit-event': [223, Upset],
  'fault-branch': [239, Fault],
  'persist-low': [324, () => <Samples compare />],
  'late-budget': [221, Late],
  'last-contact': [201, Last],
};
