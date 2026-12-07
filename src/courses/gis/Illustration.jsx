import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { color } from '../../components/lab/PlotKit.jsx';

function Label({ x, y, children }) {
  return <text x={x} y={y} fill="var(--text)" fontSize="15" textAnchor="middle">{children}</text>;
}

function Box({ x, y, width, children }) {
  return <g>
    <rect x={x} y={y} width={width} height="37" rx="5" fill="var(--surface-muted)" stroke="var(--muted)" />
    <Label x={x + width / 2} y={y + 24}>{children}</Label>
  </g>;
}

const figures = {
  'gis-how-we-measure-from-a-distance': {
    title: 'Passive and active sensing',
    caption: 'The passive instrument receives natural light reflected from the surface. The active instrument sends a pulse and records the returned signal.',
    body: <>
      <Box x={27} y={16} width={146}>Sunlight source</Box>
      <Box x={183} y={16} width={137}>Passive sensor</Box>
      <Box x={368} y={16} width={143}>Active sensor</Box>
      <path d="M28 177h484" stroke="var(--muted)" strokeWidth="3" />
      <path d="M105 55l37 92m-13-11 13 11 1-17" fill="none" stroke={color.amber} strokeWidth="3" />
      <path d="M148 146l75-89m-3 16 3-16-15 6" fill="none" stroke={color.teal} strokeWidth="3" />
      <path d="M404 55l-27 90m-3-16 3 16 11-11" fill="none" stroke={color.blue} strokeWidth="3" />
      <path d="M409 146l42-89m0 16v-16l-13 8" fill="none" stroke={color.teal} strokeWidth="3" strokeDasharray="6 4" />
      <Label x={87} y={122}>Incoming</Label><Label x={222} y={122}>Reflected</Label>
      <Label x={348} y={122}>Sent</Label><Label x={482} y={122}>Return</Label>
      <Label x={270} y={197}>Land surface</Label>
    </>,
  },
  'gis-fundamentals-spatial-thinking': {
    title: 'One area, three spatial representations',
    caption: 'The point layer identifies three gauges. The boundary layer assigns area to the basin. The gridded layer represents a continuous elevation surface sampled at regular spacing.',
    body: <>
      <g fill="none" stroke="var(--muted)">
        <path d="M35 79l89-30 83 42-91 31z M35 116l89-30 83 42-91 31z M35 153l89-30 83 42-91 31z" />
        <path d="M56 146l82 42 M79 138l81 42 M102 130l81 42 M55 164l89-31 M76 174l89-31 M96 184l89-31" />
      </g>
      <path d="M63 118l27-14 38 5 40 19-48 19-25-16z" fill="none" stroke={color.teal} strokeWidth="3" />
      <g fill={color.amber}><circle cx="110" cy="68" r="5" /><circle cx="145" cy="86" r="5" /><circle cx="91" cy="92" r="5" /></g>
      <g stroke="var(--muted)" strokeDasharray="4 3"><path d="M210 87h99 M210 125h99 M210 164h99" /></g>
      <Label x={400} y={92}>Gauge locations</Label><Label x={402} y={130}>Watershed boundary</Label><Label x={400} y={169}>Elevation grid</Label>
    </>,
  },
  'gis-earth-models-datums-crs': {
    title: 'Reference surfaces and signed heights',
    caption: 'At the vertical line the geoid lies below the ellipsoid, so undulation N is negative. Height H above the geoid exceeds height h above the ellipsoid at this station.',
    body: <>
      <path d="M25 99l70-30 40 18 54-44 80 33 98-9 83 29 85-7" fill="none" stroke="var(--text)" strokeWidth="2" />
      <path d="M25 149q260-40 510 0" fill="none" stroke={color.blue} strokeWidth="2" />
      <path d="M25 167q130-38 255-11t255 0" fill="none" stroke={color.teal} strokeDasharray="5 3" strokeWidth="2" />
      <path d="M269 76v79 M261 76h16 M261 130h16 M261 155h16" stroke={color.amber} strokeWidth="2" />
      <Label x={342} y={104}>h above ellipsoid</Label><Label x={130} y={113}>H above geoid</Label>
      <Label x={450} y={124}>Ellipsoid</Label><Label x={455} y={184}>Geoid</Label>
      <Label x={334} y={150}>N &lt; 0</Label>
    </>,
  },
  'gis-vector-raster-topology': {
    title: 'Two common geometry checks',
    caption: 'At left the ring self-intersects at the marked point. At right the upper-left pixel corner and the centre of that first pixel are marked separately. Rows increase downward.',
    body: <>
      <path d="M45 54l143 108H45L188 54z" fill="none" stroke={color.teal} strokeWidth="3" />
      <circle cx="116.5" cy="108" r="7" fill={color.amber} />
      <Label x={116} y={32}>Self-intersecting ring</Label>
      <path d="M319 53h153v105H319z M370 53v105 M421 53v105 M319 88h153 M319 123h153" fill="none" stroke="var(--muted)" />
      <circle cx="319" cy="53" r="5" fill={color.blue} />
      <circle cx="344.5" cy="70.5" r="5" fill={color.amber} />
      <Label x={323} y={34}>Corner (0, 0)</Label>
      <Label x={402} y={181}>First centre (0.5, 0.5)</Label>
    </>,
  },
  'gis-spatial-indexing-queries': {
    title: 'Bounding-box acceptance followed by exact rejection',
    caption: 'The sensor lies within the dashed bounding rectangle and within a hole of the watershed. The box test accepts it as a candidate and the exact covers test rejects it.',
    body: <>
      <rect x="68" y="34" width="206" height="144" fill="none" stroke="var(--muted)" strokeDasharray="6 4" />
      <path d="M68 149l56-115 93 17 57 70-37 57-169-29z M139 99l39-20 38 38-44 25z"
        fill={color.teal} fillOpacity=".20" fillRule="evenodd" stroke={color.teal} strokeWidth="2" />
      <circle cx="177" cy="112" r="6" fill={color.amber} /><path d="M184 112h147" stroke={color.amber} strokeDasharray="4 3" />
      <Label x={427} y={90}>Candidate inside box</Label><Label x={428} y={135}>Point lies in a hole</Label>
    </>,
  },
  'gis-tiling-interpolation': {
    title: 'Pyramid tiles and estimated samples',
    caption: 'At left an XYZ parent splits into four child tiles and the highlighted southeast child has index offsets (1,1). At right nearby rain gauges contribute to an unsampled prediction location with distance-dependent weights.',
    body: <>
      <rect x="83" y="27" width="53" height="45" fill="none" stroke={color.teal} strokeWidth="2" />
      <path d="M85 72l-32 35m82-35 34 35" stroke="var(--muted)" />
      <path d="M51 106h120v75H51z M111 106v75 M51 144h120" stroke={color.teal} fill="none" />
      <rect x="112" y="145" width="58" height="35" fill={color.teal} opacity=".35" />
      <Label x={111} y={54}>Parent</Label><Label x={140} y={169}>+1,+1</Label>
      <path d="M371 108L303 77  M371 108l146-59 M371 108l81 52" stroke="var(--muted)" strokeDasharray="5 3" />
      <g fill={color.teal}><circle cx="303" cy="77" r="7" /><circle cx="517" cy="49" r="7" /><circle cx="452" cy="160" r="7" /></g>
      <path d="M371 100l8 8-8 8-8-8z" fill={color.amber} />
      <Label x={394} y={82}>Estimate</Label><Label x={441} y={35}>Gauges</Label>
    </>,
  },
  'gis-remote-sensing-physics': {
    title: 'Signal paths to an Earth-observing sensor',
    caption: 'Passive reflected light follows a Sun-to-surface-to-sensor path. Thermal emission originates at the surface. Active instruments illuminate the surface and receive backscatter. Every path crosses the atmosphere.',
    body: <>
      <Box x={38} y={18} width={90}>Sun</Box><Box x={392} y={18} width={130}>Sensor</Box>
      <rect x="28" y="62" width="504" height="66" fill={color.blue} opacity=".15" />
      <Label x={266} y={82}>Atmosphere</Label>
      <path d="M78 57l99 95 248-95" fill="none" stroke={color.amber} strokeWidth="3" />
      <path d="M274 152L448 57" fill="none" stroke={color.teal} strokeDasharray="6 3" strokeWidth="3" />
      <path d="M468 57l-88 95 106-95" fill="none" stroke={color.blue} strokeWidth="3" />
      <path d="M28 153h504" stroke="var(--muted)" />
      <Label x={164} y={179}>Reflected</Label><Label x={269} y={179}>Emitted</Label><Label x={407} y={179}>Active return</Label>
    </>,
  },
  'gis-classification-change-detection': {
    title: 'Read the matrix by reference and map label',
    caption: 'In an equal-probability sample, 30 correct forest points divided by 50 reference forest points gives 60% producer’s accuracy. Dividing 30 by 40 map-labelled forest points gives 75% user’s accuracy.',
    body: <>
      <Label x={369} y={29}>Map label</Label><Label x={296} y={58}>Forest</Label><Label x={445} y={58}>Other</Label>
      <Label x={92} y={76}>Reference label</Label><Label x={157} y={107}>Forest</Label><Label x={157} y={154}>Other</Label>
      <path d="M223 73h293v99H223z M370 73v99 M223 122h293" fill="none" stroke="var(--muted)" />
      <rect x="224" y="74" width="145" height="47" fill={color.teal} opacity=".28" />
      <Label x={295} y={105}>30</Label><Label x={445} y={105}>20</Label>
      <Label x={295} y={155}>10</Label><Label x={445} y={155}>40</Label>
    </>,
  },
  'gis-photogrammetry-3d': {
    title: 'Intersecting camera rays constrain scene depth',
    caption: 'A feature appears at different image positions in the left and right camera. After estimating camera poses, the viewing rays intersect near the reconstructed point. Orthoprojection uses the calibrated model and an elevation surface.',
    body: <>
      <path d="M118 57h95m134 0h95 M164 50l116 105L395 50" fill="none" stroke={color.teal} strokeWidth="2" />
      <path d="M56 163l153-8 71-12 116 19 108-8" fill="none" stroke="var(--muted)" />
      <g fill={color.amber}><circle cx="164" cy="50" r="5" /><circle cx="395" cy="50" r="5" /><circle cx="280" cy="155" r="6" /></g>
      <Label x={164} y={31}>Left camera</Label><Label x={395} y={31}>Right camera</Label>
      <Label x={280} y={181}>Reconstructed point</Label>
    </>,
  },
  'gis-uncertainty-data-quality': {
    title: 'Directional error and changing reporting boundaries',
    caption: 'At left, oriented residuals stretch the covariance ellipse. At right the same cell values can be paired horizontally to give region means 2 and 8, or vertically to give 5 and 5.',
    body: <>
      <path d="M40 101h211 M144 38v126" stroke="var(--muted)" />
      <ellipse cx="144" cy="101" rx="86" ry="28" transform="rotate(-30 144 101)" fill="none" stroke={color.teal} strokeWidth="2" />
      <g fill={color.amber}><circle cx="90" cy="130" r="4" /><circle cx="112" cy="109" r="4" /><circle cx="152" cy="106" r="4" /><circle cx="198" cy="71" r="4" /></g>
      <Label x={142} y={186}>Residuals</Label>
      <path d="M341 43h156v117H341z" fill="none" stroke="var(--muted)" />
      <path d="M419 43v117" stroke={color.amber} strokeWidth="3" strokeDasharray="5 3" />
      <path d="M341 101h156" stroke={color.teal} strokeWidth="3" />
      <Label x={380} y={79}>2</Label><Label x={463} y={79}>2</Label>
      <Label x={380} y={137}>8</Label><Label x={463} y={137}>8</Label>
      <Label x={417} y={186}>Alternative zone cuts</Label>
    </>,
  },
  'gis-databases-formats-ogc': {
    title: 'Byte-range access to a tiled raster',
    caption: 'A COG client reads enough metadata to locate the required overview and blocks, then requests those byte intervals. The selected block can be decoded without downloading unrelated image tiles.',
    body: <>
      <Box x={35} y={29} width={123}>Raster client</Box><Box x={390} y={29} width={136}>Object server</Box>
      <path d="M160 42h226l-8-5m8 5-8 5 M387 76H160l8-5m-8 5 8 5" fill="none" stroke={color.teal} strokeWidth="2" />
      <Label x={272} y={32}>Range request</Label><Label x={273} y={98}>206 Partial Content</Label>
      <Box x={35} y={121} width={123}>Tile offsets</Box><Box x={171} y={121} width={113}>Overview</Box>
      <Box x={294} y={121} width={109}>Tile block A</Box><Box x={413} y={121} width={113}>Tile block B</Box>
      <path d="M171 167h114" stroke={color.amber} strokeWidth="4" />
    </>,
  },
  'gis-web-3d-architecture': {
    title: 'Terrain, models and features reach one scene',
    caption: 'Terrain and 3D Tiles are refined by viewpoint. Display imagery can come from a service that reads COG blocks. Detailed sensor attributes come from the feature API using object IDs.',
    body: <>
      <Box x={34} y={16} width={157}>Terrain tiles</Box><Box x={34} y={62} width={157}>3D Tiles</Box>
      <Box x={34} y={108} width={157}>Imagery service</Box><Box x={34} y={154} width={157}>Feature API</Box>
      <path d="M192 34l177 66m-177-20 177 20m-177 26 177-26m-177 72 177-72" stroke={color.teal} fill="none" strokeWidth="2" />
      <Box x={370} y={81} width={158}>Globe viewer</Box>
    </>,
  },
  'gis-scientific-civilian-apps': {
    title: 'Evidence enters an inspection decision',
    caption: 'Reflectance and terrain supply independent evidence layers. Field checks test their quality and interpretation. Coverage and uncertainty accompany the resulting inspection queue.',
    body: <>
      <Box x={30} y={25} width={143}>Reflectance</Box><Box x={30} y={78} width={143}>Terrain</Box><Box x={30} y={132} width={143}>Field observations</Box>
      <path d="M175 43l55 51m-55 2h55m-55 55 55-52" stroke={color.teal} fill="none" strokeWidth="2" />
      <Box x={232} y={78} width={124}>QA and overlay</Box><Box x={396} y={78} width={145}>Inspection queue</Box>
      <path d="M356 96h39" stroke={color.amber} strokeWidth="3" />
      <Label x={371} y={147}>Report dates, coverage and uncertainty</Label>
    </>,
  },
};

export default function Illustration({ lesson }) {
  const lessonId = lesson.id === 'gis-what-a-geographic-information-system-does'
    ? 'gis-fundamentals-spatial-thinking' : lesson.id;
  const figure = figures[lessonId];
  return figure && <StaticFigure title={figure.title} caption={figure.caption} viewBox="0 0 560 202">{figure.body}</StaticFigure>;
}
