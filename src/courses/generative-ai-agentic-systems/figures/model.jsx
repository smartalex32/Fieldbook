import React from 'react';
import { Arrow, Box, c, Cross, Device, Label, Tag, Wire } from '../../../components/lab/SystemFigure.jsx';
import { attentionRow, sampleContinuation, tokenise } from '../labs/models.js';
import { Cell, Lines, Page, tone } from '../parts.jsx';

const percent = value => Math.round(value * 100) + '%';

function ThreeWays() {
  const stored = [['CAL-17', '30 days'], ['CAL-18', '7 days'], ['CAL-19', '90 days']];
  const teams = [['Repairs', 0.7], ['Stores', 0.1], ['IT', 0.1], ['Safety', 0.1]];
  const words = [['Check', 50], ['the', 32], ['bench', 50], ['every', 46], ['30', 30], ['days', 42]];
  let cursor = 118;
  return <>
    <Tag y={14}>1 · LOOK IT UP</Tag>
    <Cell x={8} y={44} w={80} tone={tone.ask} mono>CAL-17</Cell>
    <Arrow x1={92} y1={57} x2={136} y2={41} color={tone.ask} />
    {stored.map(([key, value], index) => <g key={key}>
      <Cell x={140} y={28 + index * 24} w={72} h={22} tone={tone.evidence} strong={index === 0} mono>{key}</Cell>
      <Cell x={212} y={28 + index * 24} w={72} h={22} tone={tone.evidence} strong={index === 0}>{value}</Cell>
    </g>)}
    <Arrow x1={288} y1={39} x2={314} y2={39} color={tone.evidence} />
    <Lines x={318} y={44} anchor="start" lines={['30 days', 'exactly as', 'stored']} tone={tone.evidence} />

    <Tag y={128}>2 · CHOOSE A LABEL</Tag>
    <Cell x={8} y={164} w={100} tone={tone.ask}>Gauge stuck</Cell>
    <Arrow x1={112} y1={177} x2={136} y2={177} color={tone.ask} />
    {teams.map(([name, share], index) => <g key={name}>
      <Label x={188} y={153 + index * 21} anchor="end" size={13}>{name}</Label>
      <rect x={194} y={141 + index * 21} width={share * 112} height="15" fill={tone.model} fillOpacity={index ? 0.2 : 0.5} stroke={tone.model} />
    </g>)}
    <Arrow x1={278} y1={149} x2={314} y2={149} color={tone.model} />
    <Lines x={318} y={153} anchor="start" lines={['Repairs', 'one of four', 'fixed teams']} tone={tone.model} />

    <Tag y={244}>3 · WRITE SOMETHING NEW</Tag>
    <Cell x={8} y={256} w={76} tone={tone.ask}>Explain it</Cell>
    <Arrow x1={88} y1={269} x2={113} y2={269} color={tone.ask} />
    {words.map(([word, width]) => {
      const x = cursor;
      cursor += width + 4;
      return <Cell key={word} x={x} y={256} w={width}>{word}</Cell>;
    })}
    <Arrow x1={118} y1={296} x2={388} y2={296} color={tone.model} width={1.6} />
    <Label x={253} y={315} size={13} tone={c.muted}>one piece after another</Label>
  </>;
}

function NextPieceOdds() {
  const w = 384;
  return <>
    <Cell x={8} y={8} w={104} tone={tone.ask}>inspect every</Cell>
    <Label x={122} y={26} anchor="start" size={13} tone={c.muted}>what comes next?</Label>
    <rect x="8" y="48" width={w * 0.6} height="38" fill={tone.model} fillOpacity=".35" stroke={tone.model} strokeWidth="2" />
    <rect x={8 + w * 0.6} y="48" width={w * 0.4} height="38" fill={c.axis} fillOpacity=".08" stroke={c.axis} />
    <Label x={8 + w * 0.3} y={72} halo="none">“30” · 0.6</Label>
    <Label x={8 + w * 0.8} y={72} size={13} halo="none" tone={c.muted}>anything else · 0.4</Label>
    <path d={`M8 86V106M${8 + w * 0.6} 86V106`} stroke={tone.model} strokeDasharray="3 3" />
    <rect x="8" y="106" width={w * 0.3} height="38" fill={tone.model} fillOpacity=".6" stroke={tone.model} strokeWidth="2" />
    <rect x={8 + w * 0.3} y="106" width={w * 0.3} height="38" fill={c.axis} fillOpacity=".08" stroke={c.axis} />
    <Label x={8 + w * 0.15} y={130} halo="none">“days” · 0.5</Label>
    <Label x={8 + w * 0.45} y={130} size={13} halo="none" tone={c.muted}>else · 0.5</Label>
    <Label x={250} y={130} anchor="start" size={13} tone={c.muted}>once “30” is chosen</Label>
    <Wire d={`M8 152v8H${8 + w * 0.3}v-8`} tone={tone.model} width={1.6} />
    <Label x={8} y={182} anchor="start" tone={tone.model}>0.6 × 0.5 = 0.30 of the full width: “30 days”</Label>
  </>;
}

function FeedBack() {
  const pieces = [['inspect every', 104], ['30', 34], ['days', 48]];
  const at = index => 8 + pieces.slice(0, index).reduce((sum, [, w]) => sum + w + 4, 0);
  return [0, 1].map(step => {
    const y = 12 + step * 78;
    const middle = at(step + 1) + pieces[step + 1][1] / 2;
    return <g key={step}>
      {pieces.slice(0, step + 1).map(([text, w], index) => <Cell key={text} x={at(index)} y={y} w={w} h={30} tone={index ? tone.model : tone.ask} strong={index > 0}>{text}</Cell>)}
      <Arrow x1={at(step + 1)} y1={y + 15} x2={226} y2={y + 15} color={tone.ask} />
      <Cell x={230} y={y} w={66} h={30} tone={tone.app}>model</Cell>
      <Arrow x1={300} y1={y + 15} x2={330} y2={y + 15} color={tone.model} />
      <Cell x={334} y={y} w={58} h={30} tone={tone.model} strong>{pieces[step + 1][0]}</Cell>
      <Wire d={`M363 ${y + 34}V${y + 54}H${middle}V${y + 66}`} tone={tone.model} dash="5 4" />
      <path d={`M${middle - 5} ${y + 65}l5 8l5 -8Z`} fill={tone.model} />
      <Label x={(middle + 363) / 2} y={y + 49} size={13} tone={tone.model}>add it to the text</Label>
    </g>;
  }).concat(<g key="end">{pieces.map(([text, w], index) => <Cell key={text} x={at(index)} y={168} w={w} h={30} tone={index ? tone.model : tone.ask} strong={index > 0}>{text}</Cell>)}
    <Label x={222} y={188} anchor="start" size={13} tone={c.muted}>and so on</Label></g>);
}

// A round gauge on an 11 by 11 grid, blended with fixed pseudo-random noise.
const side = 11;
const gauge = Array.from({ length: side * side }, (_, index) => {
  const x = index % side - 5;
  const y = Math.floor(index / side) - 5;
  const r = Math.hypot(x, y);
  return (r > 3.9 && r < 5.4) || (x === -y && x >= 0 && x <= 2) ? 0.9 : 0.06;
});
const noise = gauge.map((_, index) => (Math.sin(index * 127.1 + 3) * 43758.5453 % 1 + 1) % 1);

function Denoising() {
  return <>
    <Cell x={8} y={8} w={118} tone={tone.ask}>“a round gauge”</Cell>
    <Label x={136} y={26} anchor="start" size={13} tone={c.muted}>guides every step</Label>
    {[1, 0.7, 0.35, 0].map((amount, panel) => {
      const left = 8 + panel * 100;
      return <g key={amount}>
        <rect x={left} y="50" width="84" height="84" fill={c.plot} stroke={panel === 3 ? tone.model : c.axis} strokeWidth={panel === 3 ? 2.2 : 1.2} />
        {gauge.map((value, index) => <rect key={index} x={left + 3.5 + index % side * 7} y={53.5 + Math.floor(index / side) * 7} width="7" height="7"
          fill={tone.model} fillOpacity={(1 - amount) * value + amount * noise[index]} />)}
        {panel < 3 && <Arrow x1={left + 86} y1={92} x2={left + 98} y2={92} color={tone.model} head={6} />}
      </g>;
    })}
    <Label x={50} y={154} size={13}>only noise</Label>
    <Label x={200} y={154} size={13} tone={c.muted}>a little noise removed each time</Label>
    <Label x={350} y={154} size={13} tone={tone.model}>new image</Label>
  </>;
}

function TextToIds() {
  const pieces = tokenise('CAL-17 café', 'pieces');
  const bytes = tokenise('café', 'bytes');
  return <>
    <Label x={8} y={20} anchor="start" size={13} tone={c.muted}>Text</Label>
    <Label x={200} y={21} size={17} mono tone={tone.ask}>CAL-17 café</Label>
    {pieces.map((piece, index) => {
      const x = [66, 180, 262][index];
      const w = [92, 60, 74][index];
      return <g key={piece.id}>
        <Arrow x1={[172, 206, 230][index]} y1={30} x2={x + w / 2} y2={54} color={tone.ask} width={1.5} head={6} />
        <Cell x={x} y={56} w={w} tone={tone.ask} mono>{piece.label}</Cell>
        <Arrow x1={x + w / 2} y1={84} x2={x + w / 2} y2={100} color={tone.model} width={1.5} head={6} />
        <Cell x={x} y={102} w={w} mono strong>{piece.id}</Cell>
      </g>;
    })}
    <Label x={8} y={74} anchor="start" size={13} tone={c.muted}>Pieces</Label>
    <Label x={8} y={120} anchor="start" size={13} tone={c.muted}>IDs</Label>
    <path d="M8 146H392" stroke={c.line} />
    <Label x={8} y={168} anchor="start" size={13} weight={650}>Without “café” in the vocabulary: spell it in bytes</Label>
    {['c', 'a', 'f', 'é'].map((letter, index) => <Cell key={letter} x={[66, 126, 186, 246][index]} y={180} w={index === 3 ? 114 : 54} tone={tone.ask} mono>{letter}</Cell>)}
    {bytes.map((byte, index) => <Cell key={index} x={66 + index * 60} y={212} w={54} mono strong>{byte.id}</Cell>)}
    <Label x={8} y={230} anchor="start" size={13} tone={c.muted}>IDs</Label>
    <Label x={213} y={258} size={13} tone={c.muted}>four letters, five byte tokens</Label>
  </>;
}

const embeddings = [[257, 'CAL-17', [0.9, 0.3, -0.4, 0.6]], [256, 'café', [0.2, -0.7, 0.5, 0.1]], [258, 'space', [0.0, 0.1, 0.0, -0.2]]];
const place = [0.1, 0.0, -0.1, 0.2];
const signed = value => (value < 0 ? '−' : '') + Math.abs(value).toFixed(1);

function VectorRow({ y, values, colour, strong }) {
  return values.map((value, index) => <Cell key={index} x={150 + index * 60} y={y} w={56} tone={colour} strong={strong} mono>{signed(value)}</Cell>);
}

function IdToVector() {
  return <>
    <Tag y={14}>LEARNED TABLE, ONE ROW PER ID</Tag>
    {embeddings.map(([id, word, values], index) => <g key={id}>
      <Cell x={64} y={26 + index * 32} w={44} mono strong={index === 1} tone={index === 1 ? tone.model : c.axis}>{id}</Cell>
      <Label x={8} y={44 + index * 32} anchor="start" size={13} tone={index === 1 ? c.ink : c.muted}>{word}</Label>
      <VectorRow y={26 + index * 32} values={values} colour={index === 1 ? tone.model : c.axis} strong={index === 1} />
    </g>)}
    <Arrow x1={110} y1={71} x2={146} y2={71} />
    <path d="M8 130H392" stroke={c.line} />
    <Label x={8} y={156} anchor="start" size={13}>its row</Label>
    <VectorRow y={138} values={embeddings[1][2]} colour={tone.model} />
    <Label x={8} y={188} anchor="start" size={13}>+ 3rd in the text</Label>
    <VectorRow y={170} values={place} colour={tone.limit} />
    <Label x={8} y={224} anchor="start" size={13} weight={700}>= model input</Label>
    <VectorRow y={206} values={embeddings[1][2].map((value, index) => value + place[index])} colour={tone.model} strong />
  </>;
}

function ContextWindow() {
  const parts = [['Rules', 4, tone.app], ['Messages', 5, tone.ask], ['Excerpts', 6, tone.evidence], ['Answer', 5, tone.model]];
  let slot = 0;
  return <>
    <Label x={200} y={18} weight={700}>One window with room for 20 tokens</Label>
    <rect x="10" y="32" width="380" height="50" rx="5" fill={c.axis} fillOpacity=".07" stroke={c.axis} strokeWidth="2.4" />
    {parts.map(([name, count, colour], part) => {
      const start = slot;
      slot += count;
      const x = 14 + start * 18.6;
      const middle = x + count * 18.6 / 2;
      return <g key={name}>
        {Array.from({ length: count }, (_, index) => <rect key={index} x={x + index * 18.6 + 1} y="39" width="16.6" height="36" rx="2"
          fill={colour} fillOpacity={part === 3 ? 0.04 : 0.3} stroke={colour} strokeDasharray={part === 3 ? '3 2' : undefined} strokeWidth="1.5" />)}
        <Label x={middle} y={102} size={13} tone={colour === tone.app ? c.ink : colour}>{name}</Label>
        <Label x={middle} y={119} size={13} mono tone={c.muted}>{count}</Label>
      </g>;
    })}
    <Label x={200} y={146} size={13} tone={c.muted}>4 + 5 + 6 = 15 used, so 5 are left for the answer</Label>
  </>;
}

const words = ['bench', 'temperature', 'today'];
const columns = [70, 200, 330];

function QueryKeyValue() {
  const { weights } = attentionRow(2);
  return <>
    <Box x={110} y={6} w={180} h={42} lines={['“temperature” asks', 'its query']} size={13} tone={tone.ask} strong />
    {words.map((word, index) => {
      const x = columns[index];
      const masked = index === 2;
      return <g key={word}>
        {masked ? <Wire d={`M${240} 50L${x} 92`} dash="4 5" /> : <Arrow x1={200 + (x - 200) * 0.35} y1={50} x2={x} y2={92} color={tone.ask} width={1.4 + weights[index] * 5} head={8 + weights[index] * 4} />}
        <Box x={x - 54} y={94} w={108} h={42} lines={[word, 'key']} size={13} tone={masked ? c.axis : index ? tone.evidence : tone.state} dash={masked ? '4 3' : undefined} />
        <Box x={x - 54} y={142} w={108} h={42} lines={[String([2, 6, 10][index]), 'value']} tone={masked ? c.axis : tone.model} dash={masked ? '4 3' : undefined} />
      </g>;
    })}
    <Label x={100} y={74} anchor="end" size={13} mono>0.25</Label>
    <Label x={208} y={78} anchor="start" size={13} mono>0.75</Label>
    <Cross x={330} y={78} />
    <Label x={344} y={83} anchor="start" size={13} tone={tone.stop}>future</Label>
    <Wire d="M70 188v10H200v-10" tone={tone.model} width={1.6} />
    <Label x={200} y={220} mono tone={tone.model}>0.25 × 2 + 0.75 × 6 = 5</Label>
  </>;
}

function DotProducts() {
  const point = (x, y) => [104 + x * 44, 76 - y * 44];
  const vector = (x, y, colour, dash) => {
    const [px, py] = point(x, y);
    return <Arrow x1={104} y1={76} x2={px} y2={py} color={colour} width={2.8} dashed={dash} />;
  };
  return <>
    {[-1, 0, 1, 2].map(value => <g key={value}>
      <line x1={point(value, 0)[0]} x2={point(value, 0)[0]} y1="14" y2="182" stroke={c.grid} />
      <Label x={point(value, 0)[0]} y={198} size={13} mono tone={c.muted}>{signed(value).slice(0, -2)}</Label>
    </g>)}
    {[-2, -1, 0, 1].map(value => <g key={value}>
      <line x1="42" x2="212" y1={point(0, value)[1]} y2={point(0, value)[1]} stroke={value ? c.grid : c.axis} />
      <Label x={34} y={point(0, value)[1] + 5} anchor="end" size={13} mono tone={c.muted}>{signed(value).slice(0, -2)}</Label>
    </g>)}
    <path d="M114 66l10 10l-10 10" fill="none" stroke={c.muted} strokeWidth="1.4" />
    {vector(1, 1, tone.ask)}
    {vector(2, -2, tone.state)}
    {vector(Math.SQRT2 * Math.log(3), 0, tone.evidence)}
    <Label x={154} y={28} size={13} tone={tone.ask}>query (1, 1)</Label>
    <Label x={152} y={142} anchor="end" size={13} tone={tone.state}>key 1</Label>
    <Label x={178} y={66} anchor="start" size={13} tone={tone.evidence}>key 2</Label>
    <Label x={232} y={40} anchor="start" size={13} weight={700} tone={tone.state}>Key 1, “bench”</Label>
    <Label x={232} y={60} anchor="start" size={13} mono>1×2 + 1×(−2) = 0</Label>
    <Label x={232} y={78} anchor="start" size={13} tone={c.muted}>at right angles: 0</Label>
    <Label x={232} y={116} anchor="start" size={13} weight={700} tone={tone.evidence}>Key 2, “temperature”</Label>
    <Label x={232} y={136} anchor="start" size={13} mono>1×1.55 + 1×0</Label>
    <Label x={232} y={154} anchor="start" size={13} mono>= 1.55</Label>
    <Label x={232} y={172} anchor="start" size={13} mono>1.55 ÷ √2 = 1.10</Label>
  </>;
}

function MaskThenShare() {
  const block = (x, y, colour) => <rect key={x} x={x} y={y} width="28" height="22" fill={colour} fillOpacity=".4" stroke={colour} strokeWidth="1.5" />;
  const px = value => 40 + (value - 2) * 80;
  return <>
    <Tag y={14}>1 · EXPONENTIALS OF THE SCORES</Tag>
    {words.map((word, index) => <Label key={word} x={8} y={41 + index * 28} anchor="start" size={13} tone={index === 2 ? c.muted : c.ink}>{word}</Label>)}
    {block(100, 25, tone.state)}
    {[0, 1, 2].map(index => block(100 + index * 30, 53, tone.evidence))}
    <rect x="100" y="81" width="118" height="22" fill="none" stroke={c.axis} strokeDasharray="4 3" />
    <Cross x={236} y={92} />
    <Label x={210} y={41} anchor="start" size={13} mono>exp(0) = 1</Label>
    <Label x={210} y={69} anchor="start" size={13} mono>exp(1.10) = 3</Label>
    <Label x={250} y={97} anchor="start" size={13} tone={tone.stop}>masked: left out</Label>
    <Tag y={130}>2 · SHARE OF THE TOTAL, 4</Tag>
    <rect x="40" y="140" width="80" height="26" fill={tone.state} fillOpacity=".4" stroke={tone.state} strokeWidth="1.5" />
    <rect x="120" y="140" width="240" height="26" fill={tone.evidence} fillOpacity=".4" stroke={tone.evidence} strokeWidth="1.5" />
    <Label x={80} y={158} size={13} mono halo="none">0.25</Label>
    <Label x={240} y={158} size={13} mono halo="none">0.75</Label>
    <Tag y={196}>3 · MIX THE VALUES 2 AND 6</Tag>
    <line x1="40" x2="360" y1="220" y2="220" stroke={c.axis} strokeWidth="2" />
    {[2, 3, 4, 5, 6].map(value => <g key={value}>
      <line x1={px(value)} x2={px(value)} y1="215" y2="225" stroke={c.axis} strokeWidth="2" />
      <Label x={px(value)} y={243} size={13} mono tone={value === 5 ? tone.model : c.muted}>{value}</Label>
    </g>)}
    <circle cx={px(5)} cy="220" r="7" fill={tone.model} stroke={c.plot} strokeWidth="2" />
    <Label x={200} y={264} size={13} tone={c.muted}>three quarters of the way from 2 to 6</Label>
  </>;
}

function HeadsAndBypass() {
  const head = (y, name, shares) => <g>
    <rect x="96" y={y} width="176" height="58" rx="6" fill={tone.model} fillOpacity=".07" stroke={tone.model} strokeWidth="1.6" />
    <Label x={184} y={y + 18} size={13} weight={700}>{name}</Label>
    {shares.map((share, index) => <g key={index}>
      <rect x={106 + (index ? shares[0] * 156 : 0)} y={y + 27} width={share * 156} height="22" fill={index ? tone.evidence : tone.state} fillOpacity=".35" stroke={index ? tone.evidence : tone.state} />
      <Label x={106 + (index ? shares[0] : 0) * 156 + share * 78} y={y + 43} size={13} mono halo="none">{share.toFixed(2)}</Label>
    </g>)}
  </g>;
  return <>
    <Box x={6} y={86} w={62} h={44} lines={['before']} size={13} tone={tone.ask} />
    <Wire d="M68 108H82V63H92M82 108V151H92" tone={tone.ask} />
    {head(34, 'Head A', [0.25, 0.75])}
    {head(122, 'Head B', [0.7, 0.3])}
    <Wire d="M37 84V22H306V94" tone={tone.ask} width={2.6} />
    <Label x={184} y={12} size={13} tone={tone.ask}>carried forward unchanged</Label>
    <Wire d="M272 63H288V104H293M272 151H288V112H293" tone={tone.model} />
    <circle cx="306" cy="108" r="13" fill={c.plot} stroke={c.ink} strokeWidth="2" />
    <path d="M299 108H313M306 101V115" stroke={c.ink} strokeWidth="2" />
    <Arrow x1={320} y1={108} x2={336} y2={108} />
    <Box x={338} y={86} w={56} h={44} lines={['after']} size={13} tone={tone.model} strong />
    <Label x={200} y={204} size={13} tone={c.muted}>shares: violet “bench”, teal “temperature”</Label>
  </>;
}

function TemperatureBars() {
  const rows = sampleContinuation(1, 3, 1, 0).candidates;
  return <>
    {[0.5, 1, 2].map((temperature, column) => {
      const { weights } = sampleContinuation(temperature, 3, 1, 0);
      const left = 66 + column * 112;
      return <g key={temperature}>
        <Label x={left + 45} y={18} size={13} weight={700}>temperature {temperature}</Label>
        <line x1={left} x2={left} y1="30" y2="120" stroke={c.axis} strokeWidth="1.6" />
        {weights.map((weight, row) => <g key={row}>
          <rect x={left} y={36 + row * 28} width={weight * 84} height="20" fill={tone.model} fillOpacity=".4" stroke={tone.model} />
          <Label x={left + weight * 84 + 5} y={51 + row * 28} anchor="start" size={13} mono>{percent(weight)}</Label>
        </g>)}
      </g>;
    })}
    {rows.map((word, row) => <Label key={word} x={58} y={51 + row * 28} anchor="end" size={13}>{word}</Label>)}
    <Label x={111} y={142} size={13} tone={c.muted}>favourite leads</Label>
    <Label x={223} y={142} size={13} tone={c.muted}>scores as given</Label>
    <Label x={335} y={142} size={13} tone={c.muted}>more even</Label>
  </>;
}

function CutAndRescale() {
  const w = 360;
  const strip = (y, shares, names) => {
    let at = 20;
    return shares.map((share, index) => {
      const x = at;
      at += share * w;
      return <g key={index}>
        <rect x={x} y={y} width={share * w} height="34" fill={index === 2 ? c.axis : tone.model} fillOpacity={index === 2 ? 0.08 : 0.42 - index * 0.2} stroke={index === 2 ? c.axis : tone.model}
          strokeWidth="1.6" strokeDasharray={index === 2 ? '4 3' : undefined} />
        <Label x={x + share * w / 2} y={y + 22} size={13} halo="none">{names[index]}</Label>
      </g>;
    });
  };
  return <>
    <Tag y={14}>BEFORE</Tag>
    {strip(34, [0.6, 0.3, 0.1], ['Inspect 0.6', '', '0.1'])}
    <line x1={20 + w * 0.8} x2={20 + w * 0.8} y1="24" y2="76" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="5 3" />
    <Label x={20 + w * 0.8} y={17} size={13} tone={tone.limit} anchor="end">top-p 0.8</Label>
    <Label x={266} y={56} size={13} halo="none">Check</Label><Label x={326} y={56} size={13} halo="none">0.3</Label>
    <Label x={392} y={28} anchor="end" size={13} tone={c.muted}>Review</Label>
    <path d={`M20 70V122M${20 + w * 0.9} 70L380 122`} stroke={tone.model} strokeDasharray="3 3" />
    <Label x={184} y={102} size={13} tone={c.muted}>keep 0.9, then stretch it back to 1</Label>
    {strip(124, [2 / 3, 1 / 3], ['Inspect 0.67', 'Check 0.33'])}
    <path d={`M${20 + w * 0.7} 180l-7 12h14Z`} fill={tone.ask} />
    <line x1={20 + w * 0.7} x2={20 + w * 0.7} y1="120" y2="182" stroke={tone.ask} strokeWidth="2.4" />
    <Label x={20 + w * 0.7} y={210} size={13} tone={tone.ask}>draw 0.70 lands on “Check”</Label>
  </>;
}

function CheckOutside() {
  return <>
    <Device kind="chip" x={42} y={46} tone={tone.model} label="Model" size={13} />
    <Arrow x1={64} y1={46} x2={98} y2={46} />
    <Box x={102} y={24} w={176} h={44} lines={['“Inspect every 60 days”', 'fluent, but wrong']} size={13} tone={tone.model} />
    <path d="M282 34C330 16 330 76 286 60" fill="none" stroke={tone.model} strokeWidth="2" />
    <path d="M292 66l-10 -7l11 -5" fill="none" stroke={tone.model} strokeWidth="2" />
    <Lines x={328} y={42} anchor="start" lines={['asks itself:', 'still 60']} tone={c.muted} />
    <Page x={102} y={128} w={176} h={52} title="CAL-17@2"><Label x={190} y={168} size={13}>Inspect every 30 days</Label></Page>
    <Arrow x1={190} y1={72} x2={190} y2={98} />
    <Arrow x1={190} y1={126} x2={190} y2={108} color={tone.evidence} />
    <Cross x={190} y={103} />
    <Label x={206} y={108} anchor="start" size={13} tone={tone.stop}>60 is not 30: reject</Label>
    <Label x={92} y={158} anchor="end" size={13} tone={tone.evidence}>the record</Label>
  </>;
}

export default {
  'generative-models': [326, ThreeWays],
  'next-piece-odds': [194, NextPieceOdds],
  'feed-back': [206, FeedBack],
  denoising: [166, Denoising],
  'tokens-and-context': [268, TextToIds],
  'id-to-vector': [240, IdToVector],
  'context-window': [156, ContextWindow],
  'causal-attention': [230, QueryKeyValue],
  'dot-products': [206, DotProducts],
  'mask-then-share': [274, MaskThenShare],
  'heads-and-bypass': [214, HeadsAndBypass],
  'sampling-and-reasoning': [152, TemperatureBars],
  'cut-and-rescale': [220, CutAndRescale],
  'check-outside': [190, CheckOutside],
};
