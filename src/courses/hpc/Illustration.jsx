import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { color } from '../../components/lab/PlotKit.jsx';
import { workflows, floatingPoint, dense } from './content/foundations.js';
import { libraries, architecture } from './content/kernels.js';
import { threads, ranks, gpu } from './content/parallel.js';
import { scaling, io, clusters, verification } from './content/evidence.js';

function Label({ x, y, children, size = 16, anchor = 'middle' }) {
  return <text x={x} y={y} textAnchor={anchor} fontSize={size} fill="var(--text)">{children}</text>;
}

function Box({ x, y, width = 115, height = 39, children, tone = color.muted }) {
  return <g>
    <rect x={x} y={y} width={width} height={height} rx="4" fill="var(--plot)" stroke={tone} strokeWidth="2" />
    <Label x={x + width / 2} y={y + height / 2 + 5}>{children}</Label>
  </g>;
}

function Arrow({ x1, y1, x2, y2, tone = color.lime }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = [angle - 0.55, angle + 0.55].map(direction =>
    [x2 - 9 * Math.cos(direction), y2 - 9 * Math.sin(direction)]);
  return <path d={'M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 +
    'M' + head[0].join(' ') + 'L' + x2 + ' ' + y2 + 'L' + head[1].join(' ')}
    fill="none" stroke={tone} strokeWidth="2" />;
}

function WorkflowFigure() {
  return <>
    {['Physics', 'Grid and step', 'Kernel', 'Archive'].map((label, i) =>
      <Box key={label} x={15 + i * 140} y={60} width={108} tone={i === 2 ? color.lime : color.muted}>{label}</Box>)}
    {[123, 263, 403].map(x => <Arrow key={x} x1={x} y1={80} x2={x + 30} y2={80} />)}
    <Label x={209} y={128}>Check discrete rules</Label>
    <Label x={419} y={128}>Measure solve and output phases</Label>
  </>;
}

function ReductionFigure() {
  return <>
    <Label x={146} y={30}>Start with the small term</Label>
    <Label x={421} y={30}>Cancel the large terms first</Label>
    <Box x={30} y={47} width={232}>10⁸ + 1 → 10⁸</Box>
    <Box x={305} y={47} width={232}>10⁸ − 10⁸ → 0</Box>
    <Arrow x1={146} y1={87} x2={146} y2={112} />
    <Arrow x1={421} y1={87} x2={421} y2={112} />
    <Box x={30} y={113} width={232} tone={color.lime}>10⁸ − 10⁸ → 0</Box>
    <Box x={305} y={113} width={232} tone={color.teal}>0 + 1 → 1</Box>
  </>;
}

function StrideFigure() {
  return ['Row-major', 'Column-major'].map((name, mode) => {
    const start = 45 + mode * 282;
    return <g key={name}>
      <Label x={start + 92} y={32}>{name} byte offsets</Label>
      {Array.from({ length: 12 }, (_, i) => {
        const row = Math.floor(i / 4), col = i % 4;
        return <Box key={i} x={start + col * 46} y={50 + row * 37} width={44} height={33}
          tone={(mode === 0 ? row === 0 : col === 0) ? color.lime : color.muted}>
          {8 * (mode === 0 ? i : row + 3 * col)}
        </Box>;
      })}
    </g>;
  });
}

function ReuseFigure() {
  return <>
    <Label x={120} y={29}>Matrix–vector</Label>
    <Label x={419} y={29}>Matrix–matrix</Label>
    <Box x={44} y={44} width={152}>One coefficient</Box>
    <Box x={343} y={44} width={152}>One coefficient</Box>
    <Arrow x1={120} y1={84} x2={120} y2={119} />
    <Box x={44} y={121} width={152}>One output</Box>
    {[319, 419, 519].map((x, i) => <g key={x}>
      <Arrow x1={419} y1={84} x2={x} y2={119} tone={color.teal} />
      <Box x={x - 36} y={121} width={72}>Out {i + 1}</Box>
    </g>)}
  </>;
}

function ArchitectureFigure() {
  return <>
    <Label x={143} y={28}>CPU · latency and locality</Label>
    <Label x={414} y={28}>GPU · many active lanes</Label>
    {[28, 148].map(x => <Box key={x} x={x} y={45} width={110} tone={color.lime}>Core + SIMD</Box>)}
    <Box x={28} y={106} width={230} height={48}>Shared last-level cache</Box>
    {[303, 359, 415, 471].map(x => <Box key={x} x={x} y={45} width={50} tone={color.teal}>SM</Box>)}
    <Box x={303} y={106} width={218} height={48}>Device memory / HBM</Box>
  </>;
}

function ScheduleFigure() {
  return <>
    <Label x={16} y={38} anchor="start">Static</Label>
    <Label x={16} y={98} anchor="start">Dynamic</Label>
    {[[92, 210, 328, 446], [92, 210, 328, 446]].map((row, i) => row.map((x, j) =>
      <Box key={i + '-' + j} x={x} y={17 + 60 * i} width={101}
        tone={(i === 0 ? j < 2 : j % 2 === 0) ? color.lime : color.teal}>
        {(i === 0 ? j < 2 : j % 2 === 0) ? 'T0' : 'T1'} · {j + 1}
      </Box>))}
    <Label x={316} y={158}>One possible assignment of four chunks</Label>
  </>;
}

function MessageFigure() {
  return <>
    <Label x={140} y={30}>Rank 0</Label><Label x={415} y={30}>Rank 1</Label>
    <Box x={36} y={53} width={208}>Owned values</Box>
    <Box x={311} y={53} width={208}>Owned values</Box>
    <Arrow x1={220} y1={96} x2={329} y2={125} />
    <Arrow x1={335} y1={96} x2={226} y2={125} tone={color.teal} />
    <Box x={36} y={126} width={208} tone={color.teal}>Ghost from rank 1</Box>
    <Box x={311} y={126} width={208} tone={color.lime}>Ghost from rank 0</Box>
  </>;
}

function OffloadFigure() {
  return <>
    <Box x={15} y={62} width={85}>Host</Box>
    <Arrow x1={102} y1={81} x2={156} y2={81} />
    <rect x="158" y="29" width="246" height="117" rx="4" stroke={color.muted} fill="none" />
    <Label x={281} y={54}>Resident on device</Label>
    <Box x={167} y={62} width={92} tone={color.teal}>Kernel A</Box>
    <Box x={304} y={62} width={92} tone={color.teal}>Kernel B</Box>
    <Arrow x1={260} y1={81} x2={303} y2={81} tone={color.teal} />
    <Arrow x1={405} y1={81} x2={458} y2={81} />
    <Box x={459} y={62} width={85}>Host</Box>
    <Label x={113} y={165}>Upload once</Label><Label x={454} y={165}>Download once</Label>
  </>;
}

function ScalingFigure() {
  const positions = [104, 226, 348, 470];
  const times = [64, 18, 6, 4];
  const y = seconds => 134 - seconds * 1.6;
  return <>
    <path d="M73 21V134H503" fill="none" stroke={color.muted} />
    <Label x={19} y={25} anchor="start">s</Label>
    <polyline fill="none" stroke={color.teal} strokeWidth="2" strokeDasharray="5 4"
      points={positions.map((x, i) => [x, y(64 / (4 ** i))].join(',')).join(' ')} />
    <polyline fill="none" stroke={color.lime} strokeWidth="2"
      points={positions.map((x, i) => [x, y(times[i])].join(',')).join(' ')} />
    {positions.map((x, i) => <g key={x}>
      <circle cx={x} cy={y(times[i])} r="4" fill={color.lime} />
      <Label x={x} y={y(times[i]) - 9}>{times[i]}</Label>
      <Label x={x} y={158}>{4 ** i}</Label>
    </g>)}
    <Label x={281} y={182}>Ranks (×4 per tick)</Label>
  </>;
}

function ChunkFigure() {
  return <>
    {[0, 1, 2].map(i => <g key={i}>
      <Label x={101 + i * 178} y={32}>Time {i}</Label>
      {Array.from({ length: 9 }, (_, k) => {
        const x = 34 + i * 178 + (k % 3) * 44;
        const y = 48 + Math.floor(k / 3) * 38;
        const marked = k === 4;
        return <g key={k}>
          <rect x={x} y={y} width="41" height="35" fill="none" stroke={marked ? color.lime : color.muted}
            strokeWidth={marked ? 3 : 1} />
          {marked && <text x={x + 20} y={y + 22} textAnchor="middle" fill="var(--text)">×</text>}
        </g>;
      })}
    </g>)}
  </>;
}

function ClusterFigure() {
  return <>
    {[27, 305].map((x, i) => <g key={x}>
      <rect x={x} y="30" width="220" height="121" rx="4" stroke={color.muted} fill="none" />
      <Label x={x + 110} y={54}>Node {i + 1}</Label>
      <Box x={x + 8} y={75} width={95} tone={color.lime}>Rank {i * 2}</Box>
      <Box x={x + 114} y={75} width={95} tone={color.teal}>Rank {i * 2 + 1}</Box>
      <Label x={x + 110} y={139}>4 threads per rank</Label>
    </g>)}
    <Arrow x1={248} y1={94} x2={304} y2={94} />
    <Label x={276} y={174}>Network fabric connects nodes</Label>
  </>;
}

function ConvergenceFigure() {
  return <>
    <path d="M76 23V140H503" fill="none" stroke={color.muted} />
    <text x="35" y="87" transform="rotate(-90 35 87)" textAnchor="middle" fill={color.muted} fontSize="14">RMS error (log)</text>
    <Label x={281} y={184} size={14}>Grid spacing (log)</Label>
    <polyline points="126,46 282,85 438,124" fill="none" stroke={color.lime} strokeWidth="3" />
    {[126, 282, 438].map((x, i) => <g key={x}>
      <circle cx={x} cy={46 + 39 * i} r="4" fill={color.lime} />
      <Label x={x} y={34 + 39 * i}>{['0.016 K', '0.004 K', '0.001 K'][i]}</Label>
      <Label x={x} y={162}>{['h', 'h / 2', 'h / 4'][i]}</Label>
    </g>)}
  </>;
}

const figures = {
  [workflows.id]: [WorkflowFigure, 'Four stages of a scientific run',
    'The physical model defines the grid calculation. A repeated kernel advances the grid and passes timestamped fields to the archive. Check the rule at the grid boundary and time solve and output separately.'],
  [floatingPoint.id]: [ReductionFigure, 'Two binary32 addition trees',
    'Both trees use the same three terms. Starting with the small term loses it during rounding, producing zero. Cancelling the opposite large terms first preserves one.'],
  [dense.id]: [StrideFigure, 'Layout changes which index is contiguous',
    'The same 3 × 4 shape has different byte offsets. Consecutive 8 B values run across the first row in row-major layout and down the first column in column-major layout.'],
  [libraries.id]: [ReuseFigure, 'Reuse a coefficient across outputs',
    'For a matrix–vector product a coefficient contributes once to its output row. For a batched matrix product, it can contribute to several columns of the same row before leaving cache.'],
  [architecture.id]: [ArchitectureFigure, 'Illustrative CPU and GPU resource layouts',
    'CPU cores use vector lanes and caches. A GPU has several streaming multiprocessors that schedule groups of threads and share access to device memory. The drawing omits additional cache and register levels and does not imply resource proportions.'],
  [threads.id]: [ScheduleFigure, 'Assign loop chunks to two threads',
    'This static example gives the first two chunks to thread 0 and the next two to thread 1. In one dynamic assignment each thread claims another chunk as it becomes free.'],
  [ranks.id]: [MessageFigure, 'Exchange the old boundary in both directions',
    'Each rank sends its owned face into its neighbour’s ghost cells. The arrows represent two matched messages. The receiver must wait before using the ghost values.'],
  [gpu.id]: [OffloadFigure, 'Two kernels share device-resident data',
    'One upload precedes both launches. The intermediate remains on the device and the final result is downloaded once.'],
  [scaling.id]: [ScalingFigure, 'Elapsed seconds for a fixed grid',
    'The solid synthetic line shows 64, 18, 6 and 4 seconds at 1, 4, 16 and 64 ranks. The dashed ideal line shows 64, 16, 4 and 1 seconds. The gap grows as rank count rises.'],
  [io.id]: [ChunkFigure, 'One point history touches three stored chunks',
    'The requested cell is marked in each frame. With single-frame chunks the reader decodes three full spatial tiles to return one time series.'],
  [clusters.id]: [ClusterFigure, 'Two-node hybrid batch allocation',
    'One job launches two MPI ranks per node with four threads per rank. The network connects nodes and each rank’s threads use its allocated CPU resources.'],
  [verification.id]: [ConvergenceFigure, 'Factor-of-four error reduction as spacing halves',
    'The logarithmic example pairs h, h/2 and h/4 with 0.016, 0.004 and 0.001 K. The successive factor of four indicates order two.'],
};

export default function Illustration({ lesson }) {
  const entry = figures[lesson.id];
  if (!entry) return null;
  const [Diagram, title, caption] = entry;
  return <StaticFigure title={title} caption={caption}><Diagram /></StaticFigure>;
}
