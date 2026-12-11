import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const foreground = 'var(--text)';
const blue = 'var(--chart-blue)';
const teal = 'var(--chart-secondary)';
const amber = 'var(--chart-warning)';
const accent = 'var(--chart-primary)';
const plot = 'var(--plot)';

const sequences = {
  'space-environment-introduction': ['From a driver to a design choice', 'The spacecraft meets a changed environment. The team estimates its effect before deciding how to respond.', [
    ['Driver', 'Solar heating'], ['Environment', 'Denser gas'], ['Effect', 'More drag'], ['Decision', 'Plan orbit hold'],
  ]],
  'drivers-environments-and-effects': ['Four paths from solar activity', 'These schematic paths can overlap. Each path has a different travel time, interaction and spacecraft effect.', [
    ['Light', 'Dayside absorption'], ['Wind', 'Pressure on field'], ['Cloud', 'Changing field'], ['Fast particles', 'Energy in circuits'],
  ]],
  'observations-models-and-decisions': ['Three lines in the density record', 'Synthetic example. A dated observation has an instrument context. A model has input assumptions. An engineering decision states what requirement or margin applies.', [
    ['Observation', 'Instrument reading'], ['Model', 'Density estimate'], ['Decision', 'Sizing allowance'],
  ]],
  'coronal-mass-ejections': ['A disturbance passes a monitor', 'Schematic passage order. A shock can arrive before its compressed sheath. The ejecta field can change direction through the event.', [
    ['Upstream wind', 'Before arrival'], ['Shock', 'Flow jumps'], ['Sheath', 'Compressed wind'], ['Ejecta', 'Magnetic cloud'],
  ]],
  'energetic-particles-and-cosmic-rays': ['Two sources of energetic particles', 'Solar events can give a brief rise. The galactic background persists and varies with solar activity and geomagnetic access.', [
    ['Solar particles', 'Event spectrum'], ['Galactic rays', 'Background spectrum'], ['Spacecraft', 'Combined exposure'],
  ]],
  'reconnection-and-energy-input': ['The Dungey cycle', 'A schematic sequence. Dayside reconnection changes connections. Flux travels to the tail, reconnects there and can return to the dayside.', [
    ['Dayside', 'Connect flux'], ['Solar wind', 'Carry tailward'], ['Tail', 'Reconnect'], ['Inner flow', 'Return flux'],
  ]],
  'spacecraft-charging': ['Two ways charge reaches spacecraft materials', 'Surface charge depends on current balance at an exposed boundary. Penetrating electrons can deposit charge deep inside insulation.', [
    ['Surface', 'Collect & emit'], ['Insulation', 'Deposit inside'], ['Discharge', 'Local field rises'],
  ]],
  'vacuum-outgassing-and-contamination': ['An outgassing path to an optical surface', 'Released molecules travel through the thin gas. A cold surface can retain a film that changes the instrument’s transmission.', [
    ['Adhesive', 'Releases gas'], ['Vacuum path', 'Molecules travel'], ['Cold optic', 'Film forms'],
  ]],
  'thermal-cycling-and-material-degradation': ['A thermal cycle loads a bonded joint', 'Two bonded materials expand by different amounts. Repeated changes can strain the joint as its temperature swings.', [
    ['Sunlight', 'Joint warms'], ['Bond', 'Expansion differs'], ['Eclipse', 'Joint cools'], ['Repeat', 'Strain cycles'],
  ]],
  'forecasting-introduction': ['Observe a disturbance along the Sun–Earth line', 'Schematically from left to right. Imaging gives earlier notice with uncertain arrival. In-situ sampling upstream refines the near-term expectation. Earth observations record what arrived.', [
    ['Sun', 'Image eruption'], ['Heliosphere', 'Predict arrival'], ['L1 monitor', 'Sample wind'], ['Earth', 'Observe response'],
  ]],
  'environment-specification': ['From orbit inputs to verification evidence', 'Each handoff carries the phase, conditions and units. Record how the estimate becomes a requirement and what supports closure.', [
    ['Mission phase', 'Orbit & duration'], ['Model case', 'Exposure range'], ['Requirement', 'Design allowance'], ['Evidence', 'Test or analysis'],
  ]],
};

function Flow({ data: [title, caption, entries] }) {
  const width = 520 / entries.length;
  return <StaticFigure title={title} caption={caption} viewBox="0 0 560 128">
    <g fontFamily="inherit" textAnchor="middle">
      {entries.map(([label, detail], i) => {
        const x = 20 + i * width;
        return <g key={label}>
          <rect x={x} y="26" width={width - 14} height="74" rx="7" fill={plot} stroke={i === entries.length - 1 ? amber : blue}
            strokeWidth="2" strokeDasharray={i === 1 ? '6 4' : undefined} />
          {i < entries.length - 1 && <path d={'M' + (x + width - 13) + ' 63h9l-4 -4m4 4-4 4'} stroke={foreground} fill="none" />}
          <text x={x + (width - 14) / 2} y="55" fill={foreground} fontSize="15" fontWeight="700">{label}</text>
          <text x={x + (width - 14) / 2} y="78" fill={foreground} fontSize="13">{detail}</text>
        </g>;
      })}
    </g>
  </StaticFigure>;
}

function Sun() {
  return <StaticFigure title="The Sun from core to corona" caption="Schematic cross-section. Fusion powers the core. Energy travels outward through radiative and convective regions. The photosphere emits the visible disk, and the corona extends beyond it." viewBox="0 0 560 224">
    <g strokeWidth="2">
      <circle cx="156" cy="112" r="99" fill="none" stroke={amber} strokeDasharray="4 4" />
      <circle cx="156" cy="112" r="83" fill={amber} fillOpacity=".15" stroke={amber} />
      <circle cx="156" cy="112" r="61" fill={teal} fillOpacity=".25" stroke={teal} />
      <circle cx="156" cy="112" r="31" fill={accent} fillOpacity=".35" stroke={accent} />
      <path d="M156 112h105l28 56m-72-63h44l28 29m-55-53h27l28 19m-40-35h12l28 1" fill="none" stroke={foreground} opacity=".75" />
    </g>
    <g fill={foreground} fontSize="17">
      <text x="303" y="70">Corona and chromosphere</text><text x="303" y="104">Photosphere</text>
      <text x="303" y="138">Convection zone</text><text x="303" y="172">Core and radiative zone</text>
    </g>
  </StaticFigure>;
}

function Cycle() {
  return <StaticFigure title="Two activity peaks and a polarity cycle" caption="Schematic, with time in years from a minimum. The Sun’s large-scale polarity reverses near each activity maximum. Real cycles vary in length, amplitude and timing." viewBox="0 0 560 195">
    <path d="M48 28v115h470" fill="none" stroke={foreground} />
    <path d="M48 134C111 134 99 49 165 49S217 134 283 134 334 61 400 61 451 134 518 134" fill="none" stroke={accent} strokeWidth="3" strokeDasharray="6 4" />
    <g fill={foreground} fontSize="15">
      <text x="58" y="30">Relative activity</text><text x="124" y="40">Polarity flips</text><text x="358" y="51">Polarity flips</text>
      <text x="43" y="165">0</text><text x="271" y="165">11</text><text x="499" y="165">22</text><text x="259" y="187">Years</text>
    </g>
  </StaticFigure>;
}

function FlareScale() {
  return <StaticFigure title="GOES flare class and NOAA radio blackout thresholds" caption="The base of each X-ray class is ten times the previous one. The NOAA R scale uses specific points on that physical scale. The S and G scales have separate inputs." viewBox="0 0 560 182">
    <path d="M50 92H523" stroke={blue} strokeWidth="3" />
    {[['A1', '10⁻⁸'], ['B1', '10⁻⁷'], ['C1', '10⁻⁶'], ['M1', '10⁻⁵'], ['X1', '10⁻⁴'], ['X10', '10⁻³']].map(([label, flux], i) => (
      <g key={label} transform={'translate(' + (50 + i * 88) + ' 92)'} fill={foreground} textAnchor="middle" fontSize="15">
        <path d="M0 -5v10" stroke={blue} strokeWidth="2" /><text y="-16">{label}</text><text y="25">{flux}</text>
      </g>
    ))}
    <g fill={amber} fontSize="15" fontWeight="700" textAnchor="middle">
      <text x="313" y="46">R1</text><text x="375" y="46">R2</text><text x="401" y="31">R3</text><text x="490" y="46">R4</text><text x="518" y="31">R5</text>
    </g>
    <text x="280" y="155" fill={foreground} textAnchor="middle" fontSize="16">Peak X-ray irradiance (W/m²)</text>
  </StaticFigure>;
}

function Spiral() {
  const spiral = (phase) => Array.from({ length: 81 }, (_, i) => {
    const radius = 8 + i * 1.22;
    const angle = phase + i * .032;
    return (170 + radius * Math.cos(angle)) + ',' + (110 + radius * Math.sin(angle));
  }).join(' ');
  return <StaticFigure title="The Parker spiral" caption="The wind moves outward, while the Sun rotates beneath it. Successive parcels linked to one field line leave from different longitudes and trace a curved pattern. This plan view is schematic." viewBox="0 0 560 220">
    <circle cx="170" cy="110" r="14" fill={amber} />
    {[0, 2.1, 4.2].map(phase => <polyline key={phase} points={spiral(phase)} fill="none" stroke={blue} strokeWidth="3" strokeDasharray="6 4" />)}
    <path d="M190 110h93l-10-5m10 5-10 5" stroke={teal} fill="none" strokeWidth="2" />
    <g fill={foreground} fontSize="17"><text x="300" y="113">Wind moves outward</text><text x="300" y="148">Dashed lines trace the field</text></g>
  </StaticFigure>;
}

function Magnetosphere() {
  return <StaticFigure title="Solar wind compresses the dayside boundary" caption="Schematic, Sun to the left. The bow shock precedes the magnetosheath. The quiet and compressed boundaries are example models. A compressed dayside boundary inside the geostationary ring can expose a spacecraft near local noon." viewBox="0 0 560 225">
    <path d="M242 17C42 10 48 211 254 208" stroke={foreground} strokeDasharray="2 5" strokeWidth="2" fill="none" />
    <path d="M550 26C376 10 108 5 111 114s250 99 439 79" stroke={blue} strokeWidth="3" fill="none" />
    <path d="M548 50C378 41 162 40 162 114s214 80 386 62" stroke={accent} strokeDasharray="6 4" strokeWidth="3" fill="none" />
    <circle cx="244" cy="114" r="89" fill="none" stroke={teal} strokeDasharray="2 4" strokeWidth="2" />
    <circle cx="244" cy="114" r="13.5" fill={blue} />
    <path d="M8 105h48l-8 -5m8 5-8 5" fill="none" stroke={foreground} strokeWidth="2" />
    <g fill={foreground} fontSize="15">
      <text x="8" y="88">Wind</text><text x="22" y="24">Bow shock</text><text x="53" y="180">Sheath</text>
      <text x="198" y="147">GEO 6.6 R<tspan baselineShift="sub">E</tspan></text>
      <text x="350" y="89">Magnetotail</text><text x="362" y="218">Solid quiet · dashed compressed</text>
    </g>
  </StaticFigure>;
}

function Belts({ motion = false, showShells = false }) {
  function shell(radius) {
    return Array.from({ length: 91 }, (_, i) => {
      const angle = 2 * Math.PI * i / 90;
      const r = radius * Math.cos(angle) ** 2;
      return (177 + r * Math.cos(angle)) + ',' + (110 - r * Math.sin(angle));
    }).join(' ');
  }
  return <StaticFigure title={motion ? 'Gyration, bounce and drift' : showShells ? 'L labels the equatorial crossing' : 'Dipole shells and trapped populations'}
    caption={motion ? 'Particles gyrate locally, bounce between mirror regions and drift around Earth. The bounce follows a field line in this cross-section. Drift moves around the planet in longitude, out of the plane of this figure.' : showShells ? 'Schematic dipole cross-section. The magnetic equator is the dotted horizontal line. Each L digit labels the crossing radius in Earth radii.' : 'Schematic dipole cross-section. Inner-belt protons and outer-belt electrons occupy broad, changing regions separated by a lower-flux slot. A real field and orbit model are needed to locate exposure.'} viewBox="0 0 560 220">
    {[50, 100, 150].map((radius, i) => <polyline key={radius} points={shell(radius)} fill="none" stroke={[amber, teal, blue][i]}
      strokeWidth={i === 1 ? 2 : 3} strokeDasharray={['', '2 4', '6 4'][i]} />)}
    <circle cx="177" cy="110" r="25" fill={plot} stroke={foreground} strokeWidth="2" />
    <path d="M42 110H311" stroke={foreground} strokeDasharray="2 5" />
    {showShells && [2, 4, 6].map(label => <g key={label} fill={foreground}>
      <circle cx={177 + label * 25} cy="110" r="4" />
      <text x={177 + label * 25} y="133" textAnchor="middle" fontSize="15">{label}</text>
    </g>)}
    {motion && <>
      <path d="M263 146q39-35 0-72" fill="none" stroke={accent} strokeWidth="4" />
      <path d="M284 95q-15-14-10 4t12-4q-6 17 1 15t-3-14" fill="none" stroke={amber} strokeWidth="2" />
      <ellipse cx="177" cy="110" rx="108" ry="18" fill="none" stroke={teal} strokeDasharray="3 3" />
    </>}
    <g fill={foreground} fontSize="17">
      {(motion ? ['Small circle · gyration', 'Curved path · bounce', 'Dotted ellipse · drift'] : showShells ? ['Dotted line · magnetic equator', 'Digits mark L-shell crossings', 'Earth radius sets the scale'] : ['Inner proton region', 'Slot between belts', 'Outer electron region']).map((label, i) => <text key={label} x="323" y={66 + i * 42}>{label}</text>)}
    </g>
  </StaticFigure>;
}

function Atmosphere() {
  return <StaticFigure title="Neutral density falls with height and changes with heating" caption="Schematic logarithmic profile. The dashed warm profile falls more slowly with height. The shaded band shows sensitivity to density, with no assigned probability. Atomic oxygen exposure depends on neutral composition, ram direction and time. Ultraviolet exposure and thermal cycling depend on illumination and spacecraft geometry." viewBox="0 0 560 215">
    <path d="M69 24v151h233" fill="none" stroke={foreground} />
    <path d="M112 30L167 30 281 174 220 174Z" fill={accent} fillOpacity=".16" stroke={accent} strokeDasharray="2 4" />
    <path d="M140 30Q207 133 249 174" fill="none" stroke={accent} strokeDasharray="6 4" strokeWidth="3" />
    <path d="M86 30Q114 108 188 174" fill="none" stroke={blue} strokeWidth="3" />
    <g fill={foreground} fontSize="15">
      <text x="28" y="36">800</text><text x="28" y="174">200</text><text x="22" y="115" transform="rotate(-90 22 115)">km</text>
      <text x="78" y="202">Mass density increases →</text><text x="315" y="51">Dashed · warmer model</text>
      <text x="315" y="79">Solid · cooler model</text><text x="315" y="119">Drag · neutral mass density</text>
      <text x="315" y="147">Erosion · atomic oxygen</text><text x="315" y="175">Aging · UV and thermal cycles</text>
    </g>
  </StaticFigure>;
}

function Hazards() {
  const ratings = [
    ['Drag and atomic O', ['●', '●', '○', '○', '◐']],
    ['Trapped protons', ['◐', '◐', '◐', '○', '●']],
    ['Electrons and charging', ['○', '◐', '●', '●', '●']],
    ['Solar / galactic particles', ['◐', '●', '●', '●', '●']],
    ['Debris exposure', ['●', '●', '◐', '◐', '◐']],
    ['Thermal cycling', ['●', '●', '◐', '◐', '◐']],
  ];
  return <StaticFigure title="First questions by orbital regime" caption="Illustrative screening priorities for the course examples. In this figure ● means investigate early, ◐ means check mission details, and ○ means typically lower priority for the stated orbit. The ratings are qualitative and change with trajectory and hardware." viewBox="0 0 560 245">
    <g fill={foreground} fontSize="15">
      {['LEO', 'Polar LEO', 'MEO', 'GEO', 'HEO'].map((label, i) => <text key={label} x={231 + i * 70} y="28" textAnchor="middle">{label}</text>)}
      {ratings.map(([label, row], index) => <g key={label} transform={'translate(0 ' + (49 + index * 28) + ')'}>
        <path d="M15 12h518" stroke="var(--chart-grid, var(--muted))" strokeOpacity=".35" />
        <text x="15" y="4">{label}</text>
        {row.map((rating, i) => <text key={i} x={231 + i * 70} y="4" textAnchor="middle" fill={rating === '●' ? amber : foreground}>{rating}</text>)}
      </g>)}
      <text x="15" y="228">● Investigate early   ◐ Check details   ○ Lower priority</text>
    </g>
  </StaticFigure>;
}

function Mechanism({ kind }) {
  if (kind === 'ionosphere') return <StaticFigure title="The radio path cuts through ionospheric layers" caption="Schematic. The lower D region is important for high-frequency absorption. Free electrons along the entire ray contribute to group delay. The height and density of each region vary." viewBox="0 0 560 204">
    <path d="M28 172Q280 119 532 172" fill="none" stroke={foreground} strokeWidth="3" />
    {['D', 'E', 'F'].map((label, i) => <g key={label}>
      <path d={'M31 ' + (150 - 36 * i) + 'Q280 ' + (91 - 36 * i) + ' 530 ' + (150 - 36 * i)} fill="none" stroke={[amber, teal, blue][i]} strokeWidth="3" strokeDasharray={i === 2 ? '6 4' : '2 3'} />
      <text x="481" y={135 - i * 36} fontSize="17" fill={foreground}>{label} region</text>
    </g>)}
    <path d="M159 150L355 25" stroke={foreground} strokeWidth="3" /><circle cx="159" cy="150" r="6" fill={blue} />
    <text x="371" y="33" fill={foreground} fontSize="17">Radio ray</text>
  </StaticFigure>;
  const debris = kind === 'impact';
  return <StaticFigure title={debris ? 'A Whipple shield spreads a fragment cloud' : 'A particle track crosses a sensitive region'}
    caption={debris ? 'Schematic. The front bumper breaks up a projectile. The space between walls allows the cloud to spread. The rear wall response depends on the tested encounter and geometry.' : 'Schematic. A particle deposits charge along its track. A nearby sensitive circuit region collects part of that charge, which can disturb its stored state.'} viewBox="0 0 560 190">
    <rect x="205" y="32" width={debris ? 8 : 265} height="107" fill={blue} fillOpacity=".18" stroke={blue} strokeWidth="2" />
    <path d="M49 85H207" stroke={amber} strokeWidth="3" />
    {debris ? <>
      <path d="M213 85l237-53v107Z" fill={accent} fillOpacity=".16" stroke={accent} strokeDasharray="6 4" />
      <path d="M450 24v122" stroke={blue} strokeWidth="8" />
    </> : <>
      <path d="M206 84l210 43" stroke={accent} strokeWidth="3" strokeDasharray="6 4" />
      <rect x="310" y="89" width="78" height="43" rx="5" fill="none" stroke={amber} strokeWidth="2" />
    </>}
    <g fill={foreground} fontSize="16" textAnchor="middle">
      <text x="111" y="66">Incoming particle</text><text x="215" y="167">{debris ? 'Bumper' : 'Device material'}</text>
      <text x="448" y="167">{debris ? 'Rear wall' : 'Sensitive region'}</text>
    </g>
  </StaticFigure>;
}

const figures = {
  'solar-structure-and-radiation': <Sun />,
  'sunspots-and-the-solar-cycle': <Cycle />,
  'flares-and-radio-blackouts': <FlareScale />,
  'solar-wind-and-imf': <Spiral />,
  'magnetosphere-introduction': <Magnetosphere />,
  'geomagnetic-dipole-and-l-shells': <Belts showShells />,
  'radiation-belts-and-the-south-atlantic-anomaly': <Belts />,
  'drift-shells-and-trapping': <Belts motion />,
  'upper-atmosphere-introduction': <Atmosphere />,
  'thermosphere-structure-and-scale-height': <Atmosphere />,
  'ionosphere-and-radio-propagation': <Mechanism kind="ionosphere" />,
  'single-event-effects': <Mechanism kind="track" />,
  'impact-protection-and-debris-mitigation': <Mechanism kind="impact" />,
  'environments-across-orbital-regimes': <Hazards />,
};

export default function Illustration({ lesson }) {
  const sequence = sequences[lesson.id];
  return sequence ? <Flow data={sequence} /> : figures[lesson.id] ?? null;
}
