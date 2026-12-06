import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const primary = 'var(--chart-primary, var(--accent))';
const secondary = 'var(--chart-secondary, var(--green))';

function Label({ x, y, children, size = 15 }) {
  return <text x={x} y={y} textAnchor="middle" fill="var(--text)" fontSize={size}>{children}</text>;
}

function Box({ x, y, width = 124, lines, tone = primary }) {
  return <g>
    <rect x={x} y={y} width={width} height="52" rx="7" fill="var(--panel)" stroke={tone} strokeWidth="2" />
    <Label x={x + width / 2} y={y + (lines.length === 1 ? 32 : 21)}>{lines[0]}</Label>
    {lines[1] && <Label x={x + width / 2} y={y + 40} size={13}>{lines[1]}</Label>}
  </g>;
}

function Arrow({ x1, y1, x2, y2 = y1, tone = primary, dashed = false }) {
  const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  return <g stroke={tone} strokeWidth="2" fill="none">
    <line x1={x1} y1={y1} x2={x2} y2={y2} strokeDasharray={dashed ? '5 5' : undefined} />
    <path d="M-8 -5L0 0L-8 5" transform={`translate(${x2} ${y2}) rotate(${angle})`} />
  </g>;
}

const figures = {
  'protection-properties': {
    title: 'Station-to-collector protection boundary',
    caption: 'Plaintext exists at the station and authorised collector. The relay transports the sealed object. The collector verifies the bytes and applies its station and freshness policy before storing the reading.',
    drawing: <>
      <Label x={91} y={43}>Plaintext</Label>
      <Label x={280} y={43}>Sealed object</Label>
      <Label x={469} y={43}>Plaintext after accept</Label>
      <Box x={22} y={65} width={138} lines={['Station', 'protect record']} />
      <Box x={211} y={65} width={138} lines={['Relay', 'forward object']} />
      <Box x={400} y={65} width={138} lines={['Collector', 'verify and apply']} tone={secondary} />
      <Arrow x1={160} y1={91} x2={211} />
      <Arrow x1={349} y1={91} x2={400} />
      <Label x={469} y={153}>Record sequence state</Label>
    </>,
  },
  'randomness-and-entropy': {
    title: 'From entropy to cryptographic output',
    caption: 'The platform cryptographic generator seeds and reseeds from appropriate entropy and expands internal state to output bytes. Protocol inputs determine whether a value needs unpredictability, uniqueness or both.',
    drawing: <>
      <Box x={18} y={57} width={136} lines={['Entropy input', 'source uncertainty']} />
      <Box x={213} y={57} width={134} lines={['Platform CSPRNG', 'private state']} />
      <Box x={406} y={57} width={136} lines={['Random bytes', 'key generation']} tone={secondary} />
      <Arrow x1={154} y1={83} x2={213} />
      <Arrow x1={347} y1={83} x2={406} />
      <Label x={183} y={46}>Seed</Label>
      <Label x={280} y={145}>Reseed as required</Label>
    </>,
  },
  'block-and-stream-ciphers': {
    title: 'Block input and keystream generation',
    caption: 'AES maps one 128-bit input block to one 128-bit output block. ChaCha20 generates a 64-byte keystream block from key, counter and nonce. XOR with plaintext uses the needed prefix of the keystream. A message scheme adds authentication.',
    drawing: <>
      <Box x={18} y={22} width={155} lines={['128-bit input block']} />
      <Box x={221} y={22} width={118} lines={['AES', '128/192/256-bit key']} />
      <Box x={387} y={22} width={155} lines={['128-bit output block']} tone={secondary} />
      <Arrow x1={173} y1={48} x2={221} />
      <Arrow x1={339} y1={48} x2={387} />
      <Box x={18} y={107} width={155} lines={['Nonce + counter']} />
      <Box x={221} y={107} width={118} lines={['ChaCha20', '256-bit key']} />
      <Box x={387} y={107} width={155} lines={['64-byte keystream', 'XOR with plaintext']} tone={secondary} />
      <Arrow x1={173} y1={133} x2={221} />
      <Arrow x1={339} y1={133} x2={387} />
    </>,
  },
  'authenticated-encryption': {
    title: 'Associated data takes part in verified opening',
    caption: 'The received IV and exact header enter the authenticated open alongside ciphertext and tag. The header remains readable. The receiver releases plaintext only when the check succeeds.',
    drawing: <>
      <Box x={17} y={25} width={150} lines={['Ciphertext + tag']} />
      <Box x={17} y={112} width={150} lines={['IV + exact AAD', 'public values']} />
      <Box x={220} y={68} width={122} lines={['Verified open', 'with key']} />
      <Box x={400} y={25} width={145} lines={['Pass', 'release plaintext']} tone={secondary} />
      <Box x={400} y={112} width={145} lines={['Fail', 'release zero bytes']} />
      <Arrow x1={167} y1={51} x2={220} y2={88} />
      <Arrow x1={167} y1={138} x2={220} y2={100} />
      <Arrow x1={342} y1={88} x2={400} y2={51} tone={secondary} />
      <Arrow x1={342} y1={100} x2={400} y2={138} dashed />
    </>,
  },
  'public-key-cryptography': {
    title: 'Hybrid design separates key establishment and payload protection',
    caption: 'An approved asymmetric mechanism establishes or wraps key material for a trusted recipient. Authenticated encryption uses the resulting symmetric key for the payload.',
    drawing: <>
      <Box x={15} y={59} width={156} lines={['Asymmetric scheme', 'trusted recipient']} />
      <Box x={205} y={59} width={150} lines={['Symmetric key', 'scheme-derived']} />
      <Box x={389} y={59} width={156} lines={['AEAD', 'protect payload']} tone={secondary} />
      <Arrow x1={171} y1={85} x2={205} />
      <Arrow x1={355} y1={85} x2={389} />
      <Label x={467} y={141}>Ciphertext and tag</Label>
    </>,
  },
  'tls-and-forward-secrecy': {
    title: 'A certificate-authenticated TLS 1.3 exchange',
    caption: 'ClientHello and ServerHello establish handshake protection in this typical ephemeral exchange. The server then supplies encrypted parameters, certificate, transcript proof and Finished. The authenticated application channel follows the client’s checks and Finished.',
    viewBox: '0 0 560 236',
    drawing: <>
      <Label x={72} y={30}>Client</Label>
      <Label x={488} y={30}>Server</Label>
      <line x1="72" y1="44" x2="72" y2="218" stroke="var(--line)" strokeWidth="2" />
      <line x1="488" y1="44" x2="488" y2="218" stroke="var(--line)" strokeWidth="2" />
      <Label x={280} y={58} size={13}>ClientHello · offers and share</Label>
      <Arrow x1={72} y1={66} x2={488} />
      <Label x={280} y={92} size={13}>ServerHello · selections and share</Label>
      <Arrow x1={488} y1={100} x2={72} />
      <Label x={280} y={126} size={13}>Encrypted parameters, certificate, proof, Finished</Label>
      <Arrow x1={488} y1={134} x2={72} tone={secondary} dashed />
      <Label x={280} y={160} size={13}>Client checks server identity and sends Finished</Label>
      <Arrow x1={72} y1={168} x2={488} tone={secondary} dashed />
      <Label x={280} y={202}>Application records · per-direction AEAD</Label>
      <Arrow x1={72} y1={210} x2={488} tone={secondary} />
      <Arrow x1={488} y1={210} x2={72} tone={secondary} />
    </>,
  },
  'key-management': {
    title: 'Cutover separates new protection and retained reads',
    caption: 'During a planned rotation, version 4 applies new protection and version 3 can remain authorised for eligible restore or read operations. Remove version 3 once retained data and recovery requirements permit it.',
    drawing: <>
      <Label x={104} y={31}>Before cutover</Label>
      <Label x={310} y={31}>After cutover</Label>
      <Box x={28} y={65} width={152} lines={['Version 3', 'new writes and reads']} />
      <Box x={234} y={50} width={152} lines={['Version 4', 'new writes and reads']} tone={secondary} />
      <Box x={234} y={117} width={152} lines={['Version 3', 'authorised old reads']} />
      <Box x={424} y={117} width={118} lines={['Retire v3', 'after restore check']} />
      <Arrow x1={180} y1={85} x2={234} y2={76} tone={secondary} />
      <Arrow x1={180} y1={100} x2={234} y2={143} />
      <Arrow x1={386} y1={143} x2={424} dashed />
    </>,
  },
  'envelope-and-boundaries': {
    title: 'Two protected values travel with an envelope',
    caption: 'AEAD protects the reading under a DEK. A separately authorised KEK wraps the DEK. The object retains the ciphertext, wrapped DEK and scheme metadata needed by the reader.',
    drawing: <>
      <Box x={17} y={22} width={134} lines={['Reading']} />
      <Box x={17} y={112} width={134} lines={['Data key (DEK)']} />
      <Box x={205} y={22} width={150} lines={['AEAD', 'under the DEK']} />
      <Box x={205} y={112} width={150} lines={['Wrap operation', 'under the KEK']} />
      <Box x={404} y={22} width={139} lines={['Payload ciphertext', 'and tag']} tone={secondary} />
      <Box x={404} y={112} width={139} lines={['Wrapped DEK', 'and KEK version']} tone={secondary} />
      <Arrow x1={151} y1={48} x2={205} />
      <Arrow x1={151} y1={130} x2={205} y2={61} dashed />
      <Arrow x1={151} y1={146} x2={205} y2={138} />
      <Arrow x1={355} y1={48} x2={404} tone={secondary} />
      <Arrow x1={355} y1={138} x2={404} tone={secondary} />
    </>,
  },
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  return figure && <StaticFigure title={figure.title} caption={figure.caption} viewBox={figure.viewBox}>
    {figure.drawing}
  </StaticFigure>;
}
