import React from 'react';
import { Arrow, Box, c, Cross, Device, Label, Region, Tag, Wire } from '../../../components/lab/SystemFigure.jsx';
import { fitCases, inferenceMemory, squaredError } from '../labs/models.js';
import { Cell, Lines, Padlock, Page, tone } from '../parts.jsx';

function Dial({ x, y, angle, before }) {
  const hand = (degrees, colour, dash) => <line x1={x} y1={y} x2={x + 13 * Math.sin(degrees * Math.PI / 180)} y2={y - 13 * Math.cos(degrees * Math.PI / 180)}
    stroke={colour} strokeWidth="2.6" strokeDasharray={dash} />;
  return <g>
    <circle cx={x} cy={y} r="17" fill={tone.model} fillOpacity=".14" stroke={tone.model} strokeWidth="1.8" />
    {before !== undefined && hand(before, c.axis, '3 2')}
    {hand(angle, tone.model)}
  </g>;
}

function TrainingAndUse() {
  return <>
    <Label x={98} y={18} weight={700}>Training</Label>
    <Label x={302} y={18} weight={700}>Answering a request</Label>
    <path d="M200 8V206" stroke={c.line} />
    <Cell x={14} y={32} w={168} tone={tone.ask}>example text</Cell>
    <Arrow x1={98} y1={60} x2={98} y2={76} color={tone.ask} />
    <rect x="20" y="78" width="156" height="52" rx="6" fill={c.plot} stroke={tone.model} strokeWidth="1.8" />
    <Dial x={50} y={104} angle={40} before={-10} /><Dial x={98} y={104} angle={-60} before={-20} /><Dial x={146} y={104} angle={15} before={70} />
    <Arrow x1={98} y1={132} x2={98} y2={148} />
    <Cell x={14} y={150} w={168}>predicted next piece</Cell>
    <Label x={98} y={198} size={13} tone={tone.model}>each miss turns the dials</Label>
    <Page x={216} y={28} w={76} h={36} tone={tone.evidence}><Label x={250} y={52} size={13}>manual</Label></Page>
    <Cell x={300} y={34} w={88} tone={tone.ask}>question</Cell>
    <Arrow x1={302} y1={64} x2={302} y2={76} color={tone.ask} />
    <rect x="224" y="78" width="156" height="52" rx="6" fill={c.plot} stroke={tone.model} strokeWidth="1.8" />
    <Dial x={254} y={104} angle={40} /><Dial x={302} y={104} angle={-60} /><Dial x={350} y={104} angle={15} />
    <Padlock x={388} y={80} />
    <Arrow x1={302} y1={132} x2={302} y2={148} />
    <Cell x={218} y={150} w={168}>answer</Cell>
    <Label x={302} y={198} size={13} tone={tone.limit}>the dials stay as they are</Label>
  </>;
}

function LossCurve() {
  const px = weight => 54 + (weight - 1) * 82;
  const py = loss => 186 - loss * 9.6;
  const loss = weight => squaredError(weight, fitCases.training);
  const curve = Array.from({ length: 41 }, (_, index) => 1 + index * 0.1);
  return <>
    {[0, 4, 8, 12, 16].map(value => <g key={value}>
      <line x1="54" x2="386" y1={py(value)} y2={py(value)} stroke={value ? c.grid : c.axis} />
      <Label x={46} y={py(value) + 5} anchor="end" size={13} mono tone={c.muted}>{value}</Label>
    </g>)}
    {[1, 2, 3, 4, 5].map(value => <Label key={value} x={px(value)} y={204} size={13} mono tone={c.muted}>{value}</Label>)}
    <Label x={8} y={16} anchor="start" size={13} tone={c.muted}>squared error</Label>
    <Label x={220} y={224} size={13} tone={c.muted}>weight w</Label>
    <polyline points={curve.map(weight => px(weight) + ',' + py(loss(weight))).join(' ')} fill="none" stroke={tone.model} strokeWidth="2.6" />
    <Arrow x1={px(2) + 6} y1={py(4) + 6} x2={px(2.5) - 5} y2={py(1) - 7} color={tone.ask} />
    <circle cx={px(2)} cy={py(4)} r="6" fill={tone.ask} stroke={c.plot} strokeWidth="2" />
    <circle cx={px(2.5)} cy={py(1)} r="6" fill={tone.model} stroke={c.plot} strokeWidth="2" />
    <Label x={px(2) + 12} y={py(4) - 20} anchor="start" size={13}>w = 2 predicts 4: error 4</Label>
    <Label x={px(3.1)} y={py(3)} size={13} tone={tone.model}>w = 2.5: error 1</Label>
  </>;
}

function RankOne() {
  const column = [1, 2];
  const row = [1, 3];
  return <>
    {column.map((value, index) => <Cell key={index} x={16} y={52 + index * 38} w={38} h={38} tone={tone.ask} strong mono size={15}>{value}</Cell>)}
    <Label x={74} y={96} size={18}>×</Label>
    {row.map((value, index) => <Cell key={index} x={92 + index * 38} y={71} w={38} h={38} tone={tone.limit} strong mono size={15}>{value}</Cell>)}
    <Label x={190} y={96} size={18}>=</Label>
    {column.flatMap((a, r) => row.map((b, k) => <Cell key={r + '' + k} x={212 + k * 38} y={52 + r * 38} w={38} h={38} mono size={15}>{a * b}</Cell>))}
    <Label x={35} y={40} size={13} tone={tone.ask}>column</Label>
    <Label x={130} y={60} size={13} tone={tone.limit}>row</Label>
    <Label x={250} y={40} size={13}>matrix</Label>
    <Lines x={300} y={78} anchor="start" lines={['second column', '= 3 × first']} tone={c.muted} />
    <path d="M8 146H392" stroke={c.line} />
    <Label x={8} y={168} anchor="start" size={13} weight={650}>The saving grows with size: 1,000 × 1,000</Label>
    <rect x="20" y="182" width="70" height="70" fill={tone.model} fillOpacity=".25" stroke={tone.model} />
    <Label x={102} y={222} anchor="start" size={13}>1,000,000 numbers</Label>
    <rect x="248" y="182" width="3" height="70" fill={tone.ask} /><rect x="258" y="182" width="70" height="3" fill={tone.limit} />
    <Label x={262} y={222} anchor="start" size={13}>1,000 + 1,000</Label>
  </>;
}

function DenseAndExperts() {
  const expert = (x, y, active, name) => <g key={name}>
    <rect x={x} y={y} width="54" height="34" rx="4" fill={tone.model} fillOpacity={active ? 0.45 : 0.07} stroke={tone.model} strokeWidth={active ? 2.2 : 1.3} strokeDasharray={active ? undefined : '4 3'} />
    <Label x={x + 27} y={y + 22} size={13} halo="none">{name}</Label>
  </g>;
  return <>
    <Label x={86} y={18} weight={700}>Dense block</Label>
    <Cell x={50} y={34} w={72} tone={tone.ask}>“bench”</Cell>
    <Arrow x1={86} y1={62} x2={86} y2={108} color={tone.ask} />
    <rect x="22" y="110" width="128" height="34" rx="4" fill={tone.model} fillOpacity=".45" stroke={tone.model} strokeWidth="2.2" />
    <Label x={86} y={132} size={13} halo="none">all weights used</Label>
    <path d="M168 8V196" stroke={c.line} />
    <Label x={284} y={18} weight={700}>Mixture of experts</Label>
    <Cell x={248} y={34} w={72} tone={tone.ask}>“bench”</Cell>
    <Arrow x1={284} y1={62} x2={284} y2={72} color={tone.ask} />
    <path d="M284 73l22 11l-22 11l-22 -11Z" fill={tone.limit} fillOpacity=".25" stroke={tone.limit} strokeWidth="1.8" />
    <Label x={314} y={88} anchor="start" size={13} tone={tone.limit}>router</Label>
    <Arrow x1={278} y1={94} x2={262} y2={108} color={tone.ask} width={2.6} />
    {[1, 2, 3, 4].map(index => expert(178 + (index - 1) * 55, 110, index === 2, 'E' + index))}
    <Label x={284} y={166} size={13} tone={tone.model}>1 expert works on this token</Label>
    <Label x={284} y={184} size={13} tone={c.muted}>all 4 still take up memory</Label>
    <Label x={86} y={166} size={13} tone={c.muted}>for every token</Label>
  </>;
}

function AdapterUpdate() {
  const grid = (x, y, columns, rows, colour, size = 11) => Array.from({ length: columns * rows }, (_, index) => <rect key={index}
    x={x + index % columns * size} y={y + Math.floor(index / columns) * size} width={size} height={size} fill={colour} fillOpacity=".25" stroke={colour} strokeWidth=".8" />);
  return <>
    <Label x={70} y={18} size={13} weight={700}>Base weights</Label>
    {grid(26, 30, 8, 8, c.axis)}
    <Padlock x={70} y={74} />
    <Label x={70} y={138} size={13} tone={c.muted}>64 numbers, frozen</Label>
    <Label x={142} y={80} size={18}>+</Label>
    {grid(172, 30, 1, 8, tone.model)}
    <Label x={198} y={80} size={15}>×</Label>
    {grid(212, 68, 8, 1, tone.model)}
    <Label x={236} y={18} size={13} weight={700}>Learned change</Label>
    <Label x={236} y={138} size={13} tone={tone.model}>8 + 8 = 16 numbers</Label>
    <Arrow x1={310} y1={74} x2={332} y2={74} />
    <Lines x={338} y={62} anchor="start" lines={['adapted', 'model']} weight={700} />
  </>;
}

function PrecisionStorage() {
  return <>
    {[16, 8, 4].map((bits, index) => {
      const gigabytes = inferenceMemory(0, 1, bits).weightBytes / 1e9;
      const y = 32 + index * 62;
      return <g key={bits}>
        <Label x={8} y={y + 1} anchor="start" size={13} weight={650}>{bits} bits each</Label>
        {Array.from({ length: bits }, (_, bit) => <rect key={bit} x={108 + bit * 10} y={y - 10} width="8" height="12" fill={tone.model} fillOpacity=".35" stroke={tone.model} strokeWidth=".8" />)}
        <rect x="8" y={y + 9} width={gigabytes * 41} height="26" fill={tone.model} fillOpacity=".3" stroke={tone.model} strokeWidth="1.8" />
        <Label x={gigabytes === 8 ? 172 : gigabytes * 41 + 16} y={y + 27} anchor={gigabytes === 8 ? 'middle' : 'start'} size={13} mono halo="none">{gigabytes} GB</Label>
      </g>;
    })}
    <Label x={200} y={212} size={13} tone={c.muted}>4 billion weights, before metadata and working space</Label>
  </>;
}

function CacheGrows() {
  const prompt = ['How', 'often', 'to', 'inspect?'];
  const answer = ['Every', '30', 'days'];
  const rows = [[4, 4, 'Prefill'], [5, 1, 'Decode 1'], [6, 1, 'Decode 2']];
  const w = 42;
  return <>
    {[...prompt, ...answer.slice(0, 2)].map((word, index) => <Label key={word} x={84 + index * w + w / 2 - 2} y={18} size={13} tone={index < 4 ? tone.ask : tone.model}>
      {word === 'inspect?' ? 'insp…' : word}</Label>)}
    <Label x={364} y={18} size={13} weight={700}>writes</Label>
    {rows.map(([held, fresh, name], row) => {
      const y = 32 + row * 58;
      return <g key={name}>
        <Label x={8} y={y + 26} anchor="start" size={13} weight={650}>{name}</Label>
        {Array.from({ length: held }, (_, index) => {
          const isNew = index >= held - fresh;
          return <g key={index}>
            {[0, 1].map(part => <rect key={part} x={84 + index * w} y={y + part * 21} width={w - 5} height="19" rx="2" fill={isNew ? tone.model : tone.state}
              fillOpacity={isNew ? 0.5 : 0.18} stroke={isNew ? tone.model : tone.state} strokeWidth={isNew ? 2 : 1.2} />)}
            <Label x={84 + index * w + 18.5} y={y + 14} size={13} halo="none">K</Label>
            <Label x={84 + index * w + 18.5} y={y + 35} size={13} halo="none">V</Label>
          </g>;
        })}
        <Label x={364} y={y + 26} size={13} tone={tone.model}>“{answer[row]}”</Label>
      </g>;
    })}
    <rect x="84" y="210" width="14" height="14" fill={tone.model} fillOpacity=".5" stroke={tone.model} /><Label x={104} y={222} anchor="start" size={13}>worked out now</Label>
    <rect x="226" y="210" width="14" height="14" fill={tone.state} fillOpacity=".18" stroke={tone.state} /><Label x={246} y={222} anchor="start" size={13}>read from the cache</Label>
  </>;
}

function CacheTensor() {
  return <>
    <Cell x={8} y={84} w={66} tone={tone.ask}>1 token</Cell>
    <Arrow x1={78} y1={97} x2={96} y2={97} color={tone.ask} />
    {[4, 3, 2, 1, 0].map(index => <rect key={index} x={100 + index * 7} y={42 - index * 7} width="232" height="106" rx="5" fill={c.plot} stroke={tone.state} strokeWidth="1.5" />)}
    <Label x={300} y={166} size={13} tone={tone.state}>24 layers</Label>
    {['Keys', 'Values'].map((name, row) => <g key={name}>
      <Label x={150} y={69 + row * 48} anchor="end" size={13}>{name}</Label>
      {Array.from({ length: 8 }, (_, index) => <rect key={index} x={158 + index * 20} y={52 + row * 48} width="18" height="26" rx="2" fill={tone.state} fillOpacity=".35" stroke={tone.state} />)}
    </g>)}
    <Label x={236} y={94} size={13} tone={c.muted}>8 heads across</Label>
    <Label x={8} y={196} anchor="start" size={13}>One cell: 128 numbers × 2 bytes = 256 bytes</Label>
    <Label x={8} y={216} anchor="start" size={13}>One layer: 2 × 8 cells = 4,096 bytes = 4 KiB</Label>
    <Label x={8} y={236} anchor="start" size={13} weight={700} tone={tone.state}>One token: 24 layers × 4 KiB = 96 KiB</Label>
  </>;
}

function SharedHeads() {
  const panel = (left, title, shared, note) => <g>
    <Label x={left + 90} y={18} weight={700}>{title}</Label>
    {Array.from({ length: 8 }, (_, index) => {
      const x = left + 13 + index * 22;
      const group = Math.floor(index / shared);
      const kx = left + 13 + (group * shared + (shared - 1) / 2) * 22;
      return <g key={index}>
        <line x1={x} y1="58" x2={kx} y2="98" stroke={c.axis} strokeWidth="1.5" />
        <circle cx={x} cy="50" r="8" fill={tone.ask} fillOpacity=".3" stroke={tone.ask} strokeWidth="1.6" />
        {index % shared === 0 && <rect x={kx - 9} y="98" width="18" height="30" rx="3" fill={tone.state} fillOpacity=".4" stroke={tone.state} strokeWidth="1.8" />}
      </g>;
    })}
    <Label x={left + 90} y={150} size={13} tone={tone.state}>{note}</Label>
  </g>;
  return <>
    {panel(8, 'One each', 1, 'cache for 8 heads')}
    {panel(212, 'Shared in fours', 4, 'cache for 2: a quarter')}
    <path d="M200 8V156" stroke={c.line} />
    <Label x={200} y={178} size={13} tone={c.muted}>circles ask, blocks are stored keys and values</Label>
  </>;
}

function MemoryFit() {
  const { kvBytes } = inferenceMemory(4096, 1, 4);
  const px = 95;
  const each = kvBytes / 1e9 * px;
  return <>
    <Label x={200} y={18} weight={700}>One 4 GB device, answers of 4,096 tokens</Label>
    <rect x="10" y="34" width="380" height="54" fill={c.axis} fillOpacity=".06" stroke={c.axis} strokeWidth="2.4" />
    <rect x="10" y="34" width={2 * px} height="54" fill={tone.model} fillOpacity=".3" stroke={tone.model} strokeWidth="1.8" />
    <Label x={10 + px} y={66} size={13} halo="none">weights 2 GB</Label>
    {[0, 1, 2].map(index => <g key={index}>
      <rect x={200 + index * each} y="34" width={each} height="54" fill={tone.state} fillOpacity=".3" stroke={tone.state} strokeWidth="1.8" />
      <Label x={200 + (index + 0.5) * each} y={66} size={13} halo="none">{index + 1}</Label>
    </g>)}
    <rect x={390 - px / 2} y="34" width={px / 2} height="54" fill={tone.limit} fillOpacity=".2" stroke={tone.limit} strokeWidth="1.8" strokeDasharray="4 3" />
    <Label x={200 + 1.5 * each} y={107} size={13} tone={tone.state}>0.403 GB each</Label>
    <Label x={392} y={107} anchor="end" size={13} tone={tone.limit}>spare 0.5</Label>
    <rect x={258} y="126" width={each} height="40" fill={tone.state} fillOpacity=".08" stroke={tone.stop} strokeWidth="1.8" strokeDasharray="4 3" />
    <Label x={258 + each / 2} y={151} size={13} halo="none">4</Label>
    <Cross x={314} y={146} />
    <Lines x={246} y={142} anchor="end" lines={['a fourth needs 0.403 GB', 'but only 0.29 GB is free']} tone={tone.stop} />
  </>;
}

function ServingTimeline() {
  const px = seconds => 20 + seconds * 900;
  const arrivals = [0.18, 0.23, 0.28, 0.33, 0.38];
  return <>
    <rect x={px(0)} y="42" width={72} height="34" fill={tone.limit} fillOpacity=".25" stroke={tone.limit} strokeWidth="1.8" />
    <rect x={px(0.08)} y="42" width={90} height="34" fill={tone.model} fillOpacity=".25" stroke={tone.model} strokeWidth="1.8" />
    <Label x={px(0.04)} y={64} size={13} halo="none">waiting</Label>
    <Label x={px(0.13)} y={64} size={13} halo="none">prefill</Label>
    <line x1={px(0.18)} x2={px(0.38)} y1="59" y2="59" stroke={tone.model} strokeWidth="2" />
    {arrivals.map((at, index) => <g key={at}>
      <line x1={px(at)} x2={px(at)} y1="59" y2="108" stroke={c.grid} strokeWidth="1.5" />
      <circle cx={px(at)} cy="59" r="11" fill={tone.evidence} fillOpacity=".9" stroke={c.plot} strokeWidth="2" />
      <text x={px(at)} y="64" textAnchor="middle" fontSize="13" fontWeight="700" fill={c.plot}>{index + 1}</text>
      <Label x={px(at)} y={124} size={13} mono tone={c.muted}>{at.toFixed(2)}</Label>
    </g>)}
    <Label x={px(0)} y={124} size={13} mono anchor="start" tone={c.muted}>0</Label>
    <Wire d={`M${px(0)} 34v-8H${px(0.18) - 2}v8`} tone={tone.limit} width={1.6} />
    <Label x={px(0.09)} y={18} size={13} tone={tone.limit}>first token: 0.18 s</Label>
    <Wire d={`M${px(0.18) + 3} 34v-8H${px(0.38)}v8`} tone={tone.model} width={1.6} />
    <Label x={px(0.28)} y={18} size={13} tone={tone.model}>4 gaps of 0.05 s</Label>
    <Label x={200} y={146} size={13} tone={c.muted}>seconds after the request</Label>
  </>;
}

function BatchingTwoWays() {
  const w = 34;
  const plans = [
    ['Wait for the whole batch', [[['A', 0, 6], ['C', 6, 3]], [['B', 0, 2], ['D', 6, 1]]], 9],
    ['Refill a slot as soon as it is free', [[['A', 0, 6]], [['B', 0, 2], ['C', 2, 3], ['D', 5, 1]]], 6],
  ];
  const tones = { A: tone.model, B: tone.ask, C: tone.evidence, D: tone.state };
  return <>
    {plans.map(([title, slots, end], plan) => {
      const y = 28 + plan * 112;
      return <g key={title}>
        <Label x={64} y={y - 10} anchor="start" size={13} weight={700}>{title}</Label>
        {slots.map((jobs, slot) => <g key={slot}>
          <Label x={8} y={y + 20 + slot * 32} anchor="start" size={13}>Slot {slot + 1}</Label>
          <rect x="64" y={y + slot * 32} width={end * w} height="28" fill="none" stroke={c.axis} strokeDasharray="3 3" />
          {jobs.map(([name, from, count]) => <g key={name}>{Array.from({ length: count }, (_, index) => <Cell key={index} x={64 + (from + index) * w + 1} y={y + slot * 32 + 1} w={w - 2} tone={tones[name]}>{name}</Cell>)}</g>)}
        </g>)}
        <line x1={64 + end * w} x2={64 + end * w} y1={y - 6} y2={y + 66} stroke={c.ink} strokeWidth="2" />
        <Label x={64 + end * w} y={y + 82} anchor={plan ? 'middle' : 'end'} size={13}>done after {end} steps</Label>
      </g>;
    })}
    <Label x={166} y={76} size={13} tone={tone.limit}>idle</Label>
  </>;
}

function OneLoadManyTokens() {
  const load = x => <g>
    <rect x={x + 6} y="30" width="164" height="30" rx="4" fill={tone.model} fillOpacity=".35" stroke={tone.model} strokeWidth="1.8" />
    <Label x={x + 88} y={50} size={13} halo="none">fetch 2 GB of weights</Label>
    <Arrow x1={x + 88} y1={62} x2={x + 88} y2={78} color={tone.model} />
  </g>;
  return <>
    <Label x={98} y={18} size={13} weight={700}>Prefill</Label><Label x={302} y={18} size={13} weight={700}>Decode</Label>
    {load(10)}{load(214)}
    {Array.from({ length: 100 }, (_, index) => <rect key={index} x={19 + index % 20 * 8} y={84 + Math.floor(index / 20) * 9} width="6" height="6" fill={tone.ask} />)}
    <rect x="299" y="102" width="6" height="6" fill={tone.evidence} />
    <Label x={98} y={150} size={13}>serves 100 prompt tokens</Label><Label x={302} y={150} size={13}>serves one new token</Label>
    <path d="M200 8V156" stroke={c.line} />
  </>;
}

function WeightTransfer() {
  return <>
    <Device kind="database" x={50} y={68} tone={tone.model} label="Memory" sub="2 GB of weights" size={13} scale={1.3} />
    <rect x="96" y="52" width="196" height="32" rx="4" fill={c.axis} fillOpacity=".08" stroke={c.axis} strokeWidth="1.8" />
    {Array.from({ length: 7 }, (_, index) => <rect key={index} x={104 + index * 26} y="58" width="22" height="20" fill={tone.model} fillOpacity=".35" stroke={tone.model} />)}
    <Label x={194} y={40} size={13} tone={tone.limit}>at most 100 GB each second</Label>
    <Device kind="chip" x={344} y={68} tone={tone.evidence} label="Processor" sub="one step" size={13} scale={1.3} />
    <Label x={194} y={142} mono>2 ÷ 100 = 0.02 s</Label>
    <Label x={194} y={164} size={13} tone={c.muted}>to fetch the weights for one step: at most 50 steps a second</Label>
  </>;
}

function FileEngineServer() {
  return <>
    <Page x={8} y={58} w={92} h={92} tone={tone.model} title="File">
      <Lines x={18} y={97} anchor="start" lines={['weights', 'word pieces', 'settings']} weight={500} />
    </Page>
    <Arrow x1={104} y1={104} x2={138} y2={104} />
    <Region x={122} y={26} w={166} h={150} label="Model server" tone={tone.app} dash={null} />
    <Device kind="chip" x={194} y={96} tone={tone.model} label="Engine" sub="does the maths" size={13} scale={1.3} labelY={42} />
    <rect x="278" y="84" width="20" height="40" fill={c.plot} stroke={tone.app} strokeWidth="2" />
    <Arrow x1={336} y1={96} x2={300} y2={96} color={tone.ask} />
    <Arrow x1={300} y1={113} x2={336} y2={113} color={tone.model} />
    <Device kind="laptop" x={362} y={102} tone={tone.ask} label="App" size={13} />
    <Label x={330} y={70} size={13} tone={c.muted}>address</Label>
  </>;
}

function AdapterShapes() {
  return <>
    <Region x={6} y={24} w={112} h={150} label="App" tone={tone.app} dash={null} />
    <Cell x={18} y={52} w={88} tone={tone.ask}>messages</Cell>
    <Lines x={62} y={118} lines={['text', 'usage', 'errors']} tone={tone.evidence} />
    <Label x={62} y={166} size={13} tone={c.muted}>one shape</Label>
    {[['Local', ['message', '.content'], 24], ['Hosted', ['choices[0]', '.message.content'], 112]].map(([name, path, y]) => <g key={name}>
      <Arrow x1={120} y1={y + 24} x2={152} y2={y + 24} color={tone.ask} />
      <Arrow x1={152} y1={y + 42} x2={120} y2={y + 42} color={tone.evidence} />
      <Box x={155} y={y + 6} w={76} h={54} lines={[name, 'adapter']} size={13} tone={tone.app} strong />
      <Arrow x1={233} y1={y + 24} x2={258} y2={y + 24} color={tone.ask} />
      <Arrow x1={258} y1={y + 42} x2={233} y2={y + 42} color={tone.evidence} />
      <rect x="261" y={y} width="133" height="66" rx="5" fill={tone.model} fillOpacity=".06" stroke={tone.model} strokeWidth="1.8" />
      <Label x={327} y={y + 20} size={13} weight={700}>{name} reply</Label>
      <Lines x={327} y={y + 38} lines={path} tone={tone.evidence} />
    </g>)}
  </>;
}

function RouteByData() {
  return <>
    <Region x={6} y={20} w={262} h={186} label="Approved local boundary" tone={tone.evidence} dash={null} />
    <Cell x={18} y={48} w={108} tone={tone.stop}>Restricted note</Cell>
    <Device kind="chip" x={222} y={62} tone={tone.model} label="Local model" size={13} />
    <Arrow x1={130} y1={61} x2={196} y2={61} color={tone.ask} />
    <Cross x={166} y={61} />
    <Label x={166} y={46} size={13} tone={tone.stop}>timeout</Label>
    <Arrow x1={72} y1={78} x2={72} y2={138} color={tone.evidence} width={2.6} />
    <Box x={18} y={142} w={160} h={48} lines={['Show the excerpt', 'or wait for a person']} size={13} tone={tone.evidence} strong />
    <Wire d="M112 78V112H258" tone={tone.stop} dash="5 4" />
    <Cross x={268} y={112} />
    <Lines x={196} y={132} anchor="start" lines={['stays', 'inside']} tone={tone.stop} />
    <Device kind="cloud" x={348} y={62} tone={tone.model} label="Hosted" sub="model" size={13} />
    <Cell x={296} y={164} w={98} tone={tone.ask}>Public demo</Cell>
    <Arrow x1={346} y1={160} x2={346} y2={118} color={tone.ask} />
  </>;
}

function CostPerTask() {
  const px = tasks => 54 + (tasks - 200) * 0.32;
  const py = cost => 176 - cost * 1200;
  const curve = Array.from({ length: 51 }, (_, index) => 200 + index * 20);
  return <>
    {[0, 0.04, 0.08, 0.12].map(value => <g key={value}>
      <line x1="54" x2="374" y1={py(value)} y2={py(value)} stroke={value ? c.grid : c.axis} />
      <Label x={47} y={py(value) + 5} anchor="end" size={13} mono tone={c.muted}>{value.toFixed(2)}</Label>
    </g>)}
    {[200, 400, 600, 800, 1000, 1200].map(value => <Label key={value} x={px(value)} y={195} size={13} mono tone={c.muted}>{value}</Label>)}
    <Label x={8} y={16} anchor="start" size={13} tone={c.muted}>USD per success</Label>
    <Label x={214} y={214} size={13} tone={c.muted}>successful tasks each day, at 24 USD a day</Label>
    <line x1="54" x2="374" y1={py(0.06)} y2={py(0.06)} stroke={tone.model} strokeWidth="2.4" strokeDasharray="6 4" />
    <Label x={374} y={py(0.06) - 8} anchor="end" size={13} tone={tone.model}>hosted: 0.06 each</Label>
    <polyline points={curve.map(tasks => px(tasks) + ',' + py(24 / tasks)).join(' ')} fill="none" stroke={tone.limit} strokeWidth="2.6" />
    {[[300, 0.08], [600, 0.04], [1200, 0.02]].map(([tasks, cost]) => <g key={tasks}>
      <circle cx={px(tasks)} cy={py(cost)} r="6" fill={tone.limit} stroke={c.plot} strokeWidth="2" />
      <Label x={px(tasks) + (tasks === 1200 ? 4 : 11)} y={py(cost) + (tasks === 1200 ? -14 : -9)} anchor={tasks === 1200 ? 'end' : 'start'} size={13}>{tasks.toLocaleString('en')} tasks: {cost.toFixed(2)}</Label>
    </g>)}
  </>;
}

export default {
  'weights-and-training': [208, TrainingAndUse],
  'loss-curve': [232, LossCurve],
  'rank-one': [262, RankOne],
  'dense-and-experts': [196, DenseAndExperts],
  'adapter-update': [150, AdapterUpdate],
  'precision-storage': [222, PrecisionStorage],
  'kv-cache': [232, CacheGrows],
  'cache-tensor': [246, CacheTensor],
  'shared-heads': [188, SharedHeads],
  'memory-fit': [176, MemoryFit],
  'inference-serving': [156, ServingTimeline],
  'batching-two-ways': [226, BatchingTwoWays],
  'one-load': [162, OneLoadManyTokens],
  'weight-transfer': [174, WeightTransfer],
  'runtime-adapters': [186, FileEngineServer],
  'adapter-shapes': [184, AdapterShapes],
  'route-by-data': [214, RouteByData],
  'cost-per-task': [222, CostPerTask],
};
