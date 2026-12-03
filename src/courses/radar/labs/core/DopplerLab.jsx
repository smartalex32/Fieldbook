import React, { useMemo, useRef, useState } from 'react';
import { C0, TWO_PI, BANDS, BAND_OPTIONS } from './physics.js';
import { COLOR, BAND_COLOR } from './palette.js';
import { clamp, toDb, fromDb, wrapPi, sig, fix, signed, mulberry32, normQuantile } from './numeric.js';
import { pathOf, curve } from './plot-math.js';
import { Slider, Choice, Metric, Figure, LabFrame } from './controls.jsx';
import { Tag, Plot } from './Plot.jsx';
import { useElementWidth } from './useElementWidth.js';

const DOP_K = 24;
const DOP_NFFT = 256;
const DOP = (() => {
  const rnd = mulberry32(20260611);
  const phase = [];
  const z = [];
  for (let k = 0; k < DOP_K; k++) {
    phase.push(rnd() * TWO_PI);
    z.push(normQuantile((k + 0.5) / DOP_K));
  }
  const nr = [];
  const ni = [];
  for (let m = 0; m < 128; m++) {
    const u1 = Math.max(rnd(), 1e-9);
    const u2 = rnd();
    const r = Math.sqrt(-2 * Math.log(u1));
    nr.push(r * Math.cos(TWO_PI * u2));
    ni.push(r * Math.sin(TWO_PI * u2));
  }
  const cosT = new Float64Array(DOP_NFFT);
  const sinT = new Float64Array(DOP_NFFT);
  for (let n = 0; n < DOP_NFFT; n++) {
    cosT[n] = Math.cos((TWO_PI * n) / DOP_NFFT);
    sinT[n] = Math.sin((TWO_PI * n) / DOP_NFFT);
  }
  return { phase, z, nr, ni, cosT, sinT };
})();

/**
 * Synthesise M pulse-to-pulse samples from a patch of scatterers moving at
 * radial velocity v (positive = away from the radar) with Gaussian velocity
 * spread, add receiver noise, then estimate velocity both ways.
 */
export function simulateDoppler({ lambda, prf, v, M, sigmaV, snrDb }) {
  const T = 1 / prf;
  const fd = (-2 * v) / lambda;
  const sf = (2 * sigmaV) / lambda;
  const amp = 1 / Math.sqrt(DOP_K);
  const noiseP = fromDb(-snrDb);
  const nz = Math.sqrt(noiseP / 2);
  const re = new Float64Array(M);
  const im = new Float64Array(M);
  for (let m = 0; m < M; m++) {
    let sr = 0;
    let si = 0;
    for (let k = 0; k < DOP_K; k++) {
      const ph = TWO_PI * (fd + sf * DOP.z[k]) * m * T + DOP.phase[k];
      sr += Math.cos(ph);
      si += Math.sin(ph);
    }
    re[m] = amp * sr + nz * DOP.nr[m];
    im[m] = amp * si + nz * DOP.ni[m];
  }

  // pulse-pair: lag-0 power and lag-1 autocorrelation
  let r0 = 0;
  let r1r = 0;
  let r1i = 0;
  for (let m = 0; m < M; m++) r0 += re[m] * re[m] + im[m] * im[m];
  for (let m = 0; m < M - 1; m++) {
    r1r += re[m] * re[m + 1] + im[m] * im[m + 1];
    r1i += re[m] * im[m + 1] - im[m] * re[m + 1];
  }
  r0 /= M;
  r1r /= M - 1;
  r1i /= M - 1;
  const mag1 = Math.hypot(r1r, r1i);
  const phi1 = Math.atan2(r1i, r1r);
  const vHat = (-lambda * phi1) / (4 * Math.PI * T);
  const ratio = Math.max((r0 - noiseP) / Math.max(mag1, 1e-12), 1);
  const sigHat = (lambda / (2 * Math.PI * Math.SQRT2 * T)) * Math.sqrt(Math.log(ratio));

  // Hann-windowed spectrum on a zero-padded DFT; x axis converted to velocity
  const vn = (lambda * prf) / 4;
  const spec = [];
  let peak = -Infinity;
  let peakV = 0;
  for (let q = -DOP_NFFT / 2; q < DOP_NFFT / 2; q++) {
    let xr = 0;
    let xi = 0;
    for (let m = 0; m < M; m++) {
      const wgt = 0.5 - 0.5 * Math.cos((TWO_PI * (m + 0.5)) / M);
      let idx = (q * m) % DOP_NFFT;
      if (idx < 0) idx += DOP_NFFT;
      const c = DOP.cosT[idx];
      const s = -DOP.sinT[idx];
      xr += wgt * (re[m] * c - im[m] * s);
      xi += wgt * (re[m] * s + im[m] * c);
    }
    const p = xr * xr + xi * xi;
    const vel = (-2 * vn * q) / DOP_NFFT;
    spec.push({ v: vel, p });
    if (p > peak) {
      peak = p;
      peakV = vel;
    }
  }
  spec.sort((a, b) => a.v - b.v);
  const pk = Math.max(peak, 1e-30);
  return {
    T,
    fd,
    re,
    im,
    r0,
    mag1,
    phi1,
    vHat,
    sigHat,
    vn,
    peakV,
    specV: spec.map((s) => s.v),
    specDb: spec.map((s) => Math.max(-70, toDb(s.p / pk + 1e-12))),
    stepTrue: TWO_PI * fd * T,
    stepWrapped: wrapPi(TWO_PI * fd * T),
  };
}

function PhasorPlot({ sim, shown }) {
  const ref = useRef(null);
  const W = useElementWidth(ref, 320);
  const size = Math.round(clamp(W, 240, 360));
  const c = size / 2;
  const R = c - 10;
  const sc = R / 1.5;
  const px = (x) => c + x * sc;
  const py = (y) => c - y * sc;
  const n = Math.min(shown, sim.re.length);
  const pts = [];
  for (let m = 0; m < n; m++) pts.push([px(sim.re[m]), py(sim.im[m])]);
  const a0 = Math.atan2(sim.im[0], sim.re[0]);
  const arc = [];
  for (let i = 0; i <= 24; i++) {
    const a = a0 + (sim.stepWrapped * i) / 24;
    arc.push([px(0.48 * Math.cos(a)), py(0.48 * Math.sin(a))]);
  }
  const mid = a0 + sim.stepWrapped / 2;
  const meanLen = clamp(sim.mag1 / Math.max(sim.r0, 1e-9), 0, 1.4);
  const font = { fontFamily: 'var(--mono, ui-monospace, monospace)' };
  return (
    <div className="lab-plot" ref={ref}>
      <svg
        className="lab-svg lab-svg-center"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`Phasor diagram. Each echo sample is a point in the I/Q plane; consecutive samples step by ${fix((sim.stepWrapped * 180) / Math.PI, 0)} degrees.`}
      >
        <rect width={size} height={size} rx="3" fill={COLOR.plot} />
        <line x1={px(-1.5)} x2={px(1.5)} y1={py(0)} y2={py(0)} stroke={COLOR.grid} />
        <line x1={px(0)} x2={px(0)} y1={py(-1.5)} y2={py(1.5)} stroke={COLOR.grid} />
        <circle cx={c} cy={c} r={sc} fill="none" stroke={COLOR.axis} strokeDasharray="3 4" />
        <text x={size - 8} y={py(0) - 6} textAnchor="end" fill={COLOR.quiet} fontSize="10" style={font}>
          I
        </text>
        <text x={px(0) + 6} y="14" fill={COLOR.quiet} fontSize="10" style={font}>
          Q
        </text>
        <path d={pathOf(pts)} fill="none" stroke={COLOR.muted} strokeOpacity="0.45" strokeWidth="1" />
        <path d={pathOf(arc)} fill="none" stroke={COLOR.amber} strokeWidth="2.4" />
        <line x1={c} y1={c} x2={px(meanLen * Math.cos(sim.phi1))} y2={py(meanLen * Math.sin(sim.phi1))} stroke={COLOR.rose} strokeWidth="2.4" strokeLinecap="round" />
        {pts.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={i === 0 ? 5.5 : 3.6} fill={`color-mix(in srgb, ${COLOR.teal} ${n > 1 ? 100 * i / (n - 1) : 0}%, ${COLOR.lime})`} stroke={COLOR.halo} strokeWidth="1.2" />
        ))}
        {[0, 1, 2].filter((i) => i < n).map((i) => (
          <text key={`l${i}`} x={pts[i][0] + 8} y={pts[i][1] - 7} fill={COLOR.ink} fontSize="10" paintOrder="stroke" stroke={COLOR.halo} strokeWidth="3" style={font}>
            m={i}
          </text>
        ))}
        <text x={px(0.62 * Math.cos(mid))} y={py(0.62 * Math.sin(mid)) + 4} fill={COLOR.amber} fontSize="11" textAnchor="middle" paintOrder="stroke" stroke={COLOR.halo} strokeWidth="3" style={font}>
          {signed((sim.stepWrapped * 180) / Math.PI, 0)}°
        </text>
      </svg>
    </div>
  );
}

export function DopplerLab() {
  const [band, setBand] = useState('S');
  const [v, setV] = useState(18);
  const [prf, setPrf] = useState(1000);
  const [M, setM] = useState(64);
  const [sigmaV, setSigmaV] = useState(1.5);
  const [snrDb, setSnrDb] = useState(20);
  const lambda = BANDS[band].lambda;
  const sim = useMemo(() => simulateDoppler({ lambda, prf, v, M, sigmaV, snrDb }), [lambda, prf, v, M, sigmaV, snrDb]);
  const vn = sim.vn;
  const folds = Math.round(v / (2 * vn));
  const aliased = Math.abs(v) > vn;
  const rUn = C0 / (2 * prf);
  const dv = lambda / (2 * M * sim.T);
  const err = sim.vHat - v;

  const specFigure = (
    <Plot
      xDomain={[-vn, vn]}
      yDomain={[-60, 4]}
      yTicks={[-60, -50, -40, -30, -20, -10, 0]}
      xLabel="Radial velocity (m/s, + away)"
      yLabel="Power (dB re peak)"
      aspect={0.7}
      minHeight={220}
      maxHeight={330}
      title="Doppler velocity spectrum"
      desc={`Power spectrum of ${M} pulses. Velocities beyond plus or minus ${fix(vn, 1)} metres per second wrap around. The true velocity is ${signed(v)} metres per second; the spectrum peaks near ${signed(sim.peakV)} and the pulse-pair estimate is ${signed(sim.vHat)}.`}
      overlay={({ fx, small }) => {
        const inside = Math.abs(v) <= vn;
        return (
          <g>
            {inside ? (
              <Tag x={clamp(fx(v), 40, 2000)} y={14} color={COLOR.rose} anchor="middle" size={11} weight="600">
                true {signed(v, 1)}
              </Tag>
            ) : (
              <Tag x={v > 0 ? fx(vn) - 4 : fx(-vn) + 4} y={14} color={COLOR.rose} anchor={v > 0 ? 'end' : 'start'} size={11} weight="600">
                {small ? `true ${signed(v, 0)} wraps` : `true ${signed(v, 1)} m/s wraps`}
              </Tag>
            )}
          </g>
        );
      }}
    >
      {({ fx, fy, h }) => {
        const line = curve(sim.specV, sim.specDb, fx, fy, 4000);
        return (
          <g>
            <path d={`${line}L${fx(vn)} ${fy(-60)}L${fx(-vn)} ${fy(-60)}Z`} fill={COLOR.lime} fillOpacity="0.12" stroke="none" />
            <path d={line} fill="none" stroke={COLOR.lime} strokeWidth="2.2" strokeLinejoin="round" />
            {!aliased ? <line x1={fx(v)} x2={fx(v)} y1="0" y2={h} stroke={COLOR.rose} strokeWidth="2" strokeDasharray="6 4" /> : null}
            <line x1={fx(sim.vHat)} x2={fx(sim.vHat)} y1="0" y2={h} stroke={COLOR.amber} strokeWidth="2" />
            <line x1={fx(0)} x2={fx(0)} y1="0" y2={h} stroke={COLOR.axis} strokeOpacity="0.6" />
          </g>
        );
      }}
    </Plot>
  );

  // Doppler dilemma: Nyquist velocity versus unambiguous range for the three bands
  const rr = [];
  for (let i = 0; i <= 60; i++) rr.push(Math.pow(10, Math.log10(30) + ((Math.log10(1500) - Math.log10(30)) * i) / 60));
  const dilemmaFigure = (
    <Plot
      xScale="log"
      yScale="log"
      xDomain={[30, 1500]}
      yDomain={[1, 200]}
      xLabel="Unambiguous range (km)"
      yLabel="Nyquist velocity (m/s)"
      aspect={0.5}
      minHeight={210}
      maxHeight={320}
      title="The Doppler dilemma"
      desc={`Nyquist velocity times unambiguous range is fixed by wavelength: ${sig((lambda * C0) / 8 / 1000)} kilometre-metres per second for ${BANDS[band].name}. Your PRF gives ${fix(rUn / 1e3, 0)} kilometres and ${fix(vn, 1)} metres per second.`}
    >
      {({ fx, fy, h }) => (
        <g>
          {Object.values(BANDS).map((bd) => (
            <path
              key={bd.id}
              d={curve(rr, rr.map((r) => (bd.lambda * C0) / (8 * r * 1e3)), fx, fy, 3000)}
              fill="none"
              stroke={BAND_COLOR[bd.id]}
              strokeWidth={bd.id === band ? 3 : 1.6}
              strokeOpacity={bd.id === band ? 1 : 0.6}
            />
          ))}
          <line x1="0" x2="1000" y1={fy(Math.abs(v))} y2={fy(Math.abs(v))} stroke={COLOR.rose} strokeWidth="1.8" strokeDasharray="6 4" />
          <circle cx={fx(rUn / 1e3)} cy={fy(vn)} r="6" fill={COLOR.ink} stroke={COLOR.halo} strokeWidth="2" />
          <line x1={fx(rUn / 1e3)} x2={fx(rUn / 1e3)} y1={fy(vn)} y2={h} stroke={COLOR.ink} strokeOpacity="0.4" strokeDasharray="2 4" />
        </g>
      )}
    </Plot>
  );

  const metrics = [
    <Metric key="lam" label="Wavelength λ" value={fix(lambda * 100, 2)} unit="cm" />,
    <Metric key="fd" label="Doppler shift 2v/λ" value={signed(sim.fd, 0)} unit="Hz" note={v < 0 ? 'Approaching: phase advances' : v > 0 ? 'Receding: phase retreats' : 'Stationary'} />,
    <Metric key="dp" label="Phase step per pulse" value={signed((sim.stepTrue * 180) / Math.PI, 0)} unit="°" note={`Seen as ${signed((sim.stepWrapped * 180) / Math.PI, 0)}° after wrapping`} tone={aliased ? 'warn' : undefined} />,
    <Metric key="vn" label="Nyquist velocity λ·PRF/4" value={fix(vn, 1)} unit="m/s" />,
    <Metric key="vh" label="Measured velocity (pulse-pair)" value={signed(sim.vHat)} unit="m/s" tone={aliased ? 'warn' : 'ok'} note={aliased ? `Aliased: wrapped ${Math.abs(folds)}× by 2·Nyquist` : `Error ${signed(err)} m/s`} />,
    <Metric key="sw" label="Spectrum width estimate" value={fix(sim.sigHat, 1)} unit="m/s" note={`True ${fix(sigmaV, 1)} m/s`} />,
    <Metric key="ru" label="Unambiguous range" value={fix(rUn / 1e3, 0)} unit="km" />,
    <Metric key="dv" label={'Velocity bin width \\(\\frac{\\lambda}{2MT}\\)'} value={fix(dv, 2)} unit="m/s" />,
  ];

  const controls = (
    <>
      <Choice label="Radar band" value={band} options={BAND_OPTIONS} onChange={setBand} hint="Shorter wavelengths wrap at lower speeds." />
      <Slider label="Radial velocity" unit="m/s" value={v} min={-60} max={60} step={1} format={(x) => signed(x, 0)} onChange={setV} hint="Positive moves away from the radar, negative toward it." />
      <Slider label="Pulse repetition frequency" unit="Hz" value={prf} min={300} max={3000} step={10} format={(x) => fix(x, 0)} onChange={setPrf} hint="Higher PRF widens the velocity span but shortens range." />
      <Slider label="Pulses per estimate" unit="" value={M} min={8} max={128} step={1} format={(x) => fix(x, 0)} onChange={setM} hint="More pulses sharpen the spectrum." />
      <Slider label="Velocity spread σv" unit="m/s" value={sigmaV} min={0} max={6} step={0.1} format={(x) => fix(x, 1)} onChange={setSigmaV} hint="Turbulence and shear broaden the spectrum." />
      <Slider label="Signal-to-noise ratio" unit="dB" value={snrDb} min={0} max={35} step={1} format={(x) => fix(x, 0)} onChange={setSnrDb} />
    </>
  );

  return (
    <LabFrame
      id="doppler"
      label="Doppler velocity and aliasing"
      controls={controls}
      metrics={metrics}
      status={`True velocity ${signed(v, 0)} metres per second, Nyquist velocity ${fix(vn, 1)}. Measured velocity ${signed(sim.vHat)} metres per second${aliased ? ', aliased' : ''}. Unambiguous range ${fix(rUn / 1e3, 0)} kilometres.`}
    >
      <div className="lab-grid-2">
        <Figure
          title="Echo phase from pulse to pulse"
          legend={[
            { label: 'Samples m = 0, 1, 2 …', color: COLOR.lime, kind: 'dot' },
            { label: 'Wrapped phase step', color: COLOR.amber },
            { label: 'Mean R(T) direction', color: COLOR.rose },
          ]}
          caption={'Each sample is the I/Q echo from one pulse. Radial velocity \\(v\\) rotates the phasor by \\(\\frac{4\\pi v T}{\\lambda}\\) per pulse, where \\(T\\) is the pulse repetition interval. Rotations outside \\(\\pm 180^\\circ\\) wrap back into that interval.'}
        >
          <PhasorPlot sim={sim} shown={20} />
        </Figure>
        <Figure
          title="Velocity spectrum"
          legend={[
            { label: 'Measured spectrum', color: COLOR.lime },
            { label: 'True velocity', color: COLOR.rose, dash: '6 4', width: 2 },
            { label: 'Pulse-pair estimate', color: COLOR.amber, width: 2 },
          ]}
          caption={aliased ? `The true velocity lies outside ±${fix(vn, 1)} m/s, so the whole peak folds into the opposite side.` : 'Peak position gives the mean radial velocity; its width gives turbulence.'}
        >
          {specFigure}
        </Figure>
      </div>
      <Figure
        title="Doppler dilemma: range versus velocity coverage"
        legend={[
          ...Object.values(BANDS).map((bd) => ({ label: bd.name, color: BAND_COLOR[bd.id], width: bd.id === band ? 3.2 : 1.8 })),
          { label: 'Your PRF', color: COLOR.ink, kind: 'dot' },
          { label: '|true velocity|', color: COLOR.rose, dash: '6 4', width: 1.8 },
        ]}
        caption={'Nyquist velocity times unambiguous range equals \\(\\frac{\\lambda c}{8}\\). Raising PRF widens the velocity span and shortens the unambiguous range by the same factor.'}
      >
        {dilemmaFigure}
      </Figure>
    </LabFrame>
  );
}
