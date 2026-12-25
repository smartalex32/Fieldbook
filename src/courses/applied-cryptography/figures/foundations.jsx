import React from 'react';
import { Arrow, c, Device, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import {
  Barrier, Brace, Cell, Dial, Disc, Divider, Envelope, Eye, Head, Intruder, KeyShape, Lines, Note, Page, Padlock, Person, Rule, Strip, tone, Verdict,
} from '../../../components/lab/SecurityFigure.jsx';
import { modularPower } from '../labs/models.js';
import { letterCounts, multiplyMap, vigenere } from '../labs/toy-models.js';

function StationPath() {
  return <>
    <rect x="6" y="26" width="92" height="142" rx="8" fill={tone.open} fillOpacity=".07" stroke={tone.open} strokeDasharray="5 4" />
    <rect x="302" y="26" width="92" height="142" rx="8" fill={tone.open} fillOpacity=".07" stroke={tone.open} strokeDasharray="5 4" />
    <Note x={52} y={18} tone={tone.open}>readable here</Note>
    <Note x={348} y={18} tone={tone.open}>readable here</Note>
    <Wire d="M76 72H326" width={3} />
    <Device kind="sensor" x={52} y={72} label="Station" size={13} tone={tone.sealed} />
    <Device kind="router" x={200} y={72} label="Relay" size={13} tone={tone.idle} />
    <Device kind="server" x={348} y={72} label="Collector" size={13} tone={tone.sealed} />
    <Cell x={18} y={128} w={68} tone={tone.open} strong mono>294 K</Cell>
    <Cell x={314} y={128} w={68} tone={tone.open} strong mono>294 K</Cell>
    <Envelope x={132} y={141} w={48} h={34} /><Padlock x={132} y={143} s={0.8} />
    <Envelope x={268} y={141} w={48} h={34} /><Padlock x={268} y={143} s={0.8} />
    <Arrow x1={162} y1={141} x2={238} y2={141} color={tone.sealed} />
    <Note x={200} y={190}>The relay carries the envelope and cannot open it.</Note>
  </>;
}

function FourGoals() {
  return <>
    <Divider x={200} y2={272} /><Rule y={138} />
    <Head y={18}>Confidentiality</Head>
    <Envelope x={50} y={66} /><Padlock x={50} y={66} s={0.9} />
    <Eye x={140} y={64} shut /><Note x={100} y={120}>others cannot read it</Note>
    <Head x={208} y={18}>Integrity</Head>
    <Cell x={214} y={50} w={62} tone={tone.open} mono>294 K</Cell><Arrow x1={280} y1={63} x2={312} y2={63} color={tone.bad} />
    <Cell x={316} y={50} w={62} tone={tone.bad} mono dash="4 3">295 K</Cell><Verdict x={378} y={48} r={9} />
    <Note x={300} y={120}>a change is noticed</Note>
    <Head y={158}>Origin</Head>
    <Person x={52} y={192} label="Station A" /><KeyShape x={86} y={194} s={0.8} />
    <Intruder x={142} y={192} label="no key" />
    <Note x={100} y={262}>made with an approved key</Note>
    <Head x={208} y={158}>Freshness</Head>
    <Envelope x={246} y={190}>no. 7</Envelope><Verdict x={246} y={228} r={9} ok />
    <Envelope x={346} y={190} broken>no. 7</Envelope><Verdict x={346} y={228} r={9} />
    <Note x={300} y={262}>a repeat is recognised</Note>
  </>;
}

function ByteToHex() {
  const bits = [0, 1, 0, 0, 0, 0, 0, 1];
  const weight = [8, 4, 2, 1, 8, 4, 2, 1];
  return <>
    <Head y={18}>One byte, eight bits</Head>
    {weight.map((value, index) => <Note key={index} x={49 + index * 40 + (index > 3 ? 22 : 0)} y={44} mono>{value}</Note>)}
    {bits.map((bit, index) => <Cell key={index} x={29 + index * 40 + (index > 3 ? 22 : 0)} y={52} w={40} h={32} mono strong={bit === 1}>{bit}</Cell>)}
    <Brace x1={29} x2={189} y={90} /><Brace x1={211} x2={371} y={90} />
    <Note x={109} y={116}>only the 4 is on: 4</Note><Note x={291} y={116}>only the 1 is on: 1</Note>
    <Arrow x1={109} y1={124} x2={170} y2={150} /><Arrow x1={291} y1={124} x2={230} y2={150} />
    <Cell x={164} y={154} w={36} h={32} mono strong>4</Cell><Cell x={200} y={154} w={36} h={32} mono strong>1</Cell>
    <Label x={158} y={176} anchor="end" mono>0x</Label>
    <Arrow x1={244} y1={170} x2={284} y2={170} color={tone.open} /><Cell x={290} y={154} w={36} h={32} tone={tone.open} strong>A</Cell>
    <Note x={308} y={204} tone={tone.open}>the letter in UTF-8</Note>
  </>;
}

function KeyKinds() {
  return <>
    <Head y={18}>Shared key: both sides hold the same secret</Head>
    <Person x={50} y={58} label="Station" /><Person x={350} y={58} label="Collector" />
    <KeyShape x={92} y={58} /><KeyShape x={312} y={58} />
    <Wire d="M124 58H280" dash="4 5" /><Note x={200} y={50}>the same key</Note>
    <Rule y={106} />
    <Head y={126}>Key pair: one part stays, the other can be published</Head>
    <Person x={50} y={176} label="Station" /><KeyShape x={92} y={164} /><Note x={78} y={190} anchor="start" tone={tone.key}>private: stays</Note>
    <Arrow x1={184} y1={164} x2={260} y2={150} color={tone.idle} /><Arrow x1={184} y1={170} x2={260} y2={170} color={tone.idle} /><Arrow x1={184} y1={176} x2={260} y2={192} color={tone.idle} />
    {[148, 171, 194].map(y => <KeyShape key={y} x={284} y={y} s={0.75} hollow />)}
    <Lines x={308} y={166} anchor="start" lines={['public: anyone', 'may hold it']} />
  </>;
}

function RepeatGate() {
  const row = (y, title, last, note, ok) => <g>
    <Head y={y - 34}>{title}</Head>
    <Envelope x={44} y={y}>no. 12</Envelope><Arrow x1={82} y1={y} x2={110} y2={y} color={tone.open} />
    <Verdict x={132} y={y} ok /><Note x={132} y={y + 28}>seal fits</Note>
    <Arrow x1={150} y1={y} x2={186} y2={y} color={tone.open} />
    <Barrier x={200} y={y} open={ok} /><Note x={200} y={y + 40} tone={ok ? tone.good : tone.bad}>last = {last}</Note>
    {ok && <Arrow x1={212} y1={y} x2={248} y2={y} color={tone.good} />}
    <Page x={256} y={y - 24} w={136} h={48} tone={ok ? tone.good : tone.idle} dash={ok ? undefined : '4 3'} lines={note} />
  </g>;
  return <>
    {row(56, 'First delivery', 11, ['12 is new: store it,', 'then set last = 12'], true)}
    <Rule y={108} />
    {row(164, 'The same record again', 12, ['12 is not above 12:', 'nothing is stored'], false)}
  </>;
}

function ClockWrap() {
  const ticks = [5, 10, 15, 20];
  return <>
    <Divider x={200} y2={196} />
    <Dial x={98} y={104} r={58} count={26} hand={3} dots={{ 0: c.ink, 3: tone.good }} labels={[0, 3, ...ticks.slice(1)]} tone={tone.good} />
    <path d="M98 74A30 30 0 1 1 97 74" fill="none" stroke={tone.open} strokeWidth="2" strokeDasharray="4 3" />
    <Note x={98} y={194}>29 steps = one lap + 3</Note>
    <Dial x={302} y={104} r={58} count={26} hand={23} dots={{ 0: c.ink, 23: tone.good }} labels={[0, 10, 15, 23]} tone={tone.good} />
    <Note x={302} y={194}>3 steps back from 0 is 23</Note>
  </>;
}

function EuclidSquares() {
  const s = 14;
  const x0 = 18;
  const y0 = 34;
  const squares = [[0, 0, 7, tone.sealed], [7, 0, 7, tone.sealed], [14, 0, 7, tone.sealed], [21, 0, 5, tone.open], [21, 5, 2, tone.key], [23, 5, 2, tone.key], [25, 5, 1, tone.good], [25, 6, 1, tone.good]];
  return <>
    <Note x={x0 + 13 * s} y={22} mono>26 long</Note>
    {squares.map(([x, y, size, colour], index) => <g key={index}>
      <rect x={x0 + x * s} y={y0 + y * s} width={size * s} height={size * s} fill={colour} fillOpacity=".22" stroke={colour} strokeWidth="1.8" />
      {size > 1 && <Label x={x0 + (x + size / 2) * s} y={y0 + (y + size / 2) * s + 5} size={size > 2 ? 16 : 13} halo="none">{size}</Label>}
    </g>)}
    <Arrow x1={386} y1={160} x2={374} y2={124} color={tone.good} /><Note x={392} y={174} anchor="end" tone={tone.good}>1 fits exactly: GCD 1</Note>
    <Lines x={18} y={158} anchor="start" mono tone={c.ink} lines={['26 = 3 × 7 + 5', ' 7 = 1 × 5 + 2', ' 5 = 2 × 2 + 1', ' 2 = 2 × 1 + 0']} />
  </>;
}

function StepsToOne() {
  const x = value => 14 + value * 3.4;
  return <>
    <Head x={14} y={18}>15 jumps of 7, on a scale that restarts every 26</Head>
    {[0, 26, 52, 78, 104].map((value, index) => <g key={value}><path d={`M${x(value)} 48V92`} stroke={tone.sealed} strokeWidth="2.4" />{index < 4 && <Note x={x(value + 13)} y={112} tone={tone.sealed}>lap {index + 1}</Note>}</g>)}
    <path d={`M${x(0)} 82H${x(106)}`} stroke={c.axis} strokeWidth="2" />
    {Array.from({ length: 15 }, (_, k) => <path key={k} d={`M${x(k * 7)} 82q${3.5 * 3.4} -26 ${7 * 3.4} 0`} fill="none" stroke={tone.open} strokeWidth="1.8" />)}
    <circle cx={x(105)} cy="82" r="5" fill={tone.good} />
    <Label x={394} y={40} anchor="end" size={13} tone={tone.good}>105 = 4 × 26 + 1</Label>
    <Note x={200} y={138}>15 undoes 7, because 7 × 15 leaves remainder 1</Note>
  </>;
}

function SquareMultiply() {
  const cells = [['7¹', 7, true], ['7²', 23, false], ['7⁴', 9, true]];
  return <>
    <Head y={18}>5 = 4 + 1, so keep 7¹ and 7⁴</Head>
    {cells.map(([name, value, used], index) => <g key={name}>
      <Note x={62 + index * 138} y={44}>{name}</Note>
      <Cell x={34 + index * 138} y={52} w={56} h={34} mono strong={used} tone={used ? tone.good : tone.idle}>{value}</Cell>
      {index < 2 && <g><Arrow x1={96 + index * 138} y1={69} x2={166 + index * 138} y2={69} /><Note x={131 + index * 138} y={60}>square</Note></g>}
    </g>)}
    <Arrow x1={62} y1={92} x2={168} y2={126} color={tone.good} /><Arrow x1={338} y1={92} x2={232} y2={126} color={tone.good} />
    <Cell x={172} y={118} w={56} h={34} mono strong tone={tone.good}>11</Cell>
    <Note x={200} y={174}>9 × 7 = 63, and 63 − 2 × 26 = 11</Note>
  </>;
}

function TimesTwo() {
  const side = (x, m, title) => {
    const { targets, reached } = multiplyMap(m, 2);
    const hits = value => targets.filter(target => target === value).length;
    const y = value => 52 + value * 24;
    return <g>
      <Head x={x + 78} anchor="middle" y={18}>{title}</Head>
      {targets.map((target, value) => <g key={value}>
        <path d={`M${x + 26} ${y(value)}L${x + 128} ${y(target)}`} stroke={hits(target) > 1 ? tone.bad : tone.good} strokeWidth="1.8" strokeDasharray={hits(target) > 1 ? '5 3' : undefined} />
        <Disc x={x + 16} y={y(value)} r={10}>{value}</Disc>
        <Disc x={x + 138} y={y(value)} r={10} tone={hits(value) === 1 ? tone.good : hits(value) ? tone.bad : tone.idle} dash={hits(value) ? undefined : '3 3'}>{value}</Disc>
      </g>)}
      <Note x={x + 78} y={252} tone={reached === m ? tone.good : tone.bad}>{reached} of {m} places reached</Note>
    </g>;
  };
  return <><Divider x={200} y2={256} />{side(20, 7, '× 2 modulo 7')}{side(222, 8, '× 2 modulo 8')}</>;
}

function ByteField() {
  const row = (y, name, bits, colour, mark) => <g>
    <Note x={64} y={y + 18} anchor="end" mono>{name}</Note>
    <Strip x={72} y={y} w={270} values={bits} tone={colour} mark={mark} />
  </g>;
  const bits = text => ['', ...text];
  const on = value => ({ strong: value === '1' });
  return <>
    {['x⁸', 'x⁷', 'x⁶', 'x⁵', 'x⁴', 'x³', 'x²', 'x', '1'].map((name, index) => <Note key={name} x={87 + index * 30} y={18}>{name}</Note>)}
    {row(26, '0x80', bits('10000000'), tone.open, value => ({ ...on(value), ...(value === '' && { dash: '3 3', tone: tone.idle }) }))}
    <Note x={350} y={66} anchor="start">× x</Note>
    {row(72, 'shifted', '100000000'.split(''), tone.open, (value, index) => (index === 0 ? { tone: tone.bad, strong: true } : on(value)))}
    <Note x={72} y={118} anchor="start" tone={tone.bad}>too long for a byte, so XOR with the rule</Note>
    {row(126, 'rule', '100011011'.split(''), tone.limit, on)}
    <Rule y={160} />
    {row(168, '0x1b', bits('00011011'), tone.good, value => ({ ...on(value), ...(value === '' && { dash: '3 3', tone: tone.idle }) }))}
  </>;
}

function PowersOfFive() {
  const x = value => 34 + value * 15.6;
  const y = value => 168 - value * 6;
  return <>
    <path d="M34 26V168H386" fill="none" stroke={c.axis} />
    {[0, 11, 22].map(value => <g key={value}><Note x={28} y={y(value) + 5} anchor="end" mono>{value}</Note><path d={`M34 ${y(value)}H386`} stroke={c.grid} /></g>)}
    {[1, 6, 11, 16, 22].map(value => <Note key={value} x={x(value)} y={186} mono>{value}</Note>)}
    {Array.from({ length: 22 }, (_, index) => index + 1).map(exponent => <circle key={exponent} cx={x(exponent)} cy={y(modularPower(5, exponent, 23))} r={exponent === 15 ? 6.5 : 4} fill={exponent === 15 ? tone.good : tone.sealed} />)}
    <path d={`M${x(15)} 168V${y(19) + 8}M34 ${y(19)}H${x(15) - 8}`} stroke={tone.good} strokeWidth="1.8" strokeDasharray="4 3" />
    <Label x={x(15) + 10} y={y(19) - 8} anchor="start" size={13} tone={tone.good}>5¹⁵ leaves 19</Label>
    <Note x={210} y={206}>exponent</Note><Note x={34} y={16} anchor="start">5 to that power, modulo 23</Note>
  </>;
}

function StrengthBars() {
  const rows = [['AES', 128, tone.sealed], ['Elliptic curve', 256, tone.key], ['RSA', 3072, tone.open]];
  return <>
    <Head y={18}>Key widths rated at about 128-bit strength</Head>
    {rows.map(([name, bits, colour], index) => <g key={name}>
      <Note x={106} y={51 + index * 36} anchor="end" tone={c.ink}>{name}</Note>
      <rect x="114" y={36 + index * 36} width={bits / 3072 * 212} height="22" rx="2" fill={colour} fillOpacity=".3" stroke={colour} strokeWidth="1.6" />
      <Note x={122 + bits / 3072 * 212} y={52 + index * 36} anchor="start" mono>{bits}</Note>
    </g>)}
    <Note x={200} y={152}>Bars are to scale, in bits.</Note>
  </>;
}

function CaesarStrips() {
  const letters = 'PQRSTUVWXYZABC'.split('');
  return <>
    <Head y={18}>Shift 3: slide the lower alphabet three places</Head>
    <Note x={8} y={50} anchor="start">plain</Note><Note x={8} y={118} anchor="start">coded</Note>
    {letters.slice(0, 11).map((letter, index) => {
      const chosen = letter === 'S' || letter === 'Z';
      const coded = String.fromCharCode(65 + (letter.charCodeAt(0) - 62) % 26);
      return <g key={letter}>
        <Cell x={54 + index * 30.5} y={32} w={30.5} tone={tone.open} strong={chosen}>{letter}</Cell>
        <Cell x={54 + index * 30.5} y={100} w={30.5} tone={tone.sealed} strong={chosen}>{coded}</Cell>
        {chosen && <Arrow x1={69 + index * 30.5} y1={62} x2={69 + index * 30.5} y2={97} color={tone.key} />}
      </g>;
    })}
    <Note x={200} y={154}>S (18) + 3 = V (21). Z (25) + 3 = 28, which wraps to C (2).</Note>
  </>;
}

function Transposition() {
  const from = [1, 0, 3, 2];
  const word = 'STAR';
  const x = index => 86 + index * 64;
  return <>
    {word.split('').map((letter, index) => <Cell key={index} x={x(index)} y={26} w={40} h={32} tone={tone.open} strong>{letter}</Cell>)}
    {from.map((source, index) => <g key={index}>
      <Arrow x1={x(source) + 20} y1={60} x2={x(index) + 20} y2={108} color={tone.key} />
      <Cell x={x(index)} y={112} w={40} h={32} tone={tone.sealed} strong>{word[source]}</Cell>
    </g>)}
    <Note x={66} y={47} anchor="end">plain</Note><Note x={66} y={133} anchor="end">moved</Note>
    <Note x={200} y={170}>The same four letters, in new places</Note>
  </>;
}

function Vigenere() {
  const text = 'SENSOR'; const keyword = 'KEY'; const coded = vigenere(text, keyword);
  const x = index => 96 + index * 48;
  return <>
    {[['plain', 36], ['shift by', 82], ['coded', 128]].map(([name, y]) => <Note key={name} x={86} y={y + 18} anchor="end">{name}</Note>)}
    {text.split('').map((letter, index) => {
      const mark = letter === 'S';
      const shift = keyword[index % 3];
      return <g key={index}>
        <Cell x={x(index)} y={34} w={40} h={28} tone={tone.open} strong={mark}>{letter}</Cell>
        <Cell x={x(index)} y={80} w={40} h={28} tone={tone.key}>{shift + ' ' + (shift.charCodeAt(0) - 65)}</Cell>
        <Cell x={x(index)} y={126} w={40} h={28} tone={tone.sealed} strong={mark}>{coded[index]}</Cell>
      </g>;
    })}
    <Note x={200} y={20}>The keyword KEY repeats under the message</Note>
    <Note x={200} y={180}>Both S letters meet K here, so both become C.</Note>
  </>;
}

function LetterCounts() {
  const base = letterCounts('SENSOR');
  const moved = letterCounts('VHQVRU');
  const panel = (y, counts, title, colour) => <g>
    <Head y={y - 48}>{title}</Head>
    <path d={`M12 ${y}H388`} stroke={c.axis} />
    {counts.map((count, index) => count > 0 && <g key={index}>
      <rect x={14 + index * 14.4} y={y - count * 18} width="11" height={count * 18} fill={colour} fillOpacity=".4" stroke={colour} />
      <Note x={19.5 + index * 14.4} y={y + 16} tone={c.ink}>{String.fromCharCode(65 + index)}</Note>
    </g>)}
  </g>;
  return <>
    {panel(66, base, 'SENSOR, and any rearrangement of it', tone.open)}
    {panel(156, moved, 'Every letter shifted by 3', tone.sealed)}
    <Arrow x1={278} y1={88} x2={321} y2={116} color={tone.key} /><Note x={200} y={196}>The tall bar moves with its letter and stays tall.</Note>
  </>;
}

function EvenAndLoaded() {
  const panel = (x, shares, title, note) => <g>
    <Head x={x + 84} anchor="middle" y={18}>{title}</Head>
    <path d={`M${x} 128H${x + 168}`} stroke={c.axis} />
    {shares.map((share, index) => <rect key={index} x={x + 4 + index * 20.5} y={128 - share * 180} width="16" height={share * 180} fill={index === 0 ? tone.limit : tone.sealed} fillOpacity=".4" stroke={index === 0 ? tone.limit : tone.sealed} strokeWidth="1.5" />)}
    <Note x={x + 84} y={150} tone={tone.limit}>{note[0]}</Note><Label x={x + 84} y={172} size={14}>{note[1]}</Label>
  </g>;
  return <>
    <Divider x={200} y2={178} />
    {panel(16, Array(8).fill(1 / 8), 'Even', ['best guess right 1 in 8', '3 bits'])}
    {panel(216, [1 / 2, ...Array(7).fill(1 / 14)], 'Loaded', ['best guess right 1 in 2', '1 bit'])}
  </>;
}

function Generator() {
  return <>
    <Lines x={56} y={34} lines={['tiny delays', 'device noise', 'chip source']} gap={34} tone={tone.open} />
    {[30, 64, 98].map(y => <Arrow key={y} x1={104} y1={y} x2={150} y2={64 + (y - 64) * 0.4} color={tone.open} dashed="2 5" />)}
    <path d="M156 24H244V92a44 18 0 0 1 -88 0Z" fill={c.plot} stroke={tone.key} strokeWidth="2" />
    <path d="M157 50q11 -5 22 0t22 0t22 0t20 0V92a43 17 0 0 1 -86 0Z" fill={tone.key} fillOpacity=".25" />
    <Label x={200} y={78} size={13} halo="none">secret state</Label>
    <Arrow x1={248} y1={64} x2={286} y2={64} color={tone.key} />
    <Strip x={292} y={50} w={100} h={28} values={['9f', '02', 'c7']} tone={tone.key} />
    <Note x={342} y={100} tone={tone.key}>a new secret key</Note>
    <Note x={200} y={132}>collected uncertainty</Note><Note x={200} y={150}>is topped up over time</Note>
  </>;
}

function InputRoles() {
  return <>
    {[['Nonce', 'use once', 8], ['IV', 'set by the mode', 140], ['Salt', 'one per record', 272]].map(([name, rule, x]) => <g key={name}>
      <Head x={x + 60} anchor="middle" y={18} tone={tone.limit}>{name}</Head><Note x={x + 60} y={36}>{rule}</Note>
    </g>)}
    <Divider x={134} y2={170} /><Divider x={266} y2={170} />
    {[7, 8, 9].map((value, index) => <Cell key={value} x={22 + index * 32} y={62} w={28} tone={tone.limit} strong mono>{value}</Cell>)}
    <Cell x={54} y={104} w={28} tone={tone.bad} dash="4 3" mono>8</Cell><Verdict x={96} y={117} r={8} /><Note x={68} y={152}>never 8 again</Note>
    <rect x="178" y="58" width="44" height="44" rx="7" fill={tone.limit} fillOpacity=".2" stroke={tone.limit} strokeWidth="2" />
    {[[190, 70], [210, 70], [200, 80], [190, 90], [210, 90]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="3.4" fill={tone.limit} />)}
    <Note x={200} y={130}>CBC: not guessable</Note><Note x={200} y={152}>GCM: not repeated</Note>
    <Page x={280} y={50} w={112} h={36} tone={tone.idle} lines={['ana   ·  1f']} mono /><Page x={280} y={96} w={112} h={36} tone={tone.idle} lines={['ben   ·  9c']} mono />
    <Note x={332} y={152}>differs per person</Note>
  </>;
}

function TimestampKey() {
  return <>
    <Head y={18}>The key looks like 256 bits</Head>
    <Strip x={8} y={28} w={384} h={26} values={['7c', 'e1', '09', 'b4', '5d', 'f2', '38', 'a6', '…', '1e']} tone={tone.key} />
    <Arrow x1={200} y1={90} x2={200} y2={60} color={tone.idle} /><Note x={210} y={80} anchor="start">fixed public hash</Note>
    <path d="M20 122H380" stroke={c.axis} strokeWidth="2" />
    <rect x="160" y="104" width="80" height="36" fill={tone.bad} fillOpacity=".18" stroke={tone.bad} strokeDasharray="4 3" />
    {Array.from({ length: 13 }, (_, k) => <path key={k} d={`M${164 + k * 6} 112V132`} stroke={tone.bad} strokeWidth="1.6" />)}
    <Note x={24} y={114} anchor="start">09:00:00</Note><Note x={376} y={114} anchor="end">09:00:05</Note>
    <Lines x={200} y={160} lines={['Seen starting within one known second:', '1,000 possible milliseconds, about 10 bits']} tone={tone.bad} />
  </>;
}

export default {
  'protection-properties': [200, StationPath],
  'four-goals': [272, FourGoals],
  'byte-to-hex': [214, ByteToHex],
  'key-kinds': [212, KeyKinds],
  'repeat-gate': [214, RepeatGate],
  'modular-arithmetic': [204, ClockWrap],
  'euclid-squares': [214, EuclidSquares],
  'steps-to-one': [150, StepsToOne],
  'square-and-multiply': [184, SquareMultiply],
  'finite-fields-and-hardness': [260, TimesTwo],
  'aes-byte-field': [204, ByteField],
  'powers-of-five': [214, PowersOfFive],
  'strength-widths': [162, StrengthBars],
  'classical-ciphers': [166, CaesarStrips],
  transposition: [180, Transposition],
  'letter-counts': [204, LetterCounts],
  vigenere: [190, Vigenere],
  'even-and-loaded': [182, EvenAndLoaded],
  'randomness-and-entropy': [158, Generator],
  'input-roles': [162, InputRoles],
  'timestamp-key': [186, TimestampKey],
};
