import React from 'react';
import { Arrow, c, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import {
  Barrier, Brace, Cell, Disc, Head, Intruder, KeyShape, Lines, Note, Page, Padlock, Person, Rule, Strip, tone, Verdict,
} from '../../../components/lab/SecurityFigure.jsx';
import { modularPower, toyAgreement } from '../labs/models.js';
import { curvePoints, curveWalk, swappedAgreement } from '../labs/toy-models.js';

function HeaderAndSeal() {
  return <>
    <rect x="70" y="20" width="260" height="104" rx="6" fill={tone.sealed} fillOpacity=".08" stroke={tone.sealed} strokeWidth="2" />
    <Cell x={84} y={34} w={232} h={30} tone={tone.open}>station A · no. 7</Cell>
    <Cell x={84} y={74} w={150} h={34} strong mono>8f 21 c4 0e 97</Cell>
    <Cell x={244} y={74} w={72} h={34} tone={tone.good} strong>tag</Cell>
    <Note x={62} y={54} anchor="end">header</Note><Note x={62} y={96} anchor="end">reading</Note>
    <Note x={338} y={54} anchor="start" tone={tone.open}>visible</Note><Note x={338} y={96} anchor="start" tone={tone.sealed}>hidden</Note>
    <Brace x1={84} x2={316} y={130} tone={tone.good} /><Note x={200} y={156} tone={tone.good}>the tag covers the header and the hidden reading</Note>
  </>;
}

function GcmParts() {
  return <>
    <Cell x={8} y={14} w={86} tone={tone.limit} strong>IV, 2, 3, …</Cell><Arrow x1={96} y1={27} x2={132} y2={27} color={tone.limit} />
    <rect x="134" y="10" width="60" height="34" rx="6" fill={tone.key} fillOpacity=".14" stroke={tone.key} strokeWidth="2" /><Label x={164} y={32} size={13}>AES</Label>
    <Arrow x1={196} y1={27} x2={226} y2={27} color={tone.key} /><Cell x={230} y={14} w={100} tone={tone.key}>keystream</Cell>
    <Cell x={8} y={66} w={86} tone={tone.open} strong>reading</Cell><Arrow x1={96} y1={79} x2={268} y2={79} color={tone.open} />
    <Arrow x1={280} y1={42} x2={280} y2={68} color={tone.key} /><circle cx="280" cy="79" r="9" fill={c.plot} stroke={c.axis} strokeWidth="2" /><path d="M271 79H289M280 70V88" stroke={c.axis} strokeWidth="1.8" /><Note x={298} y={84} anchor="start">XOR</Note>
    <Arrow x1={280} y1={89} x2={280} y2={110} /><Cell x={230} y={112} w={100} strong>ciphertext</Cell>
    <Cell x={8} y={112} w={86} tone={tone.open}>header</Cell>
    <Wire d="M94 125H130M230 125H226" tone={tone.idle} /><Arrow x1={130} y1={125} x2={138} y2={148} color={tone.idle} /><Arrow x1={226} y1={125} x2={206} y2={148} color={tone.idle} />
    <rect x="112" y="150" width="120" height="34" rx="6" fill={tone.good} fillOpacity=".14" stroke={tone.good} strokeWidth="2" /><Label x={172} y={172} size={13}>keyed checksum</Label>
    <Arrow x1={234} y1={167} x2={270} y2={167} color={tone.good} /><Cell x={274} y={154} w={62} tone={tone.good} strong>tag</Cell>
  </>;
}

function EnvelopeBytes() {
  const px = 11.4;
  const part = (from, bytes, colour, name, detail) => <g>
    {Array.from({ length: bytes }, (_, index) => <rect key={index} x={12 + (from + index) * px} y={42} width={px - 1.4} height="28" rx="1.5" fill={colour} fillOpacity=".32" stroke={colour} strokeWidth="1.2" />)}
    <Label x={12 + (from + bytes / 2) * px} y={32} size={13} tone={colour}>{name}</Label><Note x={12 + (from + bytes / 2) * px} y={90}>{detail}</Note>
  </g>;
  return <>
    {part(0, 12, tone.limit, 'IV', '12 bytes')}{part(12, 5, tone.sealed, 'reading', '5')}{part(17, 16, tone.good, 'tag', '16 bytes')}
    <Note x={200} y={116}>One square is one byte: 12 + 5 + 16 = 33 bytes to send</Note>
  </>;
}

function FailClosed() {
  const row = (y, ok) => <g>
    <Cell x={8} y={y - 17} w={96} h={34} tone={ok ? tone.sealed : tone.bad} strong>{ok ? 'untouched' : 'altered'}</Cell>
    <Arrow x1={108} y1={y} x2={150} y2={y} color={tone.idle} /><Barrier x={172} y={y} open={ok} /><Verdict x={196} y={y - 18} r={9} ok={ok} />
    <Arrow x1={186} y1={y} x2={ok ? 258 : 190} y2={y} color={ok ? tone.good : 'none'} />
    <Page x={264} y={y - 24} w={128} h={48} tone={ok ? tone.good : tone.idle} dash={ok ? undefined : '4 3'} lines={ok ? ['294 K reaches', 'the program'] : ['nothing reaches', 'the program']} />
  </g>;
  return <><Head y={18}>The tag is checked before any reading is handed over</Head>{row(62, true)}{row(132, false)}</>;
}

function HkdfFlow() {
  return <>
    <Cell x={8} y={22} w={110} h={30} tone={tone.key} strong>shared secret</Cell><Cell x={8} y={66} w={110} h={30} tone={tone.limit}>salt (public)</Cell>
    <Arrow x1={120} y1={37} x2={146} y2={52} color={tone.key} /><Arrow x1={120} y1={81} x2={146} y2={66} color={tone.limit} />
    <path d="M148 34H222L206 84H164Z" fill={tone.sealed} fillOpacity=".12" stroke={tone.sealed} strokeWidth="2" /><Label x={185} y={64} size={13} halo="none">extract</Label>
    <Arrow x1={185} y1={86} x2={185} y2={106} color={tone.key} /><KeyShape x={185} y={118} /><Note x={210} y={123} anchor="start">one strong key</Note>
    <Arrow x1={170} y1={130} x2={110} y2={160} color={tone.key} /><Arrow x1={200} y1={130} x2={290} y2={160} color={tone.key} /><Note x={200} y={156}>expand</Note>
    <Page x={18} y={164} w={168} h={48} tone={tone.key} strong title="send key" lines={['info: “station to centre”']} />
    <Page x={214} y={164} w={168} h={48} tone={tone.key} strong title="receive key" lines={['info: “centre to station”']} />
  </>;
}

function MemoryPerGuess() {
  return <>
    <Head y={18}>One fast hash</Head><rect x="8" y="30" width="5" height="5" fill={tone.sealed} /><Note x={22} y={38} anchor="start">a few hundred bytes of working memory</Note>
    <Rule y={54} />
    <Head y={74}>One memory-hard password check</Head>
    {Array.from({ length: 64 }, (_, index) => <rect key={index} x={8 + (index % 16) * 12} y={84 + Math.floor(index / 16) * 12} width="10" height="10" rx="1" fill={tone.limit} fillOpacity=".4" stroke={tone.limit} strokeWidth="1" />)}
    <Lines x={212} y={104} anchor="start" lines={['64 MiB, one square per MiB.', 'Every single guess', 'needs all of it again.']} />
    <Rule y={142} />
    <Note x={200} y={164} tone={c.ink}>10 people logging in at once: 10 × 64 = 640 MiB</Note>
  </>;
}

/** scrypt of “example password” with two salts, shortened. The tests recompute both. */
export const saltedRecords = [['ana', 'salt-1f', '450133b6dfde5609'], ['ben', 'salt-9c', '137ac1bd7d8d5fec']];

function SaltedRecords() {
  return <>
    <Head y={18}>Two people choose the same password</Head>
    {saltedRecords.map(([name, salt, hash], index) => {
      const y = 62 + index * 70;
      return <g key={name}>
        <Person x={26} y={y} label={name} /><Cell x={50} y={y - 14} w={70} tone={tone.bad}>password</Cell>
        <Note x={128} y={y + 4}>+</Note><Cell x={136} y={y - 14} w={64} tone={tone.limit} strong mono>{salt.slice(5)}</Cell><Note x={168} y={y + 28}>salt</Note>
        <Arrow x1={204} y1={y - 1} x2={240} y2={y - 1} /><Cell x={246} y={y - 14} w={146} strong mono>{hash.slice(0, 12)}…</Cell><Note x={319} y={y + 28}>what is stored</Note>
      </g>;
    })}
    <Note x={200} y={186}>Different salts, so the two records do not look alike.</Note>
  </>;
}

function RsaToy() {
  return <>
    <Cell x={14} y={56} w={52} h={40} tone={tone.open} strong mono size={16}>2</Cell>
    <Arrow x1={72} y1={76} x2={166} y2={76} color={tone.key} /><Cell x={174} y={56} w={52} h={40} strong mono size={16}>8</Cell>
    <Arrow x1={232} y1={76} x2={326} y2={76} color={tone.key} /><Cell x={334} y={56} w={52} h={40} tone={tone.good} strong mono size={16}>2</Cell>
    <KeyShape x={120} y={34} hollow /><Note x={118} y={58}>power 3</Note><KeyShape x={280} y={34} /><Note x={278} y={58}>power 7</Note>
    <Note x={118} y={100}>public</Note><Note x={278} y={100}>private</Note>
    <Rule y={118} />
    <Lines x={200} y={138} lines={['2³ = 8, already below 55', '8⁷ = 2,097,152 = 38,130 × 55 + 2']} mono />
    <Note x={200} y={178}>Toy modulus 55 = 5 × 11. Anyone can factor it.</Note>
  </>;
}

function CurvePlot() {
  const x = value => 42 + value * 20;
  const y = value => 246 - value * 20;
  const walk = curveWalk(5);
  return <>
    {Array.from({ length: 11 }, (_, k) => <g key={k}><path d={`M${x(k)} ${y(0)}V${y(10)}M${x(0)} ${y(k)}H${x(10)}`} stroke={c.grid} />{k % 5 === 0 && <><Note x={x(k)} y={264} mono>{k}</Note><Note x={32} y={y(k) + 5} anchor="end" mono>{k}</Note></>}</g>)}
    <path d={`M${x(walk[0][0])} ${y(walk[0][1])}` + walk.slice(1).map(point => `L${x(point[0])} ${y(point[1])}`).join('')} fill="none" stroke={tone.key} strokeWidth="1.8" strokeDasharray="5 3" />
    {curvePoints().map(([px, py]) => <circle key={px + '-' + py} cx={x(px)} cy={y(py)} r="4.5" fill={tone.sealed} />)}
    {walk.map((point, index) => <Disc key={index} x={x(point[0])} y={y(point[1])} r={10} tone={index === 4 ? tone.good : tone.key} strong>{index + 1}</Disc>)}
    <Lines x={262} y={52} anchor="start" lines={['1 = base point G', '2 = G + G', '3 = G + G + G', '…', `5 lands on (${walk[4].join(', ')})`]} gap={18} />
    <Lines x={262} y={166} anchor="start" lines={['Forward: 5 steps.', 'Backward: which', 'step count ends', 'at this point?']} tone={tone.limit} />
    <Note x={200} y={286}>y² = x³ + x + 6, whole numbers modulo 11 (toy size)</Note>
  </>;
}

function KeyRoles() {
  const row = (y, title, left, right, first, second, note) => <g>
    <Head y={y}>{title}</Head>
    <Person x={26} y={y + 34} label={left} /><Person x={374} y={y + 34} label={right} />
    {first}{second}<Note x={200} y={y + 67}>{note[0]}</Note><Note x={200} y={y + 83}>{note[1]}</Note>
  </g>;
  return <>
    {row(18, 'Encrypt to a recipient', 'sender', 'reader', <><KeyShape x={70} y={52} hollow /><Arrow x1={92} y1={52} x2={300} y2={52} /><Padlock x={196} y={50} s={0.9} /></>, <KeyShape x={330} y={52} />, ['lock with the reader’s public key,', 'open with the private key'])}
    <Rule y={112} />
    {row(132, 'Agree on a secret', 'station', 'centre', <><KeyShape x={70} y={166} /><KeyShape x={330} y={166} /><Arrow x1={96} y1={162} x2={304} y2={162} doubleEnded color={tone.idle} /></>, <KeyShape x={200} y={174} s={0.8} tone={tone.good} />, ['each mixes its own private key', 'with the other’s public key'])}
    <Rule y={226} />
    {row(246, 'Sign', 'signer', 'anyone', <><KeyShape x={70} y={280} /><Arrow x1={92} y1={280} x2={300} y2={280} color={tone.good} /><Page x={182} y={260} w={34} h={34} tone={tone.good} /></>, <KeyShape x={330} y={280} hollow />, ['sign with the private key,', 'check with the public key'])}
  </>;
}

function HybridSeal() {
  return <>
    <Cell x={8} y={20} w={112} h={34} tone={tone.open} strong>2 MB of readings</Cell><Arrow x1={124} y1={37} x2={234} y2={37} /><Cell x={240} y={20} w={152} h={34} strong>sealed readings</Cell>
    <KeyShape x={180} y={70} /><Arrow x1={180} y1={62} x2={180} y2={42} color={tone.key} /><Note x={200} y={75} anchor="start">fresh data key</Note>
    <Arrow x1={180} y1={80} x2={180} y2={104} color={tone.key} />
    <Cell x={128} y={108} w={104} h={34} tone={tone.key}>data key, 32 B</Cell><Arrow x1={236} y1={125} x2={270} y2={125} color={tone.key} /><Cell x={276} y={108} w={116} h={34} tone={tone.key} strong>locked data key</Cell>
    <KeyShape x={60} y={124} hollow /><Arrow x1={82} y1={125} x2={124} y2={125} color={tone.key} /><Note x={56} y={150}>reader’s public key</Note>
    <Note x={200} y={182}>The slow public-key step handles 32 bytes, not 2 MB.</Note>
  </>;
}

function AgreementPaths() {
  const { alicePublic, bobPublic, aliceShared } = toyAgreement(6, 15);
  return <>
    <Person x={60} y={36} label="Alice" /><Person x={340} y={36} label="Bob" />
    <Cell x={16} y={76} w={88} tone={tone.key} strong>keeps 6</Cell><Cell x={296} y={76} w={88} tone={tone.key} strong>keeps 15</Cell>
    <Arrow x1={108} y1={122} x2={292} y2={134} color={tone.open} /><Note x={200} y={116} tone={tone.open}>sends 5⁶ → {alicePublic}</Note>
    <Arrow x1={292} y1={154} x2={108} y2={166} color={tone.open} /><Note x={200} y={182} tone={tone.open}>sends 5¹⁵ → {bobPublic}</Note>
    <Cell x={16} y={196} w={118} h={32} tone={tone.good} strong mono>19⁶ → {aliceShared}</Cell><Cell x={266} y={196} w={118} h={32} tone={tone.good} strong mono>8¹⁵ → {aliceShared}</Cell>
    <Note x={200} y={217} tone={tone.good}>the same 2</Note>
    <Note x={200} y={252}>All results are remainders after division by 23.</Note>
  </>;
}

function SwappedShares() {
  const { share, withAlice, withBob } = swappedAgreement(6, 15, 13);
  return <>
    <Person x={40} y={40} label="Alice" /><Person x={360} y={40} label="Bob" /><Intruder x={200} y={40} label="someone between" />
    <Arrow x1={64} y1={40} x2={174} y2={40} color={tone.open} /><Note x={118} y={32} tone={tone.open}>8</Note><Arrow x1={336} y1={40} x2={226} y2={40} color={tone.open} /><Note x={282} y={32} tone={tone.open}>19</Note>
    <Arrow x1={174} y1={92} x2={64} y2={92} color={tone.bad} /><Note x={118} y={86} tone={tone.bad}>{share}, “from Bob”</Note><Arrow x1={226} y1={92} x2={336} y2={92} color={tone.bad} /><Note x={284} y={86} tone={tone.bad}>{share}, “from Alice”</Note>
    <Cell x={8} y={112} w={64} h={30} tone={tone.key} strong mono>{withAlice}</Cell><Cell x={328} y={112} w={64} h={30} tone={tone.key} strong mono>{withBob}</Cell>
    <Cell x={148} y={112} w={48} h={30} tone={tone.bad} strong mono>{withAlice}</Cell><Cell x={204} y={112} w={48} h={30} tone={tone.bad} strong mono>{withBob}</Cell>
    <Wire d="M74 127H146" dash="4 4" tone={tone.key} /><Wire d="M254 127H326" dash="4 4" tone={tone.key} />
    <Note x={200} y={168}>Both results are correct, and both secrets are shared</Note><Note x={200} y={185}>with the wrong party. Only a check of identity shows it.</Note>
  </>;
}

function DeriveAndDiscard() {
  return <>
    <path d="M14 104H386" stroke={c.axis} strokeWidth="2" />
    {[[60, 'connect'], [200, 'exchange data'], [340, 'close']].map(([x, name]) => <g key={name}><circle cx={x} cy="104" r="5" fill={tone.sealed} /><Note x={x} y={126}>{name}</Note></g>)}
    <KeyShape x={60} y={30} s={0.9} /><Note x={60} y={54}>temporary</Note><Note x={60} y={70}>private value</Note><Arrow x1={86} y1={30} x2={126} y2={30} color={tone.key} />
    <Cell x={130} y={16} w={140} h={28} tone={tone.key} strong>two traffic keys</Cell><Note x={200} y={62}>one per direction</Note><Arrow x1={274} y1={30} x2={308} y2={30} color={tone.idle} dashed="4 3" />
    <KeyShape x={340} y={30} s={0.9} tone={tone.idle} hollow /><path d="M320 42L360 18" stroke={tone.bad} strokeWidth="2.4" /><Note x={340} y={62}>all erased</Note>
    <Note x={200} y={154}>A long-lived signing key vouched for the exchange.</Note><Note x={200} y={170}>It was never the secret.</Note>
  </>;
}

function SignVerify() {
  return <>
    <Person x={34} y={42} label="station" /><Page x={64} y={20} w={82} h={44} tone={tone.open} lines={['A/7', '294 K']} />
    <Arrow x1={105} y1={66} x2={105} y2={92} color={tone.key} /><KeyShape x={140} y={82} s={0.85} /><Note x={162} y={87} anchor="start">private key signs</Note>
    <Cell x={60} y={96} w={90} tone={tone.good} strong>signature</Cell>
    <Rule y={136} />
    {[[70, 'collector'], [200, 'auditor'], [330, 'archive']].map(([x, name]) => <g key={name}><Person x={x - 22} y={166} label={name} /><KeyShape x={x + 16} y={164} s={0.75} hollow /><Verdict x={x + 40} y={164} r={8} ok /></g>)}
    <Note x={200} y={218}>Each of them checks with the same public key. None can sign.</Note>
  </>;
}

/** The two texts and the start of their SHA-256 digests. The tests recompute both. */
export const encodings = [['{"station":"A","kelvins":294}', '9b5ac5d7'], ['{"station": "A", "kelvins": 294}', 'b8d4a88f']];

function ExactBytes() {
  return <>
    {encodings.map(([text, digest], index) => <g key={text}>
      <Note x={8} y={20 + index * 84} anchor="start">{index ? 'the same value, written again with spaces' : 'the text that was signed'}</Note>
      <Cell x={8} y={28 + index * 84} w={262} h={32} tone={index ? tone.bad : tone.open} mono>{text}</Cell>
      <Arrow x1={274} y1={44 + index * 84} x2={298} y2={44 + index * 84} /><Cell x={302} y={28 + index * 84} w={90} h={32} strong tone={index ? tone.bad : tone.sealed} mono>{digest}…</Cell>
    </g>)}
    <Note x={139} y={80}>29 bytes</Note><Note x={139} y={164}>32 bytes</Note><Note x={347} y={80}>digest</Note><Note x={347} y={164} tone={tone.bad}>no match</Note>
  </>;
}

function AfterVerification() {
  const gates = [['signature', 'bytes and key'], ['station', 'may it report here?'], ['sequence', 'is 7 above 6?'], ['value', 'is 294 K sensible?']];
  return <>
    <Head y={18}>Four different questions, asked in order</Head>
    <Wire d="M14 62H386" tone={tone.good} width={3} />
    {gates.map(([name, question], index) => <g key={name}><Verdict x={56 + index * 96} y={62} ok r={13} /><Label x={56 + index * 96} y={98} size={13}>{name}</Label></g>)}
    {gates.map(([name, question], index) => <Note key={name} x={index % 2 ? 392 : 8} y={index < 2 ? 124 : 144} anchor={index % 2 ? 'end' : 'start'}>{name}: {question}</Note>)}
  </>;
}

function SignatureEncodings() {
  return <>
    <Head y={18}>Web Crypto: two numbers of fixed width, 64 bytes</Head>
    <Cell x={8} y={28} w={192} h={32} tone={tone.good} strong>r, 32 bytes</Cell><Cell x={200} y={28} w={192} h={32} tone={tone.sealed} strong>s, 32 bytes</Cell>
    <Rule y={76} />
    <Head y={96}>DER: the same numbers with type and length labels</Head>
    <Cell x={8} y={106} w={48} h={32} tone={tone.idle} mono>30 45</Cell><Cell x={56} y={106} w={48} h={32} tone={tone.idle} mono>02 20</Cell><Cell x={104} y={106} w={112} h={32} tone={tone.good} strong>r</Cell>
    <Cell x={216} y={106} w={48} h={32} tone={tone.idle} mono>02 21</Cell><Cell x={264} y={106} w={24} h={32} tone={tone.limit} mono>00</Cell><Cell x={288} y={106} w={104} h={32} tone={tone.sealed} strong>s</Cell>
    <Note x={200} y={162}>Here 71 bytes. A reader that expects 64 rejects it.</Note>
  </>;
}

export default {
  'authenticated-encryption': [168, HeaderAndSeal],
  'gcm-parts': [194, GcmParts],
  'envelope-bytes': [126, EnvelopeBytes],
  'fail-closed': [166, FailClosed],
  'key-derivation': [220, HkdfFlow],
  'memory-per-guess': [176, MemoryPerGuess],
  'salted-records': [196, SaltedRecords],
  'rsa-toy': [188, RsaToy],
  'toy-curve': [296, CurvePlot],
  'public-key-cryptography': [340, KeyRoles],
  'hybrid-seal': [192, HybridSeal],
  'key-agreement': [262, AgreementPaths],
  'swapped-shares': [194, SwappedShares],
  'derive-and-discard': [182, DeriveAndDiscard],
  'digital-signatures': [228, SignVerify],
  'exact-bytes': [174, ExactBytes],
  'after-verification': [154, AfterVerification],
  'signature-encodings': [172, SignatureEncodings],
};
