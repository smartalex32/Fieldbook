import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const ink = 'var(--text)';
const grid = 'var(--chart-axis)';
const teal = 'var(--chart-secondary)';
const amber = 'var(--chart-warning)';

function Label({ x, y, children, anchor = 'middle', size = 17 }) {
  return <text x={x} y={y} textAnchor={anchor} fontSize={size} fill={ink}>{children}</text>;
}

function Arrow({ x1, x2, y }) {
  return <path d={'M' + x1 + ' ' + y + 'H' + x2 + 'm-7 -5l7 5l-7 5'} fill="none" stroke={grid} strokeWidth="2" />;
}

function SignalChain({ stages }) {
  return stages.map(([name, result], index) => {
    const x = 30 + index * 164;
    return <g key={name}>
      <rect x={x} y="48" width="132" height="60" rx="8" fill="var(--surface)" stroke={teal} strokeWidth="2" />
      <Label x={x + 66} y={84} size={15}>{name}</Label>
      <Label x={x + 66} y={139}>{result}</Label>
      {index < stages.length - 1 && <Arrow x1={x + 135} x2={x + 158} y={78} />}
    </g>;
  });
}

const figures = {
  'from-gauge-to-gateway': {
    title: 'One report through the link',
    caption: 'The gauge encodes a reading. The radio path carries and may distort the waveform. The gateway uses the received waveform to recover a report.',
    content: <SignalChain stages={[[ 'Gauge', 'Reading → bits' ], [ 'Radio path', 'Waveform' ], [ 'Gateway', 'Bits → report' ]]} />,
  },
  'entropy-and-information': {
    title: 'Uncertainty before and after observing a bit',
    caption: 'In this equally likely binary example, the full bar is one bit of initial uncertainty. Observing the output leaves about 0.544 bit of uncertainty and removes about 0.456 bit.',
    content: <>
      <Label x={264} y={40}>Initial uncertainty · 1 bit</Label>
      <rect x="66" y="62" width="182.4" height="54" fill={teal} />
      <rect x="248.4" y="62" width="217.6" height="54" fill={amber} />
      <Label x={157} y={146}>Removed · 0.456</Label>
      <Label x={357} y={146}>Remaining · 0.544</Label>
    </>,
  },
  'carrier-and-iq': {
    title: 'One signal point, two coordinates',
    caption: 'The same point has a positive in-phase weight and a positive quadrature weight. Dropping one coordinate makes its phase ambiguous.',
    content: <>
      <path d="M126 126H417M194 159V28" fill="none" stroke={grid} strokeWidth="2" />
      <path d="M194 126L340 50" stroke={teal} strokeWidth="4" />
      <path d="M194 50H340V126" stroke={amber} strokeDasharray="6 4" fill="none" strokeWidth="2" />
      <circle cx="340" cy="50" r="6" fill={teal} />
      <Label x={385} y={48}>Signal</Label><Label x={418} y={149}>I</Label><Label x={174} y={36}>Q</Label>
      <Label x={340} y={151}>I weight</Label><Label x={142} y={55}>Q weight</Label>
    </>,
  },
  constellations: {
    title: 'A QPSK decision follows the nearest point',
    caption: 'The received cross lies in the upper-left quadrant. It is nearest the reference square labelled 01 in this constellation.',
    content: <>
      <path d="M130 93H408M268 21V166" fill="none" stroke={grid} strokeDasharray="6 4" strokeWidth="2" />
      {[[-1, -1, '00'], [-1, 1, '01'], [1, -1, '10'], [1, 1, '11']].map(([i, q, bits]) => {
        const x = 268 + i * 40;
        const y = 93 - q * 40;
        return <g key={bits}><rect x={x - 5} y={y - 5} width="10" height="10" fill={teal} />
          <Label x={x + i * 23} y={y + 6}>{bits}</Label></g>;
      })}
      <path d="M231 62l12 12m0-12l-12 12" stroke={amber} strokeWidth="3" />
      <Label x={422} y={98}>I</Label><Label x={284} y={29}>Q</Label>
    </>,
  },
  'hamming-block-codes': {
    title: 'Hamming(7,4) check coverage',
    caption: 'The three rows check positions with index bits 1, 2 and 4 present. Position 5 appears in rows 1 and 4, so flipping it turns on those syndrome bits.',
    content: <>
      {Array.from({ length: 7 }, (_, index) => <Label key={index} x={159 + index * 46} y={32}>{index + 1}</Label>)}
      {[1, 2, 4].map((mask, row) => <g key={mask}>
        <Label x={110} y={71 + row * 36} anchor="end">Check {mask}</Label>
        {Array.from({ length: 7 }, (_, index) => <rect key={index} x={148 + index * 46} y={54 + row * 36}
          width="22" height="22" rx="3" fill={(index + 1) & mask ? index === 4 ? amber : teal : 'var(--surface)'} stroke={grid} />)}
      </g>)}
    </>,
  },
  'convolutional-and-viterbi': {
    title: 'Two-state trellis for one input bit',
    caption: 'Labels give input bit / output bits. The solid paths keep the state. The dashed paths switch it.',
    content: <>
      <path d="M175 52H377M175 130H377" stroke={teal} strokeWidth="3" />
      <path d="M175 52L377 130M175 130L377 52" stroke={amber} strokeWidth="2" strokeDasharray="6 4" />
      {[175, 377].flatMap(x => [52, 130].map(y => <circle key={x + ',' + y} cx={x} cy={y} r="8" fill="var(--surface)" stroke={grid} strokeWidth="2" />))}
      <Label x={150} y={56}>0</Label><Label x={150} y={134}>1</Label>
      <Label x={402} y={56}>0</Label><Label x={402} y={134}>1</Label>
      <Label x={276} y={38}>0 / 00</Label><Label x={276} y={154}>1 / 10</Label>
      <rect x="193" y="68" width="51" height="21" rx="4" fill="var(--surface)" />
      <rect x="312" y="68" width="51" height="21" rx="4" fill="var(--surface)" />
      <Label x={219} y={84} size={15}>1 / 11</Label><Label x={337} y={84} size={15}>0 / 01</Label>
    </>,
  },
  'delay-and-correlation': {
    title: 'Slide the reference along the sampled trace',
    caption: 'At the middle starting index, reference [1, −1, 1] lines up with the same three values in the received trace and gives dot product 3.',
    content: <>
      <Label x={108} y={67} anchor="end">Received</Label>
      <Label x={108} y={130} anchor="end">Reference</Label>
      {[0, 1, -1, 1, 0].map((value, index) => <g key={index}>
        <rect x={126 + index * 69} y="40" width="58" height="44" rx="4" fill="var(--surface)" stroke={grid} />
        <Label x={155 + index * 69} y={68}>{value}</Label>
        {index > 0 && index < 4 && <>
          <path d={'M' + (155 + index * 69) + ' 87v16'} stroke={teal} strokeWidth="2" strokeDasharray="3 3" />
          <rect x={126 + index * 69} y="104" width="58" height="44" rx="4" fill="var(--surface)" stroke={teal} strokeWidth="2" />
          <Label x={155 + index * 69} y={131}>{value}</Label>
        </>}
      </g>)}
    </>,
  },
  'channel-estimation-and-equalisation': {
    title: 'Two paths add with a tone-dependent phase',
    caption: 'A 0.5-amplitude echo aligned with the direct wave gives 1.5 in total. At a tone where the echo is half a cycle behind, it reduces the total to 0.5.',
    content: <>
      <Label x={137} y={44} anchor="end">Aligned</Label>
      <Label x={137} y={124} anchor="end">Opposed</Label>
      <path d="M157 40H337m-9-5l9 5l-9 5M157 121H337m-9-5l9 5l-9 5" fill="none" stroke={teal} strokeWidth="3" />
      <path d="M337 40H427m-9-5l9 5l-9 5M337 132H247m9-5l-9 5l9 5" fill="none" stroke={amber} strokeWidth="3" strokeDasharray="7 4" />
      <path d="M337 126V130" stroke={grid} strokeWidth="2" />
      <Label x={427} y={67}>1.5</Label><Label x={247} y={158}>0.5</Label>
    </>,
  },
  'multiplexing-and-spreading': {
    title: 'Share time or share a band',
    caption: 'In time division the stations alternate. In frequency division they can be active at the same time on separate bands.',
    content: <>
      <Label x={147} y={61} anchor="end">Time division</Label>
      <Label x={147} y={128} anchor="end">Frequency division</Label>
      {['A', 'B', 'A', 'B'].map((name, index) => <g key={index}>
        <rect x={171 + index * 78} y="35" width="70" height="40" fill="var(--surface)" stroke={name === 'A' ? teal : amber} strokeWidth="2" />
        <Label x={206 + index * 78} y={61}>{name}</Label>
      </g>)}
      {['A', 'B'].map((name, index) => <g key={name}>
        <rect x="171" y={95 + index * 29} width="304" height="24" fill="var(--surface)" stroke={name === 'A' ? teal : amber} strokeWidth="2" />
        <Label x={323} y={113 + index * 29}>{name}</Label>
      </g>)}
    </>,
  },
  'ofdm-guard-and-overhead': {
    title: 'Copy the tail to the front of the block',
    caption: 'The last two samples, g and h, are copied before the eight useful samples. The receiver drops those two prefix samples and transforms only a through h.',
    content: <>
      {['g', 'h', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((name, index) => <g key={index}>
        <rect x={18 + index * 51} y="79" width="48" height="43" rx="2" fill="var(--surface)"
          stroke={index < 2 || index > 7 ? amber : teal} strokeWidth="2" />
        <Label x={42 + index * 51} y={105}>{name}</Label>
      </g>)}
      <path d="M477 71V46H68V71m-6-8l6 8l6-8" fill="none" stroke={amber} strokeWidth="2" />
      <Label x={68} y={150}>Prefix</Label><Label x={310} y={150}>Useful transform window</Label>
    </>,
  },
  'software-defined-radio': {
    title: 'Place diagnostics along the receiver',
    caption: 'Test level, frequency and reconstructed symbols at different boundaries. A converter defect can remain visible throughout the whole digital chain.',
    content: <SignalChain stages={[[ 'Analogue input', 'Band and gain' ], [ 'Converter', 'Clocked samples' ], [ 'Digital receiver', 'Symbols → bits' ]]} />,
  },
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  return <StaticFigure title={figure.title} caption={figure.caption} viewBox="0 0 540 174">
    {figure.content}
  </StaticFigure>;
}
