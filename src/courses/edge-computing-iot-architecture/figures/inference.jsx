import React from 'react';
import { Arrow, c, Device, Label, Region, Tag, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Bar, Battery, Kind, Note, tone } from './parts.jsx';

// A night photo is dark in both themes.
const night = '#1b2433';

/** A small picture of the valley, with or without smoke. */
function Photo({ x, y, w = 40, h = 28, smoke = false, dark = false }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect width={w} height={h} rx="2" fill={dark ? night : c.plot} stroke={tone.observation} strokeWidth="1.6" />
    <path d={`M1 ${h - 1}V${h * 0.7}L${w * 0.3} ${h * 0.45}L${w * 0.55} ${h * 0.75}L${w * 0.78} ${h * 0.5}L${w - 1} ${h * 0.7}V${h - 1}Z`} fill={tone.idle} fillOpacity=".5" />
    {smoke && <path d={`M${w * 0.32} ${h * 0.42}q-5 -4 0 -7t1 -6M${w * 0.42} ${h * 0.45}q-4 -4 1 -8t0 -6`} fill="none" stroke={c.muted} strokeWidth="2.4" />}
  </g>;
}

function TrainAndRun() {
  return <>
    <Tag y={16}>TRAINING · in the cloud, now and then</Tag>
    {[0, 1, 2].map(index => <Photo key={index} x={8 + index * 12} y={34 + index * 10} smoke={index === 2} />)}
    <Note x={8} y={98} anchor="start">1,000 images</Note><Note x={8} y={114} anchor="start" tone={c.muted}>with labels</Note>
    <Arrow x1={78} y1={60} x2={130} y2={60} color={tone.observation} />
    <Device kind="chip" x={160} y={60} tone={tone.compute} scale={1.2} /><Note x={160} y={104} tone={tone.compute}>guess</Note>
    <Arrow x1={186} y1={60} x2={250} y2={60} color={tone.compute} /><Bar x={254} y={42} w={138} h={36} color={tone.wait} label="compare with label" />
    <path d="M323 80V120H184" fill="none" stroke={tone.wait} strokeWidth="2" /><Arrow x1={184} y1={120} x2={168} y2={110} color={tone.wait} /><Note x={266} y={138} tone={tone.wait}>adjust the weights</Note>
    <path d="M8 156H392" stroke={c.line} strokeWidth="1.5" />
    <Tag y={176}>INFERENCE · on the gateway, every minute</Tag>
    <Photo x={14} y={192} w={50} h={34} smoke /><Arrow x1={70} y1={209} x2={130} y2={209} color={tone.observation} />
    <Device kind="chip" x={160} y={209} tone={tone.compute} scale={1.2} /><Note x={160} y={249} tone={tone.compute}>weights stay fixed</Note>
    <Arrow x1={186} y1={209} x2={250} y2={209} color={tone.compute} /><Kind kind="estimate" x={254} y={192} w={138} h={34} lines={['smoke 0.91']} />
  </>;
}

function MultiplyAdd() {
  const rows = [['0.6', '0.5', '0.30'], ['0.2', '−0.8', '−0.16'], ['0.9', '1.0', '0.90']];
  return <>
    <Note x={34} y={18}>input</Note><Note x={138} y={18}>× weight</Note><Note x={240} y={18}>product</Note><Note x={350} y={18}>sum</Note>
    {rows.map(([input, weight, product], index) => {
      const y = 30 + index * 48;
      return <g key={input}>
        <Bar x={8} y={y} w={52} h={32} color={tone.observation} label={input} /><Arrow x1={64} y1={y + 16} x2={108} y2={y + 16} color={tone.observation} />
        <Bar x={112} y={y} w={52} h={32} color={tone.compute} strong label={weight} /><Arrow x1={168} y1={y + 16} x2={210} y2={y + 16} color={tone.compute} />
        <Bar x={214} y={y} w={52} h={32} color={tone.compute} label={product} /><Arrow x1={270} y1={y + 16} x2={318} y2={94 + (index - 1) * 12} color={tone.compute} />
      </g>;
    })}
    <circle cx="350" cy="94" r="28" fill={tone.compute} fillOpacity=".2" stroke={tone.compute} strokeWidth="2.4" /><Label x={350} y={99} halo="none" weight={700}>1.04</Label>
    <Note x={200} y={190}>three multiply–add steps; the smoke model needs 1.6 billion</Note>
  </>;
}

function Offload() {
  const layers = [1, 2, 3, 4, 5];
  const at = index => 100 + index * 62;
  return <>
    <Region x={76} y={20} w={316} h={62} label="NPU" tone={tone.compute} /><Region x={76} y={118} w={316} h={62} label="CPU" tone={tone.idle} />
    <Photo x={8} y={34} w={44} h={32} smoke /><Arrow x1={54} y1={50} x2={82} y2={50} color={tone.observation} />
    {layers.map((layer, index) => index === 2
      ? <Bar key={layer} x={at(index) - 16} y={134} w={52} h={32} color={tone.idle} label="layer 3" />
      : <Bar key={layer} x={at(index) - 16} y={36} w={52} h={32} color={tone.compute} label={'layer ' + layer} />)}
    <Arrow x1={at(1) + 14} y1={70} x2={at(2) - 6} y2={132} color={tone.wait} width={2.6} /><Arrow x1={at(2) + 26} y1={132} x2={at(3) + 6} y2={70} color={tone.wait} width={2.6} />
    <Note x={at(1) - 4} y={106} anchor="end" tone={tone.wait}>copy</Note><Note x={at(3) + 6} y={106} anchor="start" tone={tone.wait}>copy back</Note>
    <Note x={200} y={204}>The NPU has no circuit for layer 3, so the CPU runs it</Note>
  </>;
}

function AlertCounts() {
  const dots = (count, columns, x, y, color, hollow) => Array.from({ length: count }, (_, index) =>
    <circle key={x + '-' + index} cx={x + (index % columns) * 15} cy={y + Math.floor(index / columns) * 15} r="5" fill={hollow ? c.plot : color} stroke={color} strokeWidth="2" />);
  return <>
    <rect x="12" y="34" width="228" height="104" rx="6" fill={tone.observation} fillOpacity=".08" stroke={tone.observation} strokeWidth="2" />
    <rect x="84" y="46" width="304" height="104" rx="6" fill={tone.decision} fillOpacity=".08" stroke={tone.decision} strokeWidth="2.4" strokeDasharray="7 4" />
    <Note x={12} y={24} anchor="start" tone={tone.observation}>40 images with real smoke</Note><Note x={388} y={172} anchor="end" tone={tone.decision}>60 alerts</Note>
    {dots(4, 2, 40, 64, tone.fault, true)}{dots(36, 9, 100, 66, tone.observation)}{dots(24, 8, 266, 66, tone.idle)}
    <Note x={47} y={112} tone={tone.fault}>4 missed</Note><Note x={160} y={132}>36 found</Note><Note x={318} y={132}>24 false alerts</Note>
    <Note x={12} y={200} anchor="start">Recall: 36 of the 40 = 0.90</Note><Note x={12} y={220} anchor="start">Precision: 36 of the 60 = 0.60</Note>
  </>;
}

function ConfirmSteps() {
  return <>
    <path d="M14 78H262" stroke={c.axis} strokeWidth="1.6" /><path d="M288 14V158" stroke={c.line} strokeWidth="1.6" />
    <Photo x={14} y={34} w={54} h={36} smoke /><Photo x={154} y={34} w={54} h={36} smoke />
    <Note x={41} y={24}>14:02</Note><Note x={181} y={24}>14:03</Note>
    <Kind kind="estimate" x={8} y={90} w={82} h={28} lines={['0.71']} /><Kind kind="estimate" x={148} y={90} w={82} h={28} lines={['0.88']} />
    <Kind kind="decision" x={8} y={130} w={106} h={28} lines={['advisory']} /><Kind kind="decision" x={148} y={130} w={106} h={28} lines={['confirmed']} />
    <Arrow x1={116} y1={144} x2={144} y2={144} color={tone.decision} />
    <Note x={342} y={24}>02:00</Note><Photo x={315} y={34} w={54} h={36} dark />
    <Note x={342} y={96} tone={tone.fault}>no usable score</Note><Note x={342} y={130}>save it for</Note><Note x={342} y={147}>a person</Note>
  </>;
}

function StorageBits() {
  return <>
    <Note x={8} y={20} anchor="start">One weight in FP32: 32 bits</Note>
    {Array.from({ length: 32 }, (_, index) => <rect key={index} x={8 + index * 12} y="28" width="12" height="28" fill={tone.compute} fillOpacity=".2" stroke={tone.compute} />)}
    <Note x={8} y={82} anchor="start">The same weight in INT8: 8 bits</Note>
    {Array.from({ length: 8 }, (_, index) => <rect key={index} x={8 + index * 12} y="90" width="12" height="28" fill={tone.compute} fillOpacity=".4" stroke={tone.compute} />)}
    <Note x={118} y={109} anchor="start">one quarter of the space</Note>
    <Note x={8} y={150} anchor="start">All 3.5 million weights</Note>
    <Bar x={8} y={158} w={280} h={26} color={tone.compute} label="FP32: 14 MB" /><Bar x={8} y={190} w={70} h={26} color={tone.compute} strong label="3.5 MB" /><Note x={88} y={208} anchor="start">INT8</Note>
  </>;
}

function NumberLines() {
  const x = value => 30 + (value + 0.8) * 170;
  const zoom = value => 200 + (value - 0.50196) * 15000;
  return <>
    <Note x={8} y={16} anchor="start">Real weight</Note><Note x={x(-0.8) + 8} y={88} anchor="start">Stored code</Note>
    <path d={`M${x(-0.8)} 46H${x(1.2)}M${x(-0.8)} 96H${x(1.2)}`} stroke={c.axis} strokeWidth="2" />
    {[[-0.8, '−0.8', 0, tone.idle], [0, '0', 102, tone.compute], [0.5, '0.5', 166, tone.observation], [1.2, '1.2', 255, tone.idle]].map(([value, name, code, color]) => <g key={code}>
      <Arrow x1={x(value)} y1={50} x2={x(value)} y2={92} color={color === tone.idle ? c.muted : color} /><Note x={x(value)} y={38} mono>{name}</Note><Note x={x(value)} y={114} mono weight={700}>{code}</Note></g>)}
    <Note x={x(0) + 8} y={76} anchor="start" tone={tone.compute}>zero point</Note>
    <path d={`M${x(0.5)} 120L${zoom(0.489)} 148M${x(0.5)} 120L${zoom(0.5135)} 148`} stroke={c.axis} strokeDasharray="3 3" strokeWidth="1.4" />
    <path d={`M${zoom(0.489)} 176H${zoom(0.5135)}`} stroke={c.axis} strokeWidth="2" />
    {[[165, 0.4941], [166, 0.50196], [167, 0.5098]].map(([code, value]) => <g key={code}><path d={`M${zoom(value)} 168v16`} stroke={tone.compute} strokeWidth="3" /><Note x={zoom(value)} y={202} mono weight={700}>{code}</Note><Note x={zoom(value)} y={219} mono weight={500} tone={c.muted}>{value.toFixed(3)}</Note></g>)}
    <circle cx={zoom(0.5)} cy="176" r="6" fill={tone.observation} /><Note x={zoom(0.5) - 10} y={164} anchor="end" tone={tone.observation}>0.500</Note>
    <Note x={200} y={243}>rounded to the nearest step, 0.002 away</Note>
  </>;
}

function OutlierRange() {
  const x = value => 24 + (value + 0.8) * 52;
  const weights = [-0.7, -0.45, -0.3, -0.1, 0.05, 0.2, 0.4, 0.65, 0.9, 1.1];
  const row = (y, title, end, scale, outlier) => <g>
    <Note x={24} y={y - 26} anchor="start">{title}</Note>
    <path d={`M${x(-0.8)} ${y}H${x(end)}`} stroke={c.axis} strokeWidth="1.6" />
    {Array.from({ length: 17 }, (_, index) => <path key={index} d={`M${x(-0.8 + (end + 0.8) * index / 16)} ${y - 9}v18`} stroke={tone.compute} strokeWidth="1.8" />)}
    {weights.map(value => <circle key={value} cx={x(value)} cy={y} r="3.6" fill={tone.observation} />)}
    {outlier && <circle cx={x(6)} cy={y} r="6" fill={tone.fault} />}
    <Note x={24} y={y + 28} anchor="start">{scale}</Note>
  </g>;
  return <>
    {row(50, 'Range −0.8 to 1.2', 1.2, 'step 0.0078')}
    {row(130, 'One outlier stretches the range to 6.0', 6, 'step 0.027: neighbours share a code', true)}
    <Note x={x(6)} y={114} anchor="end" tone={tone.fault}>outlier</Note>
    <Note x={24} y={188} anchor="start" tone={c.muted}>16 of the 255 steps are drawn</Note>
  </>;
}

function TwoLimits() {
  const row = (y, title, bars, end, note) => <g>
    <Label x={8} y={y} anchor="start">{title}</Label>
    {bars.map(([name, width, label, color], index) => <g key={name}><Note x={80} y={y + 28 + index * 32} anchor="end">{name}</Note><Bar x={88} y={y + 10 + index * 32} w={width} h={26} color={color} label={width > 60 ? label : undefined} />{width <= 60 && <Note x={96 + width} y={y + 28 + index * 32} anchor="start">{label}</Note>}</g>)}
    <line x1={end} x2={end} y1={y + 4} y2={y + 76} stroke={c.ink} strokeWidth="1.8" strokeDasharray="5 3" /><Note x={end} y={y + 92} anchor="end" weight={700}>{note}</Note>
  </g>;
  return <>
    {row(18, 'Smoke model on the CPU, FP32', [['arithmetic', 280, '800 ms', tone.compute], ['memory', 2, '4 ms', tone.link]], 368, 'arithmetic decides: 800 ms')}
    {row(138, '60M weights, 1B operations, on the NPU, INT8', [['arithmetic', 47, '2.5 ms', tone.compute], ['memory', 280, '15 ms', tone.link]], 368, 'memory decides: 15 ms')}
  </>;
}

function ManyLanes() {
  const cell = (x, y, size) => <g key={x + '-' + y}><rect x={x} y={y} width={size} height={size} rx="2" fill={tone.compute} fillOpacity=".25" stroke={tone.compute} strokeWidth="1.4" />{size > 20 && <Note x={x + size / 2} y={y + size / 2 + 5} halo="none">×</Note>}</g>;
  return <>
    <Label x={98} y={18}>CPU</Label><Label x={300} y={18}>NPU</Label>
    {[0, 1, 2, 3].map(index => cell(38 + index * 30, 40, 26))}
    <Note x={98} y={88}>a few at a time,</Note><Note x={98} y={105}>but any instruction</Note>
    {Array.from({ length: 128 }, (_, index) => cell(212 + (index % 16) * 11, 34 + Math.floor(index / 16) * 11, 9))}
    <Note x={300} y={142}>very many at once,</Note><Note x={300} y={159}>but only what it was built for</Note>
    <Note x={98} y={142} tone={tone.compute}>6 billion / s</Note><Note x={300} y={186} tone={tone.compute}>400 billion / s</Note><Note x={98} y={186} tone={c.muted}>INT8 operations</Note>
  </>;
}

function SizeAndSpeed() {
  return <>
    <Label x={8} y={20} anchor="start">Size: four times smaller</Label>
    <Note x={48} y={48} anchor="end">FP32</Note><Bar x={56} y={30} w={320} h={26} color={tone.link} label="14 MB" /><Note x={48} y={80} anchor="end">INT8</Note><Bar x={56} y={62} w={80} h={26} color={tone.link} strong label="3.5 MB" />
    <Label x={8} y={122} anchor="start">Time on the CPU: three times shorter</Label>
    <Note x={48} y={150} anchor="end">FP32</Note><Bar x={56} y={132} w={320} h={26} color={tone.compute} label="805 ms" /><Note x={48} y={182} anchor="end">INT8</Note><Bar x={56} y={164} w={108} h={26} color={tone.compute} strong label="272 ms" />
    <path d="M136 62V104M136 128V198" stroke={c.muted} strokeDasharray="4 3" strokeWidth="1.5" /><Note x={136} y={212} tone={c.muted}>a quarter</Note>
  </>;
}

function MemoryBudget() {
  const parts = [['Linux', 900, tone.idle], ['broker, database', 1100, tone.link], ['spool', 500, tone.link], ['runtime', 300, tone.compute], ['', 74, tone.compute], ['margin', 1126, tone.decision]];
  let start = 8;
  return <>
    <Note x={8} y={20} anchor="start">The gateway’s 4 GB of RAM</Note>
    {parts.map(([name, size, color], index) => {
      const x = start;
      const w = size * 0.096;
      start += w;
      return <g key={index}><Bar x={x} y={30} w={w} h={52} color={color} strong={index === 4} dash={index === 5 ? '5 3' : undefined} />
        {index !== 1 && index < 4 && <Note x={index === 3 ? x + w - 6 : x + w / 2} y={index === 3 ? 100 : 61} anchor={index === 3 ? 'end' : 'middle'} halo={index === 3 ? undefined : 'none'}>{name}</Note>}
        {index === 1 && <><Note x={x + w / 2} y={52} halo="none">broker and</Note><Note x={x + w / 2} y={69} halo="none">database</Note></>}
        {index === 5 && <Note x={x + w / 2} y={61} halo="none">margin</Note>}</g>;
    })}
    <Arrow x1={279} y1={126} x2={279} y2={86} color={tone.compute} /><Note x={392} y={143} anchor="end" tone={tone.compute}>the model: weights and working values</Note>
    <Note x={8} y={172} anchor="start" tone={c.muted}>Example sizes. Measure them while everything runs.</Note>
  </>;
}

function SolarDay() {
  return <>
    <circle cx="36" cy="40" r="16" fill={tone.wait} fillOpacity=".4" stroke={tone.wait} strokeWidth="2.4" /><path d="M36 16V10M36 64V70M12 40H6M60 40H66M19 23L15 19M53 23L57 19M19 57L15 61M53 57L57 61" stroke={tone.wait} strokeWidth="2.4" />
    <path d="M22 88H76L64 122H10Z" fill={tone.link} fillOpacity=".2" stroke={tone.link} strokeWidth="2" /><path d="M40 88L28 122M58 88L46 122M16 105H70" stroke={tone.link} strokeWidth="1.4" /><Note x={42} y={142}>60 W panel</Note>
    <Arrow x1={82} y1={104} x2={150} y2={104} color={tone.decision} width={6.8} head={13} /><Note x={114} y={84} tone={tone.decision}>135 Wh</Note>
    <Battery x={156} y={82} w={84} h={44} level={0.62} /><Note x={200} y={148}>600 Wh usable</Note>
    <Arrow x1={250} y1={104} x2={320} y2={104} color={tone.compute} width={7.3} head={13} /><Note x={284} y={84} tone={tone.compute}>145.3 Wh</Note>
    <Device kind="gateway" x={354} y={104} tone={tone.compute} label="Gateway" size={13} />
    <Arrow x1={200} y1={52} x2={200} y2={76} color={tone.fault} /><Note x={200} y={42} tone={tone.fault}>10.3 Wh less every day</Note>
    <Note x={8} y={182} anchor="start">What the gateway uses</Note>
    <Bar x={8} y={190} w={378} h={28} color={tone.idle} label="computer and modem, 144 Wh" /><rect x="387" y="190" width="4" height="28" fill={tone.compute} /><Note x={392} y={236} anchor="end" tone={tone.compute}>recognising smoke, 1.3 Wh</Note>
  </>;
}

function ShadowRollout() {
  return <>
    <Tag y={16}>FIRST · both models see the same image</Tag>
    <Photo x={8} y={52} w={54} h={36} smoke /><Arrow x1={66} y1={64} x2={112} y2={46} color={tone.observation} /><Arrow x1={66} y1={76} x2={112} y2={98} color={tone.observation} />
    <Bar x={116} y={30} w={104} h={32} color={tone.compute} strong label="v1.3, in use" /><Bar x={116} y={84} w={104} h={32} color={tone.compute} dash="5 3" label="v1.4, shadow" />
    <Arrow x1={224} y1={46} x2={264} y2={46} color={tone.decision} width={2.6} /><Kind kind="decision" x={268} y={30} w={124} h={32} lines={['sends the alert']} />
    <Arrow x1={224} y1={100} x2={264} y2={100} color={tone.compute} dashed="4 4" /><Note x={268} y={105} anchor="start">only written down</Note>
    <Tag y={148}>THEN · one gateway, check, then the rest</Tag>
    {[1, 2, 3, 4].map((gateway, index) => <Device key={gateway} kind="gateway" x={[44, 200, 274, 348][index]} y={180} tone={index ? tone.idle : tone.compute} label={'G' + gateway} size={13} />)}
    <Arrow x1={72} y1={180} x2={170} y2={180} color={tone.decision} /><Tick x={120} y={166} tone={tone.decision} /><Note x={120} y={200} tone={tone.decision}>checks pass</Note>
  </>;
}

function MemoryPeak() {
  const x = second => 46 + second * 33;
  const y = gigabytes => 172 - gigabytes * 32;
  const base = 2.9;
  const shape = points => points.map(([second, gigabytes], index) => `${index ? 'L' : 'M'}${x(second)} ${y(gigabytes)}`).join('');
  const total = [[0, base], [1, base], [1, 3.4], [2, 3.4], [2, base], [3.5, base], [3.5, 3.7], [5, 3.7], [5, base], [6.5, base], [6.5, 3.7], [7.5, 3.7], [7.5, 4.2], [8.5, 4.2], [8.5, 3.7], [9, 3.7], [9, base], [10, base]];
  return <>
    <Note x={8} y={16} anchor="start">Memory in use (GB)</Note>
    {[0, 2, 4].map(value => <Note key={value} x={38} y={y(value) + 5} anchor="end" mono weight={500} tone={c.muted}>{value}</Note>)}
    <path d={`${shape(total)}V${y(0)}H${x(0)}Z`} fill={tone.compute} fillOpacity=".18" /><path d={`M${x(7.5)} ${y(4)}V${y(4.2)}H${x(8.5)}V${y(4)}Z`} fill={tone.fault} stroke={tone.fault} strokeWidth="2" /><path d={shape(total)} fill="none" stroke={tone.compute} strokeWidth="2.4" />
    <path d={`M${x(0)} ${y(4)}H${x(10)}`} stroke={tone.fault} strokeWidth="2.2" strokeDasharray="6 4" /><Note x={x(0) + 4} y={y(4) - 7} anchor="start" tone={tone.fault}>all there is: 4 GB</Note>
    <Note x={x(1.5)} y={y(2.45)}>image</Note><Note x={x(4.25)} y={y(2.45)}>checkpoint</Note><Note x={x(8)} y={y(2.45)} tone={tone.fault}>both at once</Note><Note x={x(5)} y={y(0.9)}>services and model, always loaded</Note>
    <path d={`M${x(0)} ${y(0)}H${x(10)}`} stroke={c.axis} strokeWidth="1.5" /><Note x={x(5)} y={192} tone={c.muted}>time</Note>
  </>;
}

export default {
  'memory-peak': [202, MemoryPeak],
  'training-and-inference': [258, TrainAndRun], 'edge-ai-orientation': [200, MultiplyAdd],
  'runtime-offload': [214, Offload], 'edge-inference': [230, AlertCounts], 'confirm-steps': [168, ConfirmSteps],
  'storage-bits': [224, StorageBits], quantization: [252, NumberLines], 'outlier-range': [198, OutlierRange],
  'hardware-acceleration': [240, TwoLimits], 'many-lanes': [196, ManyLanes], 'size-and-speed': [220, SizeAndSpeed],
  'memory-budget': [180, MemoryBudget], 'constrained-model-deployment': [244, SolarDay], 'shadow-rollout': [224, ShadowRollout],
};
