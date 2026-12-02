/*
 * Core radar labs — pulse, range, doppler, array, chirp, propagation.
 *
 * Civilian radar education only: weather and stationary-reflector scenarios,
 * general waveform physics. Every figure is computed from closed-form radar
 * relations or small numerical models (no pre-baked images), and every control
 * is a native, labelled input.
 *
 * Exports: `coreLabs` (id -> React component), plus `coreLabMeta` and
 * `labMath` (pure helpers, handy for tests).
 */
import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import './core.css';

/* ────────────────────────────── constants ────────────────────────────── */

const C0 = 299792458; // m/s
const KB = 1.380649e-23; // J/K
const T_REF = 290; // K
const EARTH_KM = 6371; // km
const DEG = Math.PI / 180;
const TWO_PI = Math.PI * 2;

const BANDS = {
  S: { id: 'S', name: 'S-band', f: 2.8e9, ghz: 2.8, lambda: C0 / 2.8e9, rain: { k: 3.1e-4, a: 1.04 }, tone: 'lime' },
  C: { id: 'C', name: 'C-band', f: 5.6e9, ghz: 5.6, lambda: C0 / 5.6e9, rain: { k: 1.48e-3, a: 1.276 }, tone: 'teal' },
  X: { id: 'X', name: 'X-band', f: 9.4e9, ghz: 9.4, lambda: C0 / 9.4e9, rain: { k: 9.27e-3, a: 1.276 }, tone: 'amber' },
};
const BAND_OPTIONS = Object.values(BANDS).map((b) => ({ value: b.id, label: `${b.name} · ${b.ghz} GHz` }));

const COLOR = {
  ink: 'var(--lab-ink, #edf2eb)',
  muted: 'var(--lab-muted, #a3b2a9)',
  quiet: 'var(--lab-quiet, #85968d)',
  grid: 'var(--lab-grid, rgba(163, 178, 169, 0.16))',
  axis: 'var(--lab-axis, rgba(163, 178, 169, 0.5))',
  plot: 'var(--lab-plot, #101918)',
  halo: 'var(--lab-plot, #101918)',
  lime: 'var(--lab-lime, #d5f984)',
  teal: 'var(--lab-teal, #6cdec4)',
  amber: 'var(--lab-amber, #ffc282)',
  blue: 'var(--lab-blue, #a6baff)',
  rose: 'var(--lab-rose, #ff9db0)',
};
const BAND_COLOR = { S: COLOR.lime, C: COLOR.teal, X: COLOR.amber };

/* ─────────────────────────────── helpers ─────────────────────────────── */

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const toDb = (x) => 10 * Math.log10(x);
const fromDb = (x) => Math.pow(10, x / 10);
const wrapPi = (a) => a - TWO_PI * Math.round(a / TWO_PI);

function sig(v, n = 3) {
  if (!Number.isFinite(v)) return '—';
  if (v === 0) return '0';
  const a = Math.abs(v);
  if (a >= 1e6 || a < 1e-3) return v.toExponential(n - 1).replace('e+', '×10^').replace('e-', '×10^-');
  return String(Number(v.toPrecision(n)));
}
const fix = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : '—');
const signed = (v, d = 1) => (Number.isFinite(v) ? `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(d)}` : '—');
const lenParts = (m) => (Math.abs(m) >= 1000 ? { value: sig(m / 1000), unit: 'km' } : { value: sig(m), unit: 'm' });
const timeParts = (s) => {
  const a = Math.abs(s);
  if (a >= 1e-3) return { value: sig(s * 1e3), unit: 'ms' };
  if (a >= 1e-6) return { value: sig(s * 1e6), unit: 'µs' };
  return { value: sig(s * 1e9), unit: 'ns' };
};

function fmtTick(v) {
  if (!Number.isFinite(v)) return '';
  if (Math.abs(v) >= 10000) return `${Number((v / 1000).toPrecision(3))}k`;
  return String(Number(v.toPrecision(4)));
}

function niceTicks(lo, hi, count = 5) {
  const span = hi - lo;
  if (!(span > 0)) return [lo];
  const raw = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
  const out = [];
  for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + step * 1e-9; v += step) {
    out.push(Math.abs(v) < step * 1e-9 ? 0 : Number(v.toPrecision(12)));
  }
  return out;
}

function niceCeil(v) {
  if (!(v > 0)) return 1;
  const mag = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * mag >= v * (1 - 1e-9)) return m * mag;
  return 10 * mag;
}

function logTicks(lo, hi, decadesOnly) {
  const out = [];
  const a = Math.floor(Math.log10(lo));
  const b = Math.ceil(Math.log10(hi));
  for (let e = a; e <= b; e++) {
    for (const m of decadesOnly ? [1] : [1, 2, 5]) {
      const v = m * Math.pow(10, e);
      if (v >= lo * (1 - 1e-9) && v <= hi * (1 + 1e-9)) out.push(v);
    }
  }
  return out;
}

function makeScale([d0, d1], [r0, r1], kind) {
  if (kind === 'log') {
    const a = Math.log10(d0);
    const b = Math.log10(d1);
    return (v) => r0 + ((Math.log10(Math.max(v, 1e-30)) - a) / (b - a)) * (r1 - r0);
  }
  return (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
}

const pathOf = (pts) => {
  let d = '';
  for (let i = 0; i < pts.length; i++) d += `${i ? 'L' : 'M'}${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}`;
  return d;
};

/** Build an SVG path from data arrays, skipping non-finite values. */
function curve(xs, ys, fx, fy, yClamp) {
  let d = '';
  let pen = false;
  for (let i = 0; i < xs.length; i++) {
    if (!Number.isFinite(xs[i]) || !Number.isFinite(ys[i])) {
      pen = false;
      continue;
    }
    const py = clamp(fy(ys[i]), -yClamp, yClamp);
    d += `${pen ? 'L' : 'M'}${fx(xs[i]).toFixed(1)} ${py.toFixed(1)}`;
    pen = true;
  }
  return d;
}

/** Deterministic PRNG so noisy figures stay stable while sliders move. */
function mulberry32(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standard-normal quantile (Abramowitz & Stegun 26.2.23). */
function normQuantile(p) {
  const q = p < 0.5 ? p : 1 - p;
  const t = Math.sqrt(-2 * Math.log(q));
  const x = t - (2.515517 + 0.802853 * t + 0.010328 * t * t) / (1 + 1.432788 * t + 0.189269 * t * t + 0.001308 * t * t * t);
  return p < 0.5 ? -x : x;
}

/* ─────────────────────────────── hooks ─────────────────────────────── */

function useElementWidth(ref, fallback = 640) {
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const read = () => {
      const next = Math.max(240, Math.floor(el.getBoundingClientRect().width));
      setWidth((prev) => (prev === next ? prev : next));
    };
    read();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(read);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, [ref]);
  return width;
}

function useDebounced(value, ms = 450) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

/* ──────────────────────── accessible UI primitives ──────────────────────── */

const LOG_STEPS = 240;

function Slider({ label, value, min, max, step = 1, onChange, format = (v) => sig(v, 3), unit = '', hint, log = false }) {
  const id = useId();
  const hintId = `${id}-hint`;
  const pos = log ? Math.round((LOG_STEPS * Math.log(value / min)) / Math.log(max / min)) : value;
  const lo = log ? 0 : min;
  const hi = log ? LOG_STEPS : max;
  const pct = (100 * (pos - lo)) / (hi - lo);
  const text = `${format(value)}${unit ? ` ${unit}` : ''}`;
  const handle = (e) => {
    const raw = parseFloat(e.target.value);
    onChange(log ? Number((min * Math.pow(max / min, raw / LOG_STEPS)).toPrecision(3)) : raw);
  };
  return (
    <div className="lab-control lab-slider">
      <div className="lab-control-head">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{text}</output>
      </div>
      <input
        id={id}
        type="range"
        min={lo}
        max={hi}
        step={log ? 1 : step}
        value={pos}
        onChange={handle}
        style={{ '--lab-fill': `${pct}%` }}
        aria-valuetext={text}
        aria-describedby={hint ? hintId : undefined}
      />
      {hint ? (
        <p id={hintId} className="lab-hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function Choice({ label, value, options, onChange, hint }) {
  const name = useId();
  return (
    <fieldset className="lab-control lab-choice">
      <legend>{label}</legend>
      <div className="lab-choice-row">
        {options.map((o) => (
          <label key={o.value} className="lab-chip" data-checked={o.value === value}>
            <input type="radio" name={name} value={o.value} checked={o.value === value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
      {hint ? <p className="lab-hint">{hint}</p> : null}
    </fieldset>
  );
}

function Toggle({ label, checked, onChange, hint }) {
  const id = useId();
  return (
    <div className="lab-control lab-toggle">
      <label htmlFor={id} className="lab-toggle-label">
        <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span>{label}</span>
      </label>
      {hint ? <p className="lab-hint">{hint}</p> : null}
    </div>
  );
}

function Metric({ label, value, unit, note, tone }) {
  return (
    <div className="lab-metric" data-tone={tone}>
      <dt>{label}</dt>
      <dd>
        <span className="lab-metric-value">{value}</span>
        {unit ? <span className="lab-metric-unit">{unit}</span> : null}
      </dd>
      {note ? <dd className="lab-metric-note">{note}</dd> : null}
    </div>
  );
}

function Legend({ items, label = 'Legend' }) {
  return (
    <ul className="lab-legend" aria-label={label}>
      {items.map((it) => (
        <li key={it.label}>
          <svg width="30" height="12" viewBox="0 0 30 12" aria-hidden="true" focusable="false">
            {it.kind === 'area' ? (
              <rect x="3" y="1" width="24" height="10" rx="2" fill={it.color} fillOpacity={it.opacity ?? 0.3} stroke={it.color} strokeOpacity="0.7" />
            ) : it.kind === 'dot' ? (
              <circle cx="15" cy="6" r="4.2" fill={it.color} stroke={COLOR.halo} strokeWidth="1" />
            ) : (
              <line x1="2" y1="6" x2="28" y2="6" stroke={it.color} strokeWidth={it.width ?? 2.4} strokeDasharray={it.dash} strokeLinecap="round" />
            )}
          </svg>
          <span>{it.label}</span>
        </li>
      ))}
    </ul>
  );
}

function Figure({ title, caption, legend, className = '', children }) {
  return (
    <figure className={`lab-figure ${className}`.trim()}>
      <figcaption className="lab-figure-title">{title}</figcaption>
      {children}
      {legend ? <Legend items={legend} /> : null}
      {caption ? <p className="lab-caption">{caption}</p> : null}
    </figure>
  );
}

function LabFrame({ id, label, controls, children, metrics, status }) {
  const spoken = useDebounced(status, 600);
  const [lead, ...additionalFigures] = React.Children.toArray(children);
  return (
    <section className="core-lab" data-lab={id} data-secondary={additionalFigures.length > 0} aria-label={label}>
      <div className="lab-lead">{lead}</div>
      <div className="lab-controls" role="group" aria-label={`${label} controls`}>
        {controls}
      </div>
      {additionalFigures.length > 0 && <div className="lab-stage">{additionalFigures}</div>}
      <dl className="lab-metrics" aria-label={`${label} measurements`}>
        {metrics}
      </dl>
      <p className="lab-sr-only" role="status" aria-live="polite">
        {spoken}
      </p>
    </section>
  );
}

/* ───────────────────────────── SVG plot kit ───────────────────────────── */

function Tag({ x, y, children, color = COLOR.ink, anchor = 'start', size = 11, weight }) {
  return (
    <text
      x={x}
      y={y}
      fill={color}
      fontSize={size}
      fontWeight={weight}
      textAnchor={anchor}
      paintOrder="stroke"
      stroke={COLOR.halo}
      strokeWidth="3"
      strokeLinejoin="round"
      style={{ fontFamily: 'var(--mono, ui-monospace, monospace)' }}
    >
      {children}
    </text>
  );
}

/**
 * Responsive axes. `children(ctx)` renders data (clipped to the plot area);
 * `overlay(ctx)` renders annotations that may extend past the frame.
 * ctx = { fx, fy, w, h, W, H, small }.
 */
function Plot({
  xDomain,
  yDomain,
  xScale = 'linear',
  yScale = 'linear',
  xTicks,
  yTicks,
  xFormat = fmtTick,
  yFormat = fmtTick,
  xLabel,
  yLabel,
  aspect = 0.5,
  minHeight = 210,
  maxHeight = 400,
  title,
  desc,
  children,
  overlay,
}) {
  const ref = useRef(null);
  const W = useElementWidth(ref);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const small = W < 480;
  const m = { l: small ? 48 : 60, r: small ? 10 : 18, t: 10, b: small ? 46 : 52 };
  const H = Math.round(clamp(W * aspect, minHeight, maxHeight));
  const w = Math.max(60, W - m.l - m.r);
  const h = Math.max(60, H - m.t - m.b);
  const fx = makeScale(xDomain, [0, w], xScale);
  const fy = makeScale(yDomain, [h, 0], yScale);
  const xt = xTicks || (xScale === 'log' ? logTicks(xDomain[0], xDomain[1], small) : niceTicks(xDomain[0], xDomain[1], small ? 4 : 7));
  const yt = yTicks || (yScale === 'log' ? logTicks(yDomain[0], yDomain[1], small) : niceTicks(yDomain[0], yDomain[1], small ? 4 : 6));
  const ctx = { fx, fy, w, h, W, H, small };
  const font = { fontFamily: 'var(--mono, ui-monospace, monospace)' };
  return (
    <div className="lab-plot" ref={ref}>
      <svg className="lab-svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={`${uid}t ${uid}d`}>
        <title id={`${uid}t`}>{title}</title>
        <desc id={`${uid}d`}>{desc}</desc>
        <defs>
          <clipPath id={`${uid}c`}>
            <rect x="-1" y="-1" width={w + 2} height={h + 2} />
          </clipPath>
        </defs>
        <g transform={`translate(${m.l},${m.t})`}>
          <rect width={w} height={h} fill={COLOR.plot} rx="3" />
          {xt.map((t) => (
            <line key={`gx${t}`} x1={fx(t)} x2={fx(t)} y1="0" y2={h} stroke={COLOR.grid} />
          ))}
          {yt.map((t) => (
            <line key={`gy${t}`} x1="0" x2={w} y1={fy(t)} y2={fy(t)} stroke={COLOR.grid} />
          ))}
          <g clipPath={`url(#${uid}c)`}>{children ? children(ctx) : null}</g>
          <rect width={w} height={h} fill="none" stroke={COLOR.axis} rx="3" />
          {xt.map((t) => (
            <text key={`tx${t}`} x={fx(t)} y={h + 16} fill={COLOR.muted} fontSize="11" textAnchor="middle" style={font}>
              {xFormat(t)}
            </text>
          ))}
          {yt.map((t) => (
            <text key={`ty${t}`} x="-8" y={fy(t) + 4} fill={COLOR.muted} fontSize="11" textAnchor="end" style={font}>
              {yFormat(t)}
            </text>
          ))}
          {xLabel ? (
            <text x={w / 2} y={h + (small ? 38 : 42)} fill={COLOR.ink} fontSize="12" textAnchor="middle" style={font}>
              {xLabel}
            </text>
          ) : null}
          {yLabel ? (
            <text transform={`translate(${-m.l + 13},${h / 2}) rotate(-90)`} fill={COLOR.ink} fontSize="12" textAnchor="middle" style={font}>
              {yLabel}
            </text>
          ) : null}
          {overlay ? overlay(ctx) : null}
        </g>
      </svg>
    </div>
  );
}

/* ═══════════════════════════════ 1 · PULSE ═══════════════════════════════ */

function pulseModel({ tauUs, prf, rangeKm, sepM, peakKw }) {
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

function PulseLab() {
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
    <Metric key="len" label="Pulse length cτ" {...lenParts(d.pulseLen)} />,
    <Metric key="res" label="Range resolution cτ/2" {...lenParts(d.L)} />,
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
            : 'Each echo arrives before the next pulse, so the delay maps to one range: R = c·t/2.'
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
        caption="Each scatterer returns a matched-filter response whose width is set by τ. Powers add for independent scatterers; a 3 dB valley appears once they are cτ/2 apart."
      >
        {resFigure}
      </Figure>
    </LabFrame>
  );
}

/* ═══════════════════════════════ 2 · RANGE ═══════════════════════════════ */

/** Radar-equation budget for weather (volume) and point (stationary) targets. */
function radarBudget({ band, dia, ptKw, tauUs, nfDb, lossDb, thrDb }) {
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

function RangeLab() {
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
      <Slider label="Dish diameter" unit="m" value={dia} min={1} max={10} step={0.1} format={(v) => fix(v, 1)} onChange={setDia} hint="Sets gain and beamwidth: G ≈ 0.65(πD/λ)²." />
      <Slider label="Peak power" unit="kW" value={ptKw} min={1} max={1000} log onChange={setPtKw} />
      <Slider label="Pulse width τ" unit="µs" value={tauUs} min={0.2} max={20} log onChange={setTauUs} hint="Receiver bandwidth ≈ 1/τ, so longer pulses admit less noise." />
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

/* ═════════════════════════════ 3 · DOPPLER ═════════════════════════════ */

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
function simulateDoppler({ lambda, prf, v, M, sigmaV, snrDb }) {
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

function lerpColor(a, b, t) {
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;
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
  const lime = [213, 249, 132];
  const teal = [108, 222, 196];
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
          <circle key={i} cx={p[0]} cy={p[1]} r={i === 0 ? 5.5 : 3.6} fill={lerpColor(lime, teal, n > 1 ? i / (n - 1) : 0)} stroke={COLOR.halo} strokeWidth="1.2" />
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

function DopplerLab() {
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
    <Metric key="dv" label="Velocity bin width λ/2MT" value={fix(dv, 2)} unit="m/s" />,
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
          caption="Each sample is the I/Q echo from one pulse. A mover rotates the phasor by 4πvT/λ per pulse, and a rotation past ±180° is indistinguishable from a smaller one."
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
        caption="Nyquist velocity times unambiguous range equals λc/8, a constant. Raise PRF to reach faster winds and the range at which echoes fold shrinks by the same factor."
      >
        {dilemmaFigure}
      </Figure>
    </LabFrame>
  );
}

/* ══════════════════════════════ 4 · ARRAY ══════════════════════════════ */

const MESH_NT = 60; // theta intervals (0 → 90°)
const MESH_NP = 96; // phi intervals (0 → 360°)
const MESH_DIR = (() => {
  const out = new Float32Array((MESH_NT + 1) * (MESH_NP + 1) * 3);
  for (let i = 0; i <= MESH_NT; i++) {
    const th = (i / MESH_NT) * (Math.PI / 2);
    for (let j = 0; j <= MESH_NP; j++) {
      const ph = (j / MESH_NP) * TWO_PI;
      const o = (i * (MESH_NP + 1) + j) * 3;
      out[o] = Math.sin(th) * Math.cos(ph);
      out[o + 1] = Math.sin(th) * Math.sin(ph);
      out[o + 2] = Math.cos(th);
    }
  }
  return out;
})();

function taperWeights(n, kind) {
  const w = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    if (kind === 'hamming') w[i] = n > 1 ? 0.54 - 0.46 * Math.cos((TWO_PI * i) / (n - 1)) : 1;
    else if (kind === 'hann') w[i] = 0.5 - 0.5 * Math.cos((TWO_PI * (i + 1)) / (n + 1));
    else w[i] = 1;
  }
  return w;
}

/** Real-valued array factor of a symmetric, centred line of n elements. */
function lineFactor(n, d, kind) {
  const w = taperWeights(n, kind);
  const pos = new Float64Array(n);
  let sum = 0;
  for (let i = 0; i < n; i++) {
    pos[i] = i - (n - 1) / 2;
    sum += w[i];
  }
  const k = TWO_PI * d;
  return {
    sum,
    at: (s) => {
      let a = 0;
      for (let i = 0; i < n; i++) a += w[i] * Math.cos(k * pos[i] * s);
      return a / sum;
    },
  };
}

function crossing(db, ipk, dir) {
  let i = ipk;
  while (i + dir >= 0 && i + dir < db.length) {
    const a = db[i];
    const b = db[i + dir];
    if (b <= -3.0103) return Math.abs(i - ipk) + (a + 3.0103) / (a - b);
    i += dir;
  }
  return null;
}

function peakSidelobe(db, ipk) {
  let best = -Infinity;
  for (const dir of [1, -1]) {
    let i = ipk;
    while (i + dir >= 0 && i + dir < db.length && db[i + dir] <= db[i]) i += dir;
    if (i + dir < 0 || i + dir >= db.length) continue; // ran off the end: no sidelobes this side
    for (let j = i; j >= 0 && j < db.length; j += dir) best = Math.max(best, db[j]);
  }
  return best > -100 ? best : null;
}

function computePattern({ nx, ny, d, theta0, phi0, taper, range }) {
  const ax = lineFactor(nx, d, taper);
  const ay = lineFactor(ny, d, taper);
  const t0 = theta0 * DEG;
  const p0 = phi0 * DEG;
  const u0 = Math.sin(t0) * Math.cos(p0);
  const v0 = Math.sin(t0) * Math.sin(p0);
  const power = (u, v) => {
    const cz = 1 - u * u - v * v;
    if (cz <= 0) return 0;
    const a = ax.at(u - u0) * ay.at(v - v0);
    return a * a * Math.sqrt(cz); // element pattern cos θ
  };

  const V = (MESH_NT + 1) * (MESH_NP + 1);
  const raw = new Float64Array(V);
  let pmax = 0;
  for (let q = 0; q < V; q++) {
    const p = power(MESH_DIR[q * 3], MESH_DIR[q * 3 + 1]);
    raw[q] = p;
    if (p > pmax) pmax = p;
  }

  // principal cuts through the beam peak, 0.1° apart
  const nCut = 1801;
  const cutAng = new Float64Array(nCut);
  const scanRaw = new Float64Array(nCut);
  const crossRaw = new Float64Array(nCut);
  const bx = Math.sin(t0) * Math.cos(p0);
  const by = Math.sin(t0) * Math.sin(p0);
  const bz = Math.cos(t0);
  const tx = -Math.sin(p0);
  const ty = Math.cos(p0);
  for (let i = 0; i < nCut; i++) {
    const a = (-90 + i * 0.1) * DEG;
    cutAng[i] = -90 + i * 0.1;
    scanRaw[i] = power(Math.sin(a) * Math.cos(p0), Math.sin(a) * Math.sin(p0)); // plane through broadside and the beam
    crossRaw[i] = power(bx * Math.cos(a) + tx * Math.sin(a), by * Math.cos(a) + ty * Math.sin(a));
    pmax = Math.max(pmax, scanRaw[i], crossRaw[i]);
  }
  const toDbN = (p) => Math.max(-120, toDb(p / pmax + 1e-12));
  const scanDb = Array.from(scanRaw, toDbN);
  const crossDb = Array.from(crossRaw, toDbN);
  let iScan = 0;
  let iCross = 0;
  for (let i = 0; i < nCut; i++) {
    if (scanDb[i] > scanDb[iScan]) iScan = i;
    if (crossDb[i] > crossDb[iCross]) iCross = i;
  }
  const hp = (db, ip) => {
    const a = crossing(db, ip, 1);
    const b = crossing(db, ip, -1);
    return a !== null && b !== null ? (a + b) * 0.1 : null;
  };
  const scanPeakAngle = cutAng[iScan];

  // directivity: ∫P dΩ = ∬ |AFx AFy|² du dv because the cos θ element cancels the Jacobian
  const NU = 401;
  const du = 2 / (NU - 1);
  const fxs = new Float64Array(NU);
  const fys = new Float64Array(NU);
  for (let i = 0; i < NU; i++) {
    const s = -1 + i * du;
    const a = ax.at(s - u0);
    const b = ay.at(s - v0);
    fxs[i] = a * a;
    fys[i] = b * b;
  }
  let integ = 0;
  for (let i = 0; i < NU; i++) {
    const u = -1 + i * du;
    for (let j = 0; j < NU; j++) {
      const v = -1 + j * du;
      if (u * u + v * v < 1) integ += fxs[i] * fys[j];
    }
  }
  integ *= du * du;
  const D = (4 * Math.PI * pmax) / integ;

  // grating lobes: any other Floquet order that lands inside the visible disc
  let grating = false;
  for (let kx = -2; kx <= 2; kx++) {
    for (let ky = -2; ky <= 2; ky++) {
      if (!kx && !ky) continue;
      const gu = u0 + kx / d;
      const gv = v0 + ky / d;
      if (gu * gu + gv * gv < 1) grating = true;
    }
  }

  return {
    nx,
    ny,
    pmax,
    raw,
    range,
    scanAng: cutAng,
    scanDb,
    crossDb,
    scanPeakAngle,
    hpbwScan: hp(scanDb, iScan),
    hpbwCross: hp(crossDb, iCross),
    psl: peakSidelobe(scanDb, iScan),
    dirDbi: toDb(D),
    scanLossDb: toDb(Math.cos(t0)),
    grating,
    u0,
    v0,
    beam: [bx, by, bz],
  };
}

function parseColor(str, fallback) {
  const s = (str || '').trim();
  let m = /^#([0-9a-f]{6})$/i.exec(s);
  if (m) return [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16)];
  m = /^#([0-9a-f]{3})$/i.exec(s);
  if (m) return [...m[1]].map((c) => parseInt(c + c, 16));
  m = /^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i.exec(s);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  return fallback;
}

function drawPattern(canvas, W, H, dpr, pat, view, opts) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const cs = getComputedStyle(canvas);
  const col = (name, fb) => parseColor(cs.getPropertyValue(name), fb);
  const lime = col('--lab-lime', [213, 249, 132]);
  const teal = col('--lab-teal', [108, 222, 196]);
  const amber = col('--lab-amber', [255, 194, 130]);
  const ink = col('--lab-ink', [237, 242, 235]);
  const muted = col('--lab-muted', [163, 178, 169]);
  const plot = col('--lab-plot', [16, 25, 24]);
  const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const font = `11px ${cs.getPropertyValue('--mono').trim() || 'ui-monospace, Menlo, monospace'}`;

  // 256-entry colour ramp: floor → teal → lime
  const lut = [];
  const deep = mix(plot, teal, 0.28);
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    lut.push(rgb(t < 0.6 ? mix(deep, teal, t / 0.6) : mix(teal, lime, (t - 0.6) / 0.4), 0.94));
  }

  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = rgb(plot);
  ctx.fillRect(0, 0, W, H);

  const yaw = view.yaw * DEG;
  const pitch = view.pitch * DEG;
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const ce = Math.cos(pitch);
  const se = Math.sin(pitch);
  const scale = Math.min(W, H * 1.15) * 0.4;
  const ox = W / 2;
  const oy = H * 0.6;
  const proj = (x, y, z) => {
    const yr = -x * sy + y * cy;
    return [ox + (x * cy + y * sy) * scale, oy - (yr * se + z * ce) * scale, yr * ce - z * se];
  };

  const line = (a, b, style, width = 1, dash = []) => {
    const p = proj(a[0], a[1], a[2]);
    const q = proj(b[0], b[1], b[2]);
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    ctx.lineTo(q[0], q[1]);
    ctx.stroke();
    ctx.setLineDash([]);
  };
  const drawGround = () => {
    ctx.strokeStyle = rgb(muted, 0.28);
    ctx.lineWidth = 1;
    for (const r of [0.5, 1]) {
      ctx.beginPath();
      for (let j = 0; j <= 72; j++) {
        const a = (j / 72) * TWO_PI;
        const p = proj(r * Math.cos(a), r * Math.sin(a), 0);
        if (j) ctx.lineTo(p[0], p[1]);
        else ctx.moveTo(p[0], p[1]);
      }
      ctx.stroke();
    }
    line([-1, 0, 0], [1, 0, 0], rgb(muted, 0.28));
    line([0, -1, 0], [0, 1, 0], rgb(muted, 0.28));
    // array face
    const s = 0.16;
    const quad = [proj(-s, -s, 0), proj(s, -s, 0), proj(s, s, 0), proj(-s, s, 0)];
    ctx.fillStyle = rgb(amber, 0.55);
    ctx.strokeStyle = rgb(amber, 0.95);
    ctx.beginPath();
    quad.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  const below = view.pitch < 0;
  if (!below) drawGround();

  // project vertices
  const V = (MESH_NT + 1) * (MESH_NP + 1);
  const X = new Float32Array(V);
  const Y = new Float32Array(V);
  const Dp = new Float32Array(V);
  const R = new Float32Array(V);
  const floor = pat.range;
  for (let q = 0; q < V; q++) {
    const p = pat.raw[q] / pat.pmax;
    const db = p > 0 ? toDb(p) : -200;
    const r = clamp((db + floor) / floor, 0, 1);
    R[q] = r;
    const pr = proj(MESH_DIR[q * 3] * r, MESH_DIR[q * 3 + 1] * r, MESH_DIR[q * 3 + 2] * r);
    X[q] = pr[0];
    Y[q] = pr[1];
    Dp[q] = pr[2];
  }
  const nq = MESH_NT * MESH_NP;
  const order = new Array(nq);
  const depth = new Float32Array(nq);
  for (let i = 0; i < MESH_NT; i++) {
    for (let j = 0; j < MESH_NP; j++) {
      const a = i * (MESH_NP + 1) + j;
      const idx = i * MESH_NP + j;
      order[idx] = idx;
      depth[idx] = Dp[a] + Dp[a + 1] + Dp[a + MESH_NP + 1] + Dp[a + MESH_NP + 2];
    }
  }
  order.sort((p, q) => depth[q] - depth[p]); // far first
  ctx.lineJoin = 'round';
  ctx.lineWidth = 0.6;
  ctx.strokeStyle = rgb(plot, 0.55);
  for (let n = 0; n < nq; n++) {
    const idx = order[n];
    const i = Math.floor(idx / MESH_NP);
    const j = idx % MESH_NP;
    const a = i * (MESH_NP + 1) + j;
    const b = a + 1;
    const c = a + MESH_NP + 2;
    const d = a + MESH_NP + 1;
    const level = (R[a] + R[b] + R[c] + R[d]) / 4;
    ctx.fillStyle = lut[Math.min(255, Math.floor(level * 255))];
    ctx.beginPath();
    ctx.moveTo(X[a], Y[a]);
    ctx.lineTo(X[b], Y[b]);
    ctx.lineTo(X[c], Y[c]);
    ctx.lineTo(X[d], Y[d]);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  if (below) drawGround();

  // beam direction marker and axis labels
  const bm = pat.beam;
  line([0, 0, 0], [bm[0] * 1.14, bm[1] * 1.14, bm[2] * 1.14], rgb(amber, 0.95), 1.8, [5, 4]);
  ctx.font = font;
  ctx.textBaseline = 'middle';
  const label = (txt, p, color, align = 'center') => {
    const s = proj(p[0], p[1], p[2]);
    ctx.textAlign = align;
    ctx.lineWidth = 3;
    ctx.strokeStyle = rgb(plot, 0.9);
    ctx.strokeText(txt, s[0], s[1]);
    ctx.fillStyle = color;
    ctx.fillText(txt, s[0], s[1]);
  };
  label('boresight z', [0, 0, 1.12], rgb(ink, 0.9));
  label('x', [1.1, 0, 0], rgb(muted, 1));
  label('y', [0, 1.1, 0], rgb(muted, 1));
  label('beam', [bm[0] * 1.2, bm[1] * 1.2, bm[2] * 1.2], rgb(amber, 1));
  if (opts && opts.hint) {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = rgb(muted, 0.85);
    ctx.fillText(opts.hint, 10, H - 10);
  }
}

function PatternCanvas({ pat, view, onView, label }) {
  const wrap = useRef(null);
  const canvasRef = useRef(null);
  const drag = useRef(null);
  const W = useElementWidth(wrap, 640);
  const H = Math.round(clamp(W * 0.78, 290, 500));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
    drawPattern(canvas, W, H, dpr, pat, view, { hint: W > 400 ? 'drag to rotate · arrow keys when focused' : 'drag to rotate' });
  }, [pat, view, W, H]);

  const onPointerDown = (e) => {
    drag.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    drag.current = { x: e.clientX, y: e.clientY };
    onView((v) => ({ yaw: ((v.yaw - dx * 0.6 + 540) % 360) - 180, pitch: clamp(v.pitch + dy * 0.5, -25, 89) }));
  };
  const endDrag = (e) => {
    drag.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };
  const onKeyDown = (e) => {
    const step = e.shiftKey ? 15 : 5;
    const k = e.key;
    if (k === 'ArrowLeft') onView((v) => ({ ...v, yaw: ((v.yaw + step + 540) % 360) - 180 }));
    else if (k === 'ArrowRight') onView((v) => ({ ...v, yaw: ((v.yaw - step + 540) % 360) - 180 }));
    else if (k === 'ArrowUp') onView((v) => ({ ...v, pitch: clamp(v.pitch - step, -25, 89) }));
    else if (k === 'ArrowDown') onView((v) => ({ ...v, pitch: clamp(v.pitch + step, -25, 89) }));
    else if (k === 'Home') onView(() => ({ yaw: 35, pitch: 24 }));
    else return;
    e.preventDefault();
  };

  return (
    <div className="lab-plot lab-canvas-wrap" ref={wrap}>
      <canvas
        ref={canvasRef}
        className="lab-canvas"
        style={{ width: W, height: H }}
        role="img"
        tabIndex={0}
        aria-label={label}
        aria-roledescription="3D pattern viewer"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}

function ArrayLab() {
  const [nx, setNx] = useState(16);
  const [ny, setNy] = useState(16);
  const [d, setD] = useState(0.5);
  const [theta0, setTheta0] = useState(25);
  const [phi0, setPhi0] = useState(30);
  const [taper, setTaper] = useState('uniform');
  const [range, setRange] = useState(40);
  const [view, setView] = useState({ yaw: 35, pitch: 24 });

  const pat = useMemo(() => computePattern({ nx, ny, d, theta0, phi0, taper, range }), [nx, ny, d, theta0, phi0, taper, range]);

  const cutScan = [];
  const cutScanX = [];
  const cutCross = [];
  const cutCrossX = [];
  for (let i = 0; i < pat.scanAng.length; i += 2) {
    const a = pat.scanAng[i];
    cutScanX.push(a - pat.scanPeakAngle);
    cutScan.push(pat.scanDb[i]);
    cutCrossX.push(a);
    cutCross.push(pat.crossDb[i]);
  }

  const label = `Interactive 3D radiation pattern of a ${nx} by ${ny} element array steered to ${fix(theta0, 0)} degrees off boresight toward azimuth ${fix(phi0, 0)} degrees. Main beam ${pat.hpbwScan ? fix(pat.hpbwScan, 1) + ' degrees wide' : 'wide'}. Drag to rotate, or use the arrow keys when focused.`;

  const cutFigure = (
    <Plot
      xDomain={[-90, 90]}
      yDomain={[-range, 3]}
      yTicks={niceTicks(-range, 0, 5)}
      xTicks={[-90, -60, -30, 0, 30, 60, 90]}
      xLabel="Angle from beam peak (degrees)"
      yLabel="Gain (dB re peak)"
      aspect={0.5}
      minHeight={210}
      maxHeight={320}
      title="Pattern cuts through the beam"
      desc={`Scan-plane cut: half-power beamwidth ${pat.hpbwScan ? fix(pat.hpbwScan, 1) : 'beyond the visible hemisphere'} degrees, strongest sidelobe ${pat.psl === null ? 'not present' : fix(pat.psl, 1) + ' decibels'}. Cross-scan beamwidth ${pat.hpbwCross ? fix(pat.hpbwCross, 1) : 'wide'} degrees.`}
    >
      {({ fx, fy, w }) => (
        <g>
          <line x1="0" x2={w} y1={fy(-3.01)} y2={fy(-3.01)} stroke={COLOR.rose} strokeWidth="1.5" strokeDasharray="6 4" />
          <path d={curve(cutCrossX, cutCross, fx, fy, 3000)} fill="none" stroke={COLOR.teal} strokeWidth="2" strokeLinejoin="round" />
          <path d={curve(cutScanX, cutScan, fx, fy, 3000)} fill="none" stroke={COLOR.lime} strokeWidth="2.4" strokeLinejoin="round" />
        </g>
      )}
    </Plot>
  );

  const metrics = [
    <Metric key="dir" label="Directivity" value={fix(pat.dirDbi, 1)} unit="dBi" note={`Scan loss ${fix(pat.scanLossDb, 1)} dB`} />,
    <Metric key="hs" label="Beamwidth, scan plane" value={pat.hpbwScan ? fix(pat.hpbwScan, 1) : '>'} unit={pat.hpbwScan ? '°' : 'visible'} note="Half-power (−3 dB)" />,
    <Metric key="hc" label="Beamwidth, cross-scan" value={pat.hpbwCross ? fix(pat.hpbwCross, 1) : '>'} unit={pat.hpbwCross ? '°' : 'visible'} note="Half-power (−3 dB)" />,
    <Metric key="psl" label="Strongest sidelobe" value={pat.psl === null ? 'none' : fix(pat.psl, 1)} unit={pat.psl === null ? '' : 'dB'} tone={pat.psl !== null && pat.psl > -6 ? 'warn' : undefined} note="Scan-plane cut" />,
    <Metric
      key="gl"
      label="Grating lobes"
      value={pat.grating ? 'Visible' : 'None'}
      tone={pat.grating ? 'warn' : 'ok'}
      note={pat.grating ? `Spacing ${fix(d, 2)}λ is too wide for this steer` : `Safe up to ≈${fix(1 / (1 + Math.sin(theta0 * DEG)), 2)}λ here`}
    />,
    <Metric key="el" label="Elements" value={String(nx * ny)} note={`${nx} × ${ny}, ${fix(nx * d, 1)}λ × ${fix(ny * d, 1)}λ`} />,
  ];

  const controls = (
    <>
      <Slider label="Elements along x" value={nx} min={2} max={32} step={1} format={(v) => fix(v, 0)} onChange={setNx} hint="A wider aperture makes a narrower beam." />
      <Slider label="Elements along y" value={ny} min={2} max={32} step={1} format={(v) => fix(v, 0)} onChange={setNy} />
      <Slider label="Element spacing" unit="λ" value={d} min={0.25} max={1} step={0.01} format={(v) => fix(v, 2)} onChange={setD} hint="Above ≈ 0.5λ steered beams sprout grating lobes." />
      <Slider label="Steer angle θ₀" unit="°" value={theta0} min={0} max={75} step={1} format={(v) => fix(v, 0)} onChange={setTheta0} hint="Angle from boresight, set electronically with phase." />
      <Slider label="Steer azimuth φ₀" unit="°" value={phi0} min={0} max={360} step={1} format={(v) => fix(v, 0)} onChange={setPhi0} />
      <Choice
        label="Amplitude taper"
        value={taper}
        onChange={setTaper}
        options={[
          { value: 'uniform', label: 'Uniform' },
          { value: 'hamming', label: 'Hamming' },
          { value: 'hann', label: 'Hann' },
        ]}
        hint="Tapering trades beamwidth for lower sidelobes."
      />
      <Slider label="Display range" unit="dB" value={range} min={20} max={60} step={5} format={(v) => fix(v, 0)} onChange={setRange} hint="Dynamic range mapped onto the 3D surface radius." />
      <Slider label="View azimuth" unit="°" value={Math.round(view.yaw)} min={-180} max={180} step={1} format={(v) => fix(v, 0)} onChange={(yaw) => setView((v) => ({ ...v, yaw }))} hint="Same as dragging the 3D view sideways." />
      <Slider label="View elevation" unit="°" value={Math.round(view.pitch)} min={-25} max={89} step={1} format={(v) => fix(v, 0)} onChange={(pitch) => setView((v) => ({ ...v, pitch }))} />
      <div className="lab-control lab-buttons" role="group" aria-label="View presets">
        <button type="button" onClick={() => setView({ yaw: 35, pitch: 24 })}>
          Reset view
        </button>
        <button type="button" onClick={() => setView({ yaw: 0, pitch: 89 })}>
          Top view
        </button>
        <button type="button" onClick={() => setView({ yaw: 0, pitch: 0 })}>
          Side view
        </button>
      </div>
    </>
  );

  return (
    <LabFrame
      id="array"
      label="Phased-array antenna pattern"
      controls={controls}
      metrics={metrics}
      status={`${nx} by ${ny} array steered to ${fix(theta0, 0)} degrees. Directivity ${fix(pat.dirDbi, 1)} dBi. Scan-plane beamwidth ${pat.hpbwScan ? fix(pat.hpbwScan, 1) + ' degrees' : 'beyond horizon'}. ${pat.grating ? 'Grating lobes are visible.' : 'No grating lobes.'}`}
    >
      <Figure
        title="3D radiation pattern — drag to rotate"
        className="lab-figure-3d"
        caption="Surface radius is gain on a dB scale (outer shell = 0 dB, centre = the display floor). The orange line is the commanded beam direction; the orange square is the array face."
      >
        <PatternCanvas pat={pat} view={view} onView={setView} label={label} />
        <div className="lab-colorbar" aria-hidden="true">
          <span>−{range} dB</span>
          <i />
          <span>0 dB</span>
        </div>
      </Figure>
      <Figure
        title="Beam and sidelobe cuts"
        legend={[
          { label: 'Scan-plane cut', color: COLOR.lime },
          { label: 'Cross-scan cut', color: COLOR.teal },
          { label: '−3 dB', color: COLOR.rose, dash: '6 4', width: 1.8 },
        ]}
        caption="The scan-plane cut cuts through boresight and the beam; it narrows as the aperture grows but broadens like 1/cos θ₀ when steered."
      >
        {cutFigure}
      </Figure>
    </LabFrame>
  );
}

/* ══════════════════════════════ 5 · CHIRP ══════════════════════════════ */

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
function lfmResponse(tau, T, k, hamming) {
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

function chirpModel({ bMHz, tUs, hamming }) {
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

function ChirpLab() {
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
    <Metric key="gain" label="Processing gain" value={fix(toDb(bt) - m.loss, 1)} unit="dB" note={hamming ? `Includes ${fix(m.loss, 2)} dB window loss` : '10·log₁₀(BT)'} />,
    <Metric key="ru" label="Resolution without compression cT/2" {...lenParts(resUncomp)} />,
    <Metric key="rc" label="Resolution after compression" {...(Number.isFinite(resComp) ? lenParts(resComp) : { value: '—' })} tone="ok" note={m.width ? `−3 dB width ${sig(m.width * 1e9)} ns` : undefined} />,
    <Metric key="psl" label="Peak range sidelobe" value={m.psl === null ? 'none' : fix(m.psl, 1)} unit={m.psl === null ? '' : 'dB'} note={hamming ? 'Hamming-weighted replica' : 'Rectangular ≈ −13 dB'} />,
    <Metric key="dip" label="Valley between targets" value={sepUs > 0 ? fix(dip, 1) : '0.0'} unit="dB" tone={resolved ? 'ok' : 'warn'} note={resolved ? 'Resolved (≥ 3 dB dip)' : 'Not resolved'} />,
    <Metric key="blind" label="Minimum range cT/2" {...lenParts(resUncomp)} note="Receiver is blind while transmitting" />,
    <Metric key="pk" label="Peak power saved vs 1/B pulse" value={sig(bt)} unit="×" note="Same energy, long pulse" />,
  ];

  const controls = (
    <>
      <Slider label="Swept bandwidth B" unit="MHz" value={bMHz} min={0.2} max={10} log onChange={setBMHz} hint="Sets compressed resolution ≈ c/2B." />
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
      <Slider label="Target spacing" unit="cells" value={sepCells} min={0} max={6} step={0.05} format={(v) => fix(v, 2)} onChange={setSepCells} hint="One cell = 1/B in delay." />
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
          caption="Correlating with a copy of the chirp squeezes T of delay into about 1/B. Echoes are combined in power, as for independent scatterers."
        >
          {outfig}
        </Figure>
      </div>
    </LabFrame>
  );
}

/* ═══════════════════════════ 6 · PROPAGATION ═══════════════════════════ */

const FAN_ANGLES = [0.5, 1.3, 2.4, 3.1, 4.0, 5.1, 6.4, 8.0, 10, 12.5, 15.6, 19.5];

function beamHeightKm(rKm, elevDeg, ke, hAntKm) {
  const kea = ke * EARTH_KM;
  const s = Math.sin(elevDeg * DEG);
  return Math.sqrt(rKm * rKm + kea * kea + 2 * rKm * kea * s) - kea + hAntKm;
}
function groundRangeKm(rKm, elevDeg, ke, hKm) {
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

function PropagationLab() {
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
    <Metric key="ke" label="Effective earth factor kₑ" value={fix(ke, 2)} tone={ke > 2 ? 'warn' : undefined} note={ke > 2 ? 'Strong bending: super-refraction' : ke < 1.2 ? 'Weak bending: sub-refraction' : 'Standard ≈ 4/3'} />,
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
        caption="Loss rate follows a power law k·Rᵅ in rain rate R and rises steeply with frequency, so X-band weather radars see little beyond an intense core while S-band shrugs it off. Textbook-order coefficients, not site calibration."
      >
        {rainFigure}
      </Figure>
    </LabFrame>
  );
}

/* ───────────────────────────── exports ───────────────────────────── */

export const coreLabs = {
  pulse: PulseLab,
  range: RangeLab,
  doppler: DopplerLab,
  array: ArrayLab,
  chirp: ChirpLab,
  propagation: PropagationLab,
};

export const coreLabMeta = {
  pulse: { title: 'Pulse timing and range resolution' },
  range: { title: 'Radar range equation' },
  doppler: { title: 'Doppler velocity and aliasing' },
  array: { title: 'Phased-array antenna pattern' },
  chirp: { title: 'Linear FM pulse compression' },
  propagation: { title: 'Beam propagation and rain attenuation' },
};

/** Pure numerical cores, exposed for unit tests. */
export const labMath = {
  pulseModel,
  radarBudget,
  simulateDoppler,
  computePattern,
  chirpModel,
  lfmResponse,
  beamHeightKm,
  groundRangeKm,
};

export default coreLabs;
