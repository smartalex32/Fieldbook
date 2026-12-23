import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import {
  AngleArc, Arrow, Dimension, EarthGlyph, HaloLabel, LegendStrip, svgColors as c,
} from '../../components/lab/FigureKit.jsx';

const boxRoleStyle = {
  model: { stroke: c.primary, strokeDasharray: '6 4', fill: c.surface },
  decision: { stroke: c.warning, fill: c.surface },
  default: { stroke: c.primary, fill: c.surface },
};

const sequences = {
  'space-environment-introduction': [
    'From a driver to a design choice',
    'The spacecraft meets a changed environment. The team estimates its effect before deciding how to respond.',
    [
      ['1 · Driver', 'Solar EUV heating'],
      ['2 · Environment', 'Denser gas'],
      ['3 · Effect', 'More orbit drag'],
      ['4 · Decision', 'Plan orbit hold', 'decision'],
    ],
    true,
  ],
  'drivers-environments-and-effects': [
    'Four paths from solar activity',
    'These schematic paths can overlap. Each path has a different travel time, interaction and spacecraft effect.',
    [
      ['Light (8 min)', 'Dayside heating'],
      ['Solar wind', 'Field pressure'],
      ['CME cloud', 'Storm & Bz turn'],
      ['Fast particles', 'Circuit upsets'],
    ],
    false,
  ],
  'observations-models-and-decisions': [
    'Three lines in the density record',
    'Synthetic example. A dated observation has an instrument context. A model has input assumptions. An engineering decision states what requirement or margin applies.',
    [
      ['Observation', 'Sensor reading'],
      ['Model', 'Density estimate', 'model'],
      ['Decision', 'Sizing margin', 'decision'],
    ],
    true,
  ],
  'energetic-particles-and-cosmic-rays': [
    'Two sources of energetic particles',
    'Both sources can contribute to spacecraft exposure. Solar events can give a brief rise. The galactic background persists and varies with solar activity and geomagnetic access.',
    [
      ['Solar particles (SEP)', 'Brief event bursts'],
      ['Cosmic rays (GCR)', 'Steady background'],
    ],
    false,
  ],
  'environment-specification': [
    'From orbit inputs to verification evidence',
    'Each handoff carries the phase, conditions and units. Record how the estimate becomes a requirement and what supports closure.',
    [
      ['1 · Mission phase', 'Orbit and epoch'],
      ['2 · Model case', 'Exposure range', 'model'],
      ['3 · Requirement', 'Design limit', 'decision'],
      ['4 · Evidence', 'Test or analysis'],
    ],
    true,
  ],
};

function Flow({ data: [title, caption, entries, connected = true] }) {
  if (entries.length === 4) {
    // 2x2 grid in 440x178 so every label stays >= 13.5px and uncramped on mobile
    const cardW = 186;
    const cardH = 62;
    const coords = [
      [16, 16],
      [238, 16],
      [16, 100],
      [238, 100],
    ];
    return (
      <StaticFigure fitPhone title={title} caption={caption} viewBox="0 0 440 178">
        {connected && (
          <>
            <Arrow x1={16 + cardW + 3} y1={16 + cardH / 2} x2={238 - 3} y2={16 + cardH / 2} color={c.muted} width={1.8} head={7} />
            <path
              d={`M ${238 + cardW / 2} ${16 + cardH + 2} V 88 H ${16 + cardW / 2} V 96`}
              fill="none"
              stroke={c.muted}
              strokeWidth={1.8}
            />
            <polygon points={`${16 + cardW / 2},99 ${16 + cardW / 2 - 4.5},92 ${16 + cardW / 2 + 4.5},92`} fill={c.muted} />
            <Arrow x1={16 + cardW + 3} y1={100 + cardH / 2} x2={238 - 3} y2={100 + cardH / 2} color={c.muted} width={1.8} head={7} />
          </>
        )}
        {entries.map(([label, detail, role], i) => {
          const [x, y] = coords[i];
          const style = boxRoleStyle[role] ?? boxRoleStyle.default;
          return (
            <g key={label}>
              <rect x={x} y={y} width={cardW} height={cardH} rx="8" strokeWidth="2" {...style} />
              <HaloLabel x={x + cardW / 2} y={y + 26} size={14.5} weight={700} fill={c.ink} halo={c.surface}>
                {label}
              </HaloLabel>
              <HaloLabel x={x + cardW / 2} y={y + 47} size={14.2} weight={500} fill={c.muted} halo={c.surface}>
                {detail}
              </HaloLabel>
            </g>
          );
        })}
      </StaticFigure>
    );
  }

  const viewW = entries.length === 3 ? 460 : 440;
  const gap = connected ? 22 : 18;
  const margin = 14;
  const cardW = (viewW - margin * 2 - gap * (entries.length - 1)) / entries.length;
  return (
    <StaticFigure fitPhone title={title} caption={caption} viewBox={`0 0 ${viewW} 118`}>
      {entries.map(([label, detail, role], i) => {
        const x = margin + i * (cardW + gap);
        const style = boxRoleStyle[role] ?? boxRoleStyle.default;
        return (
          <g key={label}>
            <rect x={x} y={20} width={cardW} height={78} rx="8" strokeWidth="2" {...style} />
            {connected && i < entries.length - 1 && (
              <Arrow x1={x + cardW + 3} y1={59} x2={x + cardW + gap - 3} y2={59} color={c.muted} width={1.8} head={7} />
            )}
            <HaloLabel x={x + cardW / 2} y={50} size={14.2} weight={700} fill={c.ink} halo={c.surface}>
              {label}
            </HaloLabel>
            <HaloLabel x={x + cardW / 2} y={73} size={14.2} weight={500} fill={c.muted} halo={c.surface}>
              {detail}
            </HaloLabel>
          </g>
        );
      })}
    </StaticFigure>
  );
}

function Sun() {
  const cx = 122;
  const cy = 112;
  return (
    <StaticFigure fitPhone
      title="The Sun from core to corona"
      caption="Schematic cross-section. Fusion powers the core. Energy travels outward through radiative and convective regions. The photosphere emits the visible disk, and the corona extends beyond it."
      viewBox="0 0 450 224"
    >
      {/* Subtle coronal rays */}
      {[0, 40, 80, 120, 160, 200, 240, 280, 320].map(deg => {
        const rad = deg * Math.PI / 180;
        return (
          <line
            key={deg}
            x1={cx + 80 * Math.cos(rad)}
            y1={cy + 80 * Math.sin(rad)}
            x2={cx + 102 * Math.cos(rad)}
            y2={cy + 102 * Math.sin(rad)}
            stroke={c.warning}
            strokeWidth="1.4"
            opacity="0.45"
          />
        );
      })}
      <circle cx={cx} cy={cy} r="94" fill="none" stroke={c.warning} strokeWidth="2" strokeDasharray="5 4" />
      <circle cx={cx} cy={cy} r="76" fill={c.warning} fillOpacity="0.16" stroke={c.warning} strokeWidth="2.2" />
      <circle cx={cx} cy={cy} r="54" fill={c.secondary} fillOpacity="0.22" stroke={c.secondary} strokeWidth="2" />
      <circle cx={cx} cy={cy} r="28" fill={c.accent} fillOpacity="0.34" stroke={c.accent} strokeWidth="2" />

      {/* Leader lines to labels */}
      <path d="M 190 48 L 222 48 L 244 48" fill="none" stroke={c.muted} strokeWidth="1.5" />
      <path d="M 192 84 L 222 84 L 244 90" fill="none" stroke={c.muted} strokeWidth="1.5" />
      <path d="M 171 124 L 222 124 L 244 134" fill="none" stroke={c.muted} strokeWidth="1.5" />
      <path d="M 142 122 L 210 176 L 244 176" fill="none" stroke={c.muted} strokeWidth="1.5" />

      <circle cx="190" cy="48" r="3" fill={c.warning} />
      <circle cx="192" cy="84" r="3" fill={c.warning} />
      <circle cx="171" cy="124" r="3" fill={c.secondary} />
      <circle cx="142" cy="122" r="3" fill={c.accent} />

      <HaloLabel x={252} y={53} anchor="start" size={14.2} weight={650} fill={c.ink}>Corona & chromosphere</HaloLabel>
      <HaloLabel x={252} y={95} anchor="start" size={14.2} weight={650} fill={c.ink}>Photosphere</HaloLabel>
      <HaloLabel x={252} y={139} anchor="start" size={14.2} weight={650} fill={c.ink}>Convection zone</HaloLabel>
      <HaloLabel x={252} y={181} anchor="start" size={14.2} weight={650} fill={c.ink}>Radiative zone & core</HaloLabel>
    </StaticFigure>
  );
}

function Cycle() {
  return (
    <StaticFigure fitPhone
      title="Two activity peaks and a polarity cycle"
      caption="Schematic, with time in years from a minimum. The Sun’s large-scale polarity reverses near each activity maximum. Real cycles vary in length, amplitude and timing."
      viewBox="0 0 450 220"
    >
      {/* Gridlines */}
      {[72, 118, 164].map(y => (
        <line key={y} x1="44" x2="424" y1={y} y2={y} stroke={c.grid} strokeWidth="1" />
      ))}
      <line x1="234" x2="234" y1="42" y2="164" stroke={c.axis} strokeWidth="1.2" strokeDasharray="3 3" />

      {/* Filled cycle lobes */}
      <path
        d="M 44 164 C 96 164 88 70 139 70 S 182 164 234 164 C 286 164 278 82 329 82 S 372 164 424 164 Z"
        fill={c.primary}
        fillOpacity="0.16"
      />
      <path
        d="M 44 164 C 96 164 88 70 139 70 S 182 164 234 164 C 286 164 278 82 329 82 S 372 164 424 164"
        fill="none"
        stroke={c.primary}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path d="M 44 42 V 164 H 424" fill="none" stroke={c.axis} strokeWidth="1.6" />

      {/* Polarity flip markers */}
      <circle cx="139" cy="70" r="4.5" fill={c.warning} />
      <circle cx="329" cy="82" r="4.5" fill={c.warning} />
      <HaloLabel x={139} y={52} size={14.2} weight={650} fill={c.warning}>Polarity flip (N→S)</HaloLabel>
      <HaloLabel x={329} y={64} size={14.2} weight={650} fill={c.warning}>Polarity flip (S→N)</HaloLabel>

      <HaloLabel x={44} y={22} anchor="start" size={14.2} weight={600} fill={c.muted}>Relative solar activity</HaloLabel>
      <HaloLabel x={44} y={186} size={14.2} mono fill={c.muted}>0</HaloLabel>
      <HaloLabel x={234} y={186} size={14.2} mono fill={c.muted}>11</HaloLabel>
      <HaloLabel x={420} y={186} anchor="end" size={14.2} mono fill={c.muted}>22</HaloLabel>
      <HaloLabel x={234} y={208} size={14.2} weight={650} fill={c.ink}>Years (22-year magnetic cycle)</HaloLabel>
    </StaticFigure>
  );
}

function FlareScale() {
  const fluxX = flux => 34 + (Math.log10(flux) + 8) * 72;
  return (
    <StaticFigure fitPhone
      title="X-ray flare class and radio blackout thresholds"
      caption="The base of each X-ray class is ten times the previous one. The amber ticks mark the radio blackout thresholds from M1 (R1) to X20 (R5)."
      viewBox="0 0 450 192"
    >
      {/* Severity shaded bar from M1 upward */}
      <rect x={fluxX(1e-5)} y={84} width={fluxX(2e-3) - fluxX(1e-5)} height={16} rx="3" fill={c.warning} fillOpacity="0.18" />
      <line x1="34" x2="424" y1="92" y2="92" stroke={c.primary} strokeWidth="3" strokeLinecap="round" />

      {[
        ['A1', '10⁻⁸'],
        ['B1', '10⁻⁷'],
        ['C1', '10⁻⁶'],
        ['M1', '10⁻⁵'],
        ['X1', '10⁻⁴'],
        ['X10', '10⁻³'],
      ].map(([label, flux], i) => {
        const px = fluxX(10 ** (i - 8));
        return (
          <g key={label}>
            <line x1={px} x2={px} y1="92" y2="100" stroke={c.primary} strokeWidth="2" />
            <HaloLabel x={px} y={120} size={14.2} weight={700} fill={c.ink}>{label}</HaloLabel>
            <HaloLabel x={px} y={140} size={14.2} mono fill={c.muted}>{flux}</HaloLabel>
          </g>
        );
      })}

      {[
        [1e-5, 'R1', 56],
        [5e-5, 'R2', 56],
        [1e-4, 'R3', 30],
        [1e-3, 'R4', 56],
        [2e-3, 'R5', 30],
      ].map(([flux, tag, y]) => {
        const px = fluxX(flux);
        return (
          <g key={tag}>
            <line x1={px} x2={px} y1={y + 6} y2={92} stroke={c.warning} strokeWidth="2" />
            <circle cx={px} cy={92} r="3.5" fill={c.warning} />
            <HaloLabel x={px} y={y} size={14.2} weight={700} mono fill={c.warning}>{tag}</HaloLabel>
          </g>
        );
      })}

      <HaloLabel x={225} y={174} size={14.2} weight={650} fill={c.ink}>Peak X-ray irradiance (W/m², log scale)</HaloLabel>
    </StaticFigure>
  );
}

function Spiral() {
  const cx = 148;
  const cy = 118;
  const orbitR = 78; // 1 au Earth orbit radius
  const spiralPoints = phase => Array.from({ length: 81 }, (_, i) => {
    const r = 14 + i * 1.15;
    const ang = phase + i * 0.029;
    return `${(cx + r * Math.cos(ang)).toFixed(1)},${(cy + r * Math.sin(ang)).toFixed(1)}`;
  }).join(' ');

  // Place Earth at 1 au on the east side where one spiral arm crosses (angle ≈ 0 deg)
  const earthX = cx + orbitR;
  const earthY = cy;
  return (
    <StaticFigure fitPhone
      title="The Parker spiral"
      caption="The wind moves outward, while the Sun rotates beneath it. Successive parcels linked to one field line leave from different longitudes and trace a curved pattern reaching roughly 45° at 1 au."
      viewBox="0 0 450 232"
    >
      {/* 1 au Earth orbit circle */}
      <circle cx={cx} cy={cy} r={orbitR} fill="none" stroke={c.secondary} strokeWidth="1.6" strokeDasharray="5 4" />
      <HaloLabel x={cx} y={cy + orbitR + 18} size={14.2} weight={600} fill={c.secondary}>1 au orbit</HaloLabel>

      {/* Parker spiral IMF lines */}
      {[-1.57, 0.52, 2.61].map(phase => (
        <polyline key={phase} points={spiralPoints(phase)} fill="none" stroke={c.primary} strokeWidth="2.4" strokeDasharray="6 4" />
      ))}

      {/* Sun at centre */}
      <circle cx={cx} cy={cy} r="15" fill={c.warning} fillOpacity="0.3" stroke={c.warning} strokeWidth="2" />
      <HaloLabel x={cx} y={cy + 5} size={14.2} weight={700} fill={c.ink} halo={c.plot}>Sun</HaloLabel>

      {/* Radial solar wind velocity vector & ~45 deg Parker field tangent at Earth */}
      <Arrow x1={earthX} y1={earthY} x2={earthX + 56} y2={earthY} color={c.secondary} width={2.2} head={7} />
      <Arrow x1={earthX} y1={earthY} x2={earthX + 42} y2={earthY + 42} color={c.primary} width={2.2} head={7} dashed="5 3" />
      <AngleArc cx={earthX} cy={earthY} r={28} startDeg={0} endDeg={45} color={c.warning} label="~45°" labelRadius={46} size={14.2} />

      <EarthGlyph cx={earthX} cy={earthY} r={10} sunDir={-1} label="" />
      <HaloLabel x={earthX - 4} y={earthY - 15} size={14.2} weight={700} fill={c.ink}>Earth</HaloLabel>

      {/* Right-side clean legend */}
      <HaloLabel x={302} y={76} anchor="start" size={14.2} weight={650} fill={c.secondary}>Radial wind (v_sw)</HaloLabel>
      <HaloLabel x={302} y={114} anchor="start" size={14.2} weight={650} fill={c.primary}>Curved IMF (B)</HaloLabel>
      <HaloLabel x={302} y={182} anchor="start" size={14.2} weight={600} fill={c.warning}>~45° spiral at 1 au</HaloLabel>
    </StaticFigure>
  );
}

function Magnetosphere() {
  const ex = 216;
  const ey = 114;
  const geoR = 54;
  return (
    <StaticFigure fitPhone
      title="Solar wind compresses the dayside boundary"
      caption="Schematic, Sun to the left. The bow shock precedes the magnetosheath. A compressed dayside boundary inside the geostationary ring can expose a spacecraft near local noon."
      viewBox="0 0 450 242"
    >
      {/* Shaded magnetosheath between bow shock and quiet magnetopause */}
      <path
        d="M 192 16 C 34 12 36 210 194 206 L 194 188 C 78 188 76 34 192 34 Z"
        fill={c.warning}
        fillOpacity="0.12"
      />

      {/* Bow shock */}
      <path d="M 206 16 C 36 12 38 210 212 206" stroke={c.warning} strokeDasharray="4 4" strokeWidth="2" fill="none" />

      {/* Quiet magnetopause (solid blue) */}
      <path d="M 438 28 C 292 16 106 16 106 114 S 292 202 438 188" stroke={c.primary} strokeWidth="2.8" fill="none" />

      {/* Compressed magnetopause (dashed accent) crossing inside GEO */}
      <path d="M 438 52 C 304 44 152 44 152 114 S 304 178 438 164" stroke={c.accent} strokeDasharray="6 4" strokeWidth="2.6" fill="none" />

      {/* Geostationary orbit ring (6.6 RE) */}
      <circle cx={ex} cy={ey} r={geoR} fill="none" stroke={c.secondary} strokeDasharray="4 3" strokeWidth="2" />
      <EarthGlyph cx={ex} cy={ey} r={14} sunDir={-1} label="" />

      {/* Solar wind inflow arrow */}
      <Arrow x1={12} y1={114} x2={56} y2={114} color={c.ink} width={2.2} head={7} />

      {/* Clean non-overlapping haloed labels */}
      <HaloLabel x={12} y={98} anchor="start" size={14.2} weight={650} fill={c.ink}>Wind</HaloLabel>
      <HaloLabel x={16} y={32} anchor="start" size={14.2} weight={650} fill={c.warning}>Bow shock</HaloLabel>
      <HaloLabel x={16} y={194} anchor="start" size={14.2} weight={600} fill={c.muted}>Sheath</HaloLabel>
      <HaloLabel x={ex} y={ey + 32} size={14.2} weight={700} fill={c.ink}>Earth</HaloLabel>
      <HaloLabel x={312} y={96} anchor="start" size={14.2} weight={650} fill={c.ink}>Magnetotail</HaloLabel>

      {/* Leader line for GEO orbit clear of Earth and boundaries */}
      <path d={`M ${ex + 38} ${ey + 38} L ${ex + 62} ${ey + 68} H ${ex + 76}`} fill="none" stroke={c.secondary} strokeWidth="1.6" />
      <HaloLabel x={ex + 80} y={ey + 73} anchor="start" size={14.2} weight={650} fill={c.secondary}>GEO orbit</HaloLabel>

      <LegendStrip
        x={16}
        y={230}
        gap={156}
        size={14.2}
        items={[
          { label: 'Quiet boundary', color: c.primary, pattern: 'solid' },
          { label: 'Compressed', color: c.accent, pattern: 'dashed' },
        ]}
      />
    </StaticFigure>
  );
}

function Belts({ motion = false, showShells = false }) {
  const earthX = 128;
  const earthY = 112;
  const earthRadius = 18;
  const showRegions = !showShells && !motion;
  const shells = [
    { l: showRegions ? 1.8 : 2, stroke: c.warning, label: 'Inner protons (L≈1.8)' },
    { l: showRegions ? 2.9 : 4, stroke: c.secondary, dash: '3 4', label: 'Slot region (L≈3)' },
    { l: showRegions ? 4.8 : 6, stroke: c.primary, dash: '6 4', label: 'Outer electrons (L≈5)' },
  ];

  function shellPts(l, start = 0, end = 2 * Math.PI) {
    return Array.from({ length: 91 }, (_, i) => {
      const ang = start + (end - start) * i / 90;
      const r = l * earthRadius * Math.cos(ang) ** 2;
      return `${(earthX + r * Math.cos(ang)).toFixed(1)},${(earthY - r * Math.sin(ang)).toFixed(1)}`;
    }).join(' ');
  }

  return (
    <StaticFigure fitPhone
      title={motion ? 'Gyration, bounce and drift' : showShells ? 'L labels the equatorial crossing' : 'Dipole shells and trapped populations'}
      caption={
        motion
          ? 'Particles gyrate locally and bounce along a field line between mirror regions. The dotted ellipse projects the drift around Earth in longitude onto this cross-section.'
          : showShells
            ? 'Schematic dipole cross-section. The magnetic equator is the dotted horizontal line. Each number marks where a field line crosses the equator, measured from Earth’s centre in Earth radii.'
            : 'Schematic dipole cross-section. Inner-belt protons and outer-belt electrons are separated by a lower-flux slot. A real field and orbit model are needed to locate exposure.'
      }
      viewBox="0 0 450 226"
    >
      {shells.map(({ l, stroke, dash }) => (
        <polyline key={l} points={shellPts(l)} fill="none" stroke={stroke} strokeWidth="2.4" strokeDasharray={dash} />
      ))}

      {showShells && (
        <>
          <line x1="16" x2="252" y1={earthY} y2={earthY} stroke={c.axis} strokeWidth="1.5" strokeDasharray="3 4" />
          {shells.map(({ l, stroke }) => (
            <g key={l}>
              <circle cx={earthX + l * earthRadius} cy={earthY} r="4.5" fill={stroke} />
              <HaloLabel x={earthX + l * earthRadius} y={earthY + 22} size={14.2} weight={700} mono fill={stroke}>
                L={l}
              </HaloLabel>
            </g>
          ))}
          <HaloLabel x={264} y={88} anchor="start" size={14.2} weight={650} fill={c.ink}>Magnetic equator</HaloLabel>
          <HaloLabel x={264} y={114} anchor="start" size={14.2} weight={500} fill={c.muted}>Equatorial radius</HaloLabel>
          <HaloLabel x={264} y={136} anchor="start" size={14.2} weight={500} fill={c.muted}>in Earth radii (R_E)</HaloLabel>
        </>
      )}

      {motion && (
        <>
          <polyline points={shellPts(6, -0.62, 0.62)} fill="none" stroke={c.accent} strokeWidth="3.8" strokeLinecap="round" />
          <ellipse cx={earthX + 98} cy={earthY - 26} rx="8" ry="5" fill="none" stroke={c.warning} strokeWidth="2.2" />
          <ellipse cx={earthX} cy={earthY} rx="108" ry="17" fill="none" stroke={c.ink} strokeWidth="1.8" strokeDasharray="3 4" />

          {/* Right-side visual legend */}
          <ellipse cx="268" cy="68" rx="8" ry="5" fill="none" stroke={c.warning} strokeWidth="2.2" />
          <HaloLabel x={286} y={73} anchor="start" size={14.2} weight={650} fill={c.ink}>Gyration (ms)</HaloLabel>

          <line x1="256" x2="279" y1="112" y2="112" stroke={c.accent} strokeWidth="3.8" strokeLinecap="round" />
          <HaloLabel x={286} y={117} anchor="start" size={14.2} weight={650} fill={c.ink}>Bounce (s)</HaloLabel>

          <ellipse cx="268" cy="156" rx="11" ry="5" fill="none" stroke={c.ink} strokeWidth="1.8" strokeDasharray="3 3" />
          <HaloLabel x={286} y={161} anchor="start" size={14.2} weight={650} fill={c.ink}>Drift (min–h)</HaloLabel>
        </>
      )}

      {showRegions && (
        <>
          <line x1="16" x2="246" y1={earthY} y2={earthY} stroke={c.grid} strokeWidth="1.2" strokeDasharray="3 3" />
          {shells.map(({ l, stroke, dash, label }, i) => (
            <g key={l}>
              <HaloLabel x={earthX + l * earthRadius} y={earthY + (i === 1 ? -10 : 20)} size={14.2} weight={700} mono fill={stroke}>
                L≈{Math.round(l)}
              </HaloLabel>
              <line x1="254" x2="278" y1={66 + i * 44} y2={66 + i * 44} stroke={stroke} strokeWidth="2.6" strokeDasharray={dash} />
              <HaloLabel x={286} y={71 + i * 44} anchor="start" size={14.2} weight={650} fill={c.ink}>{label}</HaloLabel>
            </g>
          ))}
        </>
      )}

      <EarthGlyph cx={earthX} cy={earthY} r={earthRadius} sunDir={-1} label="" />
    </StaticFigure>
  );
}

function Atmosphere() {
  return (
    <StaticFigure fitPhone
      title="Neutral density falls with height and changes with heating"
      caption="Schematic logarithmic profile. The dashed warm profile falls more slowly with height. The shaded band shows sensitivity to density, with no assigned probability."
      viewBox="0 0 450 220"
    >
      <path d="M 56 32 V 176 H 242" fill="none" stroke={c.axis} strokeWidth="1.8" />
      <path d="M 118 38 H 164 L 222 174 H 192 Z" fill={c.accent} fillOpacity="0.16" stroke={c.accent} strokeWidth="1.2" strokeDasharray="3 3" />
      <path d="M 141 38 L 207 174" fill="none" stroke={c.accent} strokeDasharray="6 4" strokeWidth="2.6" />
      <path d="M 78 38 L 207 174" fill="none" stroke={c.primary} strokeWidth="2.8" />

      <HaloLabel x={56} y={24} anchor="start" size={14.2} weight={650} fill={c.muted}>Altitude (km)</HaloLabel>
      <HaloLabel x={48} y={44} anchor="end" size={14.2} mono fill={c.muted}>800</HaloLabel>
      <HaloLabel x={48} y={176} anchor="end" size={14.2} mono fill={c.muted}>200</HaloLabel>
      <HaloLabel x={148} y={204} size={14.2} weight={650} fill={c.ink}>log₁₀ mass density →</HaloLabel>

      {/* Right side legend and exposure notes */}
      <line x1="258" x2="282" y1="48" y2="48" stroke={c.accent} strokeWidth="2.6" strokeDasharray="6 4" />
      <HaloLabel x={290} y={53} anchor="start" size={14.2} weight={650} fill={c.ink}>Warmer (active)</HaloLabel>

      <line x1="258" x2="282" y1="78" y2="78" stroke={c.primary} strokeWidth="2.8" />
      <HaloLabel x={290} y={83} anchor="start" size={14.2} weight={650} fill={c.ink}>Cooler (quiet)</HaloLabel>

      <HaloLabel x={258} y={118} anchor="start" size={14.2} weight={600} fill={c.muted}>Drag · neutral mass</HaloLabel>
      <HaloLabel x={258} y={144} anchor="start" size={14.2} weight={600} fill={c.muted}>Erosion · atomic O</HaloLabel>
      <HaloLabel x={258} y={170} anchor="start" size={14.2} weight={600} fill={c.muted}>Aging · UV & cycles</HaloLabel>
    </StaticFigure>
  );
}

function RatingGlyph({ level, cx, cy }) {
  if (level === 2) {
    return <circle cx={cx} cy={cy} r="6.5" fill={c.accent} stroke={c.accent} strokeWidth="1.5" />;
  }
  if (level === 1) {
    return (
      <g>
        <circle cx={cx} cy={cy} r="6.5" fill={c.plot} stroke={c.warning} strokeWidth="1.8" />
        <path d={`M ${cx} ${cy - 6.5} A 6.5 6.5 0 0 0 ${cx} ${cy + 6.5} Z`} fill={c.warning} />
      </g>
    );
  }
  return <circle cx={cx} cy={cy} r="6.5" fill="none" stroke={c.muted} strokeWidth="1.6" opacity="0.7" />;
}

function Hazards() {
  // 2 = investigate early, 1 = check details, 0 = lower priority
  const ratings = [
    ['Drag & atomic O', [2, 2, 0, 0, 1]],
    ['Trapped protons', [1, 1, 1, 0, 2]],
    ['Electrons & charging', [0, 1, 2, 2, 2]],
    ['SEP & cosmic rays', [1, 2, 2, 2, 2]],
    ['Orbital debris', [2, 2, 1, 1, 1]],
    ['Thermal cycling', [2, 2, 1, 1, 1]],
  ];
  const cols = ['LEO', 'Polar', 'MEO', 'GEO', 'HEO'];
  const colX = i => 196 + i * 56;
  return (
    <StaticFigure fitPhone
      title="First questions by orbital regime"
      caption="Illustrative screening priorities for the course examples. Filled marks mean investigate early, half-filled mean check mission details, and open rings mean typically lower priority for the stated orbit."
      viewBox="0 0 460 264"
    >
      {cols.map((label, i) => (
        <HaloLabel key={label} x={colX(i)} y={26} size={14.2} weight={700} fill={c.ink}>{label}</HaloLabel>
      ))}
      <line x1="12" x2="448" y1="36" y2="36" stroke={c.axis} strokeWidth="1.4" />

      {ratings.map(([label, row], idx) => {
        const y = 60 + idx * 30;
        return (
          <g key={label}>
            <line x1="12" x2="448" y1={y + 14} y2={y + 14} stroke={c.grid} strokeWidth="1" />
            <HaloLabel x={14} y={y + 4} anchor="start" size={14.2} weight={600} fill={c.ink}>{label}</HaloLabel>
            {row.map((level, i) => <RatingGlyph key={i} level={level} cx={colX(i)} cy={y - 1} />)}
          </g>
        );
      })}

      {/* Bottom visual legend */}
      <RatingGlyph level={2} cx={22} cy={246} />
      <HaloLabel x={34} y={251} anchor="start" size={14.2} weight={600} fill={c.ink}>Investigate early</HaloLabel>

      <RatingGlyph level={1} cx={176} cy={246} />
      <HaloLabel x={188} y={251} anchor="start" size={14.2} weight={600} fill={c.ink}>Check details</HaloLabel>

      <RatingGlyph level={0} cx={312} cy={246} />
      <HaloLabel x={324} y={251} anchor="start" size={14.2} weight={600} fill={c.muted}>Lower priority</HaloLabel>
    </StaticFigure>
  );
}

function Mechanism({ kind }) {
  if (kind === 'ionosphere') {
    return (
      <StaticFigure fitPhone
        title="The radio path cuts through ionospheric layers"
        caption="Schematic. The lower D region drives high-frequency absorption. Free electrons along the entire ray contribute to group delay. The height and density of each region vary."
        viewBox="0 0 450 212"
      >
        {/* Earth limb */}
        <path d="M 18 184 Q 225 138 432 184 L 432 210 L 18 210 Z" fill={c.surfaceMuted} />
        <path d="M 18 184 Q 225 138 432 184" fill="none" stroke={c.axis} strokeWidth="2.5" />
        <HaloLabel x={225} y={194} size={14.2} weight={650} fill={c.muted}>Earth surface</HaloLabel>

        {/* D, E, F ionospheric arcs */}
        {[
          ['D region', c.warning, 158, '2 3'],
          ['E region', c.secondary, 124, '4 3'],
          ['F region', c.primary, 86, '6 4'],
        ].map(([label, col, yEdge, dash]) => (
          <g key={label}>
            <path d={`M 20 ${yEdge} Q 180 ${yEdge - 39} 340 ${yEdge - 17}`} fill="none" stroke={col} strokeWidth="2.6" strokeDasharray={dash} />
            <HaloLabel x={350} y={yEdge - 10} anchor="start" size={14.2} weight={650} fill={col}>{label}</HaloLabel>
          </g>
        ))}
        <HaloLabel x={350} y={95} anchor="start" size={14.2} weight={550} fill={c.primary}>(peak TEC)</HaloLabel>

        {/* Radio ray from ground station to satellite */}
        <Arrow x1={122} y1={164} x2={278} y2={24} color={c.ink} width={2.4} head={8} />
        <circle cx="122" cy="164" r="5.5" fill={c.primary} />
        <HaloLabel x={110} y={176} anchor="end" size={14.2} weight={650} fill={c.ink}>Ground</HaloLabel>
        <HaloLabel x={288} y={30} anchor="start" size={14.2} weight={700} fill={c.ink}>Radio ray</HaloLabel>
      </StaticFigure>
    );
  }

  const debris = kind === 'impact';
  return (
    <StaticFigure fitPhone
      title={debris ? 'A Whipple shield spreads a fragment cloud' : 'A particle track crosses a sensitive region'}
      caption={
        debris
          ? 'Schematic. The front bumper breaks up a projectile. The standoff gap allows the fragment cloud to spread before reaching the rear wall.'
          : 'Schematic. A heavy ion deposits charge along its track. A nearby sensitive circuit region collects part of that charge, which can disturb its stored state.'
      }
      viewBox="0 0 450 202"
    >
      {debris ? (
        <>
          {/* Incoming debris particle */}
          <Arrow x1={22} y1={94} x2={152} y2={94} color={c.warning} width={2.8} head={8} />
          <circle cx="56" cy="94" r="5" fill={c.warning} />
          {/* Front bumper */}
          <rect x="156" y="34" width="10" height="120" rx="2" fill={c.primary} fillOpacity="0.28" stroke={c.primary} strokeWidth="2" />
          {/* Fragment cloud cone */}
          <path d="M 166 94 L 352 40 V 148 Z" fill={c.accent} fillOpacity="0.16" stroke={c.accent} strokeWidth="1.6" strokeDasharray="5 4" />
          {[[208, 86], [234, 102], [262, 74], [286, 114], [312, 84], [326, 126], [328, 60]].map(([px, py], i) => (
            <circle key={i} cx={px} cy={py} r="2.8" fill={c.accent} />
          ))}
          {/* Rear wall */}
          <rect x="352" y="28" width="14" height="132" rx="2" fill={c.primary} fillOpacity="0.35" stroke={c.primary} strokeWidth="2" />
          <Dimension x1={166} y1={154} x2={352} y2={154} label="Standoff gap" offset={16} color={c.muted} size={14.2} />

          <HaloLabel x={82} y={76} size={14.2} weight={650} fill={c.warning}>Projectile</HaloLabel>
          <HaloLabel x={161} y={24} size={14.2} weight={700} fill={c.primary}>Bumper</HaloLabel>
          <HaloLabel x={256} y={96} size={14.2} weight={650} fill={c.accent}>Fragment cloud</HaloLabel>
          <HaloLabel x={374} y={98} anchor="start" size={14.2} weight={700} fill={c.primary}>Rear wall</HaloLabel>
        </>
      ) : (
        <>
          {/* Silicon substrate */}
          <rect x="154" y="34" width="268" height="122" rx="6" fill={c.primary} fillOpacity="0.12" stroke={c.primary} strokeWidth="2" />
          {/* Sensitive volume */}
          <rect x="248" y="76" width="114" height="54" rx="5" fill={c.warning} fillOpacity="0.2" stroke={c.warning} strokeWidth="2.2" />
          {/* Ionization plume + heavy ion arrow */}
          <line x1="154" y1="74" x2="368" y2="122" stroke={c.accent} strokeWidth="11" strokeLinecap="round" opacity="0.22" />
          <Arrow x1={26} y1={52} x2={372} y2={124} color={c.accent} width={2.8} head={8} />
          {[[268, 94], [292, 108], [316, 100], [336, 118]].map(([px, py], i) => (
            <circle key={i} cx={px} cy={py} r="3" fill={c.danger} />
          ))}

          <HaloLabel x={84} y={40} size={14.2} weight={650} fill={c.accent}>Heavy ion</HaloLabel>
          <HaloLabel x={288} y={54} size={14.2} weight={650} fill={c.primary}>Silicon device</HaloLabel>
          <HaloLabel x={305} y={146} size={14.2} weight={700} fill={c.warning}>Sensitive volume</HaloLabel>
          <HaloLabel x={225} y={182} size={14.2} weight={550} fill={c.muted}>Collected charge can flip stored state</HaloLabel>
        </>
      )}
    </StaticFigure>
  );
}

/* ───────────── 6 Upgraded Physics-Rich Schematic Illustrations ───────────── */

function CmeStructure() {
  return (
    <StaticFigure fitPhone
      title="A disturbance passes a monitor"
      caption="Schematic passage order and linked Bz trace. A shock jumps speed and density ahead of a turbulent compressed sheath; the following magnetic cloud carries a smoother, rotating magnetic field."
      viewBox="0 0 450 236"
    >
      {/* Top schematic panel: CME cross-section moving right-to-left or arriving left-to-right */}
      {/* Quiet wind zone (left), Shock, Sheath, Flux rope ejecta (right) */}
      <rect x="14" y="18" width="96" height="98" rx="6" fill={c.surfaceMuted} opacity="0.55" />
      <rect x="110" y="18" width="98" height="98" fill={c.warning} fillOpacity="0.14" />
      <rect x="208" y="18" width="228" height="98" rx="6" fill={c.violet} fillOpacity="0.13" />

      {/* Curved shock front */}
      <path d="M 116 18 Q 100 67 116 116" fill="none" stroke={c.danger} strokeWidth="3" />
      {/* Turbulent sheath wiggly field */}
      <path d="M 128 42 Q 140 58 128 74 T 142 98 M 162 34 Q 178 52 160 72 T 178 102" fill="none" stroke={c.warning} strokeWidth="2" />
      {/* Smooth magnetic cloud flux rope */}
      <ellipse cx="322" cy="67" rx="84" ry="38" fill="none" stroke={c.violet} strokeWidth="2.4" />
      <ellipse cx="322" cy="67" rx="54" ry="23" fill="none" stroke={c.violet} strokeWidth="1.8" strokeDasharray="5 3" />
      <Arrow x1={264} y1={52} x2={292} y2={42} color={c.violet} width={2} head={6.5} />
      <Arrow x1={380} y1={82} x2={352} y2={92} color={c.violet} width={2} head={6.5} />

      <HaloLabel x={60} y={42} size={14.2} weight={650} fill={c.muted}>Quiet</HaloLabel>
      <HaloLabel x={60} y={62} size={14.2} weight={550} fill={c.muted}>wind</HaloLabel>
      <HaloLabel x={108} y={13} size={14.2} weight={700} fill={c.danger}>Shock</HaloLabel>
      <HaloLabel x={160} y={40} size={14.2} weight={700} fill={c.warning}>Sheath</HaloLabel>
      <HaloLabel x={322} y={72} size={14.2} weight={700} fill={c.violet}>Ejecta (flux rope)</HaloLabel>

      {/* Bottom linked Bz trace */}
      <line x1="20" x2="436" y1="176" y2="176" stroke={c.axis} strokeWidth="1.3" strokeDasharray="3 3" />
      <path d="M 20 176 H 110 L 122 156 L 136 196 L 154 162 L 172 198 L 190 170 L 208 182 C 254 218 358 218 408 164 L 436 172" fill="none" stroke={c.primary} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M 208 176 L 208 182 C 254 218 358 218 394 176 Z" fill={c.danger} fillOpacity="0.18" />

      <HaloLabel x={22} y={148} anchor="start" size={14.2} weight={700} mono fill={c.ink}>IMF Bz</HaloLabel>
      <HaloLabel x={22} y={172} anchor="start" size={14.2} mono fill={c.muted}>0 nT</HaloLabel>
      <HaloLabel x={312} y={226} size={14.2} weight={650} fill={c.danger}>Sustained southward Bz &lt; 0</HaloLabel>
    </StaticFigure>
  );
}

function DungeyCycle() {
  const ex = 210;
  const ey = 114;
  return (
    <StaticFigure fitPhone
      title="The Dungey cycle"
      caption="A schematic sequence. Southward solar-wind magnetic field reconnects on the dayside, open field lines sweep over the poles into the tail, reconnect there, and return sunward."
      viewBox="0 0 450 236"
    >
      {/* Incoming southward IMF lines */}
      <Arrow x1={38} y1={42} x2={38} y2={182} color={c.danger} width={2.2} head={7} />
      <Arrow x1={74} y1={48} x2={74} y2={176} color={c.danger} width={2.2} head={7} />
      <HaloLabel x={38} y={28} size={14.2} weight={700} fill={c.danger}>Bz &lt; 0</HaloLabel>

      {/* Dayside closed dipole lobe */}
      <path d={`M ${ex} ${ey - 16} C 122 36 122 192 ${ex} ${ey + 16}`} fill="none" stroke={c.primary} strokeWidth="2.4" />

      {/* Open reconnected field lines sweeping tailward over north and south poles */}
      <path d={`M ${ex} ${ey - 16} C 194 40 286 24 420 26`} fill="none" stroke={c.secondary} strokeWidth="2.4" />
      <path d={`M ${ex} ${ey + 16} C 194 188 286 204 420 202`} fill="none" stroke={c.secondary} strokeWidth="2.4" />
      <Arrow x1={276} y1={32} x2={342} y2={28} color={c.secondary} width={2} head={7} />
      <Arrow x1={276} y1={196} x2={342} y2={200} color={c.secondary} width={2} head={7} />

      {/* Tail stretched closed lobe + return flow */}
      <path d={`M ${ex + 10} ${ey - 12} C 284 74 344 96 352 114 C 344 132 284 154 ${ex + 10} ${ey + 12}`} fill="none" stroke={c.primary} strokeWidth="2.4" />
      {/* Disconnected plasmoid / tailward outflow right of tail X-line */}
      <path d="M 432 72 Q 368 114 432 156" fill="none" stroke={c.muted} strokeWidth="2" strokeDasharray="5 3" />

      {/* Sunward return flow arrow inside plasma sheet */}
      <Arrow x1={330} y1={114} x2={252} y2={114} color={c.warning} width={2.4} head={7} />

      {/* Dayside & Tail X-lines */}
      {[120, 360].map((xx, idx) => (
        <g key={xx}>
          <circle cx={xx} cy={ey} r="10" fill={c.warning} fillOpacity="0.22" stroke={c.warning} strokeWidth="2" />
          <path d={`M ${xx - 5} ${ey - 5} L ${xx + 5} ${ey + 5} M ${xx + 5} ${ey - 5} L ${xx - 5} ${ey + 5}`} stroke={c.warning} strokeWidth="2.2" />
          <HaloLabel x={idx === 0 ? xx - 8 : xx} y={ey - 18} size={14.2} weight={700} fill={c.warning}>
            {idx === 0 ? 'Dayside X' : 'Tail X'}
          </HaloLabel>
        </g>
      ))}

      <EarthGlyph cx={ex} cy={ey} r={17} sunDir={-1} label="" />
      <HaloLabel x={ex} y={ey + 36} size={14.2} weight={700} fill={c.ink}>Earth</HaloLabel>
      <HaloLabel x={306} y={54} size={14.2} weight={650} fill={c.secondary}>Tailward flux</HaloLabel>
      <HaloLabel x={294} y={136} size={14.2} weight={650} fill={c.warning}>Return flow</HaloLabel>
      <HaloLabel x={225} y={224} size={14.2} weight={550} fill={c.muted}>Reconnection links solar wind energy into geospace</HaloLabel>
    </StaticFigure>
  );
}

function ChargingSchematic() {
  return (
    <StaticFigure fitPhone
      title="Two ways charge reaches spacecraft materials"
      caption="Surface charging depends on plasma current balance and photoemission at an exposed skin. Deep-dielectric charging occurs when penetrating MeV electrons build an internal electric field inside insulation."
      viewBox="0 0 450 232"
    >
      {/* Vertical divider between Surface and Deep charging */}
      <line x1="225" x2="225" y1="16" y2="216" stroke={c.line} strokeWidth="1.5" strokeDasharray="4 4" />

      {/* LEFT PANEL: Surface charging */}
      <HaloLabel x={112} y={26} size={14.2} weight={700} fill={c.ink}>Surface charging</HaloLabel>
      <rect x="28" y="132" width="168" height="44" rx="5" fill={c.primary} fillOpacity="0.18" stroke={c.primary} strokeWidth="2" />
      <HaloLabel x={112} y={159} size={14.2} weight={700} fill={c.primary} halo={c.surface}>Spacecraft skin (V_s)</HaloLabel>

      {/* Current balance arrows */}
      <Arrow x1={52} y1={52} x2={52} y2={128} color={c.danger} width={2.2} head={7} />
      <HaloLabel x={52} y={46} size={14.2} weight={700} fill={c.danger}>e⁻</HaloLabel>

      <Arrow x1={112} y1={52} x2={112} y2={128} color={c.secondary} width={2.2} head={7} />
      <HaloLabel x={112} y={46} size={14.2} weight={700} fill={c.secondary}>ions</HaloLabel>

      <Arrow x1={170} y1={128} x2={170} y2={52} color={c.warning} width={2.2} head={7} dashed="5 3" />
      <HaloLabel x={170} y={46} size={14.2} weight={700} fill={c.warning}>photo e⁻</HaloLabel>

      <HaloLabel x={112} y={204} size={14.2} weight={550} fill={c.muted}>Net current sets V_s</HaloLabel>

      {/* RIGHT PANEL: Internal / deep dielectric charging */}
      <HaloLabel x={338} y={22} size={14.2} weight={700} fill={c.ink}>Internal charging</HaloLabel>
      {/* Dielectric insulator block + grounded backing */}
      <rect x="254" y="98" width="168" height="68" rx="4" fill={c.warning} fillOpacity="0.16" stroke={c.warning} strokeWidth="2" />
      <rect x="254" y="166" width="168" height="16" rx="2" fill={c.axis} fillOpacity="0.35" stroke={c.axis} strokeWidth="1.6" />

      {/* Penetrating MeV electrons */}
      {[286, 338, 390].map(px => (
        <Arrow key={px} x1={px} y1={56} x2={px} y2={128} color={c.danger} width={2} head={6.5} />
      ))}
      <HaloLabel x={338} y={48} size={14.2} weight={700} fill={c.danger}>MeV electrons</HaloLabel>

      {/* Buried negative charge layer & internal E field */}
      <HaloLabel x={312} y={138} size={14.2} weight={700} mono fill={c.danger} halo={c.surface}>− − − −</HaloLabel>
      <Arrow x1={382} y1={134} x2={382} y2={160} color={c.accent} width={2.2} head={6} />
      <HaloLabel x={402} y={152} size={14.2} weight={700} fill={c.accent} halo={c.surface}>E</HaloLabel>

      <HaloLabel x={338} y={196} size={14.2} weight={600} fill={c.muted}>Grounded base</HaloLabel>
      <HaloLabel x={338} y={216} size={14.2} weight={550} fill={c.danger}>Breakdown if E &gt; E_crit</HaloLabel>
    </StaticFigure>
  );
}

function OutgassingSchematic() {
  return (
    <StaticFigure fitPhone
      title="An outgassing path to an optical surface"
      caption="Released volatile molecules travel along line-of-sight paths in high vacuum. A cold optical surface or radiator can condense a thin film that reduces transmission or raises solar absorptance."
      viewBox="0 0 450 218"
    >
      {/* Warm adhesive / MLI vent source on left */}
      <rect x="20" y="64" width="104" height="92" rx="6" fill={c.warning} fillOpacity="0.18" stroke={c.warning} strokeWidth="2.2" />
      <HaloLabel x={72} y={102} size={14.2} weight={700} fill={c.ink} halo={c.surface}>Warm</HaloLabel>
      <HaloLabel x={72} y={122} size={14.2} weight={700} fill={c.ink} halo={c.surface}>adhesive</HaloLabel>
      <HaloLabel x={72} y={144} size={14.2} weight={550} fill={c.warning} halo={c.surface}>T_hot</HaloLabel>

      {/* Venting plume cone in vacuum */}
      <path d="M 124 94 L 326 42 V 176 L 124 126 Z" fill={c.violet} fillOpacity="0.12" />
      <Arrow x1={128} y1={98} x2={316} y2={62} color={c.violet} width={2} head={7} dashed="5 3" />
      <Arrow x1={128} y1={110} x2={316} y2={110} color={c.violet} width={2.2} head={7} />
      <Arrow x1={128} y1={122} x2={316} y2={156} color={c.violet} width={2} head={7} dashed="5 3" />

      {/* Cold optical surface + condensed film on right */}
      <rect x="320" y="42" width="12" height="134" rx="2" fill={c.violet} fillOpacity="0.45" stroke={c.violet} strokeWidth="1.6" />
      <rect x="332" y="42" width="96" height="134" rx="6" fill={c.cyan} fillOpacity="0.18" stroke={c.cyan} strokeWidth="2.2" />

      <HaloLabel x={224} y={32} size={14.2} weight={650} fill={c.violet}>Vacuum line-of-sight plume</HaloLabel>
      <HaloLabel x={380} y={102} size={14.2} weight={700} fill={c.ink} halo={c.surface}>Cold</HaloLabel>
      <HaloLabel x={380} y={122} size={14.2} weight={700} fill={c.ink} halo={c.surface}>optic</HaloLabel>
      <HaloLabel x={380} y={144} size={14.2} weight={600} fill={c.cyan} halo={c.surface}>T_cold</HaloLabel>

      <HaloLabel x={286} y={200} size={14.2} weight={650} fill={c.violet}>Condensed film lowers transmittance</HaloLabel>
    </StaticFigure>
  );
}

function ThermalCycleSchematic() {
  return (
    <StaticFigure fitPhone
      title="A thermal cycle loads a bonded joint"
      caption="Orbital sunlight and eclipse drive repeated temperature swings ΔT. Two bonded materials with different coefficients of thermal expansion (α₁ ≠ α₂) expand unequally, cycling shear stress at the bond."
      viewBox="0 0 450 236"
    >
      {/* Top strip: orbital temperature swing */}
      <rect x="26" y="18" width="184" height="82" fill={c.warning} fillOpacity="0.12" />
      <rect x="210" y="18" width="136" height="82" fill={c.primary} fillOpacity="0.12" />
      <rect x="346" y="18" width="84" height="82" fill={c.warning} fillOpacity="0.12" />

      <path d="M 26 78 C 80 32 146 32 210 34 C 242 86 294 90 346 88 C 378 44 404 36 430 34" fill="none" stroke={c.accent} strokeWidth="2.8" />
      <Dimension x1={210} y1={34} x2={210} y2={88} label="ΔT" offset={22} color={c.accent} size={14.2} />

      <HaloLabel x={108} y={78} size={14.2} weight={700} fill={c.warning}>Sunlight (T_max)</HaloLabel>
      <HaloLabel x={278} y={32} size={14.2} weight={700} fill={c.primary}>Eclipse (T_min)</HaloLabel>

      {/* Bottom schematic: bimaterial bonded joint expanding unequally */}
      <rect x="46" y="132" width="358" height="32" rx="4" fill={c.warning} fillOpacity="0.22" stroke={c.warning} strokeWidth="2" />
      <rect x="74" y="164" width="302" height="32" rx="4" fill={c.secondary} fillOpacity="0.22" stroke={c.secondary} strokeWidth="2" />

      {/* Shear arrows along bond line */}
      <Arrow x1={120} y1={148} x2={58} y2={148} color={c.danger} width={2.2} head={6.5} />
      <Arrow x1={330} y1={148} x2={392} y2={148} color={c.danger} width={2.2} head={6.5} />

      <HaloLabel x={225} y={153} size={14.2} weight={700} fill={c.ink} halo={c.surface}>High-CTE layer (α₁)</HaloLabel>
      <HaloLabel x={225} y={185} size={14.2} weight={700} fill={c.ink} halo={c.surface}>Low-CTE substrate (α₂)</HaloLabel>
      <HaloLabel x={225} y={222} size={14.2} weight={650} fill={c.danger}>Repeated ΔT cycles shear stress σ ∝ E Δα ΔT</HaloLabel>
    </StaticFigure>
  );
}

function ForecastLine() {
  return (
    <StaticFigure fitPhone
      title="Observe a disturbance along the Sun–Earth line"
      caption="Coronagraph imaging near the Sun gives 1–3 days of uncertain notice. An upstream L1 monitor 1.5 million km from Earth measures speed and Bz directly with roughly 30–60 minutes of lead time."
      viewBox="0 0 450 220"
    >
      {/* Sun-Earth baseline */}
      <line x1="68" x2="394" y1="112" y2="112" stroke={c.axis} strokeWidth="1.5" strokeDasharray="4 4" />

      {/* Sun on left */}
      <circle cx="48" cy="112" r="24" fill={c.warning} fillOpacity="0.26" stroke={c.warning} strokeWidth="2.4" />
      <HaloLabel x={48} y={117} size={14.2} weight={700} fill={c.ink} halo={c.plot}>Sun</HaloLabel>

      {/* Expanding CME arc */}
      <path d="M 134 52 Q 178 112 134 172" fill="none" stroke={c.accent} strokeWidth="3" />
      <path d="M 148 64 Q 186 112 148 160" fill="none" stroke={c.accent} strokeWidth="1.8" strokeDasharray="4 4" />
      <Arrow x1={164} y1={112} x2={220} y2={112} color={c.accent} width={2.4} head={7.5} />
      <HaloLabel x={166} y={40} size={14.2} weight={700} fill={c.accent}>CME front</HaloLabel>

      {/* L1 monitor upstream of Earth */}
      <rect x="292" y="102" width="18" height="20" rx="3" fill={c.primary} stroke={c.surface} strokeWidth="1.5" />
      <line x1="282" x2="320" y1="112" y2="112" stroke={c.primary} strokeWidth="2" />
      <HaloLabel x={301} y={84} size={14.2} weight={700} fill={c.primary}>L1 monitor</HaloLabel>
      <HaloLabel x={301} y={142} size={14.2} weight={600} fill={c.muted}>In-situ Bz, v</HaloLabel>

      {/* Magnetopause arc + Earth on right */}
      <path d="M 382 70 Q 354 112 382 154" fill="none" stroke={c.secondary} strokeWidth="2.2" />
      <EarthGlyph cx={402} cy={112} r={18} sunDir={-1} label="" />
      <HaloLabel x={402} y={148} size={14.2} weight={700} fill={c.ink}>Earth</HaloLabel>

      {/* Lead-time dimensions */}
      <Dimension x1={48} y1={174} x2={301} y2={174} label="1–3 days notice" offset={18} color={c.muted} size={14.2} />
      <Dimension x1={301} y1={174} x2={402} y2={174} label="30–60 min" offset={18} color={c.primary} size={14.2} />
    </StaticFigure>
  );
}

const figures = {
  'solar-structure-and-radiation': <Sun />,
  'sunspots-and-the-solar-cycle': <Cycle />,
  'flares-and-radio-blackouts': <FlareScale />,
  'solar-wind-and-imf': <Spiral />,
  'coronal-mass-ejections': <CmeStructure />,
  'magnetosphere-introduction': <Magnetosphere />,
  'geomagnetic-dipole-and-l-shells': <Belts showShells />,
  'reconnection-and-energy-input': <DungeyCycle />,
  'radiation-belts-and-the-south-atlantic-anomaly': <Belts />,
  'drift-shells-and-trapping': <Belts motion />,
  'upper-atmosphere-introduction': <Atmosphere />,
  'ionosphere-and-radio-propagation': <Mechanism kind="ionosphere" />,
  'single-event-effects': <Mechanism kind="track" />,
  'spacecraft-charging': <ChargingSchematic />,
  'vacuum-outgassing-and-contamination': <OutgassingSchematic />,
  'thermal-cycling-and-material-degradation': <ThermalCycleSchematic />,
  'impact-protection-and-debris-mitigation': <Mechanism kind="impact" />,
  'forecasting-introduction': <ForecastLine />,
  'environments-across-orbital-regimes': <Hazards />,
};

export default function Illustration({ lesson }) {
  const sequence = sequences[lesson.id];
  return sequence ? <Flow data={sequence} /> : figures[lesson.id] ?? null;
}
