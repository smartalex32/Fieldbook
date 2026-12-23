import React from 'react';
import { Arrow, Box, c, Cross, Label, Region, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';
import { Bits, Cell, Route, Store } from './parts.jsx';

function OneContract() {
  const chip = (x, name, columns, cycles) => <g>
    <Region x={x} y={118} w={188} h={104} label={name} tone={tone.logic} dash={null} />
    {columns.map((lanes, column) => lanes.map((text, lane) => <Cell key={text} x={x + 10 + column * (174 / columns.length)} y={136 + lane * 28} w={168 / columns.length - 4} h={24} fill={tone.logic} label={text} size={13} />))}
    <Label x={x + 94} y={212} size={13} tone={c.muted}>{cycles}</Label>
    <Arrow x1={x + 94} y1={226} x2={x + 94} y2={244} color={tone.good} /><Label x={x + 94} y={262} mono tone={tone.good}>x3 = 12</Label>
  </g>;
  return <>
    <Cell x={120} y={8} w={160} h={24} fill={tone.value} label="1  addi x1, x0, 5" size={13} /><Cell x={120} y={34} w={160} h={24} fill={tone.value} label="2  addi x2, x0, 7" size={13} /><Cell x={120} y={60} w={160} h={24} fill={tone.value} label="3  add  x3, x1, x2" size={13} />
    <path d="M6 100H92M308 100H394" stroke={tone.store} strokeWidth="3" /><Label x={200} y={105} size={13} tone={tone.store}>the promise: RISC-V instructions</Label>
    {chip(6, 'Small chip', [['1'], ['2'], ['3']], 'one per cycle: 3 cycles')}
    {chip(206, 'Wide chip', [['1', '2'], ['3']], 'two at once: 2 cycles')}
  </>;
}

function RegistersAndMemory() {
  return <>
    <Region x={6} y={20} w={192} h={214} label="Processor" tone={tone.logic} dash={null} />
    <Store x={10} y={56} w={92} labelWidth={36} title="32 registers" rows={[{ name: 'x0', value: '0' }, { name: 'x1', value: '5' }, { name: 'x2', value: '7' }, { name: '…', value: '' }, { name: 'x31', value: '0' }]} />
    <Region x={262} y={20} w={132} h={214} label="Memory" tone={tone.store} dash={null} />
    {Array.from({ length: 8 }, (_, i) => <Cell key={i} x={304} y={36 + i * 21} w={78} h={18} label={['5', '7', '', '', '', '', '', ''][i]} size={13} strong={i < 2} />)}
    {Array.from({ length: 8 }, (_, i) => <Label key={i} x={298} y={50 + i * 21} anchor="end" size={13} mono tone={c.muted}>{i * 4}</Label>)}
    <Label x={328} y={222} size={13}>…billions of bytes</Label>
    <Route points={[[106, 70], [128, 70], [128, 96], [107, 96]]} color={tone.logic} /><Label x={134} y={88} anchor="start" size={13}>1 compute</Label>
    <Arrow x1={260} y1={124} x2={108} y2={124} color={tone.value} width={2.8} doubleEnded /><Label x={230} y={100} size={13}>2 load</Label><Label x={230} y={116} size={13}>or store</Label>
    <Cell x={46} y={202} w={56} h={24} label="PC 8" size={13} /><Route points={[[104, 214], [124, 214], [124, 194], [74, 194], [74, 201]]} color={tone.logic} /><Label x={130} y={206} anchor="start" size={13}>3 choose</Label><Label x={130} y={223} anchor="start" size={13}>next line</Label>
  </>;
}

function Anatomy() {
  const line = (y, op, rd, a, b, notes) => <g>
    {[[op, 62, 56], [rd, 140, 44], [a, 206, 44], [b, 272, 44]].map(([text, x, w], i) => <Cell key={i} x={x} y={y} w={w} h={30} label={text} size={15} strong={i === 1} fill={i === 0 ? tone.logic : i === 3 && notes[2] === 'constant' ? tone.value : tone.store} />)}
    <Label x={90} y={y - 8} size={13} tone={c.muted}>do what</Label><Label x={162} y={y - 8} size={13} tone={tone.store}>result to</Label><Label x={228} y={y - 8} size={13} tone={c.muted}>from</Label><Label x={294} y={y - 8} size={13} tone={c.muted}>{notes[2]}</Label>
    <Label x={228} y={y + 50} mono size={15} tone={tone.value}>{notes[0]}</Label><Label x={261} y={y + 50} size={15}>{notes[3]}</Label><Label x={294} y={y + 50} mono size={15} tone={tone.value}>{notes[1]}</Label>
    <Arrow x1={210} y1={y + 45} x2={184} y2={y + 45} color={tone.value} width={2.4} /><Label x={162} y={y + 50} mono size={15} tone={tone.value}>{notes[4]}</Label>
  </g>;
  return <>
    {line(28, 'add', 'x3', 'x1', 'x2', ['5', '7', 'from', '+', '12'])}
    {line(122, 'addi', 'x4', 'x3', '−2', ['12', '−2', 'constant', '+', '10'])}
    <Cell x={62} y={196} w={56} h={28} label="x0" /><Label x={130} y={215} anchor="start" size={13}>always 0. A write to it is thrown away.</Label>
  </>;
}

function ArrayOffsets() {
  return <>
    <Label x={326} y={16} size={13} tone={tone.store}>array a in memory</Label>
    {[['a[0]', '0x1000', '3'], ['a[1]', '0x1004', '10'], ['a[2]', '0x1008', '8'], ['a[3]', '0x100C', '15']].map(([name, address, value], i) => <g key={name}>
      <Cell x={294} y={24 + i * 44} w={60} h={38} label={value} size={15} strong={i % 2 === 1} fill={i % 2 ? tone.value : tone.store} />
      <Label x={286} y={48 + i * 44} anchor="end" size={13} mono tone={c.muted}>{address}</Label><Label x={360} y={48 + i * 44} anchor="start" size={13} mono>{name}</Label>
    </g>)}
    <Store x={0} y={28} w={104} labelWidth={30} title="Registers" rows={[{ name: 'x5', value: '0x1000' }, { name: 'x6', value: '5' }, { name: 'x7', value: '15', strong: true, fill: tone.value }]} />
    <Arrow x1={226} y1={82} x2={108} y2={98} color={tone.value} /><Label x={116} y={66} anchor="start" size={13} mono>lw x7, 4(x5)</Label>
    <Label x={8} y={142} anchor="start" size={13} mono>add x7, x7, x6</Label><Label x={8} y={160} anchor="start" size={13} tone={c.muted}>10 + 5 = 15</Label>
    <Arrow x1={108} y1={110} x2={226} y2={170} color={tone.value} /><Label x={116} y={194} anchor="start" size={13} mono>sw x7, 12(x5)</Label>
  </>;
}

function ByteOrder() {
  const parts = [['0A', 344], ['0B', 252], ['0C', 160], ['0D', 68]];
  return <>
    <Label x={8} y={22} anchor="start" size={13}>word in a register</Label>
    {parts.map(([byte], i) => <Cell key={byte} x={146 + i * 46} y={6} w={44} h={28} label={byte} strong={i === 3} fill={i === 3 ? tone.value : tone.store} size={15} />)}
    {parts.map(([byte, x], i) => <Arrow key={byte} x1={168 + i * 46} y1={38} x2={x} y2={92} color={i === 3 ? tone.value : tone.store} width={i === 3 ? 2.8 : 1.6} />)}
    {[['0D', '0x2000'], ['0C', '0x2001'], ['0B', '0x2002'], ['0A', '0x2003']].map(([byte, address], i) => <g key={address}>
      <Cell x={26 + i * 92} y={96} w={84} h={30} label={byte} strong={i === 0} fill={i === 0 ? tone.value : tone.store} size={15} /><Label x={68 + i * 92} y={144} mono size={13} tone={c.muted}>{address}</Label>
    </g>)}
    <Label x={26} y={166} anchor="start" size={13} tone={tone.value}>least significant byte first</Label>
  </>;
}

function Alignment() {
  const row = (y, base) => <g>
    <Label x={54} y={y + 20} anchor="end" size={13} mono tone={c.muted}>{base}</Label>
    {[0, 1, 2, 3].map(i => <Cell key={i} x={62 + i * 46} y={y} w={44} h={30} label={`+${i}`} />)}
  </g>;
  return <>
    {row(8, '0x1000')}{row(50, '0x1004')}{row(92, '0x1008')}
    <rect x="59" y="5" width="188" height="36" rx="5" fill={tone.good} fillOpacity=".12" stroke={tone.good} strokeWidth="2.6" /><Tick x={266} y={23} /><Label x={280} y={28} anchor="start" size={13}>address 0x1000</Label>
    <path d="M151 47H247V83H151ZM59 89H155V125H59Z" fill={tone.bad} fillOpacity=".12" stroke={tone.bad} strokeWidth="2.6" />
    <Cross x={266} y={66} /><Label x={280} y={71} anchor="start" size={13}>address 0x1006</Label><Label x={258} y={112} anchor="start" size={13} tone={tone.bad}>split over two rows</Label>
  </>;
}

function Listing({ x, y, lines, lit = [], w = 190 }) {
  return <g>{lines.map(([address, text], i) => <g key={address}>
    <Label x={x + 22} y={y + i * 28 + 17} anchor="end" size={13} mono tone={c.muted}>{address}</Label>
    <Cell x={x + 28} y={y + i * 28} w={w - 28} h={24} fill={tone.store} strong={lit.includes(i)} />
    <Label x={x + 36} y={y + i * 28 + 17} anchor="start" size={13} mono halo="none">{text}</Label>
  </g>)}</g>;
}

function BranchOffset() {
  return <>
    <Listing x={96} y={10} w={196} lit={[4]} lines={[[0, 'addi x1, x0, 3'], [4, 'addi x2, x0, 0'], [8, 'add  x2, x2, x1'], [12, 'addi x1, x1, -1'], [16, 'bne  x1, x0, loop']]} />
    <Route points={[[294, 128], [318, 128], [318, 78], [296, 78]]} color={tone.logic} width={3} />
    <Label x={326} y={100} anchor="start" size={13} tone={tone.logic}>x1 not 0:</Label><Label x={326} y={117} anchor="start" size={13} tone={tone.logic}>16 − 8 = 8</Label>
    <Arrow x1={208} y1={150} x2={208} y2={172} color={tone.logic} width={2.6} /><Label x={222} y={168} anchor="start" size={13} tone={tone.logic}>x1 is 0: go on to 20</Label>
    <Label x={88} y={84} anchor="end" size={13}>loop:</Label>
  </>;
}

function CallAndReturn() {
  return <>
    <Label x={74} y={16} size={13}>main</Label><Label x={318} y={16} size={13}>double</Label>
    <Listing x={2} y={24} w={150} lit={[1]} lines={[[0, 'li  a0, 6'], [4, 'jal ra, double'], [8, 'mv  s1, a0']]} />
    <Listing x={238} y={24} w={152} lines={[[16, 'add a0, a0, a0'], [20, 'ret']]} />
    <Route points={[[154, 60], [196, 60], [196, 34], [239, 34]]} color={tone.logic} width={2.8} /><Label x={200} y={26} size={13} tone={tone.logic}>1 jump</Label>
    <Route points={[[242, 64], [218, 64], [218, 92], [154, 92]]} color={tone.logic} width={2.8} /><Label x={226} y={98} anchor="start" size={13} tone={tone.logic}>3 back to 8</Label>
    <Arrow x1={92} y1={106} x2={92} y2={124} color={tone.idle} />
    <Label x={118} y={146} anchor="end" size={13}>2 the jump saves</Label><Cell x={126} y={128} w={70} label="ra = 8" strong fill={tone.value} />
    <Wire d="M196 141H322V108" tone={tone.value} dash="4 3" /><Arrow x1={322} y1={120} x2={322} y2={78} color={tone.value} dashed="4 3" /><Label x={330} y={128} anchor="start" size={13} tone={tone.value}>ret reads</Label>
  </>;
}

function SavedRegisters() {
  const group = (x, title, names, note, detail, fill, after) => <g>
    <Label x={x + 92} y={18}>{title}</Label>
    <Region x={x} y={32} w={184} h={150} label={names} tone={fill} dash={null} />
    <Label x={x + 14} y={68} anchor="start" size={13} tone={c.muted}>before the call</Label><Cell x={x + 126} y={52} w={44} label="9" fill={fill} strong />
    <Box x={x + 40} y={88} w={104} h={28} lines={['function runs']} size={13} tone={tone.logic} />
    <Label x={x + 14} y={146} anchor="start" size={13} tone={c.muted}>after the call</Label><Cell x={x + 126} y={130} w={44} label={after} fill={fill} strong={after === '9'} empty={after === '?'} />
    <Label x={x + 92} y={172} size={13} tone={fill}>{note}</Label>
    <Label x={x + 92} y={200} size={13}>{detail}</Label>
  </g>;
  return <>{group(6, 'Caller-saved', 't, a and ra', 'may have changed', 'the caller keeps a copy', tone.wait, '?')}{group(210, 'Callee-saved', 's and sp', 'must be the same', 'the function restores it', tone.good, '9')}</>;
}

function StackFrame() {
  const panel = (x, title, sp, words) => <g>
    <Label x={x + 74} y={16} size={13}>{title}</Label>
    <Cell x={x + 36} y={26} w={76} h={28} label="caller’s" mono={false} fill={tone.idle} />
    {words.map((word, i) => <Cell key={i} x={x + 36} y={56 + i * 30} w={76} h={28} label={word || ''} strong={Boolean(word)} empty={!word} fill={word ? tone.value : tone.store} mono={false} />)}
    <Label x={x + 4} y={sp + 5} anchor="start" size={13} mono tone={tone.logic}>sp</Label><Arrow x1={x + 20} y1={sp} x2={x + 35} y2={sp} color={tone.logic} width={2.4} />
  </g>;
  return <>
    {panel(0, 'before the call', 55, ['', '', '', ''])}
    {panel(124, 'inside', 175, ['ra = 8', 's0 = 9', '', ''])}
    {panel(248, 'after', 55, ['', '', '', ''])}
    <Arrow x1={380} y1={60} x2={380} y2={170} color={tone.idle} /><Label x={394} y={192} anchor="end" size={13} tone={c.muted}>lower addresses</Label>
    <Label x={198} y={196} size={13} tone={tone.logic}>16 bytes lower</Label>
  </>;
}

const word = (value) => value.toString(2).padStart(32, '0');
const strip = (fields, bits, y, cell = 12, x = 8) => {
  let from = 0;
  return fields.map(([name, size, fill, strong], i) => {
    const left = x + from * cell;
    const own = bits.slice(from, from + size);
    from += size;
    return <g key={i}>
      <Bits x={left} y={y} bits={own} cell={cell} h={28} fill={fill} size={13} />
      <rect x={left} y={y} width={size * cell} height="28" fill="none" stroke={fill} strokeWidth={strong ? 3 : 2} />
      {name && <Label x={left + size * cell / 2} y={y + 46} size={13} tone={fill}>{name}</Label>}
    </g>;
  });
};

function EncodingAdd() {
  const hex = '002081B3';
  return <>
    <Label x={200} y={18} mono size={16}>add x3, x1, x2</Label>
    {strip([['funct7', 7, tone.logic], ['rs2', 5, tone.store], ['rs1', 5, tone.store], ['f3', 3, tone.logic], ['rd', 5, tone.store], ['opcode', 7, tone.logic]], word(0x002081B3), 44)}
    <Label x={50} y={38} size={13} tone={c.muted}>add</Label><Label x={122} y={38} size={13}>x2</Label><Label x={182} y={38} size={13}>x1</Label><Label x={290} y={38} size={13}>x3</Label><Label x={356} y={38} size={13} tone={c.muted}>registers</Label>
    {[...hex].map((digit, i) => <g key={i}><path d={`M${10 + i * 48} 102v6h44v-6`} fill="none" stroke={tone.idle} strokeWidth="1.8" /><Label x={32 + i * 48} y={128} mono size={16}>{digit}</Label></g>)}
    <Label x={200} y={152} size={13} tone={c.muted}>four bits per hexadecimal digit: 0x002081B3</Label>
  </>;
}

function FormatPositions() {
  const scale = 11.2;
  const imm = [tone.value];
  const f = (label, size, fill) => ({ label, size, fill });
  const rs1 = f('rs1', 5, tone.store); const rs2 = f('rs2', 5, tone.store); const rd = f('rd', 5, tone.store); const f3 = f('f3', 3, tone.logic); const op = f('opcode', 7, tone.logic);
  const rows = [['R', [f('funct7', 7, tone.logic), rs2, rs1, f3, rd, op]], ['I', [f('imm 11:0', 12, ...imm), rs1, f3, rd, op]], ['S', [f('imm 11:5', 7, ...imm), rs2, rs1, f3, f('imm 4:0', 5, ...imm), op]],
    ['B', [f('12, 10:5', 7, ...imm), rs2, rs1, f3, f('4:1, 11', 5, ...imm), op]], ['U', [f('imm 31:12', 20, ...imm), rd, op]]];
  return <>
    {[['31', 0], ['25', 6], ['20', 11], ['15', 16], ['12', 19], ['7', 24], ['0', 31]].map(([bit, at]) => <Label key={bit} x={34 + (at + 0.5) * scale} y={16} size={13} mono tone={c.muted}>{bit}</Label>)}
    {rows.map(([name, fields], row) => {
      let x = 34;
      return <g key={name}><Label x={14} y={46 + row * 36} size={15}>{name}</Label>{fields.map(({ label, size, fill }, i) => {
        const left = x; x += size * scale;
        return <Cell key={i} x={left + 0.7} y={26 + row * 36} w={size * scale - 1.4} h={30} label={label} fill={fill} mono={false} size={13} strong={label === 'rs1' || label === 'rs2'} />;
      })}</g>;
    })}
  </>;
}

function DecodeLw() {
  return <>
    <Label x={200} y={18} mono size={16}>0x00832283</Label>
    {strip([['', 12, tone.value], ['', 5, tone.store], ['', 3, tone.logic], ['', 5, tone.store], ['', 7, tone.logic, true]], word(0x00832283), 30)}
    <Arrow x1={350} y1={60} x2={350} y2={84} color={tone.logic} width={2.6} /><Label x={350} y={102} size={13}>1 a load</Label>
    <Wire d="M230 60V108" tone={tone.logic} /><Arrow x1={230} y1={98} x2={230} y2={114} color={tone.logic} width={2.6} /><Label x={230} y={132} size={13}>2 lw</Label>
    {[[80, '3 constant 8', tone.value], [182, 'x6', tone.store], [278, 'x5', tone.store]].map(([x, text, fill]) => <g key={text}><Arrow x1={x} y1={60} x2={x} y2={84} color={fill} width={2.2} /><Label x={x} y={102} size={13}>{text}</Label></g>)}
    <Cell x={116} y={150} w={168} h={32} label="lw x5, 8(x6)" size={16} strong fill={tone.good} />
  </>;
}

function LuiAddi() {
  const x = value => 24 + value * 352 / 8192;
  return <>
    <line x1={x(0)} x2={x(8192)} y1="112" y2="112" stroke={c.axis} strokeWidth="2" />
    {[[0, '0'], [4096, '0x1000'], [8192, '0x2000']].map(([value, text]) => <g key={text}><line x1={x(value)} x2={x(value)} y1="106" y2="118" stroke={c.axis} strokeWidth="2" /><Label x={value === 8192 ? 394 : x(value)} y={136} anchor={value === 8192 ? 'end' : 'middle'} mono size={13} tone={c.muted}>{text}</Label></g>)}
    <Wire d={`M${x(8192)} 34V106M${x(6144)} 76V106`} tone={tone.idle} width={1.4} dash="3 3" />
    <Arrow x1={x(0)} y1={36} x2={x(8192)} y2={36} color={tone.store} width={2.8} /><Label x={x(4096)} y={26} size={13} mono tone={tone.store}>lui x5, 2</Label>
    <Arrow x1={x(8192)} y1={74} x2={x(6144)} y2={74} color={tone.value} width={2.8} /><Label x={x(6144) - 10} y={79} anchor="end" size={13} mono tone={tone.value}>addi x5, x5, −2048</Label>
    <circle cx={x(6144)} cy="112" r="6" fill={tone.good} /><Label x={x(6144)} y={136} mono size={14} tone={tone.good}>0x1800</Label>
  </>;
}

function Lengths() {
  const byte = 23;
  const row = (y, name, lengths, known) => {
    let from = 0;
    return <g>
      <Label x={16} y={y} anchor="start" size={13}>{name}</Label>
      {lengths.map((length, i) => { const left = from; from += length; return <g key={i}>
        <Cell x={16 + left * byte} y={y + 8} w={length * byte - 2} h={28} label={String(length)} fill={known ? tone.good : tone.wait} strong={i === 0} />
        {known && <Arrow x1={17 + left * byte} y1={y + 56} x2={17 + left * byte} y2={y + 38} color={tone.logic} width={2.2} />}
      </g>; })}
    </g>;
  };
  return <>
    <Label x={392} y={18} anchor="end" size={13} tone={c.muted}>numbers are bytes</Label>
    {row(18, 'RISC-V and Arm base', [4, 4, 4, 4], true)}
    <Label x={16} y={92} anchor="start" size={13} tone={tone.logic}>four decoders can start at once</Label>
    {row(124, 'x86-64', [3, 1, 5, 2, 4, 1], false)}
    <Arrow x1={17} y1={180} x2={17} y2={162} color={tone.logic} width={2.2} />
    {[3, 4, 9, 11].map(at => <Label key={at} x={17 + at * byte} y={180} size={14} tone={tone.wait}>?</Label>)}
    <Label x={16} y={200} anchor="start" size={13} tone={tone.wait}>each start depends on the lengths before it</Label>
  </>;
}

function MicroOps() {
  const steps = ['load 4', '4 + 1', 'store 5'];
  return <>
    <Label x={100} y={16}>RISC-V</Label><Label x={300} y={16}>x86-64</Label><path d="M200 8V188" stroke={c.line} />
    {['lw   t1, 0(t0)', 'addi t1, t1, 1', 'sw   t1, 0(t0)'].map((text, i) => <Cell key={text} x={36} y={28 + i * 30} w={128} h={26} fill={tone.value} label={text} />)}
    <Cell x={232} y={58} w={136} h={26} fill={tone.value} label="add [rdi], 1" strong />
    <Label x={300} y={48} size={13} tone={c.muted}>one instruction</Label><Label x={300} y={112} size={13} tone={c.muted}>split inside the chip</Label>
    {[0, 200].map(shift => <g key={shift}>
      {[0, 1, 2].map(i => <g key={i}><Box x={shift + 8 + i * 64} y={138} w={56} h={32} lines={[steps[i]]} size={13} tone={tone.logic} />{i < 2 && <Arrow x1={shift + 64 + i * 64} y1={154} x2={shift + 72 + i * 64} y2={154} color={tone.logic} head={6} />}</g>)}
    </g>)}
    <Arrow x1={100} y1={118} x2={100} y2={134} color={tone.logic} /><Arrow x1={300} y1={118} x2={300} y2={134} color={tone.logic} />
    <Label x={200} y={192} size={13}>the same three steps</Label>
  </>;
}

function ElementAddress() {
  const byte = 23;
  const x = offset => 16 + offset * byte;
  return <>
    <Label x={16} y={18} anchor="start" size={13}>array a starts at address 0x1000</Label>
    {[0, 1, 2, 3].map(i => <g key={i}>
      {[0, 1, 2, 3].map(part => <rect key={part} x={x(i * 4 + part)} y="58" width={byte} height="34" fill={i === 3 ? tone.value : tone.store} fillOpacity={i === 3 ? 0.3 : 0.08} stroke={i === 3 ? tone.value : tone.store} strokeWidth="1" />)}
      <rect x={x(i * 4)} y="58" width={byte * 4} height="34" fill="none" stroke={i === 3 ? tone.value : tone.store} strokeWidth="2.4" />
      <Label x={x(i * 4 + 2)} y={50} size={14} mono>{`a[${i}]`}</Label>
      <Label x={x(i * 4) + 2} y={110} anchor="start" size={13} mono tone={i === 3 ? tone.value : c.muted}>{`+${i * 4}`}</Label>
    </g>)}
    <path d={`M${x(0)} 122V132H${x(12)}V122`} fill="none" stroke={tone.value} strokeWidth="2.2" /><Label x={x(6)} y={150} size={13} tone={tone.value}>3 elements × 4 bytes = 12 bytes</Label>
    <Label x={200} y={180} size={15} mono>0x1000 + 4 × 3 = 0x100C</Label>
    <Label x={384} y={150} anchor="end" size={13} tone={c.muted}>1 box = 1 byte</Label>
  </>;
}

export default {
  'element-address': [192, ElementAddress],
  'what-an-isa-promises': [270, OneContract],
  'registers-and-memory': [242, RegistersAndMemory],
  'rv32i-registers-and-arithmetic': [232, Anatomy],
  'array-offsets': [206, ArrayOffsets],
  'byte-order': [174, ByteOrder],
  alignment: [134, Alignment],
  'branch-offset': [180, BranchOffset],
  'call-and-return': [162, CallAndReturn],
  'saved-registers': [208, SavedRegisters],
  'branches-calls-and-the-stack': [204, StackFrame],
  'instruction-encoding': [160, EncodingAdd],
  'format-positions': [208, FormatPositions],
  'decode-lw': [190, DecodeLw],
  'lui-addi': [146, LuiAddi],
  'isa-families': [210, Lengths],
  'micro-ops': [200, MicroOps],
};
