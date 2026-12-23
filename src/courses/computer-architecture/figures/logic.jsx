import React from 'react';
import { Arrow, Box, c, Label, Region, Wire } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';
import { Alu, axisLine, Bits, Cell, Gate, Route, Selector, Store } from './parts.jsx';

const eight = value => (value & 255).toString(2).padStart(8, '0');

function LineOfCode() {
  return <>
    <Cell x={90} y={8} w={220} h={32} fill={tone.logic} label="total = price + postage;" size={14} />
    <Arrow x1={200} y1={42} x2={200} y2={60} color={tone.logic} />
    <Label x={212} y={57} anchor="start" size={13} tone={c.muted}>compiler</Label>
    <Store x={0} y={92} w={122} labelWidth={62} title="Memory" rows={[{ name: 'price', value: '5', strong: true }, { name: 'postage', value: '7', strong: true }, { name: 'total', value: '12', strong: true, fill: tone.value }]} />
    <Store x={154} y={92} w={90} labelWidth={30} title="Registers" rows={[{ name: 'x1', value: '5', strong: true }, { name: 'x2', value: '7', strong: true }, { name: 'x3', value: '12', strong: true, fill: tone.value }]} />
    <Alu x={302} y={92} w={90} h={52} lines={['add']} />
    <Arrow x1={126} y1={104} x2={157} y2={104} color={tone.value} /><Arrow x1={126} y1={132} x2={157} y2={132} color={tone.value} />
    <Route points={[[248, 104], [270, 104], [270, 80], [318, 80], [318, 91]]} />
    <Route points={[[248, 132], [286, 132], [286, 68], [376, 68], [376, 91]]} />
    <Route points={[[347, 145], [347, 161], [248, 161]]} />
    <Arrow x1={157} y1={161} x2={126} y2={161} color={tone.value} />
    {[['1', 'load price', 8], ['2', 'load postage', 104], ['3', 'add', 222], ['4', 'store total', 292]].map(([n, text, x]) => <Label key={n} x={x} y={206} anchor="start" size={13}>{`${n} ${text}`}</Label>)}
    <Label x={136} y={97} size={13} tone={tone.value}>1</Label><Label x={136} y={150} size={13} tone={tone.value}>2</Label>
    <Label x={300} y={155} size={13} tone={tone.value}>3</Label><Label x={142} y={178} size={13} tone={tone.value}>4</Label>
  </>;
}

function Layers() {
  const row = (y, name, picture, own) => <g key={name}>
    <rect x="8" y={y} width="300" height="42" rx="5" fill={own ? tone.logic : tone.idle} fillOpacity={own ? 0.14 : 0.05} stroke={own ? tone.logic : tone.idle} strokeWidth={own ? 2 : 1.3} />
    <Label x={20} y={y + 26} anchor="start" size={13.5}>{name}</Label>
    {picture}
  </g>;
  return <>
    {row(8, 'Source code', <Label x={232} y={34} size={13} mono>price + postage</Label>)}
    {row(54, 'Instruction set', <Label x={232} y={80} size={13} mono>add x3, x1, x2</Label>, true)}
    {row(100, 'Microarchitecture', <g>
      <Cell x={172} y={110} w={34} h={22} /><Arrow x1={208} y1={121} x2={222} y2={121} color={tone.logic} /><Alu x={224} y={108} w={36} h={26} lines={[]} /><Arrow x1={262} y1={121} x2={274} y2={121} color={tone.logic} /><Cell x={276} y={110} w={24} h={22} />
    </g>, true)}
    {row(146, 'Logic gates', <g><Gate kind="and" x={186} y={154} w={32} h={26} /><Gate kind="xor" x={252} y={154} w={32} h={26} /></g>)}
    {row(192, 'Transistors', <path d="M196 213H212M212 203V223M217 203V223M217 206H234V198M217 220H234V228" fill="none" stroke={tone.idle} strokeWidth="2.2" />)}
    <path d="M316 56h8v84h-8" fill="none" stroke={tone.logic} strokeWidth="2.2" />
    <Label x={330} y={94} anchor="start" size={13} tone={tone.logic}>most of</Label><Label x={330} y={110} anchor="start" size={13} tone={tone.logic}>this course</Label>
  </>;
}

function FiveJobs() {
  const jobs = [['1 Fetch', 'get the instruction'], ['2 Decode', 'what does it ask?'], ['3 Execute', '5 + 7 = 12'], ['4 Memory', 'only if needed'], ['5 Write back', 'keep the 12']];
  const spots = [[200, 32], [320, 100], [280, 192], [120, 192], [80, 100]];
  const joins = [[266, 40, 300, 72], [318, 128, 300, 162], [208, 192, 192, 192], [100, 162, 82, 128], [100, 72, 134, 40]];
  return <>
    {joins.map(([x1, y1, x2, y2], i) => <Arrow key={i} {...{ x1, y1, x2, y2 }} color={tone.logic} width={2.6} />)}
    {jobs.map((lines, i) => <Box key={i} x={spots[i][0] - 66} y={spots[i][1] - 24} w={132} h={48} lines={lines} tone={tone.logic} strong={i === 2} />)}
    <Label x={200} y={84} size={13} tone={tone.store}>program</Label><Label x={200} y={99} size={13} tone={tone.store}>counter</Label>
    <Cell x={166} y={106} w={68} h={28} label="8 → 12" />
    <Label x={200} y={152} size={13} tone={c.muted}>address to fetch</Label>
  </>;
}

function PlaceValue() {
  const weights = [128, 64, 32, 16, 8, 4, 2, 1];
  const bits = eight(180);
  return <>
    <Label x={8} y={22} anchor="start" size={13} tone={c.muted}>worth</Label>
    {weights.map((weight, i) => <Label key={weight} x={79 + i * 42} y={22} size={13} mono tone={bits[i] === '1' ? tone.value : c.muted}>{weight}</Label>)}
    <Label x={8} y={52} anchor="start" size={13} tone={c.muted}>bit</Label>
    <Bits x={58} y={32} bits={bits} cell={42} h={32} lit={[0, 2, 3, 5]} />
    {[0, 2, 3, 5].map(i => <Arrow key={i} x1={79 + i * 42} y1={68} x2={79 + i * 42} y2={88} color={tone.value} />)}
    <Label x={79} y={106} mono tone={tone.value}>128</Label><Label x={110} y={106} mono>+</Label><Label x={142} y={106} mono tone={tone.value}>32</Label><Label x={174} y={106} mono>+</Label><Label x={205} y={106} mono tone={tone.value}>16</Label><Label x={247} y={106} mono>+</Label>
    <Label x={289} y={106} mono tone={tone.value}>4</Label><Label x={352} y={106} mono size={16}>= 180</Label>
    <path d="M60 126v6H224v-6M228 126v6H392v-6" fill="none" stroke={tone.store} strokeWidth="2" />
    <Label x={142} y={152} mono size={16} tone={tone.store}>1011 = B</Label><Label x={310} y={152} mono size={16} tone={tone.store}>0100 = 4</Label>
    <Label x={226} y={178} size={13}>four bits make one hexadecimal digit: 0xB4</Label>
  </>;
}

function SignedWheel() {
  const spot = (value, radius) => {
    const angle = value * Math.PI / 8 - Math.PI / 2;
    return [200 + radius * 1.18 * Math.cos(angle), 150 + radius * Math.sin(angle)];
  };
  return <>
    <ellipse cx="200" cy="150" rx="118" ry="100" fill="none" stroke={c.grid} strokeWidth="26" />
    {Array.from({ length: 16 }, (_, value) => {
      const [bx, by] = spot(value, 100);
      const [sx, sy] = spot(value, 66);
      const [ux, uy] = spot(value, 130);
      const negative = value > 7;
      return <g key={value}>
        <Label x={bx} y={by + 5} size={13} mono halo="none">{value.toString(2).padStart(4, '0')}</Label>
        <Label x={ux} y={uy + 5} size={13} mono tone={c.muted}>{value}</Label>
        <Label x={sx} y={sy + 5} mono size={15} weight={700} tone={negative ? tone.store : tone.value}>{(negative ? '−' : '') + (negative ? 16 - value : value)}</Label>
      </g>;
    })}
    <Label x={200} y={138} size={13}>inside:</Label><Label x={200} y={154} size={13}>signed</Label><Label x={200} y={175} size={13} tone={c.muted}>add 1 ↻</Label>
    <Wire d={`M${spot(7.5, 52).join(' ')}L${spot(7.5, 142).join(' ')}`} tone={tone.bad} width={2.6} dash="6 4" />
    <Label x={8} y={308} anchor="start" size={13} tone={c.muted}>outside: unsigned</Label>
    <Label x={392} y={308} anchor="end" size={13} tone={tone.bad}>signed values jump here: 7 to −8</Label>
  </>;
}

function NegateFive() {
  const row = (y, name, bits, value, fill) => <g>
    <Label x={104} y={y + 19} anchor="end" size={13}>{name}</Label>
    <Bits x={114} y={y} bits={bits} cell={26} fill={fill} />
    <Label x={334} y={y + 20} anchor="start" mono size={15} weight={700} tone={fill}>{value}</Label>
  </g>;
  return <>
    {row(10, '5', eight(5), '5', tone.store)}
    <Arrow x1={218} y1={42} x2={218} y2={58} color={tone.logic} />
    {row(62, 'flip every bit', eight(~5), '', tone.logic)}
    <Arrow x1={218} y1={94} x2={218} y2={110} color={tone.logic} />
    {row(114, 'add 1', eight(-5), '−5', tone.value)}
    <path d="M114 148v6H140v-6M144 148v6H322v-6" fill="none" stroke={tone.value} strokeWidth="1.8" />
    <Label x={127} y={172} mono size={13} tone={tone.value}>−128</Label><Label x={233} y={172} mono size={13} tone={tone.value}>64+32+16+8+2+1 = 123</Label>
  </>;
}

function SignExtension() {
  const row = (y, bits, value, wrong) => <g>
    {['1111 1111', '1111 1111', '1111 1111'].map((group, i) => <Cell key={i} x={8 + i * 84} y={y} w={82} h={28} fill={wrong ? tone.bad : tone.value} dash="4 3" label={wrong ? '0000 0000' : group} size={13} />)}
    <Cell x={260} y={y} w={82} h={28} label={bits} strong size={13} />
    <Label x={350} y={y + 19} anchor="start" mono size={14} weight={700} tone={wrong ? tone.bad : tone.good}>{value}</Label>
  </g>;
  return <>
    <Label x={250} y={25} anchor="end" size={13}>8-bit value</Label><Cell x={260} y={8} w={82} h={28} label="1111 1111" strong size={13} /><Label x={350} y={27} anchor="start" mono size={14} weight={700}>−1</Label>
    <Route points={[[264, 38], [264, 52], [134, 52], [134, 74]]} />
    <Label x={128} y={66} anchor="end" size={13} tone={tone.value}>copy the top bit</Label>
    {row(78, '1111 1111', '−1', false)}
    <Label x={8} y={140} anchor="start" size={13} tone={tone.bad}>filling with zeros changes the number</Label>
    {row(148, '1111 1111', '255', true)}
  </>;
}

function CounterWrap() {
  return <>
    <Label x={92} y={27} anchor="end" size={13}>255</Label><Bits x={134} y={8} bits="11111111" cell={27} />
    <Label x={92} y={63} anchor="end" size={13}>add 1</Label><Bits x={134} y={44} bits="00000001" cell={27} fill={tone.logic} />
    <path d="M100 82H352" stroke={c.ink} strokeWidth="2" />
    <Cell x={101} y={92} w={27} h={28} fill={tone.bad} dash="4 3" label="1" size={14} /><Bits x={134} y={92} bits="00000000" cell={27} />
    <Label x={92} y={111} anchor="end" size={13} tone={tone.bad}>no room</Label><Label x={360} y={111} anchor="start" mono size={15} weight={700}>0</Label>
    <Label x={242} y={142} size={13} tone={tone.store}>the counter keeps these eight bits</Label>
  </>;
}

function GateSymbols() {
  const tables = { and: ['0', '0', '0', '1'], or: ['0', '1', '1', '1'], xor: ['0', '1', '1', '0'], nand: ['1', '1', '1', '0'] };
  return <>
    {[['and', 'AND', 'both'], ['or', 'OR', 'either'], ['xor', 'XOR', 'odd number'], ['nand', 'NAND', 'not both']].map(([kind, name, rule], i) => {
      const x = 8 + i * 98;
      return <g key={kind}>
        <Label x={x + 45} y={16}>{name}</Label>
        <Wire d={`M${x + 8} 38H${x + 30}M${x + 8} 54H${x + 30}M${x + 66} 46H${x + 84}`} />
        <Gate kind={kind} x={x + 26} y={30} />
        <Label x={x + 45} y={82} size={13} tone={c.muted}>{rule}</Label>
        <Label x={x + 26} y={106} size={13} mono tone={c.muted}>a b</Label><Label x={x + 70} y={106} size={13} mono tone={c.muted}>out</Label>
        {['0 0', '0 1', '1 0', '1 1'].map((inputs, row) => <g key={inputs}>
          <Label x={x + 26} y={128 + row * 23} mono>{inputs}</Label>
          <Cell x={x + 57} y={113 + row * 23} w={26} h={21} fill={tables[kind][row] === '1' ? tone.value : tone.idle} strong={tables[kind][row] === '1'} label={tables[kind][row]} />
        </g>)}
      </g>;
    })}
  </>;
}

function NandAnd() {
  return <>
    <Label x={20} y={41} mono size={15} tone={tone.value}>1</Label><Label x={20} y={69} mono size={15} tone={tone.value}>1</Label>
    <Wire d="M32 36H92M32 64H92" tone={tone.value} />
    <Gate kind="nand" x={90} y={26} w={56} h={48} />
    <Wire d="M156 50H200V36H234M200 50V64H234" tone={tone.idle} /><circle cx="200" cy="50" r="3.5" fill={tone.idle} />
    <Label x={178} y={42} mono size={15}>0</Label>
    <Gate kind="nand" x={232} y={26} w={56} h={48} />
    <Arrow x1={298} y1={50} x2={350} y2={50} color={tone.value} /><Label x={366} y={55} mono size={15} tone={tone.value}>1</Label>
    <Label x={118} y={98} size={13}>NAND</Label><Label x={260} y={98} size={13}>same input twice: NOT</Label>
    <Label x={200} y={124} size={13} tone={c.muted}>together they give AND</Label>
  </>;
}

function FullAdder() {
  const on = tone.value;
  return <>
    {[['a', 34], ['b', 62], ['carry in', 118]].map(([name, y]) => <g key={name}><Label x={54} y={y + 5} anchor="end" size={13}>{name}</Label><Label x={68} y={y + 5} mono size={15} tone={on}>1</Label></g>)}
    <Wire d="M78 34H126M78 62H126" tone={on} /><Gate kind="xor" x={124} y={24} w={50} h={48} />
    <Wire d="M174 48H252" /><Label x={196} y={42} mono size={15}>0</Label>
    <Wire d="M78 118H230V76H252" tone={on} /><Gate kind="xor" x={250} y={38} w={50} h={48} />
    <Arrow x1={300} y1={62} x2={338} y2={62} color={on} width={2.6} /><Label x={346} y={67} anchor="start" size={14}>sum 1</Label>
    <Wire d="M212 48V146H252" /><Wire d="M230 118V166H252" tone={on} /><circle cx="212" cy="48" r="3.5" fill={tone.idle} /><circle cx="230" cy="118" r="3.5" fill={on} />
    <Gate kind="and" x={250} y={136} w={44} h={40} />
    <Wire d="M92 34V194H252" tone={on} /><Wire d="M106 62V214H252" tone={on} /><circle cx="92" cy="34" r="3.5" fill={on} /><circle cx="106" cy="62" r="3.5" fill={on} />
    <Gate kind="and" x={250} y={184} w={44} h={40} />
    <Wire d="M294 156H312V170H326" /><Wire d="M294 204H312V188H326" tone={on} /><Label x={303} y={150} mono size={13}>0</Label><Label x={303} y={222} mono size={13} tone={on}>1</Label>
    <Gate kind="or" x={318} y={160} w={40} h={38} />
    <Wire d="M358 179H372V200" tone={on} width={2.6} /><Arrow x1={372} y1={196} x2={372} y2={222} color={on} width={2.6} /><Label x={396} y={240} anchor="end" size={14}>carry out 1</Label>
  </>;
}

function AluSelect() {
  const results = [['add', '1100', true], ['AND', '0101'], ['OR', '0111'], ['XOR', '0010']];
  return <>
    <Label x={8} y={92} anchor="start" size={13}>A</Label><Cell x={22} y={76} w={46} label="0101" strong fill={tone.value} />
    <Label x={8} y={142} anchor="start" size={13}>B</Label><Cell x={22} y={126} w={46} label="0111" strong fill={tone.value} />
    <Wire d="M68 89H92M68 139H104M92 25V169M104 37V181" tone={tone.value} />
    {results.map(([name, value, chosen], i) => <g key={name}>
      <Wire d={`M92 ${25 + i * 48}H118M104 ${37 + i * 48}H118`} tone={tone.value} width={1.6} />
      <Box x={118} y={12 + i * 48} w={60} h={38} lines={[name]} tone={tone.logic} strong={chosen} />
      <Wire d={`M178 ${31 + i * 48}H266`} tone={chosen ? tone.value : tone.idle} width={chosen ? 3 : 1.8} />
      <Label x={218} y={26 + i * 48} size={13} mono tone={chosen ? tone.value : c.muted}>{value}</Label>
    </g>)}
    <Selector x={266} y={10} w={32} h={186} to="right" />
    <Wire d="M282 226V194" tone={tone.logic} dash="4 3" /><Label x={282} y={242} size={13} tone={tone.logic}>select: add</Label>
    <Arrow x1={300} y1={103} x2={336} y2={103} width={3} color={tone.value} /><Cell x={340} y={90} w={52} label="1100" strong fill={tone.value} />
    <Arrow x1={366} y1={120} x2={366} y2={146} color={tone.logic} /><Box x={326} y={150} w={68} h={42} lines={['all 0?', 'zero = 0']} size={13} tone={tone.logic} />
  </>;
}

function RegisterWave() {
  const x = t => 84 + t * 76;
  const level = (edges, top) => {
    const y = bit => top + (bit ? 0 : 26);
    return `M${x(0)} ${y(edges[0][1])}` + edges.slice(1).map(([t, bit]) => `H${x(t)}V${y(bit)}`).join('') + `H${x(4)}`;
  };
  return <>
    {[1, 2, 3].map(t => <line key={t} x1={x(t)} x2={x(t)} y1="20" y2="154" stroke={tone.logic} strokeWidth="1.6" strokeDasharray="4 3" />)}
    <Label x={74} y={47} anchor="end" size={13}>clock</Label><path d={level([[0, 0], ...[0, 1, 2, 3].flatMap(n => [[n + 0.001, 1], [n + 0.5, 0]]).slice(2)], 28)} fill="none" stroke={tone.logic} strokeWidth="2.4" />
    <Label x={74} y={95} anchor="end" size={13}>input</Label><path d={level([[0, 0], [0.55, 1], [1.3, 0], [1.6, 1], [2.4, 0]], 76)} fill="none" stroke={tone.idle} strokeWidth="2.4" />
    <Label x={74} y={143} anchor="end" size={13}>output</Label><path d={level([[0, 0], [1.06, 1], [3.06, 0]], 124)} fill="none" stroke={tone.value} strokeWidth="3" />
    {[[1, 76], [2, 76], [3, 102]].map(([t, y]) => <circle key={t} cx={x(t)} cy={y} r="5" fill={tone.value} stroke={c.plot} strokeWidth="2" />)}
    <Label x={x(1.45)} y={118} size={13} tone={c.muted}>ignored</Label>
    {[1, 2, 3].map(t => <Label key={t} x={x(t)} y={14} size={13} tone={tone.logic}>edge</Label>)}
    <Label x={x(2)} y={174} size={13} tone={c.muted}>time →</Label>
  </>;
}

function SlowestPath() {
  const x = ps => 90 + ps * 0.62;
  const path = (y, name, delay, slow) => <g>
    <Label x={82} y={y + 18} anchor="end" size={13}>{name}</Label>
    <Cell x={x(0)} y={y} w={40 * 0.62} label="40" fill={tone.store} size={13} />
    <Cell x={x(40)} y={y} w={delay * 0.62} label={`logic ${delay}`} fill={slow ? tone.wait : tone.logic} strong={slow} />
    <Cell x={x(40 + delay)} y={y} w={20 * 0.62} fill={tone.store} />
    {!slow && <Label x={x(60 + delay) + 8} y={y + 18} anchor="start" size={13} tone={c.muted}>waits 220 ps</Label>}
  </g>;
  return <>
    {[0, 440].map(ps => <g key={ps}><line x1={x(ps)} x2={x(ps)} y1="22" y2="130" stroke={tone.logic} strokeWidth="2" strokeDasharray="5 3" /><Label x={x(ps)} y={16} size={13} tone={tone.logic}>edge</Label></g>)}
    {path(36, 'adder', 160)}{path(82, 'compare', 380, true)}
    {axisLine({ x, y: 130, from: 0, to: 440, ticks: [0, 100, 200, 300, 440], unit: 'time in the cycle (ps)' })}
    <Cell x={62} y={184} w={14} h={14} /><Label x={82} y={196} anchor="start" size={13}>register: 40 to output, 20 before the edge</Label>
  </>;
}

function RegisterFilePorts() {
  const rows = [['x0', '0'], ['x1', '5'], ['x2', '7'], ['x3', '12'], ['…', ''], ['x31', '0']];
  return <>
    <Region x={138} y={16} w={124} h={196} label="Register file" tone={tone.store} dash={null} anchor="middle" />
    <Store x={142} y={36} w={108} labelWidth={36} rows={rows.map(([name, value], i) => ({ name, value, strong: i > 0 && i < 4, fill: i === 3 ? tone.value : tone.store }))} />
    <Label x={8} y={57} anchor="start" size={13} tone={tone.logic}>read number 1</Label><Route points={[[98, 52], [116, 52], [116, 77], [140, 77]]} color={tone.logic} />
    <Label x={8} y={110} anchor="start" size={13} tone={tone.logic}>read number 2</Label><Route points={[[98, 105], [140, 105]]} color={tone.logic} />
    <Arrow x1={254} y1={77} x2={318} y2={77} color={tone.value} width={2.6} /><Label x={326} y={82} anchor="start" mono size={15}>5</Label>
    <Arrow x1={254} y1={105} x2={318} y2={105} color={tone.value} width={2.6} /><Label x={326} y={110} anchor="start" mono size={15}>7</Label>
    <Label x={360} y={96} size={13} tone={c.muted}>at once</Label>
    <Label x={8} y={150} anchor="start" size={13} tone={tone.value}>write 12 to 3</Label><Route points={[[92, 145], [116, 145], [116, 133], [140, 133]]} />
    <Label x={8} y={190} anchor="start" size={13} tone={tone.logic}>write enable = 1</Label>
    <Wire d="M108 185H138" tone={tone.logic} dash="4 3" />
    <Label x={326} y={150} size={13} tone={c.muted}>written only at</Label><Label x={326} y={166} size={13} tone={c.muted}>the clock edge</Label>
  </>;
}

export default {
  'what-a-processor-does': [218, LineOfCode],
  layers: [240, Layers],
  'five-jobs': [222, FiveJobs],
  'bits-and-integers': [190, PlaceValue],
  'signed-wheel': [318, SignedWheel],
  'negate-five': [182, NegateFive],
  'sign-extension': [186, SignExtension],
  'counter-wrap': [152, CounterWrap],
  'gate-symbols': [212, GateSymbols],
  'nand-and': [134, NandAnd],
  'gates-and-adders': [250, FullAdder],
  'alu-select': [252, AluSelect],
  'clocks-and-registers': [184, RegisterWave],
  'slowest-path': [206, SlowestPath],
  'register-file-ports': [222, RegisterFilePorts],
};
