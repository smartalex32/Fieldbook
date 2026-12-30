import { buckledOffset, solubility } from '../labs/experiments.js';
import { trace } from './parts.jsx';
import { Arrow, HaloLabel, svgColors as c } from '../../../components/lab/FigureKit.jsx';

// Drawings are 400 units wide so 15-unit labels stay legible on a phone. Every path pairs colour with a
// dash, marker shape or a direct label, and the structure keeps the muted axis tone in both themes.
const structure = c.muted;
const primary = c.accent;
const secondary = c.secondary;
const accent = c.primary;
const warning = c.warning;

function T({ x, y, children, anchor = 'start', size = 15, weight = 600, fill = c.ink, mono = false }) {
  return (
    <HaloLabel x={x} y={y} anchor={anchor} size={size} weight={weight} fill={fill} mono={mono}>
      {children}
    </HaloLabel>
  );
}

function Muted(props) {
  return <T size={14} weight={500} fill={c.muted} {...props} />;
}

function Line({ d, tone = structure, width = 2.5, dash, fill = 'none', opacity }) {
  return (
    <path
      d={d}
      fill={fill}
      stroke={tone}
      strokeWidth={width}
      strokeDasharray={dash}
      strokeLinejoin="round"
      strokeLinecap="round"
      opacity={opacity}
    />
  );
}

function Pin({ x, y, faint = false }) {
  return (
    <g opacity={faint ? 0.45 : 1}>
      <path
        d={`M${x} ${y}l-12 21h24z`}
        fill={c.plot}
        stroke={structure}
        strokeWidth="2.2"
        strokeDasharray={faint ? '4 3' : undefined}
      />
      <path d={`M${x - 17} ${y + 21}h34`} stroke={structure} strokeWidth="2.2" />
    </g>
  );
}

/** Hatched fixed support drawn along a horizontal edge; `up` hatches above the line. */
function FixedEdge({ x, y, half = 20, up = false }) {
  const step = up ? -8 : 8;
  return (
    <path
      d={`M${x - half} ${y}H${x + half}${[-15, -5, 5, 15].map((dx) => `M${x + dx} ${y}l-6 ${step}`).join('')}`}
      fill="none"
      stroke={structure}
      strokeWidth="2.2"
    />
  );
}

export default {
  'column-buckling': {
    title: 'Buckled shapes and effective-length factors',
    caption:
      'The curves show the first buckling shapes with sideways motion enlarged. A pin allows rotation. A fixed end prevents it. Multiply length by the factor K to compare with a pinned column.',
    viewBox: '0 0 400 324',
    body: () => (
      <>
        {[
          {
            x: 40,
            name: 'pin–pin',
            factor: 'K = 1',
            top: 'pin',
            bottom: 'pin',
            d: trace(320, (t) => [42 * buckledOffset(1 - t, 1), 160 * t]),
          },
          {
            x: 138,
            name: 'fixed–pin',
            factor: 'K ≈ 0.7',
            top: 'pin',
            bottom: 'fixed',
            d: trace(320, (t) => [42 * buckledOffset(1 - t, 0.7), 160 * t]),
          },
          {
            x: 236,
            name: 'fixed–fixed',
            factor: 'K = 0.5',
            top: 'fixed',
            bottom: 'fixed',
            d: trace(320, (t) => [42 * buckledOffset(1 - t, 0.5), 160 * t]),
          },
          {
            x: 330,
            name: 'cantilever',
            factor: 'K = 2',
            top: 'free',
            bottom: 'fixed',
            tip: 42,
            d: trace(320, (t) => [42 * buckledOffset(1 - t, 2), 160 * t]),
          },
        ].map(({ x, name, factor, top, bottom, tip = 0, d }) => (
          <g key={name} transform={`translate(${x} 58)`}>
            <Line d="M0 0V160" tone={structure} width={1.6} dash="5 4" />
            <path d={d} fill="none" stroke={primary} strokeWidth="5" strokeLinecap="round" />
            {top === 'pin' && (
              <g transform="scale(1 -1)">
                <Pin x={0} y={0} />
              </g>
            )}
            {top === 'fixed' && <FixedEdge x={0} y={0} up />}
            {bottom === 'pin' ? <Pin x={0} y={160} /> : <FixedEdge x={0} y={160} />}
            <Arrow
              x1={tip}
              y1={-50}
              x2={tip}
              y2={top === 'pin' ? -25 : top === 'fixed' ? -11 : -4}
              color={warning}
              width={2.8}
              head={9}
            />
            <T x={10} y={204} anchor="middle" size={15}>
              {factor}
            </T>
            <Muted x={10} y={224} anchor="middle">
              {name}
            </Muted>
          </g>
        ))}
        <Muted x={20} y={22}>
          P
        </Muted>
        <Muted x={200} y={311} anchor="middle">
          Shapes exaggerated · arrows: axial load P
        </Muted>
      </>
    ),
  },
  'bonding-and-crystal-structures': {
    title: 'Body-centred and face-centred cubic unit cells',
    caption:
      'The corners count as 8 × ⅛ = 1 atom. The body-centred cube adds one whole atom, giving 2. The face-centred cube adds six halves, giving 4. Atoms are shrunk to show their positions.',
    viewBox: '0 0 400 260',
    body: () => {
      const cube = (x, y) => (
        <g transform={`translate(${x} ${y})`}>
          <path
            d="M0 40H90V130H0ZM0 40L40 8H130L90 40M130 8V98L90 130"
            fill="none"
            stroke={structure}
            strokeWidth="2.2"
          />
          <path
            d="M40 8V98L0 130M40 98H130"
            fill="none"
            stroke={structure}
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
        </g>
      );
      const atom = (x, y, tone, shape) =>
        shape === 'square' ? (
          <rect
            key={x + ',' + y}
            x={x - 6.5}
            y={y - 6.5}
            width="13"
            height="13"
            fill={tone}
            stroke={c.plot}
            strokeWidth="1.5"
          />
        ) : (
          <circle key={x + ',' + y} cx={x} cy={y} r="7.5" fill={tone} stroke={c.plot} strokeWidth="1.5" />
        );
      const corners = (x, y) =>
        [
          [0, 40],
          [90, 40],
          [0, 130],
          [90, 130],
          [40, 8],
          [130, 8],
          [40, 98],
          [130, 98],
        ].map(([u, v]) => atom(x + u, y + v, primary));
      return (
        <>
          <circle cx="20" cy="22" r="7" fill={primary} />
          <Muted x={32} y={27}>
            corner atom
          </Muted>
          <rect x="186" y="15" width="13" height="13" fill={secondary} />
          <Muted x={206} y={27}>
            centre or face atom
          </Muted>
          {cube(26, 50)}
          {corners(26, 50)}
          {atom(26 + 65, 50 + 69, secondary, 'square')}
          {cube(234, 50)}
          {corners(234, 50)}
          {[
            [45, 85],
            [85, 53],
            [65, 24],
            [65, 114],
            [110, 69],
            [20, 69],
          ].map(([u, v]) => atom(234 + u, 50 + v, secondary, 'square'))}
          <T x={26} y={214} size={14}>
            BCC: 2 atoms per cell
          </T>
          <Muted x={26} y={236}>
            packing factor 0.68
          </Muted>
          <T x={226} y={214} size={14}>
            FCC: 4 atoms per cell
          </T>
          <Muted x={226} y={236}>
            packing factor 0.74
          </Muted>
        </>
      );
    },
  },
  'phase-diagrams-and-microstructure': {
    title: 'Lead–tin eutectic diagram with a tie line',
    caption:
      'The eutectic is at 183 °C and 61.9 wt% Sn. At 183 °C the solid solutions contain 18.3 wt% Sn (alpha) and 97.8 wt% Sn (beta). The inset isolates the limiting tie line as the temperature approaches 183 °C from above. A 40 wt% Sn alloy lies between the alpha and liquid endpoints, with mass fractions of 21.9 ÷ 43.6 = 50.2% alpha and 49.8% liquid. Each solid holds less of the other metal as it cools. Boundaries between the marked values are schematic.',
    viewBox: '0 0 400 380',
    body: () => {
      const px = (composition) => 52 + composition * 3.2;
      const py = (temperature) => 212 - temperature * 0.54;
      const tie = 318;
      return (
        <>
          <Line d={`M52 26V212H372`} tone={structure} width={2} />
          {[0, 20, 40, 60, 80, 100].map((composition) => (
            <Muted key={composition} x={px(composition)} y={230} anchor="middle" mono>
              {composition}
            </Muted>
          ))}
          {[100, 200, 300].map((temperature) => (
            <Muted key={temperature} x={46} y={py(temperature) + 5} anchor="end" mono>
              {temperature}
            </Muted>
          ))}
          <Line
            d={`M${px(0)} ${py(327)}L${px(61.9)} ${py(183)}L${px(100)} ${py(232)}`}
            tone={primary}
            width={4}
          />
          <Line
            d={`M${px(0)} ${py(327)}L${px(18.3)} ${py(183)}M${px(97.8)} ${py(183)}L${px(100)} ${py(232)}`}
            tone={primary}
            width={4}
          />
          <Line d={`M${px(18.3)} ${py(183)}H${px(97.8)}`} tone={accent} width={3.5} />
          <Line
            d={['alpha', 'beta']
              .map((side) =>
                trace(60, (f) => {
                  const temp = 183 * f;
                  return [px(solubility(temp)[side]), py(temp)];
                }),
              )
              .join(' ')}
            tone={structure}
            width={2}
            dash="5 4"
          />
          <rect
            x={px(61.9) - 6}
            y={py(183) - 6}
            width="12"
            height="12"
            fill={secondary}
            transform={`rotate(45 ${px(61.9)} ${py(183)})`}
          />
          <T x={px(62)} y={py(183) + 26} anchor="middle" size={14}>
            eutectic 183 °C, 61.9
          </T>
          <T x={px(44)} y={py(275)} anchor="middle">
            Liquid
          </T>
          <T x={px(5)} y={py(140)} anchor="middle">
            α
          </T>
          <Line d={`M${px(99)} ${py(150)}h14`} tone={structure} width={1.5} />
          <T x={px(100) + 16} y={py(150) + 5}>
            β
          </T>
          <Muted x={px(52)} y={py(90)} anchor="middle">
            α + β
          </Muted>
          <T x={px(26)} y={py(215)} anchor="middle" size={14}>
            α + liquid
          </T>
          <Muted x={212} y={252} anchor="middle">
            composition, wt% Sn
          </Muted>
          <Muted x={56} y={18}>
            temperature (°C)
          </Muted>
          <rect
            x="20"
            y="266"
            width="360"
            height="104"
            rx="6"
            fill="none"
            stroke={structure}
            strokeWidth="1.5"
          />
          <T x={34} y={290} size={14}>
            Limiting tie line at 183 °C, approached from above
          </T>
          <path
            d={`M${px(18.3)} ${tie}H${px(61.9)}`}
            fill="none"
            stroke={warning}
            strokeWidth="3.5"
            strokeDasharray="8 4"
          />
          <circle cx={px(18.3)} cy={tie} r="5" fill={primary} />
          <circle cx={px(61.9)} cy={tie} r="5" fill={primary} />
          <circle cx={px(40)} cy={tie} r="6" fill={warning} />
          <T x={px(18.3)} y={tie + 24} anchor="middle" size={14}>
            18.3 α
          </T>
          <T x={px(40)} y={tie + 44} anchor="middle" size={14}>
            40 alloy
          </T>
          <T x={px(61.9)} y={tie + 24} anchor="middle" size={14}>
            61.9 liquid
          </T>
          <Muted x={370} y={tie + 5} anchor="end">
            ≈ 0.50 each
          </Muted>
        </>
      );
    },
  },
};
