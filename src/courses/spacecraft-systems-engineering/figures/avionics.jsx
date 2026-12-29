import React from 'react';
import { Arrow, Board, Camera, c, Label, Line } from './parts.jsx';
import { Bars, Box, curve, Dot, Plot } from './plots.jsx';
import { linkMargin } from '../labs/experiments.js';

function Stored() {
  return (
    <>
      <Camera x={61} y={48} />
      <Arrow x1={106} x2={203} y1={48} y2={48} />
      <Box x={206} y={27} w={161} h={42} color={c.primary}>
        Recorder
      </Box>
      <g transform="translate(0 86)">
        <Plot
          xt={[0, 6, 12, 18, 24]}
          yt={[0, 3600, 7200]}
          xTitle="Elapsed time (min)"
          yTitle="Data waiting (Mbit)"
          lines={[
            [
              [
                [0, 0],
                [6, 7200],
                [18, 7200],
                [19 + 1 / 3, 0],
                [24, 0],
              ],
            ],
          ]}
        />
      </g>
    </>
  );
}

function Priority() {
  return (
    <>
      <Label x={18} y={26} anchor="start">
        Image bits after one second
      </Label>
      {Array.from({ length: 20 }, (_, i) => (
        <rect key={i} x={18 + 18.4 * i} y={50} width={15} height={43} fill={i ? c.primary : c.secondary} opacity={i ? 0.68 : 1} />
      ))}
      <Line d="M25 98v19" />
      <Label x={18} y={143} anchor="start">
        1 Mbit sent
      </Label>
      <Label x={380} y={143} anchor="end">
        19 Mbit waiting
      </Label>
      <Line d="M64 181H146V160H174V181H328" width={3} color={c.primary} />
      <Arrow x1={328} y1={181} x2={364} y2={181} />
      <Label x={200} y={216}>
        Separate command path
      </Label>
    </>
  );
}

function Memory() {
  return (
    <>
      <Box x={15} y={17} w={370} h={216} />
      <Board x={63} y={50} />
      <Label x={94} y={123}>
        Processor
      </Label>
      <Arrow x1={134} y1={70} x2={230} y2={70} doubleEnded />
      {[0, 1, 2].map((i) => (
        <Box key={i} x={236 + 37 * i} y={43} w={27} h={53} color={c.primary} />
      ))}
      <Label x={286} y={123}>
        Working memory
      </Label>
      <Box x={43} y={151} w={314} h={59} color={c.primary}>
        Recorder · 900 MB image
      </Box>
    </>
  );
}

function Traffic() {
  return (
    <>
      <Bars
        max={20}
        rows={[
          ['Slow path', 1, '1 Mbit/s'],
          ['Camera output', 20, '20 Mbit/s'],
        ]}
      />
      <Camera x={66} y={171} />
      <Arrow x1={115} y1={174} x2={235} y2={174} width={6} head={15} />
      <Box x={239} y={151} w={141} h={44} color={c.primary}>
        Recorder
      </Box>
    </>
  );
}

function Window() {
  return (
    <>
      <Box x={42} y={56} w={104} h={51} color={c.secondary}>
        Allowed
      </Box>
      <Line d="M42 107H354" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <Line d={`M${42 + i * 104} 107v9`} />
          <Label x={42 + 104 * i} y={139}>
            12:0{i}
          </Label>
        </g>
      ))}
      <Line d="M354 48V107" color={c.danger} width={3} />
      <Label x={379} y={31} anchor="end">
        Restart
      </Label>
      <Arrow x1={146} y1={164} x2={354} y2={164} doubleEnded color={c.danger} />
      <Label x={250} y={194}>
        2 minutes late
      </Label>
    </>
  );
}

function Restart() {
  return (
    <>
      <Label x={17} y={28} anchor="start">
        Clock after restart
      </Label>
      <Box x={18} y={48} w={171} h={48} color={c.axis}>
        Unknown
      </Box>
      <Box x={189} y={48} w={193} h={48} color={c.secondary}>
        Valid
      </Box>
      <Line d="M189 36V207" dash="5 5" />
      <Label x={17} y={142} anchor="start">
        Image job
      </Label>
      <Box x={18} y={159} w={171} h={48}>
        0 eligible
      </Box>
      <Box x={189} y={159} w={193} h={48} color={c.danger}>
        1 expired
      </Box>
      <Arrow x1={18} y1={233} x2={382} y2={233} />
      <Label x={200} y={260}>
        Time
      </Label>
    </>
  );
}

function Header() {
  return (
    <>
      <Line d="M18 49V39H324V49" />
      <Label x={171} y={26}>
        Primary header · 6 bytes
      </Label>
      {['Version + ID', 'Sequence', 'Length'].map((name, i) => (
        <g key={name}>
          <Box x={18 + 102 * i} y={61} w={102} h={45} color={c.primary}>
            {name}
          </Box>
          <Label x={69 + i * 102} y={135}>
            16 bits
          </Label>
        </g>
      ))}
      <Line d="M324 61H386M324 106H386" color={c.primary} dash="4 4" />
      <Line d="M353 85V164H278" />
      <Label x={269} y={170} anchor="end">
        Packet data begins
      </Label>
    </>
  );
}

function Missing() {
  return (
    <>
      {[41, 42, 43, 44].map((n, i) => (
        <g key={n} transform={`translate(${16 + i * 94} 0)`}>
          <Label x={43} y={30}>
            {n}
          </Label>
          <Box x={0} y={49} w={84} h={59} color={n === 43 ? c.danger : c.primary} dash={n === 43 ? '4 4' : undefined}>
            {n === 43 ? '?' : 'Data'}
          </Box>
        </g>
      ))}
      <Line d="M247 110v25H185" />
      <Label x={178} y={141} anchor="end">
        One gap
      </Label>
    </>
  );
}

function Spread() {
  return (
    <>
      <path d="M40 180L272 31A276 276 0 0 1 315 156Z" fill={c.primary} opacity=".1" />
      <Line d="M40 180L272 31M40 180L315 156" dash="4 4" />
      <Dot x={40} y={180} />
      {[0.5, 1].map((f) => (
        <g key={f} transform={`translate(40 180) scale(${f})`}>
          <Line d="M232 -149A276 276 0 0 1 275 -24" width={4 / f} color={c.primary} />
        </g>
      ))}
      <Label x={123} y={77}>
        1,000 km
      </Label>
      <Label x={308} y={192}>
        2,000 km
      </Label>
      <Box x={93} y={238} w={28} h={28} color={c.primary} />
      <Box x={277} y={224} w={56} h={56} color={c.primary} />
      <Line d="M305 224v56M277 252h56" color={c.primary} />
      <Label x={107} y={308}>
        Area ×1
      </Label>
      <Label x={305} y={308}>
        Area ×4
      </Label>
    </>
  );
}

function Ledger() {
  const terms = [
    ['Transmitted EIRP', 20],
    ['Path loss', -176.74],
    ['Other losses', -2],
    ['Receiver G/T', 16],
    ['Boltzmann term', 228.6],
  ];
  return (
    <>
      <Label x={12} y={25} anchor="start">
        Link term
      </Label>
      <Label x={264} y={25} anchor="end">
        Change
      </Label>
      <Label x={386} y={25} anchor="end">
        Total
      </Label>
      {terms.map(([name, value], i) => {
        const total = terms.slice(0, i + 1).reduce((sum, [, term]) => sum + term, 0);
        return (
          <g key={name} transform={`translate(0 ${66 + i * 43})`}>
            <Line d="M12 -25H386" color={c.grid} />
            <Label x={12} y={0} anchor="start">
              {name}
            </Label>
            <Label x={264} y={0} anchor="end" fill={value > 0 ? c.primary : c.accent}>
              {value > 0 ? '+' : '−'}
              {Math.abs(value).toFixed(2)}
            </Label>
            <Label x={386} y={0} anchor="end">
              {total.toFixed(2).replace('-', '−')}
            </Label>
          </g>
        );
      })}
      <Label x={200} y={282}>
        Carrier to noise density · 85.86 dB-Hz
      </Label>
    </>
  );
}

export function Margin({ rate = 100, graph = false }) {
  if (!graph)
    return (
      <>
        <Bars
          max={6}
          limit={4}
          rows={[
            ['Available per bit', 5.86, '5.86 dB'],
            ['Required', 4, '4 dB', c.axis],
          ]}
        />
        <Arrow x1={261.3} y1={137} x2={375.4} y2={137} doubleEnded color={c.secondary} />
        <Label x={375} y={166} anchor="end">
          1.86 dB spare
        </Label>
      </>
    );
  return (
    <Plot
      xt={[25, 50, 100, 150, 200]}
      yt={[-2, 0, 2, 4, 6, 8]}
      yTitle="Margin (dB)"
      xTitle="Bit rate (Mbit/s)"
      lines={[
        [curve(25, 200, linkMargin)],
        [
          [
            [25, 0],
            [200, 0],
          ],
          c.ink,
          '5 4',
        ],
      ]}
    >
      {(x, y) => <Dot x={x(rate)} y={y(linkMargin(rate))} color={linkMargin(rate) < 0 ? c.danger : c.primary} />}
    </Plot>
  );
}

export default {
  'link-ledger': [302, Ledger],
  'stored-pass': [338, Stored],
  'critical-path': [236, Priority],
  'memory-map': [250, Memory],
  'flight-computers-and-buses': [222, Traffic],
  'command-window': [214, Window],
  'reboot-state': [279, Restart],
  'telemetry-telecommand-and-storage': [192, Header],
  'missing-record': [163, Missing],
  'radio-spread': [328, Spread],
  'link-waterfall': [186, Margin],
};
