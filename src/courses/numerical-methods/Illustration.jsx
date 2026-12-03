import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const primary = 'var(--accent)';
const secondary = 'var(--green)';
const ink = 'var(--text)';
const muted = 'var(--muted)';

function FloatSpacing() {
  return <StaticFigure title="Binary spacing doubles at a power of two"
    caption="With three significand bits, the gap is 0.25 below 2 and 0.5 above 2. Diamonds indicate representable values in this illustrative format.">
    <path d="M38 106H522" fill="none" stroke={muted} strokeWidth="2" />
    <g fontSize="19" textAnchor="middle" fill={ink}>
      <text x="136" y="52">Gap 0.25</text>
      <text x="376" y="52">Gap 0.5</text>
      {[1, 1.25, 1.5, 1.75, 2, 2.5, 3].map(value => {
        const x = 56 + 224 * (value - 1);
        return <g key={value}>
          <path d={`M${x} 98l8 8 -8 8 -8 -8Z`} fill={value < 2 ? primary : secondary} />
          <text x={x} y="144">{value}</text>
        </g>;
      })}
    </g>
    <path d="M112 83V73h56v10 M280 83V73h112v10" fill="none" stroke={muted} strokeWidth="2" />
  </StaticFigure>;
}

function Bracket() {
  return <StaticFigure title="Keep the half that preserves the sign change"
    caption="The point at 1.5 m has positive residual, so the next bracket runs from 1 to 1.5 m. The midpoint of that retained interval is the next query.">
    <path d="M84 92H476" stroke={muted} strokeWidth="2" />
    <path d="M84 100H280" stroke={primary} strokeWidth="5" />
    <path d="M280 100H476" stroke={muted} strokeWidth="2" strokeDasharray="5 5" />
    <g fontSize="20" fill={ink} textAnchor="middle">
      <text x="84" y="63">f &lt; 0</text>
      <text x="280" y="63">f &gt; 0</text>
      <text x="476" y="63">f &gt; 0</text>
      <text x="84" y="142">1.0 m</text>
      <text x="280" y="142">1.5 m</text>
      <text x="476" y="142">2.0 m</text>
      <text x="182" y="172" fill={primary}>Retain</text>
    </g>
    {[84, 280, 476].map(x => <circle key={x} cx={x} cy="92" r="6" fill={x === 280 ? secondary : ink} />)}
  </StaticFigure>;
}

function Quadrature() {
  return <StaticFigure title="Trapezoid area comes from the straight line between readings"
    caption="The shaded area is the panel width times the average endpoint flow. The dashed curve is one possible true flow inside the interval.">
    <path d="M75 29V145H485" fill="none" stroke={muted} strokeWidth="2" />
    <path d="M135 145V113L408 37V145Z" fill={primary} opacity=".22" />
    <path d="M135 113L408 37" stroke={primary} strokeWidth="3" />
    <path d="M135 113Q330 123 408 37" fill="none" stroke={secondary} strokeWidth="3" strokeDasharray="7 5" />
    <circle cx="135" cy="113" r="6" fill={ink} />
    <circle cx="408" cy="37" r="6" fill={ink} />
    <g fontSize="18" fill={ink}>
      <text x="19" y="23">Flow</text>
      <text x="135" y="173" textAnchor="middle">Start</text>
      <text x="408" y="173" textAnchor="middle">End</text>
      <text x="491" y="146">Time</text>
    </g>
  </StaticFigure>;
}

function Discretizations() {
  return <StaticFigure title="Point values, element basis functions and cell balances"
    caption="The finite difference stencil uses three neighbouring points. The finite element sketch shows one piecewise linear basis function. In finite volume the arrow is a shared interface flux in the balance of both cells.">
    <g stroke={muted} strokeWidth="2" fill="none">
      <path d="M34 112H164 M215 112H345 M397 112H527" />
      <path d="M397 70H527V112H397Z M462 70V112" />
    </g>
    <g fill={primary}>
      {[42, 99, 156].map(x => <circle key={x} cx={x} cy="112" r="6" />)}
    </g>
    <path d="M215 112L280 52L345 112" fill="none" stroke={primary} strokeWidth="3" />
    <path d="M438 93H489m-11-8 11 8-11 8" fill="none" stroke={secondary} strokeWidth="3" />
    <g fontSize="16" fill={ink} textAnchor="middle">
      <text x="99" y="147">Finite difference</text>
      <text x="280" y="147">Finite element</text>
      <text x="462" y="147">Finite volume</text>
    </g>
  </StaticFigure>;
}

const figures = {
  'binary-floating-point': FloatSpacing,
  'bracketed-roots': Bracket,
  'numerical-quadrature': Quadrature,
  'partial-differential-equations': Discretizations,
};

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.id];
  return Figure ? <Figure /> : null;
}
