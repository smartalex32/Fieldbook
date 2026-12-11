import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import './illustrations.css';

const diagrams = {
  'specimens-and-controls': [
    'Follow the specimen and its image',
    'Original schematic. The intact E-17 board has two tagged joints. A perpendicular section from A supplies a raw image. Keep B for a matched comparison and retain the relationship from the image to the board, including any later crop.',
    <>
      <rect x="30" y="46" width="123" height="105" rx="8" />
      <circle className="primary" cx="77" cy="90" r="12" />
      <circle cx="109" cy="115" r="12" />
      <text x="77" y="85">A</text><text x="106" y="112">B</text>
      <text x="44" y="130">E-17 board</text>
      <path className="primary" d="M154 90h38m-10-6 10 6-10 6" />
      <rect x="198" y="57" width="106" height="81" rx="8" />
      <path className="primary" d="M209 95h84" />
      <path d="M209 105h84" />
      <text x="212" y="123">E-17-A section</text>
      <path className="primary" d="M305 90h38m-10-6 10 6-10 6" />
      <rect x="350" y="57" width="124" height="81" rx="8" />
      <path className="primary" d="M369 72h60v34h-60z" />
      <path strokeDasharray="4 4" d="M381 77h31v24h-31z" />
      <text x="364" y="123">Image and crop</text>
    </>,
  ],
  'transmission-and-force-microscopy': [
    'Top surface height and thickness projection',
    'Original schematic with exaggerated thickness. A tip follows a step on the intact supported film. Transmitted electrons pass through a separately prepared thin region. The tip samples local height and the electron image includes everything down the relevant path.',
    <>
      <rect x="30" y="112" width="190" height="21" className="shaded" />
      <path className="primary" d="M30 112h64V91h126" />
      <path d="M119 53l18 30 18-30zM137 48V27" />
      <text x="34" y="31">Surface height</text><text x="34" y="158">Film on support</text>
      <path strokeDasharray="4 5" d="M250 22v145" />
      <rect x="282" y="86" width="180" height="18" />
      <path className="primary" d="M339 45v88m-7-10 7 10 7-10M399 45v88m-7-10 7 10 7-10" />
      <path d="M313 148h121" />
      <text x="287" y="31">Through the section</text><text x="306" y="170">Projected signal</text>
    </>,
  ],
  'crystal-planes-and-wave-paths': [
    'Two paths across crystal planes',
    'Original Bragg geometry schematic. The lower ray adds two equal path segments compared with the upper ray. The distance between planes is perpendicular to them. The angle between an incident ray’s straight continuation and the outgoing ray is twice its angle to the plane.',
    <>
      <path d="M42 91h416M42 139h416M66 91v48m-6-48h12m-12 48h12" />
      <text x="46" y="121">d</text>
      <path className="primary" d="M118 37l108 54 108-54" />
      <path className="secondary" d="M164 85l108 54 108-54" />
      <path strokeDasharray="4 4" d="M226 91l108 54M226 91l-20 15m20-15 62 39" />
      <path d="M194 76q-5 7-5 15M269 69A48 48 0 0 1 269 113" />
      <text x="175" y="71">θ</text><text x="282" y="96">2θ</text>
      <text x="352" y="161">Parallel planes</text>
    </>,
  ],
  'fracture-toughness': [
    'An edge crack under opening load',
    'Original schematic, not to scale. Opposing tensile loads open the faces of a crack extending a distance a from the free edge. The small-edge-crack geometry factor is applicable only over a restricted range of crack-to-width ratios.',
    <>
      <rect x="102" y="40" width="280" height="108" className="shaded" />
      <path className="primary" d="M102 88l101 7-101 7" />
      <path d="M103 117h100m-98-5v10m98-10v10" />
      <text x="150" y="135">a</text>
      <path className="secondary" d="M175 38V14m-6 8 6-8 6 8m125 16V14m-6 8 6-8 6 8M175 150v25m-6-8 6 8 6-8m125-17v25m-6-8 6 8 6-8" />
      <text x="243" y="85">Crack tip</text><path d="M239 84l-31 10" />
    </>,
  ],
  'radiographic-inspection': [
    'One projection combines two possible paths',
    'Original schematic with parallel rays. A void and a notch in the entry face remove material from the X-ray paths. In view 1 both features project to the same detector band. The angled view projects the wall step and void to separate bands, shown by the solid and dashed rays. Compare the angled view with the known wall shape.',
    <>
      <text x="18" y="25">View 1 · Same band</text>
      <path className="shaded" d="M34 49H172V144H34V110H64V90H34Z" />
      <ellipse cx="133" cy="100" rx="15" ry="10" />
      <path className="primary" d="M16 100H220" />
      <path className="secondary" strokeDasharray="6 5" d="M16 100H220" />
      <path d="M220 38V145" />
      <path className="primary detector-band" d="M220 90v20" />
      <path className="secondary detector-band" strokeDasharray="4 5" d="M220 90v20" />
      <text x="54" y="133">Wall step</text><text x="117" y="83">Void</text>
      <text x="168" y="167">Detector</text>
      <path strokeDasharray="4 5" d="M248 16v150" />
      <g transform="translate(250)">
        <text x="18" y="25">View 2 · Separate bands</text>
        <path className="shaded" d="M34 49H172V144H34V110H64V90H34Z" />
        <ellipse cx="133" cy="100" rx="15" ry="10" />
        <path className="primary" d="M16 113.2L220 31.6" />
        <path className="secondary" strokeDasharray="6 5" d="M16 146.8L220 65.2" />
        <path d="M220 16V145" />
        <path className="primary detector-band" d="M220 15.6v32" />
        <path className="secondary detector-band" d="M220 53.5v23.4" />
        <text x="168" y="167">Detector</text>
      </g>
    </>,
  ],
  'compare-delamination-evidence': [
    'Register the same region before and after load',
    'Original schematic. The smaller pre-load ultrasound indication and larger post-load indication share the same insert datum. A section through the selected line intersects a separation. The mapped areas and cut answer different questions.',
    <>
      <rect x="33" y="36" width="123" height="99" />
      <rect x="188" y="36" width="123" height="99" />
      <circle cx="65" cy="66" r="10" /><circle cx="220" cy="66" r="10" />
      <ellipse className="primary" cx="103" cy="86" rx="22" ry="13" />
      <ellipse className="primary" cx="258" cy="86" rx="38" ry="25" />
      <path className="secondary" strokeDasharray="5 4" d="M196 87h106" />
      <path d="M340 75h130v44H340zM340 89h130M340 105h130" />
      <path className="primary" d="M366 89q27-20 62 0" />
      <text x="45" y="158">Before load</text><text x="198" y="158">After load</text><text x="348" y="158">Cut section</text>
    </>,
  ],
  'fractography-and-failure-surfaces': [
    'Trace regions to a candidate origin',
    'Original fracture-face schematic with exaggerated features. A candidate origin at a pitted edge leads into curved bands. The dotted final ligament represents a dimpled region. Compare the matching face and service load record before assigning the origin or mechanism.',
    <>
      <path d="M39 56l405-9 22 75-48 22-373-9z" className="shaded" />
      <circle className="primary" cx="49" cy="95" r="8" />
      <path className="primary" d="M87 65q30 32 0 61m42-66q43 39 0 66m51-67q45 35 0 73m57-75q51 36 2 77m52-78q50 36 1 79" />
      <path className="secondary" strokeDasharray="2 7" d="M331 70h110M344 82h101M353 94h92M345 106h103M338 118h101" />
      <text x="35" y="161">Candidate origin</text><text x="188" y="161">Bands</text><text x="343" y="161">Final ligament</text>
    </>,
  ],
};

export default function Illustration({ lesson }) {
  const diagram = diagrams[lesson.id];
  if (!diagram) return null;
  const [title, caption, marks] = diagram;
  return <StaticFigure title={title} caption={caption} viewBox="0 0 500 188">
    <g className="characterization-diagram">{marks}</g>
  </StaticFigure>;
}
