import React, { useMemo, useState } from 'react';
import { EARTH_KM, DEG, BANDS, BAND_OPTIONS } from './physics.js';
import { COLOR, BAND_COLOR } from './palette.js';
import { clamp, fix, signed, lenParts } from './numeric.js';
import { niceCeil, pathOf, curve } from './plot-math.js';
import { Slider, Choice, Toggle, Metric, Figure, LabFrame } from './controls.jsx';
import { Tag, Plot } from './Plot.jsx';

const FAN_ANGLES = [0.5, 1.3, 2.4, 3.1, 4.0, 5.1, 6.4, 8.0, 10, 12.5, 15.6, 19.5];

export function beamHeightKm(rKm, elevDeg, ke, hAntKm) {
  const kea = ke * EARTH_KM;
  const s = Math.sin(elevDeg * DEG);
  return Math.sqrt(rKm * rKm + kea * kea + 2 * rKm * kea * s) - kea + hAntKm;
}
export function groundRangeKm(rKm, elevDeg, ke, hKm) {
  const kea = ke * EARTH_KM;
  return kea * Math.asin(clamp((rKm * Math.cos(elevDeg * DEG)) / (kea + hKm), -1, 1));
}
function beamPath(elevDeg, ke, hAntKm, rMax, n = 150) {
  const s = [];
  const h = [];
  for (let i = 0; i <= n; i++) {
    const r = (rMax * i) / n;
    const hh = beamHeightKm(r, elevDeg, ke, hAntKm);
    s.push(groundRangeKm(r, elevDeg, ke, hh));
    h.push(hh);
  }
  return { s, h };
}

export function PropagationLab() {
  const [grad, setGrad] = useState(-39);
  const [elev, setElev] = useState(1.5);
  const [bw, setBw] = useState(1);
  const [hAnt, setHAnt] = useState(30);
  const [r0, setR0] = useState(120);
  const [fan, setFan] = useState(false);
  const [band, setBand] = useState('X');
  const [rain, setRain] = useState(20);
  const [cellStart, setCellStart] = useState(60);
  const [cellLen, setCellLen] = useState(30);

  const ke = 1 / (1 + EARTH_KM * grad * 1e-6);
  const hAntKm = hAnt / 1000;
  const XMAX = 300;
  const RMAX = 340;
  const mid = useMemo(() => beamPath(elev, ke, hAntKm, RMAX), [elev, ke, hAntKm]);
  const up = useMemo(() => beamPath(elev + bw / 2, ke, hAntKm, RMAX), [elev, bw, ke, hAntKm]);
  const lo = useMemo(() => beamPath(elev - bw / 2, ke, hAntKm, RMAX), [elev, bw, ke, hAntKm]);
  const std = useMemo(() => beamPath(elev, 4 / 3, hAntKm, RMAX), [elev, hAntKm]);
  const fans = useMemo(() => (fan ? FAN_ANGLES.map((a) => beamPath(a, ke, hAntKm, RMAX, 80)) : []), [fan, ke, hAntKm]);

  let ymax = 2;
  for (let i = 0; i < up.s.length; i++) if (up.s[i] <= XMAX) ymax = Math.max(ymax, up.h[i]);
  ymax = clamp(niceCeil(ymax * 1.06), 2, 30);

  const hC = beamHeightKm(r0, elev, ke, hAntKm);
  const hU = beamHeightKm(r0, elev + bw / 2, ke, hAntKm);
  const hL = beamHeightKm(r0, elev - bw / 2, ke, hAntKm);
  const s0 = groundRangeKm(r0, elev, ke, hC);
  const beamKm = r0 * bw * DEG;
  const kInfo = BANDS[band].rain;
  const gamma = kInfo.k * Math.pow(rain, kInfo.a);
  const attenAt = (rg, bd) => {
    const info = BANDS[bd].rain;
    const g = info.k * Math.pow(rain, info.a);
    return 2 * g * clamp(rg - cellStart, 0, cellLen);
  };
  const atCell = attenAt(1e9, band);
  const atS0 = attenAt(s0, band);

  const rg = [];
  for (let i = 0; i <= 150; i++) rg.push((XMAX * i) / 150);
  const maxA = Math.max(...Object.keys(BANDS).map((b) => attenAt(1e9, b)));
  const aTop = Math.max(10, niceCeil(maxA * 1.05));

  const polygon = (() => {
    const pts = [];
    for (let i = 0; i < up.s.length; i++) pts.push([up.s[i], up.h[i]]);
    for (let i = lo.s.length - 1; i >= 0; i--) pts.push([lo.s[i], Math.max(0, lo.h[i])]);
    return pts;
  })();

  const geoFigure = (
    <Plot
      xDomain={[0, XMAX]}
      yDomain={[0, ymax]}
      xLabel="Ground range along the earth's surface (km)"
      yLabel="Height above ground (km)"
      aspect={0.54}
      minHeight={230}
      maxHeight={360}
      title="Radar beam path over a curved earth"
      desc={`With an effective earth radius factor of ${fix(ke, 2)}, a ${fix(elev, 1)} degree beam centre is ${fix(hC, 2)} kilometres high at ${fix(r0, 0)} kilometres of slant range, and the ${fix(bw, 1)} degree beam is ${fix(beamKm, 1)} kilometres across there.`}
      overlay={({ fx, fy, small }) => (
        <g>
          <Tag x={fx(s0) + 8} y={fy(hU) - 6} color={COLOR.ink} size={11} weight="600">
            {small ? `${fix(hC, 1)} km` : `centre ${fix(hC, 2)} km high`}
          </Tag>
        </g>
      )}
    >
      {({ fx, fy, h }) => (
        <g>
          {fans.map((f, i) => (
            <path key={FAN_ANGLES[i]} d={curve(f.s, f.h, fx, fy, 3000)} fill="none" stroke={COLOR.muted} strokeOpacity="0.55" strokeWidth="1" />
          ))}
          <path d={`${pathOf(polygon.map(([a, b]) => [fx(a), fy(b)]))}Z`} fill={COLOR.lime} fillOpacity="0.17" stroke="none" />
          <path d={curve(std.s, std.h, fx, fy, 3000)} fill="none" stroke={COLOR.teal} strokeWidth="1.8" strokeDasharray="2 5" strokeLinecap="round" />
          <path d={curve(up.s, up.h, fx, fy, 3000)} fill="none" stroke={COLOR.lime} strokeWidth="1.3" strokeDasharray="5 4" />
          <path d={curve(lo.s, lo.h.map((x) => Math.max(0, x)), fx, fy, 3000)} fill="none" stroke={COLOR.lime} strokeWidth="1.3" strokeDasharray="5 4" />
          <path d={curve(mid.s, mid.h, fx, fy, 3000)} fill="none" stroke={COLOR.lime} strokeWidth="2.8" />
          <line x1={fx(s0)} x2={fx(s0)} y1={fy(Math.max(hL, 0))} y2={fy(hU)} stroke={COLOR.amber} strokeWidth="3" strokeLinecap="round" />
          <circle cx={fx(s0)} cy={fy(hC)} r="5" fill={COLOR.amber} stroke={COLOR.halo} strokeWidth="2" />
          <line x1="0" x2="1000" y1={h} y2={h} stroke={COLOR.axis} strokeWidth="2" />
        </g>
      )}
    </Plot>
  );

  const rainFigure = (
    <Plot
      xDomain={[0, XMAX]}
      yDomain={[0, aTop]}
      xLabel="Ground range (km)"
      yLabel="Two-way rain loss (dB)"
      aspect={0.44}
      minHeight={200}
      maxHeight={300}
      title="Two-way attenuation through a rain cell"
      desc={`Rain of ${fix(rain, 0)} millimetres per hour from ${fix(cellStart, 0)} to ${fix(cellStart + cellLen, 0)} kilometres. ${BANDS[band].name} loses ${fix(gamma, 2)} decibels per kilometre one way, ${fix(atCell, 1)} decibels two-way across the cell.`}
    >
      {({ fx, fy, h }) => (
        <g>
          <rect x={fx(cellStart)} y="0" width={Math.max(0, fx(cellStart + cellLen) - fx(cellStart))} height={h} fill={COLOR.blue} fillOpacity="0.09" />
          {Object.keys(BANDS).map((b) => (
            <path
              key={b}
              d={curve(rg, rg.map((r) => attenAt(r, b)), fx, fy, 3000)}
              fill="none"
              stroke={BAND_COLOR[b]}
              strokeWidth={b === band ? 3 : 1.7}
              strokeOpacity={b === band ? 1 : 0.65}
            />
          ))}
          <line x1={fx(s0)} x2={fx(s0)} y1="0" y2={h} stroke={COLOR.amber} strokeOpacity="0.7" strokeDasharray="2 4" />
          <circle cx={fx(s0)} cy={fy(atS0)} r="5" fill={BAND_COLOR[band]} stroke={COLOR.halo} strokeWidth="2" />
        </g>
      )}
    </Plot>
  );

  const ducting = grad <= -100;
  const metrics = [
    <Metric key="ke" label="Effective earth factor kₑ" value={fix(ke, 2)} tone={ke > 2 ? 'warn' : undefined} note={ke > 2 ? 'Strong bending: super-refraction' : ke < 1.2 ? 'Weak bending: sub-refraction' : 'Standard \\(k_e \\approx \\frac{4}{3}\\)'} />,
    <Metric key="hc" label="Beam centre height at r₀" {...lenParts(hC * 1000)} />,
    <Metric key="hb" label="Beam bottom edge at r₀" {...lenParts(Math.max(hL, 0) * 1000)} note={hL < 0 ? 'Lower edge strikes the ground' : undefined} tone={hL < 0 ? 'warn' : undefined} />,
    <Metric key="bk" label="Beam width at r₀" {...lenParts(beamKm * 1000)} />,
    <Metric key="gr" label="Ground range of r₀" value={fix(s0, 1)} unit="km" />,
    <Metric key="g" label={`${BANDS[band].name} rain loss rate`} value={fix(gamma, 3)} unit="dB/km" note="One way" />,
    <Metric key="a" label="Two-way loss through cell" value={fix(atCell, 1)} unit="dB" tone={atCell > 10 ? 'warn' : undefined} note={`${fix(atS0, 1)} dB by r₀`} />,
  ];

  const controls = (
    <>
      <Slider label="Beam elevation" unit="°" value={elev} min={0} max={10} step={0.1} format={(v) => fix(v, 1)} onChange={setElev} hint="Higher tilts miss low-level weather at long range." />
      <Slider label="Beamwidth" unit="°" value={bw} min={0.3} max={3} step={0.1} format={(v) => fix(v, 1)} onChange={setBw} />
      <Slider label="Antenna height" unit="m" value={hAnt} min={0} max={300} step={5} format={(v) => fix(v, 0)} onChange={setHAnt} />
      <Slider label="Refractivity gradient dN/dh" unit="N/km" value={grad} min={-150} max={40} step={1} format={(v) => signed(v, 0)} onChange={setGrad} hint="−39 is standard. More negative bends the beam toward the ground." />
      <Slider label="Range of interest r₀" unit="km" value={r0} min={10} max={300} step={1} format={(v) => fix(v, 0)} onChange={setR0} hint="Slant range along the beam axis." />
      <Toggle label="Show full volume-scan fan" checked={fan} onChange={setFan} hint="Typical operational tilts, shown faintly." />
      <Choice label="Band for rain loss" value={band} options={BAND_OPTIONS} onChange={setBand} />
      <Slider label="Rain rate" unit="mm/h" value={rain} min={1} max={100} step={1} format={(v) => fix(v, 0)} onChange={setRain} hint="Drizzle ≈ 1, heavy shower ≈ 25–50." />
      <Slider label="Rain cell start" unit="km" value={cellStart} min={0} max={250} step={5} format={(v) => fix(v, 0)} onChange={setCellStart} />
      <Slider label="Rain cell length" unit="km" value={cellLen} min={5} max={100} step={5} format={(v) => fix(v, 0)} onChange={setCellLen} />
    </>
  );

  return (
    <LabFrame
      id="propagation"
      label="Beam propagation and rain attenuation"
      controls={controls}
      metrics={metrics}
      status={`Effective earth factor ${fix(ke, 2)}. At ${fix(r0, 0)} kilometres slant range the beam centre is ${fix(hC, 2)} kilometres high and ${fix(beamKm, 1)} kilometres wide. ${BANDS[band].name} loses ${fix(atCell, 1)} decibels two-way crossing the rain cell.`}
    >
      <Figure
        title="Where the beam actually goes"
        legend={[
          { label: 'Beam axis', color: COLOR.lime, width: 2.8 },
          { label: 'Half-power edges', color: COLOR.lime, dash: '5 4', width: 1.5 },
          { label: 'Standard atmosphere (4/3 earth)', color: COLOR.teal, dash: '2 5', width: 1.8 },
          { label: 'Beam at r₀', color: COLOR.amber, kind: 'dot' },
          ...(fan ? [{ label: 'Other tilts', color: COLOR.muted, width: 1.2 }] : []),
        ]}
        caption={`Earth curves away and the beam bends slightly with the air's refractive index. ${ducting ? 'At this gradient the beam hugs the surface (near ducting), so ground clutter and distant false echoes appear.' : 'Raising tilt trades range coverage for low-level coverage.'}`}
      >
        {geoFigure}
      </Figure>
      <Figure
        title="Rain steals signal, more at shorter wavelengths"
        legend={Object.keys(BANDS).map((b) => ({ label: BANDS[b].name, color: BAND_COLOR[b], width: b === band ? 3.2 : 1.8 })).concat([{ label: 'Rain cell', color: COLOR.blue, kind: 'area', opacity: 0.15 }])}
        caption={'Loss rate follows a power law \\(kR^\\alpha\\), where \\(R\\) is the rain rate and \\(k\\) and \\(\\alpha\\) are approximate model coefficients. The loss increases with frequency, so heavy rain attenuates X-band more than S-band.'}
      >
        {rainFigure}
      </Figure>
    </LabFrame>
  );
}
