import React, { useId } from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const diagrams = {
  'servers-and-bottlenecks': {
    title: 'Resource paths inside one server',
    caption: 'The processor and memory exchange working data. Reads and writes to storage or the network use I/O paths with their own bandwidth and latency.',
    nodes: [
      ['CPU cores', 35, 22], ['RAM', 335, 22], ['I/O controller', 185, 91],
      ['Drive', 35, 162], ['Network card', 335, 162],
    ],
    paths: ['M165 44H333', 'M100 66V113H183', 'M250 135V150H100V160', 'M250 135V150H400V160'],
  },
  'data-centre-dependencies': {
    title: 'Two racks share an upstream dependency',
    caption: 'Each rack has its own downstream feed. The shared distribution panel can still interrupt both racks. Draw cooling and network dependencies with the same method.',
    nodes: [
      ['Power panel', 185, 20], ['Feed A', 35, 90], ['Feed B', 335, 90],
      ['Rack A', 35, 160], ['Rack B', 335, 160],
    ],
    paths: ['M250 64V77H100V88', 'M250 64V77H400V88', 'M100 134V158', 'M400 134V158'],
  },
  'virtualisation-and-placement': {
    title: 'Guest isolation on a shared host',
    caption: 'The two virtual machines run their own guest operating systems. Their virtual compute and network paths still depend on the same hypervisor and hardware.',
    nodes: [
      ['Guest VM A', 35, 20], ['Guest VM B', 335, 20], ['Hypervisor', 185, 90],
      ['Host hardware', 185, 160],
    ],
    paths: ['M100 64V112H183', 'M400 64V112H317', 'M250 134V158'],
  },
  'storage-interfaces': {
    title: 'Storage contracts at the client boundary',
    caption: 'An application may issue object-key requests, open files by path, or use a filesystem backed by a block device. The underlying devices and network paths can differ within each interface.',
    nodes: [
      ['Consumer', 185, 20], ['Block address', 20, 113], ['File path', 185, 113], ['Object key', 350, 113],
    ],
    paths: ['M250 64V85H85V111', 'M250 64V111', 'M250 64V85H415V111'],
  },
  'durable-data-lifecycle': {
    title: 'Keep an independently restorable point',
    caption: 'A continuously replicated live copy supports continuity. A protected historical backup has a separate restore path, verified on an isolated target.',
    nodes: [
      ['Live catalogue', 185, 20], ['Live replica', 35, 92], ['Protected backup', 335, 92],
      ['Isolated restore', 335, 162],
    ],
    paths: ['M250 64V78H100V90', 'M250 64V78H400V90', 'M400 136V160'],
  },
  'containers-and-orchestration': {
    title: 'Placement and request paths through a cluster',
    caption: 'The scheduler assigns a Pod to a node. Client traffic follows the stable Service to an eligible backend. A scheduled Pod becomes a usable backend when readiness succeeds.',
    nodes: [
      ['API and scheduler', 35, 20], ['Client', 335, 20], ['Node and runtime', 35, 90],
      ['Service', 335, 90], ['Ready Pod', 185, 160],
    ],
    paths: ['M100 64V88', 'M400 64V88', 'M100 134V182H183', 'M400 134V182H317'],
  },
  'restricted-and-hybrid': {
    title: 'Raw observations and approved derivatives take different paths',
    caption: 'Raw data flows to the local processing site and an approved recovery site. The derived data passes a release check before reaching public cloud tile workers.',
    nodes: [
      ['Raw observations', 35, 20], ['Local processing', 185, 20], ['Approved recovery', 335, 20],
      ['Release check', 185, 90], ['Cloud tile workers', 185, 160],
    ],
    paths: ['M165 42H183', 'M315 42H333', 'M250 64V88', 'M250 134V158'],
  },
};

function DiagramContent({ nodes, paths }) {
  const markerId = useId();
  return <>
    <defs>
      <marker id={markerId} viewBox="0 0 8 8" markerWidth="6" markerHeight="6" refX="7" refY="4" orient="auto">
        <path d="M0 0L8 4L0 8Z" fill="var(--muted)" />
      </marker>
    </defs>
    {paths.map(path => <path key={path} d={path} fill="none" stroke="var(--muted)"
      strokeWidth="2" markerEnd={`url(#${markerId})`} />)}
    {nodes.map(([label, x, y]) => <g key={label} transform={`translate(${x} ${y})`}>
      <rect width="130" height="44" rx="5" fill="var(--panel)" stroke="var(--chart-primary, var(--accent))" strokeWidth="2" />
      <text x="65" y="27" textAnchor="middle" fill="var(--text)" fontSize="14">{label}</text>
    </g>)}
  </>;
}

export default function Illustration({ lesson }) {
  const { title, caption, nodes, paths } = diagrams[lesson.id];
  return <StaticFigure title={title} caption={caption} viewBox="0 0 500 220">
    <DiagramContent nodes={nodes} paths={paths} />
  </StaticFigure>;
}
