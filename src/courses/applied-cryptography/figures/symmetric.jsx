import React from 'react';
import { Arrow, c, Device, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import {
  Brace, Cell, Divider, Head, KeyShape, Lines, Note, Page, Person, Rule, Strip, tone, Verdict,
} from '../../../components/lab/SecurityFigure.jsx';
import { repeatChance } from '../labs/toy-models.js';

/** AES example from FIPS 197, Appendix C.1, and the output after the first input byte is changed from 00 to 01. */
export const aesExample = {
  input: '00112233445566778899aabbccddeeff', output: '69c4e0d86a7b0430d8cdb78070b4c55a', changed: 'a556156c72876577f67f95a9d9e640a7',
};
/** First bytes of the keystream in RFC 8439, section 2.4.2, and the text “294 K” combined with them. */
export const streamExample = { plain: ['32', '39', '34', '20', '4b'], keystream: ['22', '4f', '51', 'f3', '40'], sealed: ['10', '76', '65', 'd3', '0b'] };

const byte = (hex, index) => hex.slice(index * 2, index * 2 + 2);

function Block({ x, y, hex, colour, size = 26 }) {
  return <g>{Array.from({ length: 16 }, (_, index) => <Cell key={index} x={x + Math.floor(index / 4) * size} y={y + (index % 4) * size} w={size} h={size} tone={colour} mono>{byte(hex, index)}</Cell>)}</g>;
}

function AesBlock() {
  return <>
    <Head x={60} anchor="middle" y={18} tone={tone.open}>16 bytes in</Head><Head x={340} anchor="middle" y={18} tone={tone.sealed}>16 bytes out</Head>
    <Block x={8} y={28} hex={aesExample.input} colour={tone.open} />
    <rect x="152" y="46" width="96" height="68" rx="8" fill={tone.key} fillOpacity=".12" stroke={tone.key} strokeWidth="2" />
    <Label x={200} y={76}>AES</Label><Note x={200} y={96}>10 rounds</Note>
    <Arrow x1={116} y1={80} x2={150} y2={80} /><Arrow x1={250} y1={80} x2={284} y2={80} />
    <Block x={288} y={28} hex={aesExample.output} colour={tone.sealed} />
    <KeyShape x={200} y={140} /><Arrow x1={200} y1={130} x2={200} y2={116} color={tone.key} />
    <Note x={200} y={166}>128-bit key</Note>
  </>;
}

function Avalanche() {
  const bits = Array.from({ length: 32 }, (_, index) => Number.parseInt(aesExample.output[index], 16) ^ Number.parseInt(aesExample.changed[index], 16))
    .flatMap(value => [8, 4, 2, 1].map(weight => Boolean(value & weight)));
  return <>
    <Head y={18}>Change one input bit, and compare the 128 output bits</Head>
    {bits.map((changed, index) => <rect key={index} x={10 + (index % 32) * 12} y={32 + Math.floor(index / 32) * 20} width="10" height="17" rx="2"
      fill={changed ? tone.bad : tone.sealed} fillOpacity={changed ? 0.75 : 0.12} stroke={changed ? tone.bad : tone.sealed} strokeWidth="1" />)}
    <Note x={200} y={134}>{bits.filter(Boolean).length} of 128 output bits changed (filled)</Note>
  </>;
}

function Keystream() {
  const row = (y, name, values, colour) => <g><Note x={128} y={y + 19} anchor="end">{name}</Note><Strip x={138} y={y} w={210} h={28} values={values} tone={colour} /></g>;
  return <>
    <rect x="10" y="12" width="118" height="54" rx="7" fill={tone.key} fillOpacity=".12" stroke={tone.key} strokeWidth="2" />
    <Label x={69} y={34}>ChaCha20</Label><Note x={69} y={54}>key + nonce + 1</Note>
    <Arrow x1={130} y1={39} x2={162} y2={39} color={tone.key} />
    <Strip x={168} y={26} w={210} h={26} values={Array(16).fill('')} tone={tone.key} mark={(_, index) => ({ strong: index < 2 })} />
    <Note x={273} y={70}>64 bytes made, 5 needed</Note>
    {row(84, 'reading 294 K', streamExample.plain, tone.open)}
    <Label x={362} y={116} anchor="start">XOR</Label>
    {row(122, 'keystream', streamExample.keystream, tone.key)}
    <Rule y={158} x1={138} x2={348} />
    {row(166, 'ciphertext', streamExample.sealed, tone.sealed)}
    <Note x={200} y={216}>XOR with the same keystream again gives back the reading.</Note>
  </>;
}

function ModeWiring() {
  const unit = (x, y) => <g><rect x={x - 20} y={y} width="40" height="26" rx="5" fill={tone.key} fillOpacity=".16" stroke={tone.key} strokeWidth="1.8" /><Note x={x} y={y + 18} tone={c.ink}>key</Note></g>;
  const plus = (x, y) => <g><circle cx={x} cy={y} r="8" fill={c.plot} stroke={tone.idle} strokeWidth="1.8" /><path d={`M${x - 8} ${y}H${x + 8}M${x} ${y - 8}V${y + 8}`} stroke={tone.idle} strokeWidth="1.8" /></g>;
  const xs = [112, 218, 324];
  const texts = ['A', 'A', 'B'];
  return <>
    <Head y={24}>ECB</Head>
    {xs.map((x, index) => <g key={x}><Cell x={x - 18} y={8} w={36} h={24} tone={tone.open} strong>{texts[index]}</Cell><Arrow x1={x} y1={33} x2={x} y2={42} />{unit(x, 43)}<Arrow x1={x} y1={70} x2={x} y2={79} />
      <Cell x={x - 18} y={80} w={36} h={24} strong={index < 2}>{index < 2 ? 'X' : 'Y'}</Cell></g>)}
    <Note x={8} y={98} anchor="start" tone={tone.bad}>equal</Note>
    <Rule y={114} />
    <Head y={138}>CBC</Head>
    {xs.map((x, index) => <g key={x}><Cell x={x - 18} y={122} w={36} h={24} tone={tone.open} strong>{texts[index]}</Cell>{plus(x, 158)}<Arrow x1={x} y1={167} x2={x} y2={175} />{unit(x, 176)}<Arrow x1={x} y1={203} x2={x} y2={212} />
      <Cell x={x - 18} y={213} w={36} h={24}>{'PQR'[index]}</Cell></g>)}
    <Note x={34} y={163} tone={tone.limit}>IV</Note><Arrow x1={46} y1={158} x2={102} y2={158} color={tone.limit} />
    {[112, 218].map(x => <g key={x}><Wire d={`M${x + 19} 225H${x + 53}V158H${x + 88}`} tone={tone.sealed} /><Arrow x1={x + 86} y1={158} x2={x + 97} y2={158} /></g>)}
    <Rule y={247} />
    <Head y={270}>CTR</Head>
    {xs.map((x, index) => <g key={x}><Cell x={x - 18} y={255} w={36} h={24} tone={tone.limit} strong mono>{index + 7}</Cell><Arrow x1={x} y1={280} x2={x} y2={288} color={tone.limit} />{unit(x, 289)}<Arrow x1={x} y1={316} x2={x} y2={326} color={tone.key} />{plus(x, 335)}
      <Cell x={x - 64} y={323} w={30} h={24} tone={tone.open} strong>{texts[index]}</Cell><Wire d={`M${x - 33} 335H${x - 9}`} tone={tone.open} /><Arrow x1={x} y1={344} x2={x} y2={354} /><Cell x={x - 18} y={355} w={36} h={24}>{'UVW'[index]}</Cell></g>)}
  </>;
}

function SameKeystream() {
  const row = (y, values, colour, name, strongAt = []) => <g><Note x={112} y={y + 18} anchor="end">{name}</Note><Strip x={122} y={y} w={180} values={values} tone={colour} mark={(_, index) => ({ strong: strongAt.includes(index) })} /></g>;
  const code = text => Array.from(text, (letter, index) => (letter.charCodeAt(0) ^ Number.parseInt(streamExample.keystream[index], 16)).toString(16).padStart(2, '0'));
  return <>
    <Head y={18}>Two messages, one key and the same nonce</Head>
    {row(28, [...'294 K'], tone.open, 'message 1')}{row(60, code('294 K'), tone.sealed, 'sent 1', [0, 1, 3, 4])}
    <Rule y={98} x2={302} />
    {row(108, [...'297 K'], tone.open, 'message 2')}{row(140, code('297 K'), tone.sealed, 'sent 2', [0, 1, 3, 4])}
    <Lines x={314} y={92} anchor="start" lines={['equal bytes', 'show where', 'the text', 'is equal']} tone={tone.bad} />
    <Note x={200} y={192}>Only the third byte differs, so only the third letter changed.</Note>
  </>;
}

function NonceRanges() {
  const line = (y, title, first, second, bad) => <g>
    <Head y={y - 30}>{title}</Head>
    {[['A', first, 0], ['B', second, 34]].map(([name, values, dy]) => <g key={name}>
      <Device kind="sensor" x={22} y={y + dy + 6} tone={tone.idle} scale={0.6} /><Note x={48} y={y + dy + 8}>{name}</Note>
      <Strip x={64} y={y + dy - 12} w={196} values={values} tone={bad ? tone.bad : tone.limit} mark={() => ({ strong: bad })} />
    </g>)}
    <Verdict x={286} y={y + 18} ok={!bad} /><Lines x={304} y={y + 14} anchor="start" lines={bad ? ['0 to 3 are', 'used twice'] : ['no value is', 'shared']} tone={bad ? tone.bad : tone.good} />
  </g>;
  return <>
    {line(50, 'Both stations count from zero under one key', [0, 1, 2, 3], [0, 1, 2, 3], true)}
    <Rule y={112} />
    {line(164, 'Each station has its own range', [0, 1, 2, 3], [1000, 1001, 1002, 1003], false)}
  </>;
}

function HashShape() {
  return <>
    <Head y={18}>abc becomes one 64-byte block</Head>
    <Strip x={8} y={28} w={384} h={26} values={['61', '62', '63', '80', '00', '00', '…', '00', '00', '18']} tone={tone.open} mark={(_, index) => ({ strong: index < 3, tone: index < 3 ? tone.open : tone.idle })} />
    <Brace x1={10} x2={122} y={58} tone={tone.open} /><Note x={66} y={82} tone={tone.open}>message</Note>
    <Note x={142} y={74} anchor="start">end mark, zeros, length: 24 bits (0x18)</Note>
    <path d="M60 96H340L262 140H138Z" fill={tone.sealed} fillOpacity=".12" stroke={tone.sealed} strokeWidth="2" /><Label x={200} y={124} halo="none">SHA-256</Label>
    <Arrow x1={200} y1={142} x2={200} y2={156} />
    <Strip x={60} y={160} w={280} h={26} values={['ba', '78', '16', 'bf', '…', '15', 'ad']} tone={tone.sealed} />
    <Note x={200} y={206}>always 32 bytes, for any message</Note>
  </>;
}

function HashTargets() {
  const panel = (x, title, inputs, outputs, note) => <g>
    <Head x={x + 62} anchor="middle" y={18}>{title}</Head>
    {inputs.map(([y, known, label]) => <g key={y}><Page x={x + 4} y={y} w={44} h={36} tone={known ? tone.good : tone.limit} dash={known ? undefined : '4 3'} strong={known} /><Label x={x + 24} y={y + 24} size={14} halo="none">{label}</Label></g>)}
    {inputs.map(([y]) => <Arrow key={y} x1={x + 50} y1={y + 18} x2={x + 84} y2={76 + (y + 18 - 76) * 0.2} color={tone.idle} />)}
    <Cell x={x + 86} y={62} w={34} h={28} strong={outputs} dash={outputs ? undefined : '4 3'} mono>#</Cell>
    <Lines x={x + 62} y={138} lines={note} />
  </g>;
  return <>
    <Divider x={133} y2={174} /><Divider x={267} y2={174} />
    {panel(4, 'Preimage', [[58, false, '?']], true, ['given a digest,', 'find an input'])}
    {panel(138, 'Second preimage', [[34, true, 'M'], [84, false, '?']], true, ['given one input,', 'find another'])}
    {panel(272, 'Collision', [[34, false, '?'], [84, false, '?']], false, ['choose both', 'inputs freely'])}
  </>;
}

function BirthdayCurve() {
  const x = value => 44 + value * 5.6;
  const y = value => 150 - value * 116;
  const path = Array.from({ length: 60 }, (_, index) => `${index ? 'L' : 'M'}${x(index + 1).toFixed(1)} ${y(repeatChance(index + 1, 256)).toFixed(1)}`).join('');
  return <>
    <Note x={44} y={18} anchor="start">chance that two toy 8-bit digests match</Note>
    {[0, 0.5, 1].map(value => <g key={value}><path d={`M44 ${y(value)}H386`} stroke={c.grid} /><Note x={38} y={y(value) + 5} anchor="end" mono>{value * 100}%</Note></g>)}
    {[1, 20, 40, 60].map(value => <Note key={value} x={x(value)} y={168} mono>{value}</Note>)}
    <path d={path} fill="none" stroke={tone.sealed} strokeWidth="2.6" strokeLinecap="round" />
    <path d={`M${x(20)} 150V${y(repeatChance(20, 256))}`} stroke={tone.limit} strokeWidth="1.8" strokeDasharray="4 3" /><circle cx={x(20)} cy={y(repeatChance(20, 256))} r="5" fill={tone.limit} />
    <Label x={x(20) + 12} y={y(repeatChance(20, 256)) + 20} anchor="start" size={13} tone={tone.limit}>20 messages: {Math.round(repeatChance(20, 256) * 100)}%</Label>
    <Note x={215} y={188}>messages hashed (only 256 digests exist)</Note>
  </>;
}

function MacCheck() {
  return <>
    <Person x={48} y={44} label="Station" /><KeyShape x={92} y={42} s={0.9} />
    <Person x={352} y={44} label="Collector" /><KeyShape x={310} y={42} s={0.9} />
    <Cell x={10} y={92} w={104} tone={tone.open} strong>294 K, no. 7</Cell><Arrow x1={62} y1={119} x2={62} y2={138} color={tone.key} /><Cell x={10} y={140} w={104} tone={tone.good} mono>60c07b…</Cell>
    <Arrow x1={118} y1={105} x2={278} y2={105} color={tone.open} /><Arrow x1={118} y1={153} x2={278} y2={153} color={tone.good} />
    <Note x={198} y={98}>readable bytes</Note><Note x={198} y={146}>short tag</Note>
    <Cell x={284} y={92} w={108} tone={tone.open} strong>294 K, no. 7</Cell><Cell x={284} y={140} w={108} tone={tone.good} mono>60c07b…</Cell>
    <Arrow x1={338} y1={119} x2={338} y2={138} color={tone.key} />
    <Rule y={180} />
    <Note x={200} y={200}>The collector makes the tag again with the same key</Note><Note x={200} y={217}>and accepts the bytes only if the two tags match.</Note>
  </>;
}

function HmacNesting() {
  return <>
    <rect x="10" y="12" width="380" height="132" rx="8" fill={tone.sealed} fillOpacity=".08" stroke={tone.sealed} strokeWidth="2" /><Head x={22} y={34} tone={tone.sealed}>outer hash</Head>
    <Cell x={22} y={70} w={96} h={34} tone={tone.key} strong>key ⊕ opad</Cell>
    <rect x="126" y="44" width="252" height="86" rx="7" fill={tone.good} fillOpacity=".1" stroke={tone.good} strokeWidth="2" /><Head x={138} y={64} tone={tone.good}>inner hash, done first</Head>
    <Cell x={138} y={76} w={96} h={34} tone={tone.key} strong>key ⊕ ipad</Cell><Cell x={240} y={76} w={126} h={34} tone={tone.open} strong>message</Cell>
    <Arrow x1={200} y1={146} x2={200} y2={166} /><Cell x={150} y={168} w={100} tone={tone.good} strong>tag</Cell>
  </>;
}

function CoveredFields() {
  return <>
    <Head y={18}>One tag covers every field with a meaning</Head>
    <Strip x={8} y={30} w={384} h={32} mono={false} values={['reading.v1', 'station A', 'no. 7', '294 K']} tone={tone.open} />
    <Brace x1={8} x2={392} y={66} tone={tone.good} /><Arrow x1={200} y1={74} x2={200} y2={90} color={tone.good} /><Cell x={160} y={92} w={80} tone={tone.good} strong>tag</Cell>
    <Rule y={130} />
    <Head y={150}>Without lengths, two records look the same</Head>
    <Strip x={14} y={160} w={90} values={['A1', '27']} tone={tone.limit} /><Strip x={14} y={194} w={90} values={['A', '127']} tone={tone.limit} />
    <Arrow x1={108} y1={173} x2={156} y2={186} color={tone.idle} /><Arrow x1={108} y1={207} x2={156} y2={194} color={tone.idle} /><Cell x={160} y={177} w={70} tone={tone.bad} strong mono>A127</Cell>
    <Lines x={244} y={186} anchor="start" lines={['station A1, no. 27', 'or station A, no. 127?']} tone={tone.bad} />
  </>;
}

export default {
  'aes-block': [178, AesBlock],
  'aes-avalanche': [146, Avalanche],
  'block-and-stream-ciphers': [226, Keystream],
  'modes-and-nonces': [386, ModeWiring],
  'same-keystream': [202, SameKeystream],
  'nonce-ranges': [220, NonceRanges],
  'hash-functions': [216, HashShape],
  'hash-targets': [178, HashTargets],
  'birthday-curve': [198, BirthdayCurve],
  'message-authentication': [226, MacCheck],
  'hmac-nesting': [204, HmacNesting],
  'covered-fields': [232, CoveredFields],
};
