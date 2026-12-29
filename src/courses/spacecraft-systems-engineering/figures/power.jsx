import React from 'react';
import { EarthGlyph } from '../../../components/lab/FigureKit.jsx';
import { Arrow, Battery, Board, Camera, c, Hatch, Label, Line } from './parts.jsx';
import { Bars, Box, curve, Dot, Key, Plot } from './plots.jsx';
import { cameraStart, chargeCurve, panelOutput } from '../labs/experiments.js';
import { eclipseGeometry, EARTH_RADIUS_KM } from '../labs/models.js';

const orbit = eclipseGeometry({ altitudeKm: 550, betaDeg: 0 });
const wire = c.accent;

function Supply() {
  return (
    <>
      <Label x={64} y={30}>
        Array
      </Label>
      <Box x={17} y={53} w={94} h={58} color={wire} />
      <Line d="M40 53v58M64 53v58M88 53v58M17 82h94" color={wire} />
      <Arrow x1={114} y1={82} x2={148} y2={82} color={wire} />
      <Box x={150} y={58} w={106} h={48} color={wire}>
        Regulator
      </Box>
      <Arrow x1={258} y1={82} x2={293} y2={82} color={wire} />
      <Box x={295} y={58} w={90} h={48} color={wire}>
        90 W
      </Box>
      <Label x={340} y={30}>
        Imaging
      </Label>
      <Arrow x1={188} y1={108} x2={188} y2={191} color={wire} />
      <Arrow x1={217} y1={191} x2={217} y2={108} color={wire} />
      <Label x={174} y={158} anchor="end">
        Charge
      </Label>
      <Label x={233} y={158} anchor="start">
        Discharge
      </Label>
      <Battery x={179} y={196} fraction={0.7} />
      <Label x={203} y={249}>
        Battery
      </Label>
    </>
  );
}

function Daylight() {
  return (
    <>
      <Label x={130} y={31}>
        Sunlight · 60 min
      </Label>
      <Label x={316} y={31}>
        35.6 min
      </Label>
      <Box x={16} y={48} w={231} h={72} color={wire} />
      <Hatch x={247} y={48} width={137} height={72} color={c.axis} />
      <Battery x={40} y={72} fraction={0.74} />
      <Arrow x1={104} y1={84} x2={169} y2={84} color={wire} />
      <Battery x={182} y={72} fraction={1} />
      <Label x={130} y={149}>
        Room to recharge
      </Label>
      <Label x={316} y={149}>
        Eclipse
      </Label>
      <Line d="M16 166v9H384v-9" />
      <Label x={200} y={202}>
        One orbit · 95.6 min
      </Label>
    </>
  );
}

function Beta() {
  const radius = 47;
  const reach = (radius * (EARTH_RADIUS_KM + 550)) / EARTH_RADIUS_KM;
  return (
    <>
      <Arrow x1={18} y1={23} x2={69} y2={23} color={wire} width={3} head={12} />
      <Label x={81} y={28} anchor="start">
        Sunlight
      </Label>
      <Key x={211} y={28} color={c.ink}>
        Orbit plane
      </Key>
      {[0, 60, 75].map((angle, i) => {
        const clear = angle > orbit.criticalBetaDeg;
        return (
          <g key={angle} transform={`translate(${64 + i * 131} 109)`}>
            <rect x="0" y={-radius} width="65" height={radius * 2} fill={c.primary} opacity=".2" />
            <Line d="M0 -47H65M0 47H65" dash="4 2" color={c.primary} />
            <circle r={radius} fill={c.plot} stroke={c.axis} strokeWidth="2" />
            <g transform={`rotate(${-angle})`}>
              <Line d={`M${-reach} 0H${reach}`} color={c.ink} width={3} />
              <circle cx={reach} r="4" fill={clear ? wire : c.primary} />
            </g>
            <Label x={0} y={82}>
              {angle}°
            </Label>
            <Label x={0} y={106}>
              {clear ? 'Clear' : 'In shadow'}
            </Label>
          </g>
        );
      })}
    </>
  );
}

function Shadow() {
  const r = 122;
  const R = (r * EARTH_RADIUS_KM) / (EARTH_RADIUS_KM + 550);
  const x = Math.sqrt(r * r - R * R);
  return (
    <>
      <rect x={174} y={148 - R} width={210} height={2 * R} fill={c.axis} opacity=".13" />
      {[79, 148, 217].map((y) => (
        <Arrow key={y} x1={8} x2={50} y1={y} y2={y} color={wire} />
      ))}
      <circle cx="174" cy="148" r={r} fill="none" stroke={wire} strokeWidth="3" />
      <Line d={`M${174 + x} ${148 - R}A122 122 0 0 1 ${174 + x} ${148 + R}`} width={7} color={c.primary} />
      <EarthGlyph cx={174} cy={148} r={R} sunDir={-1} label="" />
      <Line d={`M${174 + x} ${148 - R}L174 148L${174 + x} ${148 + R}`} dash="5 4" color={c.ink} />
      <Label x={129} y={154}>
        Earth
      </Label>
      <Label x={343} y={140}>
        Dark arc
      </Label>
      <Label x={343} y={167}>
        {(orbit.eclipseFraction * 360).toFixed(2)}°
      </Label>
    </>
  );
}

function ShadowMinutes() {
  return (
    <>
      <Plot
        xt={[0, 15, 30, 45, 60, 75, 90]}
        yt={[0, 10, 20, 30, 40]}
        yTitle="Eclipse (min)"
        xTitle="Beta angle (degrees)"
        lines={[[curve(0, 90, (betaDeg) => eclipseGeometry({ altitudeKm: 550, betaDeg }).eclipseMin, 360)]]}
      >
        {(x, y) =>
          [0, 60, orbit.criticalBetaDeg].map((betaDeg) => (
            <Dot key={betaDeg} x={x(betaDeg)} y={y(eclipseGeometry({ altitudeKm: 550, betaDeg }).eclipseMin)} />
          ))
        }
      </Plot>
    </>
  );
}

function Split() {
  const direct = 53.26 / 0.85;
  const recharge = panelOutput().requiredW - direct;
  return (
    <>
      <Label x={200} y={27}>
        106.46 W from the array
      </Label>
      <rect x="16" y="49" width={(368 * direct) / (direct + recharge)} height="36" fill={wire} opacity=".7" />
      <Hatch x={16 + (368 * direct) / (direct + recharge)} y={49} width={(368 * recharge) / (direct + recharge)} height={36} color={wire} />
      {[direct, recharge].map((v, i) => (
        <g key={i} transform={`translate(${116 + i * 193} 0)`}>
          <Arrow x1={0} x2={0} y1={88} y2={126} color={wire} />
          <Label x={0} y={152}>
            {v.toFixed(2)} W
          </Label>
          <Label x={0} y={180}>
            {i ? 'Recharge' : 'Run loads'}
          </Label>
        </g>
      ))}
    </>
  );
}

function Fade() {
  return (
    <Plot
      xt={[0, 1, 2, 3, 4, 5]}
      yt={[260, 280, 300, 320]}
      xTitle="Years in service"
      yTitle="Power per square metre (W/m²)"
      lines={[[curve(0, 5, (t) => panelOutput(0, t).eolPerArea), wire]]}
    >
      {(x, y) => [0, 5].map((i) => <Dot key={i} x={x(i)} y={y(panelOutput(0, i).eolPerArea)} color={wire} />)}
    </Plot>
  );
}

export function PanelTilt({ angle }) {
  const half = 116 * Math.cos((angle * Math.PI) / 180);
  const rise = 116 * Math.sin((angle * Math.PI) / 180);
  return (
    <>
      <Label x={200} y={24}>
        Width facing the Sun
      </Label>
      <Line d={`M${200 - half} 58v-9h${2 * half}v9`} color={wire} width={3} />
      {[-1, -0.5, 0, 0.5, 1].map((t) => (
        <Arrow key={t} x1={200 + t * 116} x2={200 + t * 116} y1={66} y2={92} color={wire} />
      ))}
      <path d={`M${200 - half} 96h${2 * half}V${220 - rise}L${200 - half} ${220 + rise}Z`} fill={wire} opacity=".15" />
      <Line d="M63 220H337" dash="5 4" />
      <g transform={`translate(200 220) rotate(${-angle})`}>
        <Line d="M-116 0H116" color={c.primary} width={10} />
        <Line d="M0 0V-98" color={c.ink} dash="5 4" />
      </g>
      <Dot x={200} y={220} />
      <Label x={374} y={322} anchor="end">
        Tilt · {angle}°
      </Label>
    </>
  );
}

function Charge() {
  return (
    <>
      <g transform="translate(28 64) scale(7)">
        <Battery x={0} y={0} fraction={0.8} />
      </g>
      <Label x={149} y={39}>
        80% remaining
      </Label>
      <Label x={326} y={39}>
        20% used
      </Label>
      <Line d="M149 46v39M300 46v39" color={c.ink} />
    </>
  );
}

function Nameplate() {
  return (
    <Bars
      max={53.33}
      rows={[
        ['Delivered to loads', 9.6, '9.60 Wh', wire],
        ['Drawn from battery', 10.67, '10.67 Wh', wire],
        ['Installed capacity', 53.33, '53.33 Wh', c.secondary],
      ]}
    />
  );
}

function Branch() {
  return (
    <>
      <Label x={19} y={30} anchor="start">
        28 V supply
      </Label>
      <Line d="M66 44V204M66 78H207M66 204H128" color={wire} width={4} />
      <Line d="M128 204L180 167" width={4} color={wire} />
      <Line d="M182 204H232" dash="4 4" />
      {[78, 204].map((y, i) => (
        <g key={y}>
          {[128, 182].map((x) => (
            <Dot key={x} x={x} y={y} color={wire} />
          ))}
          <Label x={152} y={y + (i ? 36 : -18)}>
            {i ? 'Open' : 'Closed'}
          </Label>
        </g>
      ))}
      <Arrow x1={205} y1={78} x2={232} y2={78} color={wire} />
      <Board x={235} y={58} />
      <Camera x={267} y={199} />
      <Label x={267} y={126}>
        Computer on
      </Label>
      <Label x={267} y={254}>
        Camera off
      </Label>
    </>
  );
}

function Pulse() {
  return (
    <>
      <Plot
        xt={[0, 10, 20, 30, 40, 50]}
        yt={[0, 0.5, 1, 1.5, 2, 2.5]}
        xTitle="Time (ms)"
        yTitle="Camera current at 28 V (A)"
        lines={[
          [cameraStart(50), wire],
          [
            [
              [0, 1.9],
              [50, 1.9],
            ],
            c.ink,
            '6 4',
          ],
        ]}
      />
      <Key y={267} color={wire}>
        Current
      </Key>
      <Key y={267} x={169} color={c.ink} dash="6 4">
        1.9 A threshold
      </Key>
    </>
  );
}

function Recharge({ compare = false }) {
  const lines = [[chargeCurve(94), wire]];
  if (compare) lines.push([chargeCurve(85), c.primary, '6 4']);
  return (
    <>
      <Plot xt={[0, 95.6, 191.2, 286.8]} yt={[80, 90, 100, 110, 120]} yTitle="Stored energy (Wh)" xTitle="Time (min)" lines={lines}>
        {(x) =>
          [60, 155.6, 251.2].map((t) => <rect key={t} x={x(t)} y={49} width={x(35.6) - x(0)} height={135} fill={c.axis} opacity=".12" />)
        }
      </Plot>
      <Key y={269} color={wire}>
        94 W array
      </Key>
      {compare ? (
        <Key x={207} y={269} dash="6 4">
          85 W array
        </Key>
      ) : (
        <Label x={382} y={269} anchor="end">
          Shading = eclipse
        </Label>
      )}
    </>
  );
}

export default {
  'electrical-power-introduction': [268, Supply],
  'power-check': [222, Daylight],
  'beta-section': [232, Beta],
  'sunlight-and-eclipse': [294, Shadow],
  'shadow-minutes': [250, ShadowMinutes],
  'split-sun': [200, Split],
  'cell-fade': [250, Fade],
  'charge-slice': [258, Charge],
  nameplate: [182, Nameplate],
  'branch-break': [274, Branch],
  'trip-pulse': [287, Pulse],
  'charge-slope': [288, Recharge],
  'recharge-race': [288, () => <Recharge compare />],
};
