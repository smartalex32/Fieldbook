import React from 'react';
import { Arrow, Box, c, Cross, Device, Fields, Label, Region, Tag, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Bar, Bits, Limit, tone } from './parts.jsx';

function StationContract() {
  return <>
    <Region x={6} y={22} w={238} h={112} label="River node" tone={tone.cpu} />
    <Region x={300} y={22} w={94} h={112} label="Office" tone={tone.store} />
    <Wire d="M62 72H100M144 72H182" tone={c.axis} width={3} />
    <Wire d="M224 72H322" tone={c.axis} width={3} dash="5 6" />
    <Device kind="sensor" x={40} y={72} label="Sensor" tone={tone.signal} />
    <Device kind="chip" x={122} y={72} label="MCU" tone={tone.cpu} />
    <Device kind="database" x={204} y={72} label="Buffer" tone={tone.store} />
    <Device kind="gateway" x={347} y={72} label="Gateway" tone={tone.store} />
    <Label x={272} y={60} size={13} tone={c.muted}>link</Label>
    <path d="M40 146V164M204 146V164M347 146V164" stroke={c.axis} strokeWidth="1.5" />
    <Arrow x1={40} y1={158} x2={204} y2={158} color={tone.fault} width={2.6} />
    <Label x={122} y={180} tone={tone.fault}>saved within 2 ms</Label>
    <Arrow x1={204} y1={158} x2={347} y2={158} color={c.axis} dashed="5 4" />
    <Label x={278} y={180} tone={c.muted}>upload can wait</Label>
  </>;
}

function McuAndMpu() {
  const parts = [['CPU', tone.cpu], ['SRAM', tone.store], ['Flash', tone.store], ['Timer', tone.hardware], ['ADC', tone.hardware], ['Serial', tone.hardware]];
  return <>
    <Label x={98} y={16} weight={700}>MCU: one chip</Label>
    <rect x="14" y="28" width="168" height="142" rx="6" fill={c.surfaceMuted} stroke={c.ink} strokeWidth="2" />
    {[46, 82, 118, 154].map(y => <path key={y} d={`M6 ${y}H14M182 ${y}H190`} stroke={c.ink} strokeWidth="2.4" />)}
    {parts.map(([name, color], index) => <Bar key={name} x={24 + (index % 2) * 78} y={40 + Math.floor(index / 2) * 42} w={70} h={34} color={color} label={name} />)}
    <path d="M200 8V196" stroke={c.line} />
    <Label x={300} y={16} weight={700}>MPU: a chip plus helpers</Label>
    <Wire d="M282 75H316M282 111H316M238 140V152" tone={c.axis} width={3} />
    <rect x="212" y="46" width="70" height="94" rx="6" fill={c.surfaceMuted} stroke={c.ink} strokeWidth="2" />
    <Bar x={219} y={56} w={56} h={32} color={tone.cpu} label="CPU" />
    <Bar x={219} y={98} w={56} h={32} color={tone.store} label="MMU" />
    <Bar x={316} y={56} w={76} h={36} color={tone.store} label="RAM" />
    <Bar x={316} y={98} w={76} h={36} color={tone.store} label="Storage" />
    <Bar x={212} y={152} w={180} h={28} color={tone.wait} label="Power supplies" />
    <Label x={98} y={192} size={13} tone={c.muted}>few parts outside</Label>
  </>;
}

function SteadyBeatsFast() {
  const x = ms => 84 + ms * 92;
  return <>
    <Limit x={x(2)} top={26} bottom={134} label="limit 2 ms" />
    {[['Fast,', 'shared', 58], ['Slower,', 'steady', 106]].map(([a, b, y]) => <g key={a}>
      <Label x={8} y={y - 3} anchor="start" size={13}>{a}</Label><Label x={8} y={y + 13} anchor="start" size={13}>{b}</Label>
      <line x1={x(0)} x2={x(3.3)} y1={y} y2={y} stroke={c.grid} />
    </g>)}
    {[0.24, 0.28, 0.31, 0.34, 0.39].map(ms => <circle key={ms} cx={x(ms)} cy={58} r="5" fill={tone.cpu} fillOpacity=".7" />)}
    <circle cx={x(3)} cy={58} r="6" fill={tone.fault} />
    <Label x={x(0.31)} y={44} size={13} tone={tone.cpu}>usual</Label>
    <Label x={x(3)} y={44} size={13} tone={tone.fault}>rare, 3 ms</Label>
    {[1.16, 1.18, 1.2, 1.22, 1.24].map(ms => <circle key={ms} cx={x(ms)} cy={106} r="5" fill={tone.cpu} fillOpacity=".7" />)}
    <Label x={x(1.2)} y={92} size={13} tone={tone.cpu}>always about 1.2 ms</Label>
    <Axis x={x} y={134} ticks={[0, 1, 2, 3]} to={3.3} unit="time from trigger to saved (ms)" />
  </>;
}

function RegisterMask() {
  const x = 84;
  return <>
    {Array.from({ length: 8 }, (_, index) => <Label key={index} x={x + 17 + index * 34} y={18} size={13} mono tone={index === 4 ? tone.signal : c.muted}>{7 - index}</Label>)}
    {[['Register', '10100101', '0xA5', 26], ['Mask', '00001000', '0x08', 74], ['Result', '10101101', '0xAD', 134]].map(([name, bits, hex, y]) => <g key={name}>
      <Label x={8} y={y + 19} anchor="start" size={13.5}>{name}</Label>
      <Bits x={x} y={y} bits={bits} lit={[4]} color={name === 'Mask' ? c.axis : tone.store} />
      <Label x={376} y={y + 19} size={13} mono tone={c.muted}>{hex}</Label>
    </g>)}
    <Label x={8} y={70} anchor="start" size={13} mono tone={tone.signal}>OR</Label>
    <Arrow x1={237} y1={105} x2={237} y2={130} color={tone.signal} width={2.6} />
    <Label x={248} y={122} anchor="start" size={13} tone={tone.signal}>bit 3 becomes 1</Label>
    <Label x={104} y={122} anchor="start" size={13} tone={c.muted}>others stay</Label>
  </>;
}

function WriteOneToClear() {
  const panel = (x, title, after, note, good) => <g>
    <Label x={x + 88} y={16} weight={700}>{title}</Label>
    <Tag x={x} y={40}>before</Tag>
    <Bits x={x} y={46} bits="00001100" cell={22} />
    <Tag x={x} y={96} tone={tone.cpu}>software writes</Tag>
    <Bits x={x} y={102} bits="00000100" cell={22} color={tone.cpu} />
    <Arrow x1={x + 88} y1={134} x2={x + 88} y2={152} color={c.axis} />
    <Bits x={x} y={156} bits={after} cell={22} lit={good ? [5] : [4]} litColor={good ? tone.store : tone.fault} />
    <Label x={x + 88} y={204} size={13} tone={good ? c.ink : tone.fault}>{note}</Label>
  </g>;
  return <>
    {panel(8, 'Ordinary register', '00000100', 'copies the write: flag 3 lost', false)}
    {panel(216, 'Write-one-to-clear', '00001000', 'clears flag 2, keeps flag 3', true)}
    <path d="M200 8V206" stroke={c.line} />
  </>;
}

function AddressDecoder() {
  return <>
    <Device kind="chip" x={38} y={118} label="CPU" tone={tone.cpu} />
    <Label x={38} y={84} size={13} mono tone={tone.cpu}>store 4</Label>
    <Arrow x1={60} y1={118} x2={100} y2={118} color={tone.cpu} width={2.6} />
    <Box x={102} y={94} w={76} h={48} lines={['Address', 'decoder']} tone={tone.hardware} size={13} />
    <Arrow x1={178} y1={108} x2={214} y2={66} color={tone.cpu} />
    <Arrow x1={178} y1={128} x2={214} y2={170} color={tone.cpu} />
    <Region x={216} y={16} w={178} h={92} label="SRAM" tone={tone.store} dash={null} />
    <Label x={305} y={46} size={13} mono tone={c.muted}>0x2000 0010</Label>
    <Bar x={256} y={56} w={98} h={28} color={tone.store} label="now holds 4" />
    <Region x={216} y={128} w={178} h={104} label="FLAGS register" tone={tone.hardware} dash={null} />
    <Label x={305} y={156} size={13} mono tone={c.muted}>0x4000 0010</Label>
    <Bits x={228} y={164} bits="1100" cell={16} h={24} color={tone.hardware} />
    <Arrow x1={296} y1={176} x2={314} y2={176} color={c.axis} />
    <Bits x={318} y={164} bits="1000" cell={16} h={24} color={tone.hardware} />
    <Label x={305} y={208} size={13} tone={tone.signal}>4 is a one in bit 2,</Label>
    <Label x={305} y={224} size={13} tone={tone.signal}>so flag 2 clears</Label>
  </>;
}

function LostUpdate() {
  return <>
    {[['Main', 'program', 38], ['Interrupt', '', 94], ['Register', '', 150]].map(([a, b, y]) => <g key={a}>
      <Label x={8} y={b ? y - 3 : y + 5} anchor="start" size={13}>{a}</Label>
      {b && <Label x={8} y={y + 13} anchor="start" size={13}>{b}</Label>}
      <line x1="80" x2="394" y1={y} y2={y} stroke={c.grid} strokeWidth="2" />
    </g>)}
    <Bar x={84} y={22} w={82} h={32} color={tone.cpu} label="reads 0000" />
    <Bar x={186} y={78} w={92} h={32} color={tone.signal} label="sets bit 0" />
    <Bar x={300} y={22} w={90} h={32} color={tone.cpu} label="writes 1000" />
    <Arrow x1={125} y1={132} x2={125} y2={58} color={tone.cpu} />
    <Arrow x1={232} y1={112} x2={232} y2={132} color={tone.signal} />
    <Arrow x1={345} y1={56} x2={345} y2={132} color={tone.cpu} />
    <Bits x={93} y={134} bits="0000" cell={16} h={30} />
    <Bits x={200} y={134} bits="0001" cell={16} h={30} lit={[3]} />
    <Bits x={313} y={134} bits="1000" cell={16} h={30} lit={[3]} litColor={tone.fault} />
    <Label x={345} y={186} size={13} tone={tone.fault}>bit 0 lost</Label>
    <Label x={180} y={186} size={13} tone={c.muted}>It should end as 1001.</Label>
  </>;
}

function TwoSlots() {
  return <>
    <Tag y={16}>SLOT A · older record</Tag>
    <Fields x={8} y={24} w={384} h={36} items={[
      { label: 'calibration, version 7', size: 200, tone: tone.store }, { label: 'check', size: 70, tone: tone.store }, { label: 'complete', size: 90, tone: tone.store, strong: true },
    ]} />
    <Tag y={92}>SLOT B · being written</Tag>
    <Fields x={8} y={100} w={384} h={36} items={[
      { size: 200, tone: c.axis, dash: '4 3' }, { size: 70, tone: c.axis, dash: '4 3' }, { label: 'no mark', size: 90, tone: c.axis, dash: '4 3' },
    ]} />
    <Bar x={8} y={100} w={132} h={36} color={tone.store} label="version 8" />
    <path d="M152 92l-9 24h12l-8 26" fill="none" stroke={tone.fault} strokeWidth="3" strokeLinejoin="round" />
    <Label x={166} y={123} anchor="start" size={13} tone={tone.fault}>power cut</Label>
    <Arrow x1={200} y1={148} x2={200} y2={168} color={c.axis} />
    <Label x={200} y={188}>After restart: slot A is complete, so use it.</Label>
  </>;
}

function StartupCopy() {
  return <>
    <Label x={78} y={16} weight={700}>Flash</Label><Label x={78} y={32} size={13} tone={c.muted}>survives power-off</Label>
    <Label x={322} y={16} weight={700}>SRAM</Label><Label x={322} y={32} size={13} tone={c.muted}>starts with junk</Label>
    <Bar x={14} y={42} w={128} h={66} color={tone.store} label=".text instructions" />
    <Bar x={14} y={108} w={128} h={34} color={tone.store} label=".rodata constants" />
    <Bar x={14} y={142} w={128} h={40} color={tone.store} label=".data start values" strong />
    <Bar x={258} y={42} w={128} h={34} color={tone.cpu} label="stack" />
    <Arrow x1={322} y1={78} x2={322} y2={92} color={tone.cpu} />
    <rect x="258" y="76" width="128" height="32" fill="none" stroke={c.axis} strokeDasharray="4 3" />
    <Bar x={258} y={108} w={128} h={34} color={tone.store} label=".bss = 0 0 0 0" />
    <Bar x={258} y={142} w={128} h={40} color={tone.store} label=".data variables" strong />
    <Arrow x1={146} y1={162} x2={254} y2={162} color={tone.cpu} width={2.8} />
    <Label x={200} y={154} size={13} tone={tone.cpu}>1 · copy</Label>
    <Arrow x1={176} y1={125} x2={254} y2={125} color={tone.cpu} width={2.8} />
    <Label x={206} y={117} size={13} tone={tone.cpu}>2 · zeros</Label>
    <Label x={200} y={208} size={13} tone={tone.cpu}>3 · the reset handler starts main</Label>
  </>;
}

function StackBudget() {
  const kib = 12;
  const zoom = bytes => 8 + bytes * 372 / 5632;
  return <>
    <Tag y={16}>32 KiB OF SRAM</Tag>
    <Fields x={8} y={24} w={32 * kib} h={34} items={[
      { label: '3', size: 3, tone: tone.store }, { label: '.bss 20', size: 20, tone: tone.store }, { label: 'other 4', size: 4, tone: c.axis, textSize: 13 }, { label: 'stack 5', size: 5, tone: tone.cpu, strong: true },
    ]} />
    <Label x={26} y={76} size={13} tone={tone.store}>.data</Label>
    <path d={`M332 60L8 104H${zoom(5120)}L392 60Z`} fill={tone.cpu} fillOpacity=".08" />
    <Bar x={8} y={106} w={zoom(4096) - 8} h={36} color={tone.cpu} label="packet buffer 4096" />
    <Bar x={zoom(4096)} y={106} w={zoom(4864) - zoom(4096)} h={36} color={tone.cpu} label="768" />
    <Bar x={zoom(4864)} y={106} w={zoom(5632) - zoom(4864)} h={36} color={tone.signal} label="" />
    <Label x={zoom(5140)} y={129} anchor="start" size={13} halo="none">768</Label>
    <path d={`M${zoom(5120)} 98V150`} stroke={tone.fault} strokeWidth="2.2" strokeDasharray="6 4" />
    <Label x={zoom(4480)} y={160} size={13} tone={tone.cpu}>callers</Label>
    <Label x={zoom(5160)} y={176} size={13} tone={tone.signal}>interrupts</Label>
    <Label x={8} y={160} anchor="start" size={13} tone={c.muted}>bytes needed: 5632</Label>
    <Label x={8} y={196} anchor="start" size={13} tone={tone.fault}>5120 fit, so the last 512 overwrite other data</Label>
  </>;
}

function HeapHoles() {
  const cells = [1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1];
  return <>
    <Label x={200} y={16} size={13} tone={c.muted}>Heap: 12 blocks of 1 KiB, 6 of them free</Label>
    {cells.map((used, index) => used
      ? <Bar key={index} x={8 + index * 32} y={26} w={32} h={34} color={tone.store} label="used" size={13} />
      : <rect key={index} x={8 + index * 32} y={26} width="32" height="34" fill={c.plot} stroke={c.axis} strokeDasharray="4 3" />)}
    {[[40, 64], [168, 32], [232, 64], [328, 32]].map(([x, w], index) => <g key={x}>
      <path d={`M${x + 3} 66v6H${x + w - 3}v-6`} fill="none" stroke={c.axis} strokeWidth="1.5" />
      <Label x={x + w / 2} y={90} size={13} tone={c.muted}>{[2, 1, 2, 1][index]}</Label>
    </g>)}
    <Bar x={136} y={106} w={128} h={34} color={tone.cpu} label="request: 4 KiB" />
    <Cross x={282} y={123} />
    <Label x={296} y={128} anchor="start" size={13} tone={tone.fault}>no hole fits</Label>
  </>;
}

function BlockErase() {
  const cell = 34;
  const row = (y, title, note, values, color, fault) => <g>
    <Label x={8} y={y - 8} anchor="start" size={13}>{title}</Label><Label x={392} y={y - 8} anchor="end" size={13} tone={fault ? tone.fault : c.muted}>{note}</Label>
    {values.map((value, index) => <Bar key={index} x={64 + index * cell} y={y} w={cell} h={30} color={value === 'B2' ? tone.signal : value ? tone.store : c.axis} strong={value === 'B2'} dash={value ? undefined : '4 3'} label={value || undefined} />)}
    <rect x="62" y={y - 2} width={8 * cell + 4} height="34" fill="none" stroke={color} strokeWidth="2.4" rx="3" />
  </g>;
  const before = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  return <>
    {row(28, '1 Copy to SRAM', 'you want to change only B', before, tone.store)}
    <Arrow x1={200} y1={62} x2={200} y2={82} color={tone.wait} />
    {row(100, '2 Erase', 'a power cut here loses everything', before.map(() => ''), tone.fault, true)}
    <Arrow x1={200} y1={134} x2={200} y2={154} color={tone.wait} />
    {row(172, '3 Write back', 'the whole block again', before.map(value => value === 'B' ? 'B2' : value), tone.store)}
    <Label x={200} y={222} size={13} tone={c.muted}>one flash block, the smallest part that can be erased</Label>
  </>;
}

export default {
  'block-erase': [230, BlockErase],
  'emb-architecture-mcu-mpu': [190, StationContract],
  'mcu-and-mpu': [202, McuAndMpu],
  'steady-beats-fast': [180, SteadyBeatsFast],
  'register-mask': [172, RegisterMask],
  'write-one-to-clear': [214, WriteOneToClear],
  'emb-cpu-registers-mmio': [240, AddressDecoder],
  'lost-update': [198, LostUpdate],
  'two-slots': [200, TwoSlots],
  'emb-memory-flash-ram-nvm': [218, StartupCopy],
  'stack-budget': [206, StackBudget],
  'heap-holes': [150, HeapHoles],
};
