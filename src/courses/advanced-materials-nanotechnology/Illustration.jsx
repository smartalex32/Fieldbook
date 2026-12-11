import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const axis = 'var(--chart-axis)';
const primary = 'var(--chart-primary)';
const secondary = 'var(--chart-secondary)';
const blue = 'var(--chart-blue)';
const rose = 'var(--chart-rose)';
const violet = 'var(--chart-violet)';
const paper = 'var(--plot)';

function Label({ x, y, children }) {
  return <text x={x} y={y} textAnchor="middle" fill="var(--text)" fontSize={17} fontWeight={600}
    paintOrder="stroke" stroke="var(--chart-halo)" strokeWidth={3} strokeLinejoin="round">{children}</text>;
}

function Arrow({ start, end, y, tone = axis }) {
  const direction = Math.sign(end - start);
  return <path d={`M${start} ${y}H${end}l${-direction * 7} -5m${direction * 7} 5l${-direction * 7} 5`}
    stroke={tone} strokeWidth={2.5} fill="none" />;
}

const diagrams = {
  'grains-defects-and-interfaces': {
    title: 'An interface can guide a crack',
    caption: 'Structure schematic. Three grains in a coated substrate have different orientations, marked by the short internal strokes. The local crack follows the coating–substrate interface from the right and then turns into the coating. The drawn path is a hypothesis rather than an observation.',
    draw: () => <>
      <rect x="34" y="46" width="492" height="48" rx="3" fill={blue} fillOpacity=".17" stroke={blue} />
      <rect x="34" y="94" width="492" height="76" rx="3" fill={secondary} fillOpacity=".12" stroke={secondary} />
      <path d="M165 94l65 76m130 -76l-32 76M63 110l54 42m-32 -42l54 42m74 -34h105m-91 20h85m77 17l45 -44m-16 44l45 -44"
        fill="none" stroke={axis} strokeWidth="2" />
      <path d="M526 94H406l-9 -16l-25 10l-14 -19" fill="none" stroke={rose} strokeWidth="4" strokeDasharray="7 3" />
      <Label x={124} y={75}>Coating</Label><Label x={292} y={143}>Three grains</Label>
      <Label x={439} y={63}>Crack path</Label><Label x={280} y={199}>Substrate and grain boundaries</Label>
    </>,
  },
  'waves-and-energy-levels': {
    title: 'Fixed ends limit the patterns that fit',
    caption: 'Ideal wave sketches. In the same well the first pattern has one arch and the second has two. The vertical supports mark fixed zeros. The sign of an arch indicates the sign of the wave amplitude.',
    draw: () => <>
      <path d="M50 35V183m196 -148V183m67 -148V183m196 -148V183M50 111H246m67 0h196"
        stroke={axis} strokeWidth="2" fill="none" />
      <path d="M50 111C100 40 196 40 246 111" fill="none" stroke={blue} strokeWidth="3" strokeDasharray="6 4" />
      <path d="M313 111C337 61 388 61 411 111C435 161 485 161 509 111"
        fill="none" stroke={violet} strokeWidth="3" strokeDasharray="2 3" />
      <Label x={148} y={151}>One arch</Label><Label x={411} y={186}>Two arches</Label>
    </>,
  },
  'heat-and-charge-paths': {
    title: 'Follow each path through three elements',
    caption: 'Series model schematic. The left contact, uniform strip and right contact each add a resistance. The same current passes through the three electrical elements. The steady thermal model assumes no heat leaks from the sides.',
    draw: () => <>
      <rect x="97" y="66" width="366" height="72" rx="6" fill={blue} fillOpacity=".13" stroke={axis} />
      <path d="M152 66V138m256 -72v72" fill="none" stroke={axis} strokeWidth="2" strokeDasharray="6 4" />
      <Arrow start={51} end={509} y={102} tone={blue} />
      <Label x={124} y={164}>Contact</Label><Label x={280} y={164}>Uniform strip</Label><Label x={437} y={164}>Contact</Label>
      <Label x={280} y={52}>One direction of flow</Label>
    </>,
  },
  'graphene-mechanics-evidence': {
    title: 'From a bond calculation to a part decision',
    caption: 'Three kinds of evidence. Ideal uniaxial pristine-graphene calculations at 0 K depend on the loaded direction. Lee and colleagues inferred 340 ± 50 N/m stiffness and 42 ± 4 N/m strength from tiny suspended, centre-indented specimens. A manufactured part needs its own structural evidence, including the geometry and process. The three pictures are schematic.',
    draw: () => <>
      <rect x="22" y="39" width="159" height="136" rx="8" fill="none" stroke={primary} strokeWidth="2" strokeDasharray="6 4" />
      <rect x="200" y="39" width="159" height="136" rx="8" fill="none" stroke={secondary} strokeWidth="2" />
      <rect x="378" y="39" width="159" height="136" rx="8" fill="none" stroke={blue} strokeWidth="2" strokeDasharray="8 3 2 3" />
      <Label x={101} y={68}>Ideal model</Label><Label x={280} y={68}>Measured flake</Label><Label x={458} y={68}>Part evidence</Label>
      <path d="M74 114H128m-54 9h54M225 109h23q32 40 64 0h23M419 109h78v35h-78z"
        fill="none" stroke={axis} strokeWidth="3" />
      <Arrow start={76} end={44} y={118} tone={primary} /><Arrow start={127} end={159} y={118} tone={primary} />
      <path d="M280 81l-12 23q12 9 24 0z" fill={secondary} /><path d="M280 111v15" stroke={secondary} strokeWidth="2" strokeDasharray="2 2" />
      <circle cx="431" cy="126" r="4" fill={blue} /><circle cx="485" cy="126" r="4" fill={blue} />
      <Label x={101} y={160}>Pull</Label><Label x={280} y={160}>Indent</Label><Label x={458} y={160}>Test the joint</Label>
    </>,
  },
  'from-flakes-to-film': {
    title: 'From one continuous sheet to many overlaps',
    caption: 'Transport schematic. The left arrow follows an uninterrupted single sheet. On the right, a continuous route must cross overlaps between several flakes. Differences in alignment, sliding and contacts affect real manufactured films.',
    draw: () => <>
      <path d="M42 81H234l-17 49H25z" fill={secondary} fillOpacity=".2" stroke={secondary} strokeWidth="2" />
      <Arrow start={53} end={206} y={105} tone={axis} />
      {[[305, 73], [350, 98], [402, 75], [451, 93]].map(([x, y]) => <path key={x}
        d={`M${x} ${y}h76l-14 45h-76z`} fill={blue} fillOpacity=".2" stroke={blue} strokeWidth="2" />)}
      <path d="M305 97l65 21l57 -17l74 17" fill="none" stroke={axis} strokeWidth="3" strokeDasharray="7 3" />
      <Label x={130} y={160}>Single sheet</Label><Label x={415} y={160}>Overlapping flakes</Label>
    </>,
  },
  'composite-load-sharing': {
    title: 'Load the phases together or in sequence',
    caption: 'Ideal geometry. The two strips on the left are side by side with common end plates and therefore experience equal strain. Two strips with equal cross-sections on the right form one load path and experience equal stress.',
    draw: () => <>
      <rect x="63" y="70" width="157" height="21" fill={primary} fillOpacity=".55" stroke={primary} />
      <rect x="63" y="103" width="157" height="21" fill={blue} fillOpacity=".35" stroke={blue} />
      <path d="M61 61v72m160 -72v72" stroke={axis} strokeWidth="5" />
      <rect x="332" y="86" width="80" height="23" fill={primary} fillOpacity=".55" stroke={primary} />
      <rect x="412" y="86" width="80" height="23" fill={blue} fillOpacity=".35" stroke={blue} />
      <Arrow start={60} end={24} y={97} /><Arrow start={223} end={260} y={97} />
      <Arrow start={330} end={298} y={97} /><Arrow start={494} end={530} y={97} />
      <Label x={143} y={162}>Equal strain</Label><Label x={412} y={162}>Equal stress</Label>
    </>,
  },
  'photonic-and-metamaterials': {
    title: 'Alternating layers and resonant cells',
    caption: 'Two schematic wave-control designs. On the left, reflected waves from alternating optical layers can reinforce each other. On the right, the split loops show individual resonant cells arranged in an array. Both responses depend on frequency and geometry.',
    draw: () => <>
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={107 + i * 15} y="56" width="15" height="90"
        fill={i % 2 ? blue : violet} fillOpacity={i % 2 ? '.15' : '.48'} stroke={axis} strokeWidth="1" />)}
      <Arrow start={40} end={101} y={85} tone={blue} /><Arrow start={102} end={43} y={118} tone={violet} />
      {[330, 393, 456].map(x => <path key={x} d={`M${x + 23} 68h-23v65h45V68h-12`}
        fill="none" stroke={secondary} strokeWidth="5" />)}
      <Label x={168} y={175}>Alternating layers</Label><Label x={415} y={175}>Resonant cells</Label>
    </>,
  },
  'growth-patterning-and-films': {
    title: 'Growth creates material and patterning places it',
    caption: 'Process schematic. Growth leaves a continuous film on its support. Patterning defines an area that the removal step exposes. The result has two separated traces. Verify pattern dimensions, film uniformity and adhesion on the processed support.',
    draw: () => <>
      {[38, 219, 400].map(x => <rect key={x} x={x} y="111" width="121" height="22" fill={blue} fillOpacity=".19" stroke={axis} />)}
      <rect x="38" y="98" width="121" height="13" fill={secondary} />
      <rect x="219" y="98" width="121" height="13" fill={secondary} />
      <path d="M219 83h45v15h-45zm77 0h44v15h-44z" fill={violet} fillOpacity=".55" stroke={violet} />
      <path d="M400 98h47v13h-47zm76 0h45v13h-45z" fill={secondary} />
      <Arrow start={172} end={204} y={110} /><Arrow start={353} end={385} y={110} />
      <Label x={99} y={162}>Grow film</Label><Label x={280} y={162}>Define gap</Label><Label x={461} y={162}>Leave traces</Label>
    </>,
  },
  'nanostructured-energy-storage': {
    title: 'Small structures shorten a local path',
    caption: 'This electrode schematic contrasts transport from an exposed surface into a large region and into a thin wire. Shorter diffusion paths can help the active material. More exposed area introduces additional reaction sites, and the complete electrode and cell still require testing.',
    draw: () => <>
      <rect x="52" y="132" width="456" height="22" fill={blue} fillOpacity=".25" stroke={blue} />
      <path d="M72 132V58H231v74z" fill={secondary} fillOpacity=".23" stroke={secondary} strokeWidth="2" />
      {[325, 365, 405, 445, 485].map(x => <rect key={x} x={x} y="58" width="14" height="74"
        fill={secondary} fillOpacity=".28" stroke={secondary} strokeWidth="2" />)}
      <Arrow start={44} end={151} y={90} tone={violet} /><Arrow start={346} end={372} y={90} tone={violet} />
      <Label x={150} y={182}>Larger region</Label><Label x={410} y={182}>Thin wires</Label>
    </>,
  },
  'evidence-across-production-lots': {
    title: 'Use representative evidence at each step',
    caption: 'Three evidence steps. Measure a property on a coupon, test transfer of load at a joint, then test the assembly with representative supports and service conditions. Sample repeated lots when the decision also concerns production variation.',
    draw: () => <>
      <path d="M38 108H76Q85 108 90 123H140Q145 108 154 108H192V162H154Q145 162 140 147H90Q85 162 76 162H38Z" fill={blue} fillOpacity=".12" stroke={axis} />
      <path d="M214 108h91v35h-91zm37 24h91v24h-91z" fill={secondary} fillOpacity=".2" stroke={axis} />
      <circle cx="268" cy="136" r="7" fill={paper} stroke={axis} strokeWidth="2" />
      <path d="M386 94h120v76H386zm17 20h86v34h-86z" fill={blue} fillOpacity=".18" fillRule="evenodd" stroke={axis} />
      <Arrow start={178} end={210} y={80} /><Arrow start={348} end={380} y={80} />
      <Label x={112} y={194}>Coupon</Label><Label x={281} y={194}>Joint</Label><Label x={446} y={194}>Assembly</Label>
    </>,
  },
};

export default function Illustration({ lesson }) {
  const diagram = diagrams[lesson.id];
  if (!diagram) return null;
  return <StaticFigure title={diagram.title} caption={diagram.caption} viewBox="0 0 560 210">
    {diagram.draw()}
  </StaticFigure>;
}
