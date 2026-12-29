import React from 'react';
import {
  blue,
  ink,
  teal,
  warm,
  c,
  label,
  bar,
  arrow,
  span,
  repeat,
  dot,
  path,
  guide,
  Compare,
  Grid,
} from './parts.jsx';
import { Honeycomb } from '../labs/StructureSketch.jsx';
import { compositeModulus, filmStrip, sheetConvention, supportLoss } from '../labs/models.js';

function Stack() {
  return (
    <>
      {repeat(2, (i) => (
        <g transform={'translate(' + (100 + i * 197) + ' 0)'}>
          {label(0, 24, i ? '3 layers' : '1 layer')}
          {repeat(1 + 2 * i, (j) => (
            <g transform={'translate(0 ' + (i ? 68 + j * 54 : 122) + ') scale(1 .34)'}>
              <Honeycomb form="sheet" cx={0} cy={0} scale={1.25} />
            </g>
          ))}
          {i === 1 && (
            <>
              {span(77, 73, 77, 117)}
              {span(77, 127, 77, 171)}
            </>
          )}
          {label(0, 230, i ? '2 gaps' : '0 gaps', teal)}
        </g>
      ))}
    </>
  );
}

function Joins() {
  return (
    <>
      {label(200, 24, 'Continuous sheet · no joins')}
      {bar(28, 39, 344, 32, teal, 0.4)}
      {arrow(21, 55, 382, 55)}
      {label(200, 125, '4 flakes · 3 joins')}
      {repeat(4, (i) => bar(28 + i * 79, 147 + (i % 2) * 17, 107, 29, i % 2 ? teal : blue, 0.45))}
      {path('M20 159H121v21h79v-21h79v21h92', ink, 3)}
      {arrow(354, 180, 381, 180, ink)}
      {repeat(3, (i) => dot(121 + 79 * i, 171, warm))}
    </>
  );
}

function Pull() {
  return (
    <>
      <Honeycomb form="sheet" cx={151} cy={145} scale={1.28} />
      {span(62, 145, 241, 145)}
      {span(151, 56, 151, 234)}
      {label(151, 32, 'Test B · 121 GPa', ink)}
      {label(306, 134, 'Test A')}
      {label(306, 158, '110 GPa')}
    </>
  );
}

function Indent() {
  return repeat(2, (i) => {
    const r = i ? 81 : 54;
    return (
      <g transform={'translate(' + (100 + i * 198) + ' 0)'}>
        {label(0, 27, (i ? '1.5' : '1.0') + ' µm across')}
        {span(-r, 48, r, 48)}
        {bar(-r - 10, 133, 10, 55, ink)}
        {bar(r, 133, 10, 55, ink)}
        {path('M' + -r + ' 133Q0 201 ' + r + ' 133', teal, 4)}
        {path('M-18 99H18L0 165Z', ink, 2, undefined, ink, 0.2)}
        {arrow(0, 64, 0, 93, warm)}
        {label(40, 94, 'Tip', warm)}
        {label(0, 218, 'Radius ' + (i ? '0.75' : '0.50') + ' µm', teal)}
      </g>
    );
  });
}

export function Convention({ thickness = 0.335 }) {
  const r = sheetConvention(thickness);
  return (
    <>
      {path('M30 43H370', teal, 4)}
      {repeat(16, (i) => dot(35 + i * 22, 43, teal, 5, c.plot))}
      {label(200, 23, 'Same sheet · stiffness 340 N/m', teal)}
      {label(18, 83, 'Reporting thickness', ink, 'start')}
      {label(382, 83, thickness.toFixed(3) + ' nm', ink, 'end')}
      {['modulus', 'strength'].map((key, i) => {
        const y = 125 + i * 81,
          ref = sheetConvention(0.335)[key];
        return (
          <g key={key}>
            {label(18, y, i ? 'Breaking stress' : 'Elastic modulus', ink, 'start')}
            {label(382, y, r[key].toFixed(2) + ' GPa', blue, 'end')}
            {bar(19, y + 12, 360, 14, ink, 0.1)}
            {bar(19, y + 12, (360 * r[key]) / 1200, 14, blue)}
            {path('M' + (19 + (360 * ref) / 1200) + ' ' + (y + 6) + 'v26', warm, 3, '4 3')}
          </g>
        );
      })}
      {label(19, 263, 0, ink, 'start')}
      {label(200, 263, 'At 0.335 nm', warm)}
      {label(381, 263, '1,200 GPa', ink, 'end')}
    </>
  );
}

function Roll() {
  return (
    <>
      <Honeycomb cx={86} cy={111} scale={1.13} form="sheet" />
      {path('M20 43V179M152 43V179', warm, 4)}
      {arrow(164, 111, 219, 111)}
      <g transform="translate(310 108) scale(.85)">
        <Honeycomb cx={0} cy={0} form="tube" />
      </g>
      {path('M310 52V189', warm, 3, '5 4')}
      {label(86, 227, '2 free edges', warm)}
      {label(304, 227, 'Joined seam', warm)}
    </>
  );
}

function Oxide() {
  return repeat(2, (i) => (
    <>
      <Honeycomb form={i ? 'reduced' : 'oxide'} cx={98 + 200 * i} cy={113} scale={1.2} />
      {label(98 + i * 200, 28, i ? 'Reduced oxide' : 'Oxide')}
      {label(98 + i * 200, 213, i ? '1 group' : '4 groups', c.ink)}
    </>
  ));
}

function Planes() {
  return (
    <>
      {path('M18 33H383V188H18Z', ink, 2, '6 5')}
      {repeat(3, (i) => (
        <>
          {label(30, 65 + 52 * i, i === 1 ? 'Molybdenum' : 'Sulfur', i === 1 ? teal : blue, 'start')}
          {repeat(6, (j) =>
            dot(176 + j * 34 + (i === 1 ? 15 : 0), 60 + i * 52, i === 1 ? teal : blue, i === 1 ? 11 : 8),
          )}
        </>
      ))}
      {label(200, 223, 'One layer · three planes')}
    </>
  );
}

function Gap() {
  return (
    <>
      {repeat(2, (i) => (
        <g transform={'translate(' + (24 + i * 191) + ' 0)'}>
          {label(83, 24, i ? 'Indirect' : 'Direct')}
          {arrow(8, 158, 8, 39, ink, 2)}
          {arrow(8, 158, 170, 158, ink, 2)}
          {path('M18 43Q' + (i ? '119 113 163 43' : '91 113 163 43'), blue, 3)}
          {path(i ? 'M17 145Q58 97 101 145' : 'M18 145Q91 97 163 145', teal, 3)}
          {arrow(i ? 105 : 91, 79, i ? 105 : 91, 120, warm)}
          {i === 1 && arrow(105, 121, 59, 121, warm, 2)}
          {dot(i ? 105 : 91, 78, blue)}
          {dot(i ? 59 : 91, 121, teal, 5, c.plot)}
        </g>
      ))}
      {label(200, 186, '↑ Energy   ·   Crystal momentum →')}
      {label(200, 221, 'Monolayer emission · 1.90 eV', blue)}
      {path('M38 308H362')}
      {path('M43 307C154 307 162 304 176 269S211 234 224 269S245 307 357 307', blue, 3)}
      {span(176, 269, 224, 269)}
      {label(303, 269, '0.050 eV')}
      {label(200, 334, 'Photon energy (eV) →')}
    </>
  );
}

function Tear() {
  return (
    <>
      {repeat(3, (i) => bar(34 + 104 * i, 64, 126, 110, i % 2 ? blue : teal, 0.28))}
      {path('M178 63l22 35 -13 15 24 15 -14 -20 13 -10 -21 -35', warm, 3, undefined, warm, 0.4)}
      {label(202, 36, 'Tear', warm)}
      {path('M13 108H143Q192 184 253 108H363', ink, 3)}
      {arrow(352, 108, 385, 108, ink)}
      {repeat(2, (i) => (
        <>
          {path('M' + (149 + i * 104) + ' 178v16', teal, 3)}
          {label(149 + i * 104, 217, 'Join ' + (i + 1), teal)}
        </>
      ))}
    </>
  );
}

export function Tiles({ length = 30, width = 10 }) {
  const { squares, resistance } = filmStrip(length, width);
  const x = 200 - 2.9 * length,
    y = 123 - 2.9 * width,
    side = width * 5.8;
  return (
    <>
      {label(200, 24, length + ' mm long · ' + width + ' mm wide')}
      {span(x, 47, 400 - x, 47)}
      {repeat(Math.ceil(squares), (i) =>
        bar(x + i * side, y, Math.min(1, squares - i) * side, side, i % 2 ? teal : blue, 0.38),
      )}
      {repeat(Math.max(0, Math.ceil(squares) - 1), (i) =>
        path('M' + (x + (i + 1) * side) + ' ' + y + 'v' + side, ink, 1.6, '5 4'),
      )}
      {bar(x - 6, y, 6, side, warm)}
      {bar(400 - x, y, 6, side, warm)}
      {arrow(x + 4, 123, 396 - x, 123)}
      {label(200, 209, squares.toFixed(2) + ' squares · ' + resistance.toFixed(2) + ' Ω')}
      {label(200, 238, 'Full-width contacts at both ends', warm)}
    </>
  );
}

function Handle() {
  return (
    <>
      {path('M86 178V123Q86 104 107 104H293Q314 104 314 123V178', teal, 13)}
      {bar(56, 178, 60, 14, ink)}
      {bar(284, 178, 60, 14, ink)}
      {arrow(200, 103, 200, 35)}
      {label(200, 22, '100 N pull', blue)}
      {repeat(2, (i) => (
        <>
          {arrow(86 + i * 228, 178, 86 + i * 228, 212, warm)}
          {label(86 + i * 228, 238, '50 N', warm)}
        </>
      ))}
    </>
  );
}

function Fibres() {
  return (
    <>
      {bar(44, 37, 297, 159, ink, 0.13)}
      {label(192, 24, 'Resin transfers the pull')}
      {repeat(4, (i) => (
        <>
          {path('M67 ' + (60 + 37 * i) + 'h234', teal, 7)}
          {arrow(301, 60 + 37 * i, 343, 60 + 37 * i)}
          {label(370, 66 + i * 37, '25 N', blue)}
        </>
      ))}
      {label(196, 225, '4 fibres carry 100 N together', teal)}
    </>
  );
}

function Sharing() {
  return repeat(2, (i) => (
    <g transform={'translate(0 ' + i * 125 + ')'}>
      {label(200, 25, i ? 'Equal stress · 4.918 GPa' : 'Equal strain · 49.8 GPa')}
      {bar(70, 42, 260, 56, teal, 0.4)}
      {bar(70, 42, i ? 104 : 260, i ? 56 : 22.4, blue, 1)}
      {bar(64, 37, 6, 66, ink)}
      {bar(330, 37, 6, 66, ink)}
      {arrow(64, 70, 13, 70)}
      {arrow(336, 70, 387, 70)}
    </g>
  ));
}

function Solid() {
  return (
    <>
      <Grid x={17} y={22} size={20} colour={(i) => (i % 10 === 9 ? c.axis : i < 40 ? blue : teal)} />
      {label(300, 67, '36 fibre', blue)}
      {label(300, 121, '54 matrix', teal)}
      {label(300, 177, '10 empty')}
    </>
  );
}

function Direction() {
  return (
    <Compare
      rows={[
        ['Aligned', compositeModulus(40).porous],
        ['In plane', compositeModulus(40, 120, 0.375).porous, teal],
      ]}
      max={55}
      unit="GPa"
      limit={35}
      limitName="Minimum"
    />
  );
}

function Web() {
  return (
    <>
      <Grid x={17} y={23} size={18} colour={(i) => (i < 10 ? teal : c.grid)} />
      {label(106, 229, '10 solid patches', teal)}
      {repeat(5, (i) => path('M228 ' + (28 + i * 34) + 'l36 17 32 -17 35 17 37 -17', teal, 4))}
      {repeat(4, (i) =>
        repeat(2, (j) =>
          path(
            'M' + (i % 2 ? 228 + j * 68 : 264 + j * 67) + ' ' + (i % 2 ? 28 + i * 34 : 45 + i * 34) + 'v34',
            teal,
            4,
          ),
        ),
      )}
      {label(298, 229, 'Joined struts', teal)}
    </>
  );
}

export function HeatPaths({ count = 2 }) {
  const r = supportLoss(count);
  return (
    <>
      {label(200, 26, 'Hot side · 20 K above cold side')}
      {bar(25, 43, 350, 12, warm)}
      {bar(25, 55, 350, 110, teal, 0.16)}
      {bar(25, 165, 350, 12, blue)}
      {arrow(84, 55, 84, 165, teal, 5)}
      {repeat(count, (i) => {
        const x = 169 + i * 56;
        return (
          <>
            {bar(x - 12, 55, 24, 110, ink, 0.25)}
            {arrow(x, 55, x, 165, warm, 4)}
          </>
        );
      })}
      {label(84, 201, 'Insulation', teal)}
      {label(270, 201, count + (count === 1 ? ' support' : ' supports'), warm)}
      {bar(32, 220, 210 * r.insulation, 19, teal)}
      {bar(32 + 210 * r.insulation, 220, 210 * r.supports, 19, warm)}
      {label(200, 266, r.insulation.toFixed(2) + ' W + ' + r.supports.toFixed(2) + ' W = ' + r.total.toFixed(2) + ' W')}
    </>
  );
}

function Alloy() {
  const colours = [blue, warm, teal, ink, 'var(--chart-rose)'];
  return repeat(2, (i) => (
    <g transform={'translate(' + (23 + 198 * i) + ' 0)'}>
      {label(80, 27, i ? 'Clustered' : 'Mixed')}
      {repeat(20, (j) => {
        const k = i ? j % 5 : (j + 2 * Math.floor(j / 5)) % 5,
          x = 16 + (j % 5) * 32,
          y = 61 + Math.floor(j / 5) * 39;
        return (
          <>
            {dot(x, y, colours[k], 14, c.plot)}
            {label(x, y + 6, 'ABCDE'[k], colours[k])}
          </>
        );
      })}
    </g>
  ));
}

function Hinge() {
  return (
    <Compare
      rows={[
        ['Original', 48],
        ['New', 56, teal],
      ]}
      max={60}
      unit="g"
      limit={50}
      limitName="Maximum"
    />
  );
}

export default {
  'sheet-stack': [
    250,
    Stack,
    'Count the gaps between layers',
    'The side views are tilted so the honeycomb is visible. Three layers leave two gaps. Pulling across those gaps tests different bonds from pulling along a sheet.',
  ],
  'flake-chain': [
    219,
    Joins,
    'Follow one path across the sample',
    'One sheet carries the path without a junction. In this example four separate flakes overlap. The path has to cross three joins, each of which can add resistance.',
  ],
  'ideal-pull': [
    247,
    Pull,
    'Turn the pull through a right angle',
    'The arrows show two separate pulls on a perfect sheet at 0 K. Liu and colleagues calculated a difference of 121 − 110 = 11 GPa between instability stresses. These values depend on the model.',
  ],
  'graphene-mechanics-evidence': [
    236,
    Indent,
    'Push into the centre of a suspended sheet',
    'A diamond tip pushes a clamped membrane into each well. Halving diameters of 1.0 and 1.5 micrometres (µm) gives radii of 0.50 and 0.75 µm. The instrument records force and movement. Inferring stiffness needs a model.',
  ],
  'thickness-choice': [
    284,
    () => <Convention thickness={0.5} />,
    'Change the reported thickness only',
    'The dashed ticks use 0.335 nm. Divide 340 N/m by that thickness to obtain 1.015 TPa. The same sheet reported at 0.50 nm gives 0.680 TPa. One terapascal (TPa) is 1,000 GPa.',
  ],
  'wrap-seam': [
    248,
    Roll,
    'Roll a single honeycomb into one wall',
    'Imagine joining the two highlighted side edges. No free side edges remain along the dashed seam. The open ends of the tube remain. Only a patch of the wall is drawn.',
  ],
  'oxygen-groups': [
    232,
    Oxide,
    'Compare attached groups with missing sites',
    'Squares represent groups containing oxygen. Four become one when three are removed in this illustration. The dotted circle marks a remaining vacancy. Actual group counts depend on processing.',
  ],
  'layer-sandwich': [
    242,
    Planes,
    'Count layers separately from atomic planes',
    'One layer of molybdenum disulfide contains a molybdenum plane between two sulfur planes. The dashed outline encloses all three.',
  ],
  'gap-arrows': [
    351,
    Gap,
    'Compare the transition with the light it produces',
    'In the upper sketches the vertical arrow shows release of energy. The extra horizontal step needs lattice motion. Below, the monolayer emission peak sits near 1.90 eV. Its width is about 50 millielectronvolts, or 0.050 eV. The curve illustrates the reported width.',
  ],
  'from-flakes-to-film': [
    235,
    Tear,
    'Follow the conducting route around a tear',
    'This example still has a path between ends. It skirts the damaged patch and crosses two overlaps. Each overlap is a junction whose quality can change the result.',
  ],
  'sheet-squares': [
    257,
    Tiles,
    'Count squares between contacts',
    'A strip 30 mm long and 10 mm wide fits 30 ÷ 10 = 3 squares in series. At 30 Ω per square, the strip contributes 90 Ω. Each dashed line marks one square boundary.',
  ],
  'handle-force': [
    256,
    Handle,
    'Trace the pull to the mounts',
    'The hand pulls up on a light, symmetric handle. The two mounts pull down on it. If the load is steady and centred, each carries 100 ÷ 2 = 50 N.',
  ],
  'matrix-transfer': [
    243,
    Fibres,
    'Follow load from resin into fibres',
    'Suppose four identical fibres receive 100 N between them through the surrounding resin. Equal sharing gives 25 N per fibre. Poor bonding can change that split.',
  ],
  'composite-load-sharing': [
    245,
    Sharing,
    'Arrange the same amounts in two ways',
    'The narrow or short fibre region occupies 40% of each specimen and the matrix fills the rest. Between common grips the 120 and 3 GPa phases stretch by equal fractions. End to end they feel equal stress. The softer phase then stretches much more.',
  ],
  'solid-share': [
    241,
    Solid,
    'Count the solids before dividing them',
    'Out of 100 equal patches, ten in the right column are empty. Fibre fills 40% of the remaining 90, so it occupies 36 patches. The matrix occupies the other 54.',
  ],
  'direction-loss': [
    177,
    Direction,
    'Check the same stiffness requirement twice',
    'Only the aligned example clears 35 GPa. With random in-plane directions the teaching factor of 0.375 reduces the fibre term to 48 × 0.375 = 18 GPa. The matrix still adds 1.8 GPa.',
  ],
  'pore-web': [
    247,
    Web,
    'A little solid can form a connected skeleton',
    'In the count at left, 90 of 100 patches are empty. The remaining 10% can form connected struts like those at right. The strut sketch shows connections only.',
  ],
  'bypass-heat': [
    285,
    HeatPaths,
    'Heat can bypass a porous panel',
    'Across 20 K, the insulation carries 0.020 × 20 = 0.40 W. Each support adds 0.015 × 20 = 0.30 W. Together the two supports carry more heat than the insulating region.',
  ],
  'alloy-sites': [
    213,
    Alloy,
    'Keep the composition and rearrange the atoms',
    'Each letter represents an element. Count four of each among 20 sites in both sketches. Each supplies 20% of the atoms, even where neighbouring atoms cluster together.',
  ],
  'hinge-test': [
    177,
    Hinge,
    'Both hinges still turn after 100 wet cycles',
    'Only the original also meets the mass requirement. At 48 g it has 2 g to spare. The new hinge weighs 56 g, which is 6 g over the limit. These are example test results.',
  ],
};
