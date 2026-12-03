import React, { useEffect, useRef } from 'react';
import { DEG, TWO_PI } from './physics.js';
import { clamp, toDb } from './numeric.js';
import { useElementWidth } from './useElementWidth.js';
import { MESH_NT, MESH_NP, MESH_DIR } from './array-model.js';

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

export function PatternCanvas({ pat, view, onView, label, theme }) {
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
  }, [pat, view, W, H, theme]);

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
