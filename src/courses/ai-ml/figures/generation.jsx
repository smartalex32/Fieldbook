import React from 'react';
import { Arrow, Box, c, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { addNoise, denoise, noiseLevels, pictures } from '../labs/advanced/generative-models.js';
import { normal, randomSource } from '../labs/advanced/numerics.js';
import { Chart, Curve, Pixels, sample, tone } from '../drawing.jsx';

const range = count => Array.from({ length: count }, (_, index) => index);
const random = randomSource(23);
const noise = pictures.ring.map(() => normal(random));
const bell = (middle, spread) => x => Math.exp(-((x - middle) ** 2) / (2 * spread ** 2));

function SqueezeAndRebuild() {
  return <>
    <Pixels x={6} y={44} size={72} values={pictures.ring} /><Label x={42} y={136} size={13}>64 pixels</Label>
    <Arrow x1={82} y1={80} x2={98} y2={80} color={tone.model} /><Box x={100} y={58} w={64} h={44} lines={['encoder']} tone={tone.model} size={13} />
    <Arrow x1={166} y1={80} x2={182} y2={80} color={tone.model} />
    <path d={'M' + sample(bell(204, 8), 182, 226).map(([x, y]) => `${x} ${106 - y * 44}`).join('L') + 'Z'} fill={tone.limit} fillOpacity=".25" stroke={tone.limit} strokeWidth="2" />
    <circle cx="209" cy="106" r="5" fill={tone.positive} stroke={c.plot} /><Label x={204} y={136} size={13}>a few codes</Label><Label x={204} y={48} size={13} tone={tone.limit}>a range</Label>
    <Arrow x1={228} y1={80} x2={240} y2={80} color={tone.model} /><Box x={242} y={58} w={64} h={44} lines={['decoder']} tone={tone.model} size={13} />
    <Arrow x1={308} y1={80} x2={318} y2={80} color={tone.model} />
    <Pixels x={322} y={44} size={72} values={pictures.ring.map((value, index) => value * 0.62 + 0.12 * noise[index])} /><Label x={358} y={136} size={13}>rebuilt</Label>
    <Label x={200} y={166} size={13} tone={c.muted}>sample one point from the range, then rebuild</Label>
  </>;
}

function CodeClouds() {
  const before = [[-3.2, 2.2, 0.35], [2.6, 2.6, 0.3], [-2.2, -2.8, 0.35], [3.1, -1.9, 0.3]];
  const after = [[-0.9, 0.7, 0.9], [0.9, 0.8, 0.85], [-0.7, -0.9, 0.9], [0.9, -0.7, 0.85]];
  return <>{[['rebuilding only', before], ['with the pull to the centre', after]].map(([name, clouds], side) => <g key={name}>
    <Label x={100 + side * 200} y={18} size={13}>{name}</Label>
    <Chart box={[16 + side * 200, 50, 184 + side * 200, 198]} xDomain={[-4.2, 4.2]} yDomain={[-3.8, 3.8]} xLabel="code 1" yLabel="code 2">
      {(x, y) => <>
        <circle cx={x(0)} cy={y(0)} r={x(2) - x(0)} fill="none" stroke={c.axis} strokeDasharray="5 4" strokeWidth="1.5" />
        {clouds.map(([a, b, spread], index) => <circle key={index} cx={x(a)} cy={y(b)} r={(x(1) - x(0)) * spread * 1.6} fill={[tone.data, tone.positive, tone.check, tone.model][index]} fillOpacity=".28" stroke={[tone.data, tone.positive, tone.check, tone.model][index]} strokeWidth="1.6" />)}
        <path d={`M${x(0) - 5} ${y(0)}h10M${x(0)} ${y(0) - 5}v10`} stroke={c.ink} strokeWidth="2" />
      </>}
    </Chart>
  </g>)}<Label x={200} y={238} size={13} tone={c.muted}>cross: a new code drawn near the centre</Label></>;
}

function UnusedCode() {
  const inputs = [['ring', pictures.ring, tone.data], ['other', Object.values(pictures).find(values => values !== pictures.ring), tone.positive]];
  const cases = [['code in use', [[-1.6, 0.4], [1.6, 0.4]]], ['collapsed: KL charge 0', [[0, 1], [0, 1]]]];
  return <>{cases.map(([name, ranges], side) => {
    const left = side * 204;
    const px = value => left + 128 + value * 21;
    return <g key={name}>
      <Label x={left + 98} y={18} size={13} tone={side ? tone.error : c.ink}>{name}</Label>
      {inputs.map(([id, values, colour], row) => {
        const base = 92 + row * 86;
        return <g key={id}>
          <Pixels x={left + 4} y={base - 50} size={50} values={values} stroke={colour} />
          <path d={'M' + sample(bell(0, 1), -3, 3).map(([x, y]) => `${px(x)} ${base - y * 44}`).join('L')} fill="none" stroke={c.axis} strokeWidth="1.6" strokeDasharray="4 3" />
          <path d={'M' + sample(bell(...ranges[row]), -3, 3).map(([x, y]) => `${px(x)} ${base - y * 44}`).join('L') + 'Z'} fill={colour} fillOpacity=".25" stroke={colour} strokeWidth="1.8" />
          <Wire d={`M${px(-3)} ${base}H${px(3)}`} />
        </g>;
      })}
      <Label x={left + 98} y={204} size={13}>{side ? 'same code for both' : 'the code tells them apart'}</Label>
    </g>;
  })}
  <Label x={200} y={230} size={13} tone={c.muted}>dashed: the prior, shared by all pictures</Label></>;
}

function ShiftAndStretch() {
  const rows = [['plain noise ε', 0, 1, 0.8, c.axis], ['stretched and moved', 1, 0.5, 1.4, tone.model]];
  const px = value => 200 + value * 56;
  return <>{rows.map(([name, middle, spread, at, colour], row) => {
    const base = 90 + row * 104;
    return <g key={name}>
      <Label x={12} y={base - 58} anchor="start" size={13} tone={colour === c.axis ? c.muted : colour}>{name}</Label>
      <path d={'M' + sample(bell(middle, spread), -3, 3).map(([x, y]) => `${px(x)} ${base - y * 50}`).join('L') + 'Z'} fill={colour} fillOpacity=".15" stroke={colour} strokeWidth="1.8" />
      <Wire d={`M${px(-3.2)} ${base}H${px(3.2)}`} />
      {[-2, 0, 2].map(value => <Label key={value} x={px(value)} y={base + 18} size={13} mono tone={c.muted}>{String(value).replace('-', '−')}</Label>)}
      <circle cx={px(at)} cy={base} r="7" fill={tone.positive} stroke={c.plot} strokeWidth="2" />
      <Label x={px(at)} y={base + 24} size={13} mono tone={tone.positive}>{at}</Label>
    </g>;
  })}<Label x={200} y={236} size={14} mono>1 + 0.5 × 0.8 = 1.4</Label></>;
}

function AddingNoise() {
  return <>{[1, 0.8, 0.5, 0.2, 0].map((retained, index) => {
    const x = 6 + index * 79;
    return <g key={retained}>
      <Pixels x={x} y={28} size={72} values={addNoise(pictures.ring, noise, retained)} />
      <Label x={x + 36} y={122} size={13} mono>{retained * 100}%</Label>
    </g>;
  })}
  <Label x={42} y={18} size={13}>clean</Label><Label x={358} y={18} size={13}>only noise</Label>
  <Label x={200} y={144} size={13} tone={c.muted}>share of the original left (ᾱ)</Label>
  <Arrow x1={20} y1={164} x2={380} y2={164} color={tone.limit} width={2.6} /><Label x={200} y={184} size={13} tone={tone.limit}>training: add noise, a known rule</Label>
  <Arrow x1={380} y1={202} x2={20} y2={202} color={tone.model} width={2.6} /><Label x={200} y={222} size={13} tone={tone.model}>generating: remove noise, learned</Label></>;
}

function MixPictureAndNoise() {
  return <>
    <Label x={29} y={76} size={14} mono>0.8</Label><Pixels x={56} y={30} size={82} values={pictures.ring} /><Label x={97} y={132} size={13}>picture</Label>
    <Label x={166} y={76} size={14} mono>+ 0.6</Label><Pixels x={196} y={30} size={82} values={noise} /><Label x={237} y={132} size={13}>noise</Label>
    <Label x={295} y={76} size={16}>=</Label><Pixels x={312} y={30} size={82} values={addNoise(pictures.ring, noise, 0.64)} /><Label x={353} y={132} size={13}>noisy picture</Label>
    <Label x={200} y={164} size={13}>0.8² = 0.64 picture, 0.6² = 0.36 noise</Label>
  </>;
}

function GuessTheNoise() {
  const guess = noise.map((value, index) => value * 0.86 + 0.18 * Math.sin(index * 2.3));
  return <>
    <Pixels x={6} y={36} size={76} values={addNoise(pictures.ring, noise, 0.64)} /><Label x={44} y={26} size={13}>noisy input</Label>
    <Arrow x1={86} y1={74} x2={104} y2={74} color={tone.model} /><Box x={106} y={50} w={80} h={48} lines={['network', 'and step t']} size={13} tone={tone.model} />
    <Arrow x1={188} y1={74} x2={206} y2={74} color={tone.model} />
    <Pixels x={210} y={36} size={76} values={guess} /><Label x={248} y={26} size={13} tone={tone.model}>guessed noise</Label>
    <Pixels x={318} y={36} size={76} values={noise} /><Label x={356} y={26} size={13} tone={tone.check}>real noise</Label>
    <Wire d="M248 118V134H356V118" tone={tone.error} width={2.2} /><Label x={302} y={154} size={13} tone={tone.error}>loss: average squared gap</Label>
  </>;
}

const targets = [[-1, -0.7], [1, -0.8], [0.1, 1]];
const pictureRandom = randomSource(5077 + 31);
const pictureNoise = pictures.ring.map(() => normal(pictureRandom));
function FewerSteps() {
  const walk = count => denoise(targets, [2, 0.8], 'Cosine', noiseLevels(count));
  const made = count => denoise(Object.values(pictures), pictureNoise, 'Cosine', noiseLevels(count)).at(-1);
  const panel = (left, count, colour) => {
    const moves = walk(count);
    return <g key={count}>
      <Label x={left + 90} y={18} size={13}>{count} moves</Label>
      <Chart box={[left, 28, left + 180, 176]} xDomain={[-1.3, 2.2]} yDomain={[-1.2, 1.4]}>
        {(x, y) => <>
          {targets.map(([a, b]) => <circle key={a} cx={x(a)} cy={y(b)} r="8" fill={tone.check} fillOpacity=".3" stroke={tone.check} strokeWidth="1.8" />)}
          <Curve points={walk(100)} x={x} y={y} stroke={c.axis} width={7} opacity={0.35} />
          {moves.slice(1).map(([a, b], index) => <Arrow key={index} x1={x(moves[index][0])} y1={y(moves[index][1])} x2={x(a)} y2={y(b)} color={colour} width={2.4} head={7} />)}
          <circle cx={x(2)} cy={y(0.8)} r="6" fill={tone.limit} stroke={c.plot} strokeWidth="2" />
        </>}
      </Chart>
      <Pixels x={left + 56} y={186} size={68} values={made(count)} stroke={colour} />
    </g>;
  };
  return <>
    {panel(8, 8, tone.model)}{panel(212, 2, tone.error)}
    <Label x={98} y={274} size={13}>arrives: a sharp picture</Label><Label x={302} y={274} size={13}>misses: only a blur</Label>
  </>;
}

export default {
  'squeeze-and-rebuild': [178, SqueezeAndRebuild],
  'code-clouds': [248, CodeClouds],
  'unused-code': [240, UnusedCode],
  'shift-and-stretch': [246, ShiftAndStretch],
  'genai-cg-diffusion': [232, AddingNoise],
  'mix-picture-and-noise': [176, MixPictureAndNoise],
  'guess-the-noise': [164, GuessTheNoise],
  'fewer-steps': [294, FewerSteps],
};
