import React, { useMemo, useState } from 'react';
import { C0, KB, T_REF, DEG, BANDS, BAND_OPTIONS } from './physics.js';
import { COLOR } from './palette.js';
import { clamp, toDb, fromDb, sig, fix, lenParts } from './numeric.js';
import { pathOf, curve } from './plot-math.js';
import { Slider, Choice, Metric, Figure, LabFrame } from './controls.jsx';
import { Tag, Plot } from './Plot.jsx';

/** Radar-equation budget for weather (volume) and point (stationary) targets. */
export function radarBudget({ band, dia, ptKw, tauUs, nfDb, lossDb, thrDb }) {
  const lambda = BANDS[band].lambda;
  const G = 0.65 * Math.pow((Math.PI * dia) / lambda, 2);
  const bwDeg = (70 * lambda) / dia;
  const bw = bwDeg * DEG;
  const tau = tauUs * 1e-6;
  const Pt = ptKw * 1e3;
  const L = fromDb(lossDb);
  const N = (KB * T_REF * fromDb(nfDb)) / tau; // noise power in a matched bandwidth B = 1/τ
  const K2 = 0.93; // |K|² for liquid water
  // Probert-Jones: Pr = (π³ c / 1024 ln2) · Pt τ G² θφ |K|² Z / (λ² r²) / L, Z in m³
  const cw = ((Math.PI ** 3 * C0) / (1024 * Math.LN2)) * ((Pt * tau * G * G * bw * bw * K2) / (lambda * lambda)) / L;
  const cp = (Pt * G * G * lambda * lambda) / (Math.pow(4 * Math.PI, 3) * L); // times σ / r⁴
  const thr = fromDb(thrDb);
  return {
    lambda,
    G,
    gainDb: toDb(G),
    bwDeg,
    bw,
    tau,
    N,
    nDbm: toDb(N / 1e-3),
    cw,
    cp,
    thr,
    bandwidthHz: 1 / tau,
    prW: (rKm, zdb) => (cw * fromDb(zdb) * 1e-18) / Math.pow(rKm * 1e3, 2),
    prP: (rKm, sigDb) => (cp * fromDb(sigDb)) / Math.pow(rKm * 1e3, 4),
    zMin: (rKm) => toDb((N * thr * Math.pow(rKm * 1e3, 2)) / cw) + 180,
    rMaxW: (zdb) => Math.sqrt((cw * fromDb(zdb) * 1e-18) / (N * thr)) / 1e3,
    rMaxP: (sigDb) => Math.pow((cp * fromDb(sigDb)) / (N * thr), 0.25) / 1e3,
  };
}

export function RangeLab() {
  const [band, setBand] = useState('S');
  const [dia, setDia] = useState(8.5);
  const [ptKw, setPtKw] = useState(500);
  const [tauUs, setTauUs] = useState(1.57);
  const [nfDb, setNfDb] = useState(3);
  const [lossDb, setLossDb] = useState(2);
  const [zdb, setZdb] = useState(30);
  const [sigDb, setSigDb] = useState(10);
  const [thrDb, setThrDb] = useState(0);
  const [r0, setR0] = useState(100);

  const b = useMemo(() => radarBudget({ band, dia, ptKw, tauUs, nfDb, lossDb, thrDb }), [band, dia, ptKw, tauUs, nfDb, lossDb, thrDb]);
  const dbm = (w) => toDb(w / 1e-3);

  const rs = [];
  const pw = [];
  const pp = [];
  const zmin = [];
  for (let i = 0; i <= 160; i++) {
    const r = Math.pow(10, (Math.log10(500) * i) / 160);
    rs.push(r);
    pw.push(dbm(b.prW(r, zdb)));
    pp.push(dbm(b.prP(r, sigDb)));
    zmin.push(b.zMin(r));
  }
  const snrW = dbm(b.prW(r0, zdb)) - b.nDbm;
  const snrP = dbm(b.prP(r0, sigDb)) - b.nDbm;
  const rW = b.rMaxW(zdb);
  const rP = b.rMaxP(sigDb);
  const zAt = b.zMin(r0);
  const vol = (Math.PI * Math.pow(r0 * 1e3, 2) * b.bw * b.bw * ((C0 * b.tau) / 2)) / (8 * Math.LN2);
  const noiseLine = b.nDbm;
  const thrLine = b.nDbm + thrDb;

  const powerFigure = (
    <Plot
      xScale="log"
      xDomain={[1, 500]}
      yDomain={[-140, 40]}
      yTicks={[-140, -120, -100, -80, -60, -40, -20, 0, 20, 40]}
      xLabel="Range (km, log scale)"
      yLabel="Received power (dBm)"
      aspect={0.58}
      minHeight={230}
      maxHeight={380}
      title="Received power versus range"
      desc={`Rain at ${fix(zdb, 0)} dBZ falls as one over range squared; a ${fix(sigDb, 0)} dBsm point reflector falls as one over range to the fourth. At ${fix(r0, 0)} kilometres the signal to noise ratios are ${fix(snrW, 1)} and ${fix(snrP, 1)} decibels. Rain is detectable to ${rW > 500 ? 'beyond 500' : fix(rW, 0)} kilometres and the point reflector to ${rP > 500 ? 'beyond 500' : fix(rP, 0)} kilometres.`}
      overlay={({ fx, fy, w, small }) => (
        <g>
          <Tag x={w - 4} y={fy(noiseLine) + 14} color={COLOR.muted} anchor="end" size={10}>
            noise floor
          </Tag>
          {thrDb !== 0 ? (
            <Tag x={w - 4} y={fy(thrLine) - 5} color={COLOR.rose} anchor="end" size={10}>
              {small ? 'threshold' : 'detection threshold'}
            </Tag>
          ) : null}
          <Tag x={fx(r0) + 5} y={14} color={COLOR.ink} size={11} weight="600">
            r₀ = {fix(r0, 0)} km
          </Tag>
        </g>
      )}
    >
      {({ fx, fy, h }) => (
        <g>
          <path d={curve(rs, pp, fx, fy, 3000)} fill="none" stroke={COLOR.amber} strokeWidth="2.4" />
          <path d={curve(rs, pw, fx, fy, 3000)} fill="none" stroke={COLOR.lime} strokeWidth="2.6" />
          <line x1="0" x2="1000" y1={fy(noiseLine)} y2={fy(noiseLine)} stroke={COLOR.muted} strokeWidth="1.6" strokeDasharray="3 4" />
          <line x1="0" x2="1000" y1={fy(thrLine)} y2={fy(thrLine)} stroke={COLOR.rose} strokeWidth="1.6" strokeDasharray="7 4" />
          <line x1={fx(r0)} x2={fx(r0)} y1="0" y2={h} stroke={COLOR.ink} strokeOpacity="0.55" strokeDasharray="2 4" />
          <circle cx={fx(r0)} cy={fy(dbm(b.prW(r0, zdb)))} r="5" fill={COLOR.lime} stroke={COLOR.halo} strokeWidth="2" />
          <circle cx={fx(r0)} cy={fy(dbm(b.prP(r0, sigDb)))} r="5" fill={COLOR.amber} stroke={COLOR.halo} strokeWidth="2" />
        </g>
      )}
    </Plot>
  );

  const zTop = 70;
  const sensFigure = (
    <Plot
      xScale="log"
      xDomain={[1, 500]}
      yDomain={[-60, zTop]}
      yTicks={[-60, -40, -20, 0, 20, 40, 60]}
      xLabel="Range (km, log scale)"
      yLabel="Reflectivity (dBZ)"
      aspect={0.46}
      minHeight={200}
      maxHeight={300}
      title="Minimum detectable reflectivity versus range"
      desc={`The sensitivity limit rises twenty decibels per decade of range. At ${fix(r0, 0)} kilometres the weakest detectable echo is ${fix(zAt, 1)} dBZ; the chosen rain of ${fix(zdb, 0)} dBZ is ${zdb > zAt ? 'detectable' : 'below the limit'} there.`}
      overlay={({ fx, fy }) => (
        <Tag x={fx(r0) + 5} y={fy(zAt) - 7} color={COLOR.ink} size={11} weight="600">
          {fix(zAt, 1)} dBZ
        </Tag>
      )}
    >
      {({ fx, fy, h }) => {
        const top = rs.map((r, i) => [fx(r), clamp(fy(zmin[i]), -50, h + 50)]);
        const poly = `${pathOf(top)}L${fx(500)} -50L${fx(1)} -50Z`;
        return (
          <g>
            <path d={poly} fill={COLOR.lime} fillOpacity="0.1" stroke="none" />
            <path d={pathOf(top)} fill="none" stroke={COLOR.blue} strokeWidth="2.4" />
            <line x1="0" x2="1000" y1={fy(zdb)} y2={fy(zdb)} stroke={COLOR.lime} strokeWidth="2" strokeDasharray="6 4" />
            <line x1={fx(r0)} x2={fx(r0)} y1="0" y2={h} stroke={COLOR.ink} strokeOpacity="0.55" strokeDasharray="2 4" />
            <circle cx={fx(r0)} cy={fy(zAt)} r="5" fill={COLOR.blue} stroke={COLOR.halo} strokeWidth="2" />
          </g>
        );
      }}
    </Plot>
  );

  const snrTone = (v) => (v >= thrDb + 10 ? 'ok' : v >= thrDb ? undefined : 'warn');
  const metrics = [
    <Metric key="g" label="Antenna gain" value={fix(b.gainDb, 1)} unit="dBi" note={`Beamwidth ${fix(b.bwDeg, 2)}°`} />,
    <Metric key="n" label="Receiver noise power" value={fix(b.nDbm, 1)} unit="dBm" note={`Bandwidth ${sig(b.bandwidthHz / 1e3)} kHz`} />,
    <Metric key="sw" label="SNR from rain at r₀" value={fix(snrW, 1)} unit="dB" tone={snrTone(snrW)} note={snrW >= thrDb ? 'Above threshold' : 'Below threshold'} />,
    <Metric key="sp" label="SNR from point reflector at r₀" value={fix(snrP, 1)} unit="dB" tone={snrTone(snrP)} note={snrP >= thrDb ? 'Above threshold' : 'Below threshold'} />,
    <Metric key="rw" label="Rain detection range" value={rW > 500 ? '>500' : sig(rW)} unit="km" note={rW > 500 ? 'Earth curvature limits you first' : 'Where SNR meets threshold'} />,
    <Metric key="rp" label="Point-reflector range" value={rP > 500 ? '>500' : sig(rP)} unit="km" note={rP > 500 ? 'Earth curvature limits you first' : 'Where SNR meets threshold'} />,
    <Metric key="z" label="Weakest detectable echo at r₀" value={fix(zAt, 1)} unit="dBZ" />,
    <Metric key="bw" label="Beam width at r₀" {...lenParts(r0 * 1e3 * b.bw)} />,
    <Metric key="v" label="Resolution volume at r₀" value={sig(vol / 1e9)} unit="km³" />,
  ];

  const controls = (
    <>
      <Choice label="Radar band" value={band} options={BAND_OPTIONS} onChange={setBand} hint="Shorter wavelength → narrower beam from the same dish." />
      <Slider label="Dish diameter" unit="m" value={dia} min={1} max={10} step={0.1} format={(v) => fix(v, 1)} onChange={setDia} hint={'Dish diameter \\(D\\) and wavelength \\(\\lambda\\) set gain and beamwidth. The model uses \\(G \\approx 0.65\\left(\\frac{\\pi D}{\\lambda}\\right)^2\\).'} />
      <Slider label="Peak power" unit="kW" value={ptKw} min={1} max={1000} log onChange={setPtKw} />
      <Slider label="Pulse width τ" unit="µs" value={tauUs} min={0.2} max={20} log onChange={setTauUs} hint={'Receiver bandwidth is about \\(1/\\tau\\), so longer pulses admit less noise in this model.'} />
      <Slider label="Receiver noise figure" unit="dB" value={nfDb} min={1} max={8} step={0.5} format={(v) => fix(v, 1)} onChange={setNfDb} />
      <Slider label="System losses" unit="dB" value={lossDb} min={0} max={6} step={0.5} format={(v) => fix(v, 1)} onChange={setLossDb} />
      <Slider label="Rain reflectivity Z" unit="dBZ" value={zdb} min={-10} max={60} step={1} format={(v) => fix(v, 0)} onChange={setZdb} hint="Light rain ≈ 20, heavy rain ≈ 45, large hail > 55." />
      <Slider label="Reflector cross-section σ" unit="dBsm" value={sigDb} min={-20} max={30} step={1} format={(v) => fix(v, 0)} onChange={setSigDb} hint="A fixed object such as a calibration sphere or tower." />
      <Slider label="Detection threshold" unit="dB SNR" value={thrDb} min={-5} max={15} step={1} format={(v) => fix(v, 0)} onChange={setThrDb} />
      <Slider label="Range of interest r₀" unit="km" value={r0} min={5} max={400} step={1} format={(v) => fix(v, 0)} onChange={setR0} />
    </>
  );

  return (
    <LabFrame
      id="range"
      label="Radar range equation"
      controls={controls}
      metrics={metrics}
      status={`At ${fix(r0, 0)} kilometres: rain signal to noise ${fix(snrW, 1)} decibels, point reflector ${fix(snrP, 1)} decibels. Rain is detectable to ${rW > 500 ? 'beyond 500' : fix(rW, 0)} kilometres, point reflector to ${rP > 500 ? 'beyond 500' : fix(rP, 0)} kilometres. Weakest detectable echo at that range is ${fix(zAt, 1)} dBZ.`}
    >
      <Figure
        title="Signal against the noise floor"
        legend={[
          { label: 'Rain (volume): falls as 1/r²', color: COLOR.lime },
          { label: 'Point reflector: falls as 1/r⁴', color: COLOR.amber },
          { label: 'Receiver noise', color: COLOR.muted, dash: '3 4', width: 1.8 },
          { label: 'Detection threshold', color: COLOR.rose, dash: '7 4', width: 1.8 },
        ]}
        caption="Rain fills the beam so more of it is illuminated as range grows, which is why its echo falls only 20 dB per decade. A small fixed object is illuminated once and then re-radiates, costing 40 dB per decade."
      >
        {powerFigure}
      </Figure>
      <Figure
        title="Sensitivity: what is the faintest storm you can see?"
        legend={[
          { label: 'Minimum detectable Z', color: COLOR.blue },
          { label: 'Detectable region', color: COLOR.lime, kind: 'area', opacity: 0.12 },
          { label: 'Chosen rain', color: COLOR.lime, dash: '6 4', width: 2 },
        ]}
        caption="Where the dashed rain line sits above the blue curve, the echo clears the detection threshold. Halving the range buys 6 dB of sensitivity."
      >
        {sensFigure}
      </Figure>
    </LabFrame>
  );
}
