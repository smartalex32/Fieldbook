import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import './illustration.css';

function Diagram({ title, caption, viewBox, children, markers }) {
  return <div className="sciml-diagram">
    <StaticFigure title={title} caption={caption} viewBox={viewBox}>
      {children}
      <g className="sciml-marker-layer" aria-hidden="true">
        {markers.map(([x, y, label], i) => <g key={label} transform={'translate(' + x + ' ' + y + ')'}>
          <circle r="15" />
          <text y="7">{String.fromCharCode(65 + i)}</text>
        </g>)}
      </g>
    </StaticFigure>
    <ul className="sciml-marker-key" aria-label="Diagram labels">
      {markers.map(([, , label], i) => <li key={label}>{String.fromCharCode(65 + i)} · {label}</li>)}
    </ul>
  </div>;
}

function Strip() {
  return <Diagram title="A cooling strip with a midpoint probe" viewBox="0 0 420 158"
    markers={[[68, 35, 'Left mount, 0 m, 0 K excess'], [210, 35, 'Centre probe, 0.5 m'], [352, 35, 'Right mount, 1 m, 0 K excess']]}
    caption="The centre probe measures temperature above the mount reference. The fixed ends at 0 and 1 m both stay at 0 K excess while the warm centre cools.">
    <g className="sciml-figure">
      <path className="sciml-rod" d="M68 71H352" />
      <path className="sciml-fixed-end" d="M68 53v36m284-36v36" />
      <path className="sciml-arrow" d="M210 41v30M68 116H352m-8-5 8 5-8 5M68 110v13m142-13v13" />
      <circle cx="210" cy="71" r="5" className="sciml-probe" />
      <text x="210" y="30">Centre probe</text>
      <text x="68" y="43">0 K excess</text><text x="352" y="43">0 K excess</text>
      <text x="68" y="143">0 m</text><text x="210" y="143">0.5 m</text><text x="352" y="143">1 m</text>
    </g>
  </Diagram>;
}

function HeatEvidence() {
  return <Diagram title="Three routes to the same held-out field" viewBox="0 0 420 198"
    markers={[[100, 39, 'Equation and grid steps'], [100, 96, 'Fit to snapshots'], [100, 153, 'Solver and learned term'], [314, 97, 'Same held-out positions and time']]}
    caption="The solver advances a spatial grid using an equation. A surrogate is fitted to saved snapshots. A hybrid joins learned and physical components. Test their outputs at the same probes and time.">
    <g className="sciml-figure">
      <rect x="20" y="22" width="160" height="35" rx="6" />
      <rect x="20" y="79" width="160" height="35" rx="6" />
      <rect x="20" y="136" width="160" height="35" rx="6" />
      <text x="100" y="45">Equation + grid steps</text>
      <text x="100" y="102">Fit to snapshots</text>
      <text x="100" y="159">Solver + learned term</text>
      <path className="sciml-arrow" d="M180 39h24v114h-24m0-56h48m-8-5 8 5-8 5" />
      <rect x="228" y="66" width="172" height="62" rx="6" />
      <text x="314" y="92">Same positions</text><text x="314" y="113">Same held-out time</text>
    </g>
  </Diagram>;
}

function OperatorFigures() {
  return <>
    <Diagram title="DeepONet uses a branch and a trunk" viewBox="0 0 420 152"
      markers={[[190, 44, 'Branch encodes input samples'], [190, 98, 'Trunk encodes the output site'], [348, 71, 'Combine the vectors to predict temperature']]}
      caption="The branch takes the input readings in K. The trunk takes an output coordinate in m and time in s. Their vectors have equal length. Their dot product plus a bias gives excess temperature in K.">
      <g className="sciml-figure">
        <text x="100" y="29">Input samples (K)</text><text x="100" y="127">Output site (m, s)</text>
        <path className="sciml-arrow" d="M104 44h37m-8-5 8 5-8 5m-29 49h37m-8-5 8 5-8 5M238 44h25v54h-25m25-27h31m-8-5 8 5-8 5" />
        <rect x="142" y="28" width="96" height="33" rx="5" /><text x="190" y="50">Branch</text>
        <rect x="142" y="82" width="96" height="33" rx="5" /><text x="190" y="104">Trunk</text>
        <rect x="295" y="52" width="106" height="38" rx="5" /><text x="348" y="75">Combine → K</text>
      </g>
    </Diagram>
    <Diagram title="A Fourier layer mixes modes and returns to the grid" viewBox="0 0 420 126"
      markers={[[68, 58, 'Input grid channels'], [210, 58, 'Transform and mix retained modes'], [352, 58, 'Inverse transform to grid channels']]}
      caption="Samples on a regular spatial grid are lifted into channels. The transform expresses them as spatial frequencies. A learned mix changes retained coefficients, then an inverse transform returns to grid channels. A local path and nonlinear update complete the layer.">
      <g className="sciml-figure">
        <rect x="14" y="29" width="108" height="58" rx="6" /><text x="68" y="53">Grid</text><text x="68" y="74">N sites</text>
        <rect x="156" y="29" width="108" height="58" rx="6" /><text x="210" y="53">Mix modes</text><text x="210" y="74">k retained</text>
        <rect x="298" y="29" width="108" height="58" rx="6" /><text x="352" y="53">Grid</text><text x="352" y="74">N sites</text>
        <path className="sciml-arrow" d="M122 57h34m-8-5 8 5-8 5m116-5h34m-8-5 8 5-8 5" />
        <text x="210" y="112">Forward transform → mix → inverse transform</text>
      </g>
    </Diagram>
  </>;
}

function CostFigure() {
  return <Diagram title="Assigned total costs cross at 50 calls" viewBox="0 0 420 218"
    markers={[[103, 119, 'Fitted setup costs 200 ms'], [220, 106, '50 fields, 250 ms by either method'], [353, 38, 'Solver at 100 fields costs 500 ms']]}
    caption="The solver costs 5 ms per field. The fitted method starts at 200 ms and then adds 1 ms per field. Both cost 250 ms at 50 fields. At 100 fields the solver costs 500 ms and the fitted route 300 ms. These are illustrative costs.">
    <g className="sciml-figure">
      <path className="sciml-arrow" d="M70 176V24m0 152h308" />
      <path className="sciml-profile" d="M70 176 370 36" />
      <path className="sciml-fitted" d="M70 120 370 92" />
      <path className="sciml-guide" d="M70 106h150v70" />
      <circle cx="220" cy="106" r="4" className="sciml-probe" />
      <text x="47" y="44">500</text><text x="47" y="111">250</text><text x="47" y="128">200</text><text x="47" y="181">0</text>
      <text x="70" y="198">0</text><text x="220" y="198">50</text><text x="370" y="198">100</text>
      <text x="285" y="47">Solver</text><text x="315" y="121">Fitted route</text>
      <text x="47" y="19">ms</text><text x="282" y="212">Fields</text>
    </g>
  </Diagram>;
}

const diagrams = {
  'heat-brief': Strip,
  'heat-baselines': HeatEvidence,
  'operator-architectures': OperatorFigures,
  'compare-cost': CostFigure,
};

export default function Illustration({ lesson }) {
  const Diagram = diagrams[lesson.id];
  return Diagram ? <div className="sciml-illustrations"><Diagram /></div> : null;
}
