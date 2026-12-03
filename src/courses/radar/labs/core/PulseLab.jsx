import React, { useMemo, useState } from 'react';
import { C0 } from './physics.js';
import { COLOR } from './palette.js';
import { toDb, sig, fix, lenParts, timeParts } from './numeric.js';
import { fmtTick, curve } from './plot-math.js';
import { Slider, Metric, Figure, LabFrame } from './controls.jsx';
import { Tag, Plot } from './Plot.jsx';

export function pulseModel({ tauUs, prf, rangeKm, sepM, peakKw }) {
  const tau = tauUs * 1e-6;
  const pri = 1 / prf;
  const td = (2 * rangeKm * 1e3) / C0;
  const trips = Math.floor(td / pri + 1e-12);
  const tApp = td - trips * pri;
  const L = (C0 * tau) / 2; // range resolution = half the pulse length
  const tri = (x) => Math.max(0, 1 - Math.abs(x) / L);
  const power = (x) => tri(x) ** 2 + tri(x - sepM) ** 2;
  const p0 = power(0);
  const pMid = power(sepM / 2);
  const valley = pMid < p0 ? toDb(p0 / pMid) : 0;
  return {
    tau,
    pri,
    td,
    trips,
    tApp,
    appRangeM: (C0 * tApp) / 2,
    L,
    pulseLen: C0 * tau,
    rUnamb: (C0 * pri) / 2,
    duty: tau * prf,
    avgW: peakKw * 1e3 * tau * prf,
    power,
    valley,
    resolved: valley >= 3,
  };
}

export function PulseLab() {
  const [tauUs, setTauUs] = useState(1.57);
  const [prf, setPrf] = useState(1000);
  const [rangeKm, setRangeKm] = useState(120);
  const [sepM, setSepM] = useState(300);
  const [peakKw, setPeakKw] = useState(500);
  const d = useMemo(() => pulseModel({ tauUs, prf, rangeKm, sepM, peakKw }), [tauUs, prf, rangeKm, sepM, peakKw]);

  const priMs = d.pri * 1e3;
  const tauMs = d.tau * 1e3;
  const tdMs = d.td * 1e3;
  const folded = d.trips > 0;

  // ── time-domain figure
  const timeFigure = (
    <Plot
      xDomain={[0, 3 * priMs]}
      yDomain={[0, 1.35]}
      yTicks={[0, 1]}
      yFormat={(v) => (v === 1 ? 'on' : 'off')}
      xLabel="Time since first transmission (ms)"
      aspect={0.34}
      minHeight={190}
      maxHeight={260}
      title="Transmitted pulse train and received echoes"
      desc={`Three pulse repetition intervals of ${fix(priMs, 3)} milliseconds. Echo from a target at ${fix(rangeKm, 0)} kilometres arrives ${fix(d.td * 1e6, 1)} microseconds after each pulse${folded ? ', after later pulses have already been sent, so it folds to an apparent range of ' + fix(d.appRangeM / 1e3, 1) + ' kilometres' : ''}.`}
      overlay={({ fx, fy, h, w, small }) => {
        const echoes = [];
        const nMin = -Math.ceil(tdMs / priMs) - 1;
        for (let n = nMin; n <= 2; n++) {
          const a = n * priMs + tdMs;
          if (a >= 0 && a < 3 * priMs) echoes.push({ n, a });
        }
        return (
          <g>
            {[0, 1, 2].map((n) => (
              <Tag key={`tl${n}`} x={fx(n * priMs) + 3} y={fy(1) - 6} color={COLOR.lime} size={11} weight="600">
                {small ? `T${n}` : `Tx ${n}`}
              </Tag>
            ))}
            {echoes.map(({ n, a }) => (
              <Tag key={`el${n}`} x={fx(a) > w * 0.72 ? fx(a) - 3 : fx(a) + 3} anchor={fx(a) > w * 0.72 ? 'end' : 'start'} y={fy(0.62) - 5} color={COLOR.teal} size={11} weight="600">
                {small ? `E${n}` : `echo of Tx ${n}`}
              </Tag>
            ))}
            <Tag x={4} y={h - 5} color={COLOR.quiet} size={10}>
              pulse widths drawn at least 3 px wide
            </Tag>
          </g>
        );
      }}
    >
      {({ fx, fy, h }) => {
        const pw = Math.max(fx(tauMs) - fx(0), 3);
        const echoes = [];
        const nMin = -Math.ceil(tdMs / priMs) - 1;
        for (let n = nMin; n <= 2; n++) {
          const a = n * priMs + tdMs;
          if (a >= 0 && a < 3 * priMs) echoes.push({ n, a });
        }
        return (
          <g>
            {[0, 1, 2, 3].map((k) => (
              <line key={`pri${k}`} x1={fx(k * priMs)} x2={fx(k * priMs)} y1="0" y2={h} stroke={COLOR.axis} strokeDasharray="2 5" />
            ))}
            {[0, 1, 2].map((n) => (
              <rect key={`tx${n}`} x={fx(n * priMs)} y={fy(1)} width={pw} height={fy(0) - fy(1)} fill={COLOR.lime} fillOpacity="0.9" />
            ))}
            {echoes.map(({ n, a }) => {
              const prev = Math.floor(a / priMs + 1e-9) * priMs;
              return (
                <g key={`echo${n}`}>
                  <rect x={fx(a)} y={fy(0.62)} width={pw} height={fy(0) - fy(0.62)} fill={COLOR.teal} fillOpacity="0.9" />
                  <line x1={fx(prev)} x2={fx(a)} y1={fy(0.82)} y2={fy(0.82)} stroke={COLOR.amber} strokeWidth="2" />
                  <line x1={fx(prev)} x2={fx(prev)} y1={fy(0.74)} y2={fy(0.9)} stroke={COLOR.amber} strokeWidth="2" />
                  <line x1={fx(a)} x2={fx(a)} y1={fy(0.74)} y2={fy(0.9)} stroke={COLOR.amber} strokeWidth="2" />
                </g>
              );
            })}
          </g>
        );
      }}
    </Plot>
  );

  // ── two-target resolution figure
  const xLo = -2 * d.L;
  const xHi = sepM + 2 * d.L;
  const xs = [];
  const sum = [];
  const a1 = [];
  const a2 = [];
  const N = 480;
  for (let i = 0; i <= N; i++) {
    const x = xLo + ((xHi - xLo) * i) / N;
    xs.push(x);
    const t1 = Math.max(0, 1 - Math.abs(x) / d.L) ** 2;
    const t2 = Math.max(0, 1 - Math.abs(x - sepM) / d.L) ** 2;
    a1.push(t1);
    a2.push(t2);
    sum.push(t1 + t2);
  }
  const unitKm = xHi - xLo > 4000;
  const resFigure = (
    <Plot
      xDomain={[xLo, xHi]}
      yDomain={[0, 2.1]}
      yTicks={[0, 0.5, 1, 1.5, 2]}
      xFormat={(v) => fmtTick(unitKm ? v / 1000 : v)}
      xLabel={unitKm ? 'Range offset from target 1 (km)' : 'Range offset from target 1 (m)'}
      yLabel="Echo power (rel.)"
      aspect={0.46}
      minHeight={200}
      maxHeight={310}
      title="Two scatterers seen through one pulse"
      desc={`Two equal point scatterers ${fix(sepM, 0)} metres apart. Range resolution is ${fix(d.L, 0)} metres. The combined echo shows a ${fix(d.valley, 1)} decibel valley, so the scatterers are ${d.resolved ? '' : 'not '}resolved.`}
    >
      {({ fx, fy, h }) => (
        <g>
          <path d={curve(xs, a1, fx, fy, 2000)} fill="none" stroke={COLOR.teal} strokeWidth="1.6" strokeDasharray="5 4" />
          <path d={curve(xs, a2, fx, fy, 2000)} fill="none" stroke={COLOR.amber} strokeWidth="1.6" strokeDasharray="5 4" />
          <path d={`${curve(xs, sum, fx, fy, 2000)}L${fx(xHi)} ${fy(0)}L${fx(xLo)} ${fy(0)}Z`} fill={COLOR.lime} fillOpacity="0.14" stroke="none" />
          <path d={curve(xs, sum, fx, fy, 2000)} fill="none" stroke={COLOR.lime} strokeWidth="2.6" strokeLinejoin="round" />
          <line x1={fx(0)} x2={fx(0)} y1="0" y2={h} stroke={COLOR.teal} strokeOpacity="0.6" />
          <line x1={fx(sepM)} x2={fx(sepM)} y1="0" y2={h} stroke={COLOR.amber} strokeOpacity="0.6" />
        </g>
      )}
    </Plot>
  );

  const metrics = [
    <Metric key="pri" label="Interval between pulses (PRI)" {...timeParts(d.pri)} />,
    <Metric key="duty" label="Duty cycle" value={sig(d.duty * 100, 3)} unit="%" note={`Average power ${sig(d.avgW, 3)} W`} />,
    <Metric key="len" label={'Pulse length \\(c\\tau\\)'} {...lenParts(d.pulseLen)} />,
    <Metric key="res" label={'Range resolution \\(\\frac{c\\tau}{2}\\)'} {...lenParts(d.L)} />,
    <Metric key="unamb" label="Unambiguous range c/2·PRF" {...lenParts(d.rUnamb)} />,
    <Metric
      key="app"
      label="Apparent range of target"
      {...lenParts(d.appRangeM)}
      tone={folded ? 'warn' : 'ok'}
      note={folded ? `Folded: it is trip ${d.trips + 1}, true range ${fix(rangeKm, 0)} km` : 'First-trip echo, unambiguous'}
    />,
    <Metric
      key="valley"
      label="Valley between scatterers"
      value={fix(d.valley, 1)}
      unit="dB"
      tone={d.resolved ? 'ok' : 'warn'}
      note={d.resolved ? 'Resolved (≥ 3 dB dip)' : 'Merged into one blob'}
    />,
  ];

  const controls = (
    <>
      <Slider label="Pulse width τ" unit="µs" value={tauUs} min={0.1} max={20} log onChange={setTauUs} hint="Longer pulses carry more energy but blur range." />
      <Slider label="Pulse repetition frequency" unit="Hz" value={prf} min={200} max={5000} log format={(v) => fix(v, 0)} onChange={setPrf} hint="Higher PRF samples storms faster but folds distant echoes." />
      <Slider label="Target range" unit="km" value={rangeKm} min={5} max={400} step={1} format={(v) => fix(v, 0)} onChange={setRangeKm} hint="Push past the unambiguous range to watch an echo fold back." />
      <Slider label="Scatterer separation" unit="m" value={sepM} min={0} max={2000} step={10} format={(v) => fix(v, 0)} onChange={setSepM} hint="Gap between the two scatterers in the lower plot." />
      <Slider label="Peak power" unit="kW" value={peakKw} min={1} max={1000} log format={(v) => sig(v, 3)} onChange={setPeakKw} hint="Only affects average power: peak × duty cycle." />
    </>
  );

  return (
    <LabFrame
      id="pulse"
      label="Pulse timing and range resolution"
      controls={controls}
      metrics={metrics}
      status={`Pulse width ${fix(tauUs, 2)} microseconds at ${fix(prf, 0)} hertz. Range resolution ${sig(d.L)} metres, unambiguous range ${fix(d.rUnamb / 1e3, 1)} kilometres. Target apparent range ${fix(d.appRangeM / 1e3, 1)} kilometres${folded ? ', folded' : ''}. Scatterers ${d.resolved ? 'resolved' : 'not resolved'}.`}
    >
      <Figure
        title="Pulse train and echoes"
        legend={[
          { label: 'Transmitted pulse', color: COLOR.lime, kind: 'area', opacity: 0.9 },
          { label: 'Received echo', color: COLOR.teal, kind: 'area', opacity: 0.9 },
          { label: 'Delay the radar assumes', color: COLOR.amber, width: 2.4 },
        ]}
        caption={
          folded
            ? `The echo of pulse T0 arrives after T${d.trips} has already left, so the radar pairs it with the latest transmission and reports ${fix(d.appRangeM / 1e3, 1)} km instead of ${fix(rangeKm, 0)} km (range folding).`
            : 'Each echo arrives before the next pulse, so the delay maps to one range: \\(R = \\frac{ct}{2}\\), where \\(t\\) is the echo delay.'
        }
      >
        {timeFigure}
      </Figure>
      <Figure
        title="Can one pulse separate two scatterers?"
        legend={[
          { label: 'Scatterer 1 alone', color: COLOR.teal, dash: '5 4', width: 1.8 },
          { label: 'Scatterer 2 alone', color: COLOR.amber, dash: '5 4', width: 1.8 },
          { label: 'Combined echo', color: COLOR.lime },
        ]}
        caption={'Each scatterer returns a matched-filter response whose width is set by pulse duration \\(\\tau\\). Powers add for independent scatterers. A 3 dB valley appears once they are \\(\\frac{c\\tau}{2}\\) apart.'}
      >
        {resFigure}
      </Figure>
    </LabFrame>
  );
}
