import React, { useId } from 'react';
import { AngleArc, Arrow, Dimension, EarthGlyph, HaloLabel, svgColors } from '../../components/lab/FigureKit.jsx';
import StaticFigure from '../../components/StaticFigure.jsx';

function Gravity() {
  // Earth centre at (162, 154), orbit radius 92, spacecraft at +38 deg CCW from +x.
  const cx = 162;
  const cy = 154;
  const sx = 234.5;
  const sy = 97.4;

  return (
    <StaticFigure fitPhone
      title="Free fall in an inertial frame"
      caption="View along the fixed inertial +z axis towards Earth. The curved arrow shows Earth’s surface rotating inside the fixed x–y axes. Position is measured from the centre, velocity is tangent, and acceleration points inward. Vector lengths use separate scales."
      viewBox="0 0 450 250"
    >
      {/* Out-of-plane +z indicator */}
      <circle cx="28" cy="26" r="7" fill="none" stroke={svgColors.muted} strokeWidth="1.4" />
      <circle cx="28" cy="26" r="2.2" fill={svgColors.muted} />
      <HaloLabel x={41} y={30} anchor="start" size={14.2} mono fill={svgColors.muted}>
        +z (out)
      </HaloLabel>

      {/* Fixed inertial x-y axes */}
      <Arrow x1={cx} y1={cy} x2={412} y2={cy} color={svgColors.axis} width={1.4} head={6.5} />
      <Arrow x1={cx} y1={cy} x2={cx} y2={20} color={svgColors.axis} width={1.4} head={6.5} />
      <HaloLabel x={420} y={158} anchor="start" size={14.2} mono fill={svgColors.ink}>+x</HaloLabel>
      <HaloLabel x={150} y={26} anchor="end" size={14.2} mono fill={svgColors.ink}>+y</HaloLabel>

      {/* Circular orbit path */}
      <circle cx={cx} cy={cy} r="92" fill="none" stroke={svgColors.muted} strokeWidth="1.6" strokeDasharray="5 4" />

      {/* Earth with surface spin arrow (CCW eastward) */}
      <EarthGlyph cx={cx} cy={cy} r={40} label="" />
      <HaloLabel x={cx} y={cy + 29} size={14.2} weight={650} fill={svgColors.ink} halo={svgColors.surfaceMuted}>Earth</HaloLabel>
      <path d="M 115 166 A 48 48 0 0 0 137 195" fill="none" stroke={svgColors.secondary} strokeWidth="2.1" strokeLinecap="round" />
      <polygon points="141,197 132,197 137,189" fill={svgColors.secondary} />
      <HaloLabel x={18} y={218} anchor="start" size={14.2} fill={svgColors.secondary}>
        Earth spin
      </HaloLabel>
      <line x1="84" y1="212" x2="122" y2="188" stroke={svgColors.secondary} strokeWidth="1" strokeDasharray="2 2" opacity="0.7" />

      {/* Position vector r (slightly lower-right of radial line) */}
      <Arrow x1={cx + 3} y1={cy + 3.5} x2={sx + 2.5} y2={sy + 3.5} color={svgColors.muted} width={2} head={7} />
      <line x1="210" y1="125" x2="260" y2="134" stroke={svgColors.muted} strokeWidth="1" strokeDasharray="2 2" opacity="0.75" />
      <HaloLabel x={265} y={138} anchor="start" size={14.2} fill={svgColors.muted}>
        Position from centre (r)
      </HaloLabel>

      {/* Inward gravitational acceleration a_g (slightly upper-left of radial line) */}
      <Arrow x1={sx - 2.5} y1={sy - 3.5} x2={196} y2={122} color={svgColors.warning} width={2.4} head={7.5} />
      <line x1="219" y1="104" x2="260" y2="108" stroke={svgColors.warning} strokeWidth="1" strokeDasharray="2 2" opacity="0.8" />
      <HaloLabel x={265} y={112} anchor="start" size={14.2} fill={svgColors.warning}>
        Inward acceleration (a<tspan dy="3" fontSize="9.5">g</tspan><tspan dy="-3">)</tspan>
      </HaloLabel>

      {/* Tangent velocity vector v */}
      <Arrow x1={sx} y1={sy} x2={194} y2={45} color={svgColors.primary} width={2.5} head={8} />
      <HaloLabel x={206} y={44} anchor="start" size={14.2} fill={svgColors.primary}>
        Velocity (v)
      </HaloLabel>

      {/* Spacecraft */}
      <circle cx={sx} cy={sy} r="5.2" fill={svgColors.primary} stroke={svgColors.plot} strokeWidth="1.8" />
      <HaloLabel x={250} y={84} anchor="start" size={14.2} fill={svgColors.ink}>
        Spacecraft
      </HaloLabel>
    </StaticFigure>
  );
}

function Anomalies() {
  const cx = 176;
  const cy = 128;
  const rx = 94;
  const ry = 62;
  const fx = 246.6;
  const px = 217.2;
  const auxY = 43.5;
  const scY = 72.3;

  return (
    <StaticFigure fitPhone
      title="True anomaly and eccentric anomaly"
      caption="The spacecraft and the auxiliary point share an x coordinate. True anomaly is measured from the focus and eccentric anomaly from the centre of the auxiliary circle."
      viewBox="0 0 450 246"
    >
      {/* Auxiliary circle */}
      <circle cx={cx} cy={cy} r={rx} fill="none" stroke={svgColors.muted} strokeWidth="1.7" strokeDasharray="5 4" />

      {/* Shaded Kepler sweep sector from periapsis to spacecraft */}
      <path
        d={`M ${fx} ${cy} L ${cx + rx} ${cy} A ${rx} ${ry} 0 0 0 ${px} ${scY} Z`}
        fill={svgColors.primary}
        fillOpacity="0.14"
      />

      {/* Orbit ellipse */}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={svgColors.primary} strokeWidth="2.5" />

      {/* Major axis & vertical projection line */}
      <line x1={cx - rx - 8} y1={cy} x2={cx + rx + 12} y2={cy} stroke={svgColors.axis} strokeWidth="1.2" strokeDasharray="4 3" />
      <line x1={px} y1={auxY} x2={px} y2={cy} stroke={svgColors.muted} strokeWidth="1.3" strokeDasharray="3 3" />
      <path d={`M ${px - 7} ${cy} V ${cy - 7} H ${px}`} fill="none" stroke={svgColors.muted} strokeWidth="1.1" />

      {/* Radii from centre and focus */}
      <line x1={cx} y1={cy} x2={px} y2={auxY} stroke={svgColors.secondary} strokeWidth="2" />
      <line x1={fx} y1={cy} x2={px} y2={scY} stroke={svgColors.primary} strokeWidth="2" />

      {/* Angle arcs */}
      <AngleArc cx={cx} cy={cy} r={28} startDeg={-64} endDeg={0} color={svgColors.secondary} label="E" labelRadius={40} size={14.2} />
      <AngleArc cx={fx} cy={cy} r={19} startDeg={-118} endDeg={0} color={svgColors.warning} label="ν" labelRadius={30} size={14.2} />

      {/* Focus Earth & key points */}
      <EarthGlyph cx={fx} cy={cy} r={9} label="" />
      <circle cx={cx} cy={cy} r="3.5" fill={svgColors.muted} />
      <circle cx={px} cy={auxY} r="4.5" fill={svgColors.secondary} stroke={svgColors.plot} strokeWidth="1.5" />
      <circle cx={px} cy={scY} r="4.8" fill={svgColors.primary} stroke={svgColors.plot} strokeWidth="1.6" />
      <circle cx={cx + rx} cy={cy} r="3.5" fill={svgColors.primary} />

      {/* Labels */}
      <HaloLabel x={232} y={42} anchor="start" size={14.2} fill={svgColors.secondary}>Auxiliary point</HaloLabel>
      <HaloLabel x={232} y={74} anchor="start" size={14.2} fill={svgColors.primary}>Spacecraft</HaloLabel>
      <HaloLabel x={286} y={102} anchor="start" size={14.2} fill={svgColors.primary}>Swept sector</HaloLabel>
      <HaloLabel x={282} y={132} anchor="start" size={14.2} fill={svgColors.muted}>Periapsis</HaloLabel>
      <line x1={fx + 6} y1={cy + 8} x2="282" y2="166" stroke={svgColors.muted} strokeWidth="1" strokeDasharray="2 2" />
      <HaloLabel x={286} y={172} anchor="start" size={14.2} fill={svgColors.ink}>Focus (Earth)</HaloLabel>
      <HaloLabel x={cx - 8} y={154} anchor="middle" size={14.2} fill={svgColors.muted}>Centre</HaloLabel>
    </StaticFigure>
  );
}

function Frames() {
  const cx = 172;
  const cy = 148;

  return (
    <StaticFigure fitPhone
      title="Inertial and Earth-fixed coordinates"
      caption="Viewed along the north pole, fixed axes rotate east relative to inertial axes. Components of the same vector are obtained with the opposite signed rotation."
      viewBox="0 0 450 240"
    >
      {/* Out-of-plane north pole marker */}
      <circle cx="28" cy="24" r="7" fill="none" stroke={svgColors.muted} strokeWidth="1.4" />
      <circle cx="28" cy="24" r="2.2" fill={svgColors.muted} />
      <HaloLabel x={41} y={28} anchor="start" size={14.2} mono fill={svgColors.muted}>
        +z (North pole)
      </HaloLabel>

      {/* Earth */}
      <EarthGlyph cx={cx} cy={cy} r={52} label="" />
      <HaloLabel x={cx} y={cy + 34} size={14.2} weight={650} fill={svgColors.ink} halo={svgColors.surfaceMuted}>Earth</HaloLabel>

      {/* Earth spin rate arrow */}
      <path d="M 112 166 A 62 62 0 0 0 138 202" fill="none" stroke={svgColors.secondary} strokeWidth="2.1" strokeLinecap="round" />
      <polygon points="142,204 132,204 137,196" fill={svgColors.secondary} />
      <HaloLabel x={102} y={206} anchor="end" size={14.2} mono fill={svgColors.secondary}>
        ω⊕
      </HaloLabel>

      {/* Inertial axes */}
      <Arrow x1={cx} y1={cy} x2={334} y2={cy} color={svgColors.primary} width={2.3} head={7.5} />
      <Arrow x1={cx} y1={cy} x2={cx} y2={22} color={svgColors.primary} width={2.3} head={7.5} />

      {/* Earth-fixed axes rotated CCW by 24 deg */}
      <Arrow x1={cx} y1={cy} x2={316} y2={84} color={svgColors.secondary} width={2.3} head={7.5} />
      <Arrow x1={cx} y1={cy} x2={114} y2={52} color={svgColors.secondary} width={2.3} head={7.5} />

      {/* Rotation angle theta */}
      <AngleArc cx={cx} cy={cy} r={78} startDeg={-24} endDeg={0} color={svgColors.warning} label="θ = ω⊕t" labelRadius={112} size={14.2} />

      {/* Labels */}
      <HaloLabel x={342} y={152} anchor="start" size={14.2} fill={svgColors.primary}>Inertial x</HaloLabel>
      <HaloLabel x={184} y={28} anchor="start" size={14.2} fill={svgColors.primary}>Inertial y</HaloLabel>
      <HaloLabel x={324} y={86} anchor="start" size={14.2} fill={svgColors.secondary}>Fixed x</HaloLabel>
      <HaloLabel x={106} y={56} anchor="end" size={14.2} fill={svgColors.secondary}>Fixed y</HaloLabel>
    </StaticFigure>
  );
}

function Transfer() {
  const cx = 216;
  const cy = 128;
  const r1 = 48;
  const r2 = 96;
  const depX = cx - r1; // 168
  const arrX = cx + r2; // 312

  return (
    <StaticFigure fitPhone
      title="Two tangential burns on a Hohmann transfer"
      caption="The outward transfer begins at the near apsis and ends at the far apsis. Both burns add velocity in the direction of motion. Geometry is exaggerated."
      viewBox="0 0 450 250"
    >
      {/* Target outer orbit & initial inner orbit */}
      <circle cx={cx} cy={cy} r={r2} fill="none" stroke={svgColors.secondary} strokeWidth="2" />
      <circle cx={cx} cy={cy} r={r1} fill="none" stroke={svgColors.muted} strokeWidth="1.8" strokeDasharray="5 4" />

      {/* Radius guides r1 and r2 */}
      <line x1={cx} y1={cy} x2={cx - r1 * 0.707} y2={cy + r1 * 0.707} stroke={svgColors.muted} strokeWidth="1.2" strokeDasharray="3 3" />
      <line x1={cx} y1={cy} x2={arrX} y2={cy} stroke={svgColors.secondary} strokeWidth="1.2" strokeDasharray="3 3" opacity="0.8" />
      <HaloLabel x={206} y={167} anchor="middle" size={14.2} mono fill={svgColors.muted}>r₁</HaloLabel>
      <HaloLabel x={286} y={121} anchor="middle" size={14.2} mono fill={svgColors.secondary}>r₂</HaloLabel>

      {/* Unused lower half of transfer ellipse */}
      <path d={`M ${arrX} ${cy} A 72 67.9 0 0 1 ${depX} ${cy}`} fill="none" stroke={svgColors.primary} strokeWidth="1.6" strokeDasharray="4 4" opacity="0.45" />

      {/* Active upper Hohmann transfer coast */}
      <path d={`M ${depX} ${cy} A 72 67.9 0 0 1 ${arrX} ${cy}`} fill="none" stroke={svgColors.primary} strokeWidth="3" strokeLinecap="round" />
      <polygon points="247,60 237,55 237,65" fill={svgColors.primary} />

      {/* Earth */}
      <EarthGlyph cx={cx} cy={cy} r={21} label="Earth" labelSize={14.2} />

      {/* Tangential burn arrows */}
      <Arrow x1={depX} y1={cy} x2={depX} y2={82} color={svgColors.warning} width={2.5} head={7.5} />
      <Arrow x1={arrX} y1={cy} x2={arrX} y2={174} color={svgColors.warning} width={2.5} head={7.5} />

      {/* Burn points */}
      <circle cx={depX} cy={cy} r="5" fill={svgColors.primary} stroke={svgColors.plot} strokeWidth="1.6" />
      <circle cx={arrX} cy={cy} r="5" fill={svgColors.primary} stroke={svgColors.plot} strokeWidth="1.6" />

      {/* Clean labels clear of both rings */}
      <line x1="112" y1="128" x2="160" y2="128" stroke={svgColors.muted} strokeWidth="1" strokeDasharray="2 2" opacity="0.75" />
      <HaloLabel x={106} y={132} anchor="end" size={14.2} fill={svgColors.ink}>Departure</HaloLabel>
      <HaloLabel x={158} y={92} anchor="end" size={14.2} mono fill={svgColors.warning}>Δv₁</HaloLabel>

      <HaloLabel x={326} y={126} anchor="start" size={14.2} fill={svgColors.ink}>Arrival</HaloLabel>
      <HaloLabel x={326} y={164} anchor="start" size={14.2} mono fill={svgColors.warning}>Δv₂</HaloLabel>

      <line x1="316" y1="30" x2="274" y2="66" stroke={svgColors.primary} strokeWidth="1" strokeDasharray="2 2" opacity="0.8" />
      <HaloLabel x={322} y={32} anchor="start" size={14.2} fill={svgColors.primary}>Transfer coast</HaloLabel>

      <line x1="316" y1="218" x2="282" y2="184" stroke={svgColors.muted} strokeWidth="1" strokeDasharray="2 2" opacity="0.75" />
      <HaloLabel x={322} y={222} anchor="start" size={14.2} fill={svgColors.muted}>Unused half</HaloLabel>
    </StaticFigure>
  );
}

function Spacecraft() {
  return (
    <StaticFigure fitPhone
      title="Observation, storage and delivery"
      caption="The payload generates data. Onboard avionics buffer it until the link can carry it to a ground station. Shared bus services keep each step within limits."
      viewBox="0 0 450 218"
    >
      {/* Space segment enclosure */}
      <rect x="14" y="14" width="310" height="190" rx="10" fill="none" stroke={svgColors.axis} strokeWidth="1.2" strokeDasharray="4 4" />
      <HaloLabel x={24} y={28} anchor="start" size={14.2} mono weight={600} fill={svgColors.muted}>
        SPACE SEGMENT
      </HaloLabel>
      <HaloLabel x={392} y={28} anchor="middle" size={14.2} mono weight={600} fill={svgColors.muted}>
        GROUND
      </HaloLabel>

      {/* Primary data-flow blocks */}
      <g fill={svgColors.surfaceMuted} stroke={svgColors.line} strokeWidth="1.6">
        <rect x="24" y="50" width="80" height="46" rx="6" />
        <rect x="128" y="50" width="82" height="46" rx="6" />
        <rect x="234" y="50" width="80" height="46" rx="6" />
        <rect x="352" y="50" width="82" height="46" rx="6" stroke={svgColors.secondary} />
      </g>

      {/* Shared bus services bar (spacecraft only) */}
      <rect x="24" y="140" width="290" height="50" rx="6" fill={svgColors.surfaceMuted} stroke={svgColors.secondary} strokeWidth="1.6" />

      {/* Data flow arrows & rate labels */}
      <Arrow x1={105} y1={73} x2={126} y2={73} color={svgColors.primary} width={2.2} head={6.5} />
      <HaloLabel x={116} y={46} size={14.2} mono fill={svgColors.primary}>Capture</HaloLabel>

      <Arrow x1={211} y1={73} x2={232} y2={73} color={svgColors.primary} width={2.2} head={6.5} />
      <HaloLabel x={222} y={46} size={14.2} mono fill={svgColors.primary}>Buffer</HaloLabel>

      <Arrow x1={316} y1={73} x2={350} y2={73} color={svgColors.warning} width={2.2} head={7} dashed="4 3" />
      <HaloLabel x={333} y={46} size={14.2} mono fill={svgColors.warning}>RF link</HaloLabel>

      {/* Bus service supply arrows */}
      <Arrow x1={64} y1={139} x2={64} y2={98} color={svgColors.secondary} width={2} head={6.5} />
      <Arrow x1={169} y1={139} x2={169} y2={98} color={svgColors.secondary} width={2} head={6.5} />
      <Arrow x1={274} y1={139} x2={274} y2={98} color={svgColors.secondary} width={2} head={6.5} />
      <HaloLabel x={221.5} y={122} size={14.2} mono fill={svgColors.secondary}>Bus support</HaloLabel>

      {/* Block labels */}
      <HaloLabel x={64} y={78} size={14.2} fill={svgColors.ink} halo={svgColors.surfaceMuted}>Payload</HaloLabel>
      <HaloLabel x={169} y={78} size={14.2} fill={svgColors.ink} halo={svgColors.surfaceMuted}>Avionics</HaloLabel>
      <HaloLabel x={274} y={78} size={14.2} fill={svgColors.ink} halo={svgColors.surfaceMuted}>Radio</HaloLabel>
      <HaloLabel x={393} y={78} size={14.2} fill={svgColors.ink} halo={svgColors.surfaceMuted}>Station</HaloLabel>
      <HaloLabel x={169} y={161} size={14.2} fill={svgColors.ink} halo={svgColors.surfaceMuted}>Shared bus services</HaloLabel>
      <HaloLabel x={169} y={179} size={14.2} mono weight={500} fill={svgColors.muted} halo={svgColors.surfaceMuted}>
        Power · Pointing · Thermal
      </HaloLabel>
    </StaticFigure>
  );
}

function Determination() {
  // Station at (60, 176), equal-range locus radius = 205, sightline at -25 deg.
  const sx = 60;
  const sy = 176;
  const obsX = 245.8;
  const obsY = 89.4;
  const predX = 336.4;
  const predY = 47.1;

  return (
    <StaticFigure fitPhone
      title="Observed range and predicted range"
      caption="An observed range constrains the spacecraft to a sphere around the station. The arc is one cross-section of that sphere. A propagated trial orbit gives one trial position and range. The residual is observed minus predicted."
      viewBox="0 0 450 236"
    >
      {/* Equal-range sphere cross-section arc (radius 205 around station) */}
      <path d="M 197 24 A 205 205 0 0 1 264 197" fill="none" stroke={svgColors.secondary} strokeWidth="2.6" strokeDasharray="6 4" />

      {/* Trial orbit segment passing through trial position */}
      <path d="M 294 16 Q 336 47 368 102" fill="none" stroke={svgColors.muted} strokeWidth="1.5" strokeDasharray="4 4" />
      <HaloLabel x={372} y={102} anchor="start" size={14.2} fill={svgColors.muted}>Trial orbit</HaloLabel>

      {/* Observed range vector (upper-left offset by 4.5px) */}
      <Arrow x1={sx - 2} y1={sy - 4.5} x2={obsX - 2} y2={obsY - 4.5} color={svgColors.secondary} width={2.3} head={7.5} />

      {/* Predicted range vector (lower-right offset by 4.5px) */}
      <Arrow x1={sx + 2} y1={sy + 4.5} x2={predX + 2} y2={predY + 4.5} color={svgColors.primary} width={2.3} head={7.5} />

      {/* Dimensioned range residual bracket between locus and trial position */}
      <Dimension x1={obsX} y1={obsY} x2={predX} y2={predY} offset={28} color={svgColors.warning} />
      <HaloLabel x={334} y={128} anchor="middle" size={14.2} mono fill={svgColors.warning}>
        Δρ = ρ<tspan dy="3" fontSize="9">obs</tspan><tspan dy="-3"> − ρ</tspan><tspan dy="3" fontSize="9">pred</tspan>
      </HaloLabel>

      {/* Key markers */}
      <circle cx={obsX} cy={obsY} r="4.4" fill={svgColors.secondary} stroke={svgColors.plot} strokeWidth="1.6" />
      <circle cx={predX} cy={predY} r="4.8" fill={svgColors.primary} stroke={svgColors.plot} strokeWidth="1.6" />
      <rect x={sx - 6} y={sy - 6} width="12" height="12" rx="2" fill={svgColors.ink} stroke={svgColors.plot} strokeWidth="1.5" />

      {/* Haloed labels */}
      <HaloLabel x={60} y={208} anchor="middle" size={14.2} fill={svgColors.ink}>Station</HaloLabel>
      <HaloLabel x={208} y={22} anchor="start" size={14.2} fill={svgColors.secondary}>Equal-range locus</HaloLabel>
      <HaloLabel x={144} y={110} anchor="end" size={14.2} mono fill={svgColors.secondary}>
        ρ<tspan dy="3" fontSize="9">obs</tspan>
      </HaloLabel>
      <HaloLabel x={182} y={154} anchor="start" size={14.2} mono fill={svgColors.primary}>
        ρ<tspan dy="3" fontSize="9">pred</tspan>
      </HaloLabel>
      <HaloLabel x={346} y={46} anchor="start" size={14.2} fill={svgColors.primary}>Trial position</HaloLabel>
    </StaticFigure>
  );
}

function FallingAroundEarth() {
  const clipId = useId();
  // Earth centre at (116, 260), R_earth = 148, satellite at (116, 56) -> R_orbit = 204.
  return (
    <StaticFigure fitPhone
      title="Sideways motion in free fall"
      caption="All paths start at the same height. Without gravity the satellite coasts straight ahead; too slow and it strikes Earth. At orbital speed it falls at the same rate Earth’s surface curves away."
      viewBox="0 0 450 232"
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="0" y="0" width="450" height="232" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        {/* Curved Earth limb */}
        <circle cx="116" cy="260" r="154" fill={svgColors.secondary} fillOpacity="0.08" />
        <circle cx="116" cy="260" r="148" fill={svgColors.surfaceMuted} stroke={svgColors.secondary} strokeWidth="2.2" />

        {/* Straight coast without gravity */}
        <line x1="116" y1="56" x2="352" y2="56" stroke={svgColors.muted} strokeWidth="2" strokeDasharray="6 4" />

        {/* Sub-orbital trajectory (too slow, impacts surface) */}
        <path d="M 116 56 Q 178 56 216 151" fill="none" stroke={svgColors.warning} strokeWidth="2" strokeDasharray="4 3" />
        <circle cx="216" cy="151" r="3.5" fill={svgColors.warning} />

        {/* Circular orbit matching Earth curvature (r = 204 around (116, 260)) */}
        <path d="M 116 56 A 204 204 0 0 1 308 190" fill="none" stroke={svgColors.primary} strokeWidth="3" strokeLinecap="round" />

        {/* Vertical gravitational drop from straight line to circular orbit at x = 250 */}
        <Arrow x1={250} y1={58} x2={250} y2={104} color={svgColors.muted} width={1.4} head={5.5} dashed="3 2" />
        <HaloLabel x={258} y={84} anchor="start" size={14.2} fill={svgColors.muted}>Continuous fall</HaloLabel>

        {/* Initial velocity & inward gravity vectors */}
        <Arrow x1={116} y1={56} x2={170} y2={56} color={svgColors.primary} width={2.4} head={7} />
        <Arrow x1={116} y1={62} x2={116} y2={102} color={svgColors.secondary} width={2.2} head={7} />

        {/* Satellite dot */}
        <circle cx="116" cy="56" r="5.2" fill={svgColors.primary} stroke={svgColors.plot} strokeWidth="1.8" />

        {/* Labels */}
        <HaloLabel x={104} y={48} anchor="end" size={14.2} fill={svgColors.ink}>Satellite</HaloLabel>
        <HaloLabel x={242} y={42} anchor="middle" size={14.2} fill={svgColors.muted}>Without gravity</HaloLabel>
        <HaloLabel x={104} y={88} anchor="end" size={14.2} fill={svgColors.secondary}>Gravity</HaloLabel>
        <HaloLabel x={116} y={184} anchor="middle" size={14.2} weight={700} fill={svgColors.ink} halo={svgColors.surfaceMuted}>
          Earth
        </HaloLabel>
        <HaloLabel x={224} y={138} anchor="start" size={14.2} fill={svgColors.warning}>Too slow</HaloLabel>
        <HaloLabel x={306} y={136} anchor="start" size={14.2} fill={svgColors.primary}>Orbital speed</HaloLabel>
        <HaloLabel x={306} y={154} anchor="start" size={14.2} weight={500} fill={svgColors.muted}>(falls around Earth)</HaloLabel>
      </g>
    </StaticFigure>
  );
}

const figures = {
  'why-a-satellite-stays-up': FallingAroundEarth,
  'gravity-and-state': Gravity,
  'orbital-time-of-flight': Anomalies,
  'reference-frames': Frames,
  'impulsive-manoeuvres': Transfer,
  'spacecraft-subsystems': Spacecraft,
  'orbit-determination': Determination,
};

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.id];
  return Figure ? <Figure /> : null;
}
