import React, { useMemo, useState } from 'react';
import { C0, TWO_PI } from './physics.js';
import { COLOR } from './palette.js';
import { toDb, fromDb, sig, fix, lenParts } from './numeric.js';
import { curve } from './plot-math.js';
import { Slider, Choice, Metric, Figure, LabFrame } from './controls.jsx';
import { Tag, Plot } from './Plot.jsx';

function expIntegral(a, b, om) {
  const dlt = b - a;
  if (Math.abs(om * dlt) < 1e-7) {
    const mid = (a + b) / 2;
    return [dlt * Math.cos(om * mid), dlt * Math.sin(om * mid)];
  }
  return [(Math.sin(om * b) - Math.sin(om * a)) / om, -(Math.cos(om * b) - Math.cos(om * a)) / om];
}

/**
 * Matched-filter output magnitude (unnormalised) for a linear FM pulse of
 * length T and chirp rate k = B/T, correlated against a (possibly Hamming-
 * weighted) replica. Closed form: three exponential integrals.
 */
export function lfmResponse(tau, T, k, hamming) {
  const a = Math.max(-T / 2, tau - T / 2);
  const b = Math.min(T / 2, tau + T / 2);
  if (b <= a) return 0;
  const om = -TWO_PI * k * tau;
  const i0 = expIntegral(a, b, om);
  if (!hamming) return Math.hypot(i0[0], i0[1]);
  const ip = expIntegral(a, b, om + TWO_PI / T);
  const im = expIntegral(a, b, om - TWO_PI / T);
  return Math.hypot(0.54 * i0[0] + 0.23 * (ip[0] + im[0]), 0.54 * i0[1] + 0.23 * (ip[1] + im[1]));
}

export function chirpModel({ bMHz, tUs, hamming }) {
  const B = bMHz * 1e6;
  const T = tUs * 1e-6;
  const k = B / T;
  const y0 = lfmResponse(0, T, k, hamming);
  const amp = (tau) => lfmResponse(tau, T, k, hamming) / y0;
  // −3 dB (power) mainlobe width
  let width = null;
  const stepW = 1 / (B * 400);
  let prev = 1;
  for (let i = 1; i < 3000; i++) {
    const cur = amp(i * stepW);
    if (cur <= Math.SQRT1_2) {
      width = 2 * (i - 1 + (prev - Math.SQRT1_2) / (prev - cur)) * stepW;
      break;
    }
    prev = cur;
  }
  // peak sidelobe: first null, then the strongest value beyond it
  let psl = null;
  const stepS = 1 / (B * 80);
  const reach = Math.min(T, 40 / B);
  const nS = Math.floor(reach / stepS);
  let lastV = 1;
  let i = 1;
  let rising = false;
  for (; i <= nS; i++) {
    const v = amp(i * stepS);
    if (v > lastV + 1e-9) {
      rising = true;
      break;
    }
    lastV = v;
  }
  if (rising) {
    let best = 0;
    for (let j = i; j <= nS; j++) best = Math.max(best, amp(j * stepS));
    psl = toDb(best * best);
  }
  const loss = hamming ? -toDb((0.54 * 0.54) / (0.54 * 0.54 + 0.46 * 0.46 / 2)) : 0;
  return { B, T, k, y0, amp, width, psl, loss };
}

export function ChirpLab() {
  const [bMHz, setBMHz] = useState(2);
  const [tUs, setTUs] = useState(40);
  const [window, setWindow] = useState('rect');
  const [sepCells, setSepCells] = useState(1.5);
  const [relDb, setRelDb] = useState(-6);
  const [zoom, setZoom] = useState(10);
  const hamming = window === 'hamming';
  const m = useMemo(() => chirpModel({ bMHz, tUs, hamming }), [bMHz, tUs, hamming]);
  const bt = bMHz * tUs;
  const cellUs = 1 / bMHz; // 1/B in µs
  const sepUs = sepCells * cellUs;
  const g = fromDb(relDb);

  // compressed output
  const span = zoom * cellUs;
  const NP = 1001;
  const lag = [];
  const dbSum = [];
  const db1 = [];
  const db2 = [];
  const pwr = (t) => {
    const a = m.amp(t * 1e-6);
    return a * a;
  };
  for (let i = 0; i < NP; i++) {
    const t = -span + (2 * span * i) / (NP - 1);
    const p1 = pwr(t + sepUs / 2);
    const p2 = g * pwr(t - sepUs / 2);
    lag.push(t);
    dbSum.push(Math.max(-90, toDb(p1 + p2 + 1e-12)));
    db1.push(Math.max(-90, toDb(p1 + 1e-12)));
    db2.push(Math.max(-90, toDb(p2 + 1e-12)));
  }
  // resolved? valley between the two peaks at least 3 dB below the weaker peak
  const tA = -sepUs / 2;
  const tB = sepUs / 2;
  const total = (t) => pwr(t + sepUs / 2) + g * pwr(t - sepUs / 2);
  const peakA = total(tA);
  const peakB = total(tB);
  let valley = Infinity;
  for (let i = 0; i <= 200; i++) valley = Math.min(valley, total(tA + ((tB - tA) * i) / 200));
  const dip = sepUs > 0 ? toDb(Math.min(peakA, peakB) / Math.max(valley, 1e-12)) : 0;
  const resolved = sepUs > 0 && dip >= 3;

  // waveform illustration (reduced cycle count for very large BT)
  const btDraw = Math.min(bt, 150);
  const kDraw = btDraw / (tUs * tUs);
  const NW = 1400;
  const wt = [];
  const wy = [];
  for (let i = 0; i < NW; i++) {
    const t = -tUs / 2 + (tUs * i) / (NW - 1);
    wt.push(t);
    wy.push(Math.cos(Math.PI * kDraw * t * t));
  }

  const wavefig = (
    <Plot
      xDomain={[-tUs / 2, tUs / 2]}
      yDomain={[-1.25, 1.25]}
      yTicks={[-1, 0, 1]}
      xLabel="Time within the pulse (µs)"
      yLabel="Amplitude"
      aspect={0.3}
      minHeight={150}
      maxHeight={220}
      title="Transmitted chirp waveform"
      desc={`Constant-amplitude pulse of ${fix(tUs, 0)} microseconds whose frequency sweeps ${fix(bMHz, 2)} megahertz. Time-bandwidth product ${fix(bt, 0)}.`}
      overlay={({ w, small }) =>
        bt > 150 ? (
          <Tag x={w - 4} y={14} color={COLOR.quiet} anchor="end" size={10}>
            {small ? 'cycles thinned' : `drawn with BT = 150 (actual ${fix(bt, 0)})`}
          </Tag>
        ) : null
      }
    >
      {({ fx, fy, w }) => (
        <g>
          <line x1="0" x2={w} y1={fy(1)} y2={fy(1)} stroke={COLOR.axis} strokeDasharray="3 5" />
          <line x1="0" x2={w} y1={fy(-1)} y2={fy(-1)} stroke={COLOR.axis} strokeDasharray="3 5" />
          <path d={curve(wt, wy, fx, fy, 1000)} fill="none" stroke={COLOR.lime} strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      )}
    </Plot>
  );

  const freqfig = (
    <Plot
      xDomain={[-tUs / 2, tUs / 2]}
      yDomain={[-bMHz * 0.65, bMHz * 0.65]}
      xLabel="Time within the pulse (µs)"
      yLabel="Frequency (MHz)"
      aspect={0.3}
      minHeight={150}
      maxHeight={220}
      title="Instantaneous frequency"
      desc={`Frequency rises linearly by ${fix(bMHz, 2)} megahertz over ${fix(tUs, 0)} microseconds, a chirp rate of ${fix(bMHz / tUs, 3)} megahertz per microsecond.`}
    >
      {({ fx, fy }) => (
        <g>
          <line x1={fx(-tUs / 2)} y1={fy(-bMHz / 2)} x2={fx(tUs / 2)} y2={fy(bMHz / 2)} stroke={COLOR.teal} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx={fx(-tUs / 2)} cy={fy(-bMHz / 2)} r="4" fill={COLOR.teal} />
          <circle cx={fx(tUs / 2)} cy={fy(bMHz / 2)} r="4" fill={COLOR.teal} />
        </g>
      )}
    </Plot>
  );

  const outfig = (
    <Plot
      xDomain={[-span, span]}
      yDomain={[-80, 4]}
      yTicks={[-80, -70, -60, -50, -40, -30, -20, -10, 0]}
      xLabel="Delay offset (µs)"
      yLabel="Matched-filter output (dB)"
      aspect={0.56}
      minHeight={230}
      maxHeight={340}
      title="Pulse-compressed output for two targets"
      desc={`After matched filtering the ${fix(tUs, 0)} microsecond pulse collapses to a ${m.width ? fix(m.width * 1e6 * 1000, 0) : 'narrow'} nanosecond peak. Two targets ${fix(sepCells, 2)} resolution cells apart are ${resolved ? 'resolved' : 'not resolved'}. Peak sidelobe ${m.psl === null ? 'not present' : fix(m.psl, 1) + ' decibels'}.`}
    >
      {({ fx, fy, w, h }) => {
        const line = curve(lag, dbSum, fx, fy, 3000);
        return (
          <g>
            <line x1="0" x2={w} y1={fy(-3.01)} y2={fy(-3.01)} stroke={COLOR.rose} strokeOpacity="0.7" strokeDasharray="6 4" />
            <path d={curve(lag, db1, fx, fy, 3000)} fill="none" stroke={COLOR.teal} strokeWidth="1.5" strokeDasharray="5 4" />
            <path d={curve(lag, db2, fx, fy, 3000)} fill="none" stroke={COLOR.amber} strokeWidth="1.5" strokeDasharray="5 4" />
            <path d={`${line}L${fx(span)} ${h}L${fx(-span)} ${h}Z`} fill={COLOR.lime} fillOpacity="0.1" stroke="none" />
            <path d={line} fill="none" stroke={COLOR.lime} strokeWidth="2.4" strokeLinejoin="round" />
          </g>
        );
      }}
    </Plot>
  );

  const resUncomp = (C0 * m.T) / 2;
  const resComp = m.width ? (C0 * m.width) / 2 : NaN;
  const metrics = [
    <Metric key="bt" label="Time-bandwidth product BT" value={sig(bt)} note={`Compression ratio ${sig(bt)}:1`} />,
    <Metric key="gain" label="Processing gain" value={fix(toDb(bt) - m.loss, 1)} unit="dB" note={hamming ? `Includes ${fix(m.loss, 2)} dB window loss` : '\\(10\\log_{10}(BT)\\)'} />,
    <Metric key="ru" label={'Resolution without compression \\(\\frac{cT}{2}\\)'} {...lenParts(resUncomp)} />,
    <Metric key="rc" label="Resolution after compression" {...(Number.isFinite(resComp) ? lenParts(resComp) : { value: '—' })} tone="ok" note={m.width ? `−3 dB width ${sig(m.width * 1e9)} ns` : undefined} />,
    <Metric key="psl" label="Peak range sidelobe" value={m.psl === null ? 'none' : fix(m.psl, 1)} unit={m.psl === null ? '' : 'dB'} note={hamming ? 'Hamming-weighted replica' : 'Rectangular ≈ −13 dB'} />,
    <Metric key="dip" label="Valley between targets" value={sepUs > 0 ? fix(dip, 1) : '0.0'} unit="dB" tone={resolved ? 'ok' : 'warn'} note={resolved ? 'Resolved (≥ 3 dB dip)' : 'Not resolved'} />,
    <Metric key="blind" label={'Minimum range \\(\\frac{cT}{2}\\)'} {...lenParts(resUncomp)} note="Receiver is blind while transmitting" />,
    <Metric key="pk" label="Peak power saved vs 1/B pulse" value={sig(bt)} unit="×" note="Same energy, long pulse" />,
  ];

  const controls = (
    <>
      <Slider label="Swept bandwidth B" unit="MHz" value={bMHz} min={0.2} max={10} log onChange={setBMHz} hint={'Compressed range resolution is about \\(\\frac{c}{2B}\\), where \\(B\\) is sweep bandwidth.'} />
      <Slider label="Pulse length T" unit="µs" value={tUs} min={5} max={200} log onChange={setTUs} hint="Longer pulses add energy without changing resolution." />
      <Choice
        label="Receive weighting"
        value={window}
        onChange={setWindow}
        options={[
          { value: 'rect', label: 'None' },
          { value: 'hamming', label: 'Hamming' },
        ]}
        hint="Weighting trims sidelobes at the cost of a wider peak."
      />
      <Slider label="Target spacing" unit="cells" value={sepCells} min={0} max={6} step={0.05} format={(v) => fix(v, 2)} onChange={setSepCells} hint={'One cell covers about \\(1/B\\) in delay.'} />
      <Slider label="Second target strength" unit="dB" value={relDb} min={-40} max={0} step={1} format={(v) => fix(v, 0)} onChange={setRelDb} hint="Weak targets can hide in a strong target's sidelobes." />
      <Slider label="Zoom window" unit="± cells" value={zoom} min={2} max={60} step={1} format={(v) => fix(v, 0)} onChange={setZoom} />
    </>
  );

  return (
    <LabFrame
      id="chirp"
      label="Linear FM pulse compression"
      controls={controls}
      metrics={metrics}
      status={`Time-bandwidth product ${fix(bt, 0)}. Range resolution improves from ${sig(resUncomp)} metres to ${Number.isFinite(resComp) ? sig(resComp) : 'unknown'} metres. Peak sidelobe ${m.psl === null ? 'none' : fix(m.psl, 1) + ' decibels'}. Two targets ${resolved ? 'resolved' : 'not resolved'}.`}
    >
      <div className="lab-grid-2">
        <Figure title="What is transmitted" legend={[{ label: 'Real part of chirp', color: COLOR.lime }, { label: 'Frequency sweep', color: COLOR.teal, width: 2.6 }]} caption="Amplitude stays constant; frequency sweeps across B so the long pulse carries a distinctive signature.">
          {wavefig}
          {freqfig}
        </Figure>
        <Figure
          title="What the receiver sees after compression"
          legend={[
            { label: 'Both targets', color: COLOR.lime },
            { label: 'Target 1', color: COLOR.teal, dash: '5 4', width: 1.8 },
            { label: 'Target 2', color: COLOR.amber, dash: '5 4', width: 1.8 },
            { label: '−3 dB', color: COLOR.rose, dash: '6 4', width: 1.6 },
          ]}
          caption={'Correlating with a copy of the chirp compresses a pulse of duration \\(T\\) to about \\(1/B\\) in delay. Echoes are combined in power, as for independent scatterers.'}
        >
          {outfig}
        </Figure>
      </div>
    </LabFrame>
  );
}
