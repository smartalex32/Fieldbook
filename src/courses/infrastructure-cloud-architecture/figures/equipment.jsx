import React from 'react';
import { Arrow, HaloLabel, svgColors as c } from '../../../components/lab/FigureKit.jsx';

// Tones: compute and request paths, data and storage, control and placement, shared dependencies and failures.
const compute = c.primary;
const data = c.secondary;
const control = c.violet;
const power = c.warning;
const fault = c.danger;
const neutral = c.axis;

function Label({ x, y, children, anchor = 'middle', tone = c.ink, size = 15, weight = 600, mono = false }) {
  return (
    <HaloLabel x={x} y={y} anchor={anchor} fill={tone} size={size} weight={weight} mono={mono}>
      {children}
    </HaloLabel>
  );
}

function Tag({ x = 8, y, tone = c.muted, anchor = 'start', children }) {
  return (
    <Label x={x} y={y} anchor={anchor} tone={tone} size={13} weight={650} mono>
      {children}
    </Label>
  );
}

function Box({ x, y, w, h = 44, lines = [], tone = compute, dash, strong = false, fill, size = 15 }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="6"
        fill={fill ?? tone}
        fillOpacity={fill ? 1 : strong ? 0.2 : 0.1}
        stroke={tone}
        strokeWidth={strong ? 2.2 : 1.6}
        strokeDasharray={dash}
      />
      {lines.map((line, index) => (
        <HaloLabel
          key={index}
          x={x + w / 2}
          y={y + h / 2 + 5.5 + (index - (lines.length - 1) / 2) * 18}
          fill={c.ink}
          size={index === 0 ? size : size - 1.5}
          weight={index === 0 ? 650 : 500}
          strokeWidth={0}
        >
          {line}
        </HaloLabel>
      ))}
    </g>
  );
}

function Wire({ d, tone = compute, width = 2, dash }) {
  return (
    <path
      d={d}
      fill="none"
      stroke={tone}
      strokeWidth={width}
      strokeDasharray={dash}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  );
}

function Head({ x, y, dir = 'down', tone = compute }) {
  const shapes = {
    down: `M${x - 5} ${y - 8}L${x} ${y}L${x + 5} ${y - 8}Z`,
    up: `M${x - 5} ${y + 8}L${x} ${y}L${x + 5} ${y + 8}Z`,
    right: `M${x - 8} ${y - 5}L${x} ${y}L${x - 8} ${y + 5}Z`,
    left: `M${x + 8} ${y - 5}L${x} ${y}L${x + 8} ${y + 5}Z`,
  };
  return <path d={shapes[dir]} fill={tone} />;
}

function Cross({ x, y, size = 7, tone = fault }) {
  return (
    <path
      d={`M${x - size} ${y - size}L${x + size} ${y + size}M${x + size} ${y - size}L${x - size} ${y + size}`}
      stroke={tone}
      strokeWidth="2.6"
      strokeLinecap="round"
    />
  );
}

function ServerBoard() {
  return (
    <>
      <Tag y={16}>SERVER MAINBOARD · schematic</Tag>
      <rect
        x="4"
        y="24"
        width="392"
        height="250"
        rx="10"
        fill={c.surfaceMuted}
        fillOpacity=".55"
        stroke={c.line}
        strokeWidth="1.5"
      />
      {/* CPU socket with cores */}
      <rect
        x="18"
        y="40"
        width="112"
        height="112"
        rx="6"
        fill={compute}
        fillOpacity=".12"
        stroke={compute}
        strokeWidth="2"
      />
      {Array.from({ length: 8 }, (_, index) => (
        <rect
          key={index}
          x={30 + (index % 4) * 23}
          y={54 + Math.floor(index / 4) * 23}
          width="17"
          height="17"
          rx="2"
          fill={compute}
          fillOpacity=".45"
        />
      ))}
      <Label x={74} y={124} weight={700}>
        CPU
      </Label>
      <Label x={74} y={142} size={13} weight={500} tone={c.muted}>
        8 cores
      </Label>
      {/* Memory */}
      {[0, 1, 2, 3].map((index) => (
        <g key={index}>
          <rect
            x={232 + index * 16}
            y="40"
            width="9"
            height="112"
            rx="2"
            fill={data}
            fillOpacity=".25"
            stroke={data}
            strokeWidth="1.4"
          />
          {[0, 1, 2, 3, 4].map((chip) => (
            <rect
              key={chip}
              x={233.5 + index * 16}
              y={48 + chip * 20}
              width="6"
              height="12"
              fill={data}
              fillOpacity=".6"
            />
          ))}
        </g>
      ))}
      <Label x={298} y={88} anchor="start" weight={700}>
        RAM
      </Label>
      <Label x={298} y={106} anchor="start" size={13} weight={500} tone={c.muted}>
        4 modules
      </Label>
      <Arrow x1={132} y1={100} x2={228} y2={100} color={data} width={3} doubleEnded />
      <Label x={180} y={92} size={13.5} tone={data}>
        memory bus
      </Label>
      {/* I/O */}
      <Arrow x1={74} y1={154} x2={74} y2={194} color={control} width={3} doubleEnded />
      <Label x={84} y={179} anchor="start" size={13.5} tone={control}>
        Data bus
      </Label>
      <Box x={12} y={196} w={124} h={46} lines={['I/O controller']} tone={control} size={14.5} />
      <rect x="182" y="202" width="88" height="34" rx="3" fill={c.surface} stroke={c.ink} strokeWidth="1.4" />
      {[0, 1, 2].map((index) => (
        <rect key={index} x={188 + index * 22} y="208" width="16" height="12" fill={c.muted} fillOpacity=".5" />
      ))}
      <Label x={226} y={232} size={13} weight={650}>
        Drive
      </Label>
      <Arrow x1={138} y1={219} x2={180} y2={219} color={control} width={2.4} doubleEnded />
      <rect x="304" y="196" width="66" height="46" rx="4" fill={c.surface} stroke={c.ink} strokeWidth="1.4" />
      <rect x="370" y="207" width="18" height="24" rx="2" fill={c.surfaceMuted} stroke={c.ink} strokeWidth="1.4" />
      <Label x={337} y={224} weight={700}>
        NIC
      </Label>
      <Wire d="M74 242V258H337V244" tone={control} width={2.4} />
      <Head x={337} y={244} dir="up" tone={control} />
      <Wire d="M226 199V132H207V104" tone={c.accent} width={3} />
      <Arrow x1={207} y1={104} x2={234} y2={104} color={c.accent} width={3} />
      <Arrow x1={232} y1={72} x2={120} y2={72} color={c.accent} width={3} />
      <Label x={238} y={179} anchor="start" tone={c.accent}>
        100 MB/s
      </Label>
      <Label x={200} y={295}>
        20 MB per tile · drive to memory to core
      </Label>
    </>
  );
}

function Rack({ x, y, label, feed }) {
  return (
    <g>
      <rect x={x} y={y} width="110" height="112" rx="4" fill={c.surface} stroke={c.ink} strokeWidth="1.6" />
      {[0, 1, 2, 3].map((unit) => (
        <g key={unit}>
          <rect
            x={x + 10}
            y={y + 10 + unit * 18}
            width="90"
            height="13"
            rx="2"
            fill={compute}
            fillOpacity=".18"
            stroke={compute}
            strokeWidth="1"
          />
          <circle cx={x + 92} cy={y + 16.5 + unit * 18} r="2" fill={compute} />
        </g>
      ))}
      <rect
        x={x + 10}
        y={y + 84}
        width="90"
        height="16"
        rx="2"
        fill={control}
        fillOpacity=".25"
        stroke={control}
        strokeWidth="1.2"
      />
      <HaloLabel x={x + 55} y={y + 97} size={13} weight={650} fill={c.ink} strokeWidth={0}>
        Switch
      </HaloLabel>
      <Label x={x + 55} y={y + 132}>
        {label}
      </Label>
      <Label x={x + 47} y={y - 14} anchor="end" size={13} tone={power} weight={600}>
        {feed}
      </Label>
    </g>
  );
}

function DataCentre() {
  return (
    <>
      <Tag y={16} tone={power}>
        POWER
      </Tag>
      <Wire d="M200 8V30" tone={power} width={2.4} />
      <Label x={192} y={20} anchor="end" size={13} tone={c.muted} weight={550}>
        from UPS and utility
      </Label>
      <rect
        x="102"
        y="26"
        width="196"
        height="54"
        rx="8"
        fill="none"
        stroke={fault}
        strokeWidth="1.6"
        strokeDasharray="5 3"
      />
      <Box x={115} y={32} w={170} h={42} lines={['Distribution panel']} tone={power} strong />
      <Label x={304} y={45} anchor="start" size={13} tone={fault} weight={650}>
        shared
      </Label>
      <Label x={304} y={62} anchor="start" size={13} tone={fault} weight={650}>
        by A and B
      </Label>
      <Cross x={281} y={51} size={11} />
      <Wire d="M200 80V96M95 96H305M95 96V142M305 96V142" tone={power} width={2.4} />
      <Head x={95} y={142} tone={power} />
      <Head x={305} y={142} tone={power} />
      <Rack x={40} y={150 - 4} label="Rack A" feed="feed A" />
      <Rack x={250} y={150 - 4} label="Rack B" feed="feed B" />
      <rect
        x="154"
        y="218"
        width="92"
        height="40"
        rx="6"
        fill={control}
        fillOpacity=".14"
        stroke={fault}
        strokeWidth="1.8"
        strokeDasharray="5 3"
      />
      <HaloLabel x={200} y={243} size={14} weight={650} fill={c.ink} strokeWidth={0}>
        Upstream
      </HaloLabel>
      <Wire d="M140 238H154M246 238H260" tone={control} width={2.4} />
      <Tag x={200} y={274} anchor="middle" tone={control}>
        NETWORK
      </Tag>
      <Label x={200} y={294} size={13} tone={fault} weight={650}>
        one shared uplink
      </Label>
    </>
  );
}

function VirtualMachine({ x, label }) {
  return (
    <g>
      <rect
        x={x}
        y="36"
        width="180"
        height="140"
        rx="8"
        fill={compute}
        fillOpacity=".06"
        stroke={compute}
        strokeWidth="1.8"
      />
      <Label x={x + 90} y={56} weight={700}>
        {label}
      </Label>
      <Box x={x + 12} y={66} w={156} h={30} lines={['Application']} tone={c.muted} size={14} />
      <Box x={x + 12} y={102} w={156} h={30} lines={['Guest kernel']} tone={compute} size={14} />
      {[0, 1].map((index) => (
        <rect
          key={index}
          x={x + 14 + index * 24}
          y="142"
          width="20"
          height="20"
          rx="3"
          fill={compute}
          fillOpacity=".4"
          stroke={compute}
        />
      ))}
      <Label x={x + 66} y={157} anchor="start" size={13} tone={c.muted} weight={550}>
        vCPU
      </Label>
      <rect x={x + 120} y="142" width="46" height="20" rx="3" fill={data} fillOpacity=".2" stroke={data} />
      <HaloLabel x={x + 143} y={157} size={12.5} weight={650} fill={c.ink} strokeWidth={0}>
        Link
      </HaloLabel>
    </g>
  );
}

function Virtualisation() {
  return (
    <>
      <Tag y={16} tone={compute}>
        ISOLATED GUESTS
      </Tag>
      <VirtualMachine x={10} label="VM A" />
      <VirtualMachine x={210} label="VM B" />
      <rect
        x="6"
        y="188"
        width="388"
        height="106"
        rx="8"
        fill="none"
        stroke={fault}
        strokeWidth="1.5"
        strokeDasharray="5 3"
      />

      <rect
        x="12"
        y="210"
        width="376"
        height="34"
        rx="5"
        fill={control}
        fillOpacity=".16"
        stroke={control}
        strokeWidth="1.8"
      />
      <Label x={120} y={232} weight={700}>
        Hypervisor
      </Label>
      <rect x="270" y="214" width="110" height="26" rx="4" fill={data} fillOpacity=".2" stroke={data} />
      <HaloLabel x={325} y={232} size={13.5} weight={650} fill={c.ink} strokeWidth={0}>
        virtual switch
      </HaloLabel>
      <Wire d="M153 162V182H300V214" tone={data} width={2} />
      <Wire d="M353 162V214" tone={data} width={2} />
      <rect x="12" y="250" width="376" height="38" rx="5" fill={c.surfaceMuted} stroke={c.ink} strokeWidth="1.4" />
      {Array.from({ length: 6 }, (_, index) => (
        <rect
          key={index}
          x={22 + index * 15}
          y="260"
          width="11"
          height="18"
          rx="1.5"
          fill={compute}
          fillOpacity=".45"
        />
      ))}
      <Label x={118} y={274} anchor="start" size={14}>
        Host CPU · RAM
      </Label>
      <rect x="300" y="256" width="80" height="26" rx="3" fill={c.surface} stroke={c.ink} />
      <HaloLabel x={340} y={274} size={13.5} weight={650} fill={c.ink} strokeWidth={0}>
        NIC
      </HaloLabel>
      <Wire d="M325 240V256M340 282V324" tone={data} width={2} />
      <Cross x={340} y={305} size={8} />
      <Label x={316} y={316} anchor="end">
        Shared uplink
      </Label>
    </>
  );
}

function StorageInterfaces() {
  const cols = [
    { x: 6, name: 'Block', unit: 'address → bytes', attach: '2048', tone: compute },
    { x: 138, name: 'File', unit: 'path → file', attach: '/obs/a.nc', tone: data },
    { x: 270, name: 'Object', unit: 'key → object', attach: 'v3/tile-17', tone: control },
  ];
  return (
    <>
      <Box x={110} y={6} w={180} h={34} lines={['Application']} tone={c.muted} />
      {cols.map(({ x }) => (
        <g key={x}>
          <Wire d={`M200 40V50H${x + 62}V62`} tone={c.muted} width={1.6} />
          <Head x={x + 62} y={66} tone={c.muted} />
        </g>
      ))}
      {cols.map(({ x, name, unit, attach, tone }) => (
        <g key={name}>
          <rect
            x={x}
            y="68"
            width="124"
            height="214"
            rx="8"
            fill={tone}
            fillOpacity=".06"
            stroke={tone}
            strokeWidth="1.6"
          />
          <Label x={x + 62} y={90} weight={700}>
            {name}
          </Label>
          <Label x={x + 62} y={108} size={13} tone={c.muted} weight={550}>
            {unit}
          </Label>
          <Label x={x + 62} y={272} size={12.5} mono tone={tone} weight={650}>
            {attach}
          </Label>
        </g>
      ))}
      {/* Block: numbered addresses, one selected. */}
      {Array.from({ length: 20 }, (_, index) => (
        <rect
          key={index}
          x={18 + (index % 5) * 20}
          y={124 + Math.floor(index / 5) * 20}
          width="16"
          height="16"
          rx="2"
          fill={compute}
          fillOpacity={index === 12 ? 0.75 : 0.15}
          stroke={compute}
          strokeWidth="1"
        />
      ))}
      <Label x={68} y={222} size={13} mono weight={650}>
        Block selected
      </Label>
      <Label x={68} y={244} size={12.5} tone={c.muted} weight={500}>
        fixed-size blocks
      </Label>
      {/* File: a directory tree. */}
      <Wire d="M156 130V202M156 152H170M156 202H170M180 162V186M180 174H192" tone={data} width={1.6} />
      <Label x={150} y={134} anchor="start" size={13} mono weight={650}>
        /
      </Label>
      <Label x={172} y={157} anchor="start" size={13} mono weight={650}>
        obs/
      </Label>
      <Label x={196} y={179} anchor="start" size={13} mono tone={data} weight={700}>
        a.nc
      </Label>
      <Label x={172} y={207} anchor="start" size={13} mono weight={650}>
        docs/
      </Label>
      <Label x={200} y={244} size={12.5} tone={c.muted} weight={500}>
        open, seek, rename
      </Label>
      {/* Object: a bucket of keyed objects with metadata. */}
      <path d="M286 126H378L370 214H294Z" fill={control} fillOpacity=".1" stroke={control} strokeWidth="1.6" />
      {[
        [302, 146],
        [330, 140],
        [354, 150],
        [312, 176],
        [344, 182],
      ].map(([ox, oy], index) => (
        <rect
          key={index}
          x={ox}
          y={oy}
          width="18"
          height="18"
          rx="3"
          fill={control}
          fillOpacity={index === 3 ? 0.7 : 0.25}
          stroke={control}
        />
      ))}
      <Label x={332} y={230} size={12.5} mono weight={650}>
        Key selected
      </Label>
      <Label x={332} y={248} size={12.5} tone={c.muted} weight={500}>
        + metadata
      </Label>
    </>
  );
}

export { ServerBoard, DataCentre, Virtualisation, StorageInterfaces };
