import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const water = 'var(--chart-secondary)';
const warm = 'var(--chart-primary)';
const sky = 'var(--chart-blue)';
const grey = 'var(--muted)';

function Label({ x, y, children, anchor = 'middle', size = 17 }) {
  return <text x={x} y={y} textAnchor={anchor} fontSize={size} fontFamily="var(--font-sans)" fill="var(--text)">{children}</text>;
}

function Box({ x, y, width, height, children, tone = grey }) {
  return <g>
    <rect x={x} y={y} width={width} height={height} rx="8" stroke={tone} strokeWidth="2" fill="var(--surface)" />
    <Label x={x + width / 2} y={y + height / 2 + 5}>{children}</Label>
  </g>;
}

function Arrow({ from, to, tone = grey, dashed = false }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  return <g stroke={tone} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <line x1={x1} y1={y1} x2={x2} y2={y2} strokeDasharray={dashed ? '6 5' : undefined} />
    <path d={`M-8 -5L0 0L-8 5`} transform={`translate(${x2} ${y2}) rotate(${angle * 180 / Math.PI})`} />
  </g>;
}

const figures = {
  'what-crosses-the-boundary': {
    title: 'Water inside and outside the wetland',
    caption: 'The dashed boundary defines what belongs in the water ledger. Rain and creek inflow add water. Water leaving through the outlet or evaporating crosses the same boundary in the other direction.',
    Diagram: function WetlandBoundary() {
      return <>
        <rect x="160" y="57" width="245" height="111" rx="25" stroke={grey} strokeWidth="2" strokeDasharray="7 5" fill="none" />
        <path d="M202 129Q224 115 245 129T288 129T331 129T373 129" stroke={water} strokeWidth="4" fill="none" />
        <Label x={285} y={105}>Stored water</Label>
        <Label x={74} y={100}>Creek inflow</Label>
        <Label x={484} y={100}>Outlet</Label>
        <Label x={227} y={26}>Rain</Label>
        <Label x={365} y={26}>Evaporation</Label>
        <Arrow from={[34, 119]} to={[194, 119]} tone={water} />
        <Arrow from={[380, 119]} to={[523, 119]} tone={water} />
        <Arrow from={[228, 39]} to={[228, 80]} tone={sky} />
        <Arrow from={[364, 80]} to={[364, 39]} tone={sky} dashed />
      </>;
    },
  },
  'follow-the-water': {
    title: 'Alder Creek from ridge to outlet',
    caption: 'Water runs from the ridge and town into Alder Creek and Willow Bend. Infiltrated water can recharge the aquifer and move toward the creek later. The view is a schematic cross-section and distances are illustrative.',
    Diagram: function BasinSection() {
      return <>
        <path d="M25 114L92 44 164 108 235 100 284 129 359 137 447 125 533 134V175H25Z"
          fill="var(--surface)" stroke={grey} strokeWidth="2" />
        <path d="M25 153Q150 132 220 148T389 154T533 153V175H25Z" fill={water} opacity="0.28" />
        <path d="M286 130Q322 142 356 138L414 131" fill="none" stroke={water} strokeWidth="5" />
        <Arrow from={[119, 76]} to={[174, 111]} tone={water} />
        <Arrow from={[207, 93]} to={[207, 140]} tone={sky} dashed />
        <Arrow from={[239, 163]} to={[314, 157]} tone={water} />
        <Arrow from={[417, 131]} to={[518, 134]} tone={water} />
        <Label x={91} y={27}>Divide</Label>
        <Label x={204} y={74}>Infiltration</Label>
        <Label x={352} y={111}>Willow Bend</Label>
        <Label x={489} y={110}>Outlet</Label>
        <Label x={115} y={170}>Aquifer</Label>
      </>;
    },
  },
  'air-pressure-and-energy': {
    title: 'Radiation at two accounting boundaries',
    caption: 'Incoming and reflected shortwave cross the top boundary. Earth and its atmosphere emit longwave to space. Longwave and heat exchange within the Earth system affect its parts. The top-of-atmosphere ledger counts transfers across the top boundary.',
    Diagram: function EnergyBoundary() {
      return <>
        <line x1="22" y1="63" x2="538" y2="63" stroke={grey} strokeWidth="2" strokeDasharray="8 5" />
        <rect x="22" y="130" width="516" height="44" rx="8" fill="var(--surface)" stroke={grey} />
        <Label x={445} y={85}>Atmosphere</Label>
        <Label x={453} y={157}>Surface</Label>
        <Label x={103} y={25}>Incoming</Label>
        <Label x={246} y={25}>Reflected</Label>
        <Label x={403} y={25}>Emitted</Label>
        <Arrow from={[104, 34]} to={[104, 147]} tone={sky} />
        <Arrow from={[161, 142]} to={[245, 35]} tone={sky} dashed />
        <Arrow from={[337, 115]} to={[401, 35]} tone={warm} />
        <Arrow from={[296, 147]} to={[296, 94]} tone={warm} />
        <Arrow from={[350, 102]} to={[350, 149]} tone={warm} />
      </>;
    },
  },
  'ecosystem-cycles': {
    title: 'Food transfers in the Willow Bend web',
    caption: 'Arrows point from food to consumer. Algae feed grazing larvae and snails. Larvae and snails each feed fish. Waste and dead biomass can supply decomposers. Matter can cycle through the ecosystem and energy is ultimately lost as heat.',
    Diagram: function FoodWeb() {
      return <>
        <Box x={23} y={72} width={112} height={40} tone={water}>Algae</Box>
        <Box x={219} y={20} width={114} height={40}>Larvae</Box>
        <Box x={219} y={115} width={114} height={40}>Snails</Box>
        <Box x={428} y={44} width={103} height={40} tone={sky}>Fish</Box>
        <Box x={371} y={126} width={160} height={44} tone={warm}>Decomposers</Box>
        <Arrow from={[135, 82]} to={[219, 47]} tone={water} />
        <Arrow from={[135, 102]} to={[219, 131]} tone={water} />
        <Arrow from={[333, 39]} to={[428, 57]} tone={sky} />
        <Arrow from={[333, 125]} to={[428, 76]} tone={sky} />
        <Arrow from={[473, 85]} to={[473, 126]} tone={warm} dashed />
        <Arrow from={[333, 143]} to={[371, 143]} tone={warm} dashed />
      </>;
    },
  },
  'where-did-the-load-go': {
    title: 'One load, several environmental stores',
    caption: 'Field soil can enter water through runoff or leave as dust. In the wetland, settling carries material from water to sediment. Resuspension moves it in the opposite direction. The creek also transports some material beyond the study area.',
    Diagram: function TransportCompartments() {
      return <>
        <Box x={24} y={74} width={108} height={45}>Field soil</Box>
        <Box x={213} y={15} width={135} height={38} tone={sky}>Airborne dust</Box>
        <Box x={213} y={74} width={135} height={45} tone={water}>Creek water</Box>
        <Box x={213} y={147} width={135} height={37}>Wetland bed</Box>
        <Box x={433} y={74} width={103} height={45} tone={water}>Outlet</Box>
        <Arrow from={[132, 91]} to={[213, 91]} tone={water} />
        <Arrow from={[132, 77]} to={[213, 43]} tone={sky} />
        <Arrow from={[281, 53]} to={[281, 74]} tone={sky} dashed />
        <Arrow from={[241, 119]} to={[241, 147]} tone={warm} />
        <Arrow from={[317, 147]} to={[317, 119]} tone={warm} dashed />
        <Arrow from={[348, 91]} to={[433, 91]} tone={water} />
      </>;
    },
  },
  'grids-and-coordinates-bridge': {
    title: 'Two rasters on one measurement grid',
    caption: 'Each cell on this synthetic local metre grid is 100 m by 100 m. If the second layer has the same origin and spacing, corresponding cells represent the same place. A dashed cell has missing data and can be excluded from the valid-area denominator.',
    Diagram: function OverlayGrid() {
      return <>
        <Label x={154} y={31}>Land cover</Label>
        <Label x={414} y={31}>Observation mask</Label>
        <rect x="84" y="44" width="140" height="112" stroke={grey} strokeWidth="2" fill="var(--surface)" />
        <rect x="344" y="44" width="140" height="112" stroke={grey} strokeWidth="2" fill="var(--surface)" />
        <rect x="84" y="44" width="70" height="112" fill={water} opacity="0.28" />
        <rect x="414" y="100" width="70" height="56" stroke={warm} strokeWidth="2" strokeDasharray="6 5" fill="var(--plot)" />
        <path d="M84 100H224M154 44V156M344 100H484M414 44V156" stroke={grey} fill="none" strokeWidth="2" />
        <Arrow from={[241, 100]} to={[326, 100]} tone={sky} />
        <Label x={117} y={144} size={14}>Habitat</Label>
        <Label x={449} y={134} size={14}>Missing</Label>
        <Label x={154} y={177} size={14}>Common projected origin and spacing</Label>
      </>;
    },
  },
  'compare-interventions': {
    title: 'Intervention sites in the Alder Creek case',
    caption: 'Upland retention reduces event runoff from the town. Detention sits downstream on the way to the gauge and changes release timing. Habitat interventions improve a route across Willow Bend without necessarily changing flood performance. The drawing is schematic.',
    Diagram: function InterventionSites() {
      return <>
        <path d="M23 123Q88 109 146 124T274 124T412 126T537 120" stroke={water} strokeWidth="6" fill="none" />
        <path d="M361 145Q407 181 448 145" stroke={sky} strokeWidth="2" strokeDasharray="6 5" fill="none" />
        <Box x={30} y={22} width={150} height={38}>Soil restoration</Box>
        <Box x={200} y={40} width={155} height={38}>Detention outlet</Box>
        <Box x={404} y={62} width={118} height={38}>Outlet gauge</Box>
        <Arrow from={[109, 60]} to={[109, 116]} tone={water} />
        <Arrow from={[280, 78]} to={[280, 120]} tone={water} />
        <Arrow from={[470, 100]} to={[470, 119]} tone={water} />
        <Label x={405} y={183}>Habitat link</Label>
      </>;
    },
  },
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  const { title, caption, Diagram } = figure;
  return <StaticFigure title={title} caption={caption}><Diagram /></StaticFigure>;
}
