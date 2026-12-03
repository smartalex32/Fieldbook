import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const ink = 'var(--text)';
const grid = 'var(--line)';
const primary = 'var(--chart-primary, var(--accent))';
const secondary = 'var(--chart-secondary, var(--green))';
const muted = 'var(--muted)';

const figureData = {
  'gfx-raster-vector-sampling': [
    'A path and its pixel coverage',
    'The left boundary is evaluated as a continuous curve from control points. At right, each shaded square represents the coverage of one finite pixel footprint.',
  ],
  'gfx-color-spaces-linear': [
    'Display encoding bends the midtones',
    'The sRGB curve lies above the equal-value diagonal. A half-intensity linear blend encodes near 0.735. Blending directly in the stored values gives 0.5.',
  ],
  'gfx-primitives-meshes': [
    'An indexed quad reuses two complete vertices',
    'Triangles A–B–C and B–D–C share B and C. Following the indices gives consistent winding and a normal toward the viewer.',
  ],
  'gfx-clipping-culling-rasterization': [
    'Use the opposite subtriangle for each barycentric weight',
    'Each segment from the sample to a vertex partitions the total triangle area. The weight for A uses area P–B–C divided by area A–B–C. A tie rule assigns a shared edge sample to one triangle.',
  ],
  'gfx-depth-buffers-transparency': [
    'Perspective depth converges toward the far value',
    'Most forward depth values are used close to the near plane. At distance, adjacent surfaces occupy much closer positions in the depth buffer. The drawn curve uses near = 1 m and far = 30 m.',
  ],
  'gfx-textures-filtering-aa': [
    'Interpolate between mip levels',
    'Each smaller square represents a texture filtered to half the previous width and height. A footprint between levels 1 and 2 samples both and blends the results.',
  ],
  'gfx-animation-interpolation': [
    'Euler axis alignment and a shortest quaternion arc',
    'At 90° pitch in Z–Y–X Euler order, the yaw and roll axes lie on the same line. Slerp moves on the unit circle in the plane spanned by the two endpoint quaternions. Choose the sign of the second endpoint to make the arc at most 90° in quaternion space.',
  ],
  'gfx-gpu-architecture-perf': [
    'Spatial chunks preserve culling for repeated geometry',
    'An instanced chunk sends one shared mesh with several transforms. A chunk outside the view can be skipped. A single bound enclosing all markers would retain all of them.',
  ],
  'gfx-webgl-webgpu-apis': [
    'Rendering state and command recording',
    'WebGL2 uses the context’s current program, buffers and state for a draw. WebGPU records a draw inside a pass against a compatible pipeline and bound resources, then submits commands to a queue.',
  ],
  'gfx-pointclouds-terrain-uncertainty': [
    'Read terrain detail and uncertainty separately',
    'A coarse tile needs fewer vertices where the error fits the pixel budget. The profile at right places the estimate and labelled bounds on the same axis as the study threshold.',
  ],
};

function Label({ x, y, children, anchor = 'start' }) {
  return <text x={x} y={y} fill={ink} textAnchor={anchor} fontSize="14" fontFamily="var(--mono)">{children}</text>;
}

function Grid({ x, y, columns, rows, step }) {
  return <g stroke={grid} strokeWidth="1" fill="none">
    {Array.from({ length: columns + 1 }, (_, i) =>
      <path key={'x' + i} d={'M' + (x + i * step) + ' ' + y + 'v' + rows * step} />)}
    {Array.from({ length: rows + 1 }, (_, i) =>
      <path key={'y' + i} d={'M' + x + ' ' + (y + i * step) + 'h' + columns * step} />)}
  </g>;
}

function Samples() {
  const coverage = [[4, 0, 0.35], [5, 0, 0.72], [6, 0, 0.15], [3, 1, 0.46], [4, 1, 0.68],
    [2, 2, 0.54], [3, 2, 0.48], [1, 3, 0.58], [2, 3, 0.42], [0, 4, 0.31], [1, 4, 0.67]];
  return <>
    <Label x="27" y="24">Bézier path</Label>
    <Label x="229" y="24">Raster coverage</Label>
    <path d="M28 122L73 122L115 14L177 48" stroke={muted} strokeDasharray="4 4" fill="none" />
    <path d="M28 122C73 122 115 14 177 48" stroke={primary} strokeWidth="3" fill="none" />
    {[[28, 122], [73, 122], [115, 14], [177, 48]].map(([x, y]) =>
      <circle key={x} cx={x} cy={y} r="3" fill={ink} />)}
    {coverage.map(([x, y, opacity]) =>
      <rect key={x + '-' + y} x={232 + x * 19} y={39 + y * 19} width="19" height="19" fill={primary} opacity={opacity} />)}
    <Grid x={232} y={39} columns={7} rows={5} step={19} />
  </>;
}

function Curve({ depth = false }) {
  const horizontal = value => 49 + 301 * value;
  const vertical = value => 128 - 95 * value;
  const curve = Array.from({ length: 91 }, (_, i) => {
    const t = i / 90;
    const distance = 1 + 29 * t;
    const value = depth ? 30 * (distance - 1) / (29 * distance)
      : t <= 0.0031308 ? 12.92 * t : 1.055 * t ** (1 / 2.4) - 0.055;
    return (i ? 'L' : 'M') + horizontal(t) + ' ' + vertical(value);
  }).join(' ');
  return <>
    <path d="M49 33V128H350" stroke={muted} fill="none" />
    <path d="M49 33H350" stroke={grid} fill="none" />
    <Label x="50" y="20">{depth ? 'Window depth (0–1)' : 'sRGB (0–1)'}</Label>
    <Label x="206" y="151" anchor="middle">{depth ? 'View distance · 1 to 30 m' : 'Linear light (0–1)'}</Label>
    {!depth && <>
      <path d="M49 128L350 33M200 128V58" stroke={muted} strokeDasharray="4 4" fill="none" />
      <circle cx="200" cy="58.1" r="4" fill={primary} />
      <Label x="216" y="86">0.5 → 0.735</Label>
    </>}
    <path d={curve} fill="none" stroke={primary} strokeWidth="3" />
  </>;
}

function Mesh({ barycentric = false }) {
  return <>
    <path d="M67 122L310 122L67 24Z" fill={primary} fillOpacity="0.13" stroke={primary} strokeWidth="2" />
    {barycentric ? <>
      <path d="M310 122L67 24L142 94Z" fill={secondary} fillOpacity="0.25" stroke={secondary} strokeWidth="2" />
      <path d="M67 122L142 94" stroke={muted} strokeDasharray="5 4" />
      <Label x="146" y="113">P</Label>
      <Label x="192" y="85">area PBC</Label>
    </> : <>
      <path d="M310 122L310 24L67 24" fill="none" stroke={secondary} strokeWidth="2" />
      <Label x="318" y="29">D</Label><Label x="92" y="56">B–D–C</Label>
      <Label x="87" y="106">A–B–C</Label>
    </>}
    <Label x="47" y="126">A</Label><Label x="317" y="127">B</Label><Label x="46" y="29">C</Label>
  </>;
}

function Mips() {
  return <>
    <Grid x={25} y={29} columns={8} rows={8} step={11} />
    <Grid x={155} y={51} columns={4} rows={4} step={11} />
    <Grid x={267} y={62} columns={2} rows={2} step={11} />
    <path d="M25 29h88v88H25ZM155 51h44v44h-44ZM267 62h22v22h-22Z" stroke={ink} fill="none" />
    <path d="M179 78L277 78" stroke={primary} strokeWidth="2" strokeDasharray="4 4" />
    <circle cx="228" cy="78" r="5" fill={primary} />
    <Label x="26" y="140">Level 0</Label>
    <Label x="149" y="140">Level 1</Label>
    <Label x="251" y="140">Level 2</Label>
    <Label x="230" y="49">Blend</Label>
  </>;
}

function RotationPaths() {
  return <>
    <Label x="87" y="22" anchor="middle">Euler · 90° pitch</Label>
    <Label x="277" y="22" anchor="middle">Quaternion plane</Label>
    <ellipse cx="87" cy="83" rx="51" ry="27" fill="none" stroke={muted} strokeDasharray="5 4" />
    <path d="M87 83V42m-5 8 5-8 5 8" fill="none" stroke={primary} strokeWidth="2.5" />
    <path d="M87 83v42m-5-8 5 8 5-8" fill="none" stroke={secondary} strokeWidth="2.5" />
    <Label x="101" y="53">Yaw</Label><Label x="101" y="130">Roll</Label>
    <circle cx="274" cy="83" r="46" fill="none" stroke={muted} strokeDasharray="4 4" />
    <path d="M320 83A46 46 0 0 0 297 43.16" stroke={primary} strokeWidth="3" fill="none" />
    <circle cx="320" cy="83" r="4" fill={ink} /><circle cx="297" cy="43.16" r="4" fill={ink} />
    <Label x="326" y="88">q₀</Label><Label x="305" y="42">q₁</Label>
    <Label x="274" y="102" anchor="middle">Slerp</Label>
  </>;
}

function Batches() {
  return <>
    <path d="M43 80L236 28V132Z" fill={primary} fillOpacity="0.10" stroke={primary} strokeWidth="2" />
    <rect x="148" y="51" width="71" height="57" fill="none" stroke={ink} strokeDasharray="5 4" />
    <rect x="255" y="51" width="71" height="57" fill="none" stroke={muted} strokeDasharray="5 4" />
    {[160, 183, 206, 267, 290, 313].map(x =>
      <path key={x} d={'M' + x + ' 66l6 24h-12Z'} fill={x < 250 ? secondary : 'none'} stroke={ink} />)}
    <Label x="150" y="148">Draw</Label>
    <Label x="256" y="148">Skip</Label>
    <Label x="38" y="106">Eye</Label>
  </>;
}

function Interfaces() {
  return <>
    {[
      ['WebGL2', 'Bind state', 'Draw', ''],
      ['WebGPU', 'Bind pipeline', 'Record draw', 'Submit'],
    ].map(([name, first, second, third], i) => {
      const y = 47 + 71 * i;
      return <g key={name}>
        <Label x="18" y={y - 16}>{name}</Label>
        <path d={'M19 ' + (y + 7) + 'H' + (third ? 366 : 266)} stroke={i ? primary : secondary} strokeWidth="2" />
        <Label x="18" y={y}>{first}</Label>
        <Label x="150" y={y}>→ {second}</Label>
        {third && <Label x="280" y={y}>→ {third}</Label>}
      </g>;
    })}
  </>;
}

function Terrain() {
  return <>
    <path d="M19 113L52 101L76 68L97 81L111 48L126 58L142 92L164 113" stroke={primary} strokeWidth="3" fill="none" />
    <path d="M19 113L66 87L109 55L164 113" stroke={muted} strokeWidth="2" strokeDasharray="4 4" fill="none" />
    <path d="M202 82H355" stroke={grid} strokeWidth="2" />
    <path d="M219 73V91M318 73V91M219 82H318" stroke={secondary} strokeWidth="3" />
    <circle cx="266" cy="82" r="5" fill={primary} />
    <path d="M276 50V104" stroke={ink} strokeDasharray="3 4" />
    <Label x="277" y="41" anchor="middle">Threshold</Label>
    <Label x="205" y="117">Lower</Label><Label x="306" y="117">Upper</Label>
    <Label x="19" y="142">Fine / coarse</Label><Label x="268" y="142" anchor="middle">Estimate + bounds</Label>
  </>;
}

const figures = {
  'gfx-raster-vector-sampling': Samples,
  'gfx-color-spaces-linear': Curve,
  'gfx-primitives-meshes': Mesh,
  'gfx-clipping-culling-rasterization': () => <Mesh barycentric />,
  'gfx-depth-buffers-transparency': () => <Curve depth />,
  'gfx-textures-filtering-aa': Mips,
  'gfx-animation-interpolation': RotationPaths,
  'gfx-gpu-architecture-perf': Batches,
  'gfx-webgl-webgpu-apis': Interfaces,
  'gfx-pointclouds-terrain-uncertainty': Terrain,
};

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.id];
  if (!Figure) return null;
  const [title, caption] = figureData[lesson.id];
  return <StaticFigure title={title} caption={caption} viewBox="0 0 380 165"><Figure /></StaticFigure>;
}
