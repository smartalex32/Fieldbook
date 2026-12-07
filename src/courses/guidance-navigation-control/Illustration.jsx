import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const primary = 'var(--accent)';
const secondary = 'var(--green)';
const ink = 'var(--text)';
const muted = 'var(--muted)';

function Block({ x, y, width = 116, label }) {
  return <>
    <rect x={x} y={y} width={width} height="42" rx="5" stroke={muted} strokeWidth="2" fill="none" />
    <text x={x + width / 2} y={y + 26} textAnchor="middle" fill={ink} fontSize="17">{label}</text>
  </>;
}

function Roles() {
  return <StaticFigure title="One reference, one command and a returning estimate"
    caption="Guidance supplies desired motion. Control commands the plant, and navigation estimates motion from the plant's observations.">
    <Block x={22} y={45} label="Guidance" />
    <Block x={222} y={45} label="Control" />
    <Block x={422} y={45} label="Plant" />
    <Block x={222} y={126} label="Navigation" />
    <path d="M138 66H222m-9-5 9 5-9 5 M338 66H422m-9-5 9 5-9 5" fill="none" stroke={primary} strokeWidth="2" />
    <path d="M480 87V147H338m9-5-9 5 9 5 M280 126V87m-5 9 5-9 5 9" fill="none" stroke={secondary} strokeWidth="2" />
    <g fontSize="15" fill={ink} textAnchor="middle">
      <text x="180" y="55">Reference</text><text x="380" y="55">Command</text>
      <text x="414" y="170">Observations</text><text x="324" y="112">Estimate</text>
    </g>
  </StaticFigure>;
}

function Frames() {
  return <StaticFigure title="A forward velocity can have two world components"
    caption="The body axes rotate together. Heading θ is positive counterclockwise. The arrow along body +x projects onto both world axes.">
    <path d="M200 147H478m-9-5 9 5-9 5 M200 147V23m-5 9 5-9 5 9" fill="none" stroke={muted} strokeWidth="2" />
    <path d="M200 147L385 55m-12 0 12 0-7 10 M200 147L150 47m0 12 0-12 10 7" fill="none" stroke={primary} strokeWidth="3" />
    <path d="M385 55V147 M385 55H200" stroke={secondary} strokeWidth="2" strokeDasharray="6 4" />
    <path d="M257 147A57 57 0 0 0 251 122" fill="none" stroke={ink} strokeWidth="2" />
    <g fill={ink} fontSize="18">
      <text x="460" y="170">World +x</text><text x="157" y="19">World +y</text>
      <text x="395" y="52">Body +x</text><text x="65" y="45">Body +y</text>
      <text x="265" y="135">θ</text><text x="364" y="170">vₓ</text><text x="175" y="60">vᵧ</text>
    </g>
  </StaticFigure>;
}

function Feedback() {
  return <StaticFigure title="Unity negative feedback"
    caption="Subtract output y from reference r to form the error. Controller C commands plant P. Feedforward, when used, adds a separate command before the plant.">
    <circle cx="125" cy="68" r="21" fill="none" stroke={muted} strokeWidth="2" />
    <Block x={209} y={47} label="Controller C" />
    <Block x={384} y={47} width={102} label="Plant P" />
    <path d="M28 68H104m-9-5 9 5-9 5 M146 68H209m-9-5 9 5-9 5 M325 68H384m-9-5 9 5-9 5 M486 68H535m-9-5 9 5-9 5"
      fill="none" stroke={primary} strokeWidth="2" />
    <path d="M514 68V141H125V89m-5 9 5-9 5 9" fill="none" stroke={secondary} strokeWidth="2" />
    <circle cx="514" cy="68" r="3" fill={secondary} />
    <g fill={ink} fontSize="18" textAnchor="middle">
      <text x="56" y="53">r</text><text x="181" y="53">e</text><text x="353" y="53">u</text>
      <text x="517" y="53">y</text><text x="119" y="65">+</text><text x="130" y="84">−</text>
      <text x="321" y="167">Measured output</text>
    </g>
  </StaticFigure>;
}

function Poles() {
  return <StaticFigure title="Real part controls mode decay or growth"
    caption="A conjugate pole pair in the left half-plane gives decaying oscillation. A real pole on the right gives a growing mode. An isolated zero is marked with an open circle.">
    <rect x="42" y="23" width="230" height="141" fill={primary} opacity=".09" />
    <path d="M43 94H518m-9-5 9 5-9 5 M272 168V23m-5 9 5-9 5 9" fill="none" stroke={muted} strokeWidth="2" />
    <path d="m164 48 14 14m0-14-14 14 M164 126l14 14m0-14-14 14" stroke={primary} strokeWidth="3" />
    <path d="m403 87 14 14m0-14-14 14" stroke={ink} strokeWidth="3" />
    <circle cx="91" cy="94" r="7" fill="var(--plot)" stroke={secondary} strokeWidth="3" />
    <g fill={ink} fontSize="17">
      <text x="286" y="32">Imaginary part</text>
      <text x="438" y="117">Real part</text>
      <text x="60" y="181">Decaying modes</text>
      <text x="361" y="181">Growing modes</text>
    </g>
  </StaticFigure>;
}

function Fusion() {
  return <StaticFigure title="An estimator predicts at every tick and corrects at fix times"
    caption="An unavailable fix leaves the prediction as the new estimate. An available independent fix changes the estimate through its innovation and reduces modeled uncertainty.">
    <Block x={19} y={76} width={151} label="Previous estimate" />
    <Block x={233} y={76} width={103} label="Predict" />
    <Block x={404} y={76} width={130} label="Correct if valid" />
    <path d="M170 97H233m-9-5 9 5-9 5 M336 97H404m-9-5 9 5-9 5 M469 118V151H94V118m-5 9 5-9 5 9" fill="none" stroke={primary} strokeWidth="2" />
    <path d="M285 39V76m-5-9 5 9 5-9 M469 39V76m-5-9 5 9 5-9" fill="none" stroke={secondary} strokeWidth="2" />
    <g fontSize="17" fill={ink} textAnchor="middle">
      <text x="285" y="31">Odometry increment</text><text x="469" y="31">Position fix</text>
      <text x="284" y="176">Next tick uses the resulting estimate</text>
    </g>
  </StaticFigure>;
}

function Lookahead() {
  return <StaticFigure title="Pure pursuit uses the chord to a point on the path"
    caption="At the axle midpoint the turning arc is tangent to body +x. The target lies to body left, so the commanded curvature is positive. The dashed chord is the lookahead distance.">
    <path d="M90 124H479m-9-5 9 5-9 5 M90 124V21m-5 9 5-9 5 9" fill="none" stroke={muted} strokeWidth="2" />
    <path d="M142 56Q200 61 250 44T479 42" fill="none" stroke={secondary} strokeWidth="3" />
    <path d="M90 124A200 200 0 0 0 250 44" fill="none" stroke={primary} strokeWidth="3" />
    <path d="M90 124L250 44" fill="none" stroke={ink} strokeWidth="2" strokeDasharray="7 5" />
    <circle cx="250" cy="44" r="5" fill={secondary} /><circle cx="90" cy="124" r="5" fill={ink} />
    <g fontSize="17" fill={ink}>
      <text x="408" y="149">Body +x</text><text x="25" y="19">Body +y</text>
      <text x="265" y="29">Lookahead point</text><text x="431" y="67">Path</text>
      <text x="155" y="79">ℓ</text><text x="195" y="109">Turning arc</text>
      <text x="29" y="151">Axle midpoint</text>
    </g>
  </StaticFigure>;
}

function RingDown() {
  return <StaticFigure title="Position after a push"
    caption="The horizontal line marks the resting position. After the push, the mass crosses it several times. The shrinking peaks show a damped oscillation."
    viewBox="0 0 390 169">
    <path d="M47 20V132H365" fill="none" stroke={muted} strokeWidth="1.5" />
    <path d="M47 81H360" fill="none" stroke={muted} strokeWidth="2" strokeDasharray="5 4" />
    <path d="M47 81C60 45 66 25 81 32S102 119 125 113S150 53 172 61S198 99 218 94S242 69 261 74S285 88 303 85S327 78 350 81"
      fill="none" stroke={primary} strokeWidth="3" />
    <g fill={ink} fontSize="15">
      <text x="10" y="16">Position</text><text x="251" y="63">Rest position</text>
      <text x="101" y="152">Time since the push</text>
    </g>
  </StaticFigure>;
}

const figures = {
  'what-a-response-looks-like': RingDown,
  'gnc-roles': Roles,
  'rigid-body-kinematics': Frames,
  'feedback-and-feedforward': Feedback,
  'poles-zeros-and-stability': Poles,
  'navigation-fusion': Fusion,
  'path-following': Lookahead,
};

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.id];
  return Figure ? <Figure /> : null;
}
