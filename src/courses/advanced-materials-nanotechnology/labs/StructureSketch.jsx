import React from 'react';

const bond = 'var(--chart-axis)';
const carbon = 'var(--chart-secondary)';
const oxygen = 'var(--chart-rose)';
const latticeSites = new Map();
const latticeBonds = new Map();
const side = 22;

for (const [column, row] of [[0, 0], [-1, 0], [1, 0], [-0.5, -1], [0.5, -1], [-0.5, 1], [0.5, 1]]) {
  const cx = column * Math.sqrt(3) * side;
  const cy = row * 1.5 * side;
  const ring = Array.from({ length: 6 }, (_, index) => {
    const angle = (index * 60 + 30) * Math.PI / 180;
    const x = Math.round((cx + side * Math.cos(angle)) * 1000) / 1000;
    const y = Math.round((cy + side * Math.sin(angle)) * 1000) / 1000;
    const id = x + ',' + y;
    latticeSites.set(id, { id, x, y });
    return id;
  });
  ring.forEach((from, index) => {
    const to = ring[(index + 1) % 6];
    latticeBonds.set([from, to].sort().join('|'), [from, to]);
  });
}

const sites = [...latticeSites.values()];
const links = [...latticeBonds.entries()];
const latticePoint = (site, wrap) => wrap
  ? [160 + 69 * Math.sin(site.x / 40), 160 + site.y * 1.4 + 15 * Math.cos(site.x / 40)]
  : [160 + site.x * 1.6, 160 + site.y * 1.6];

function Honeycomb({ form }) {
  const tube = form === 'tube';
  const missing = form === 'reduced' ? sites[2].id : null;
  const groups = form === 'oxide' ? [sites[0], sites[7], sites[11], sites[18]] : form === 'reduced' ? [sites[11]] : [];
  return <>
    {tube && <path d="M91 77V236M229 77V236M91 77a69 18 0 1 0 138 0a69 18 0 1 0 -138 0M91 236a69 18 0 1 0 138 0"
      fill="none" stroke={bond} strokeWidth={2} strokeDasharray="6 4" />}
    {links.map(([id, [from, to]]) => {
      if (from === missing || to === missing) return null;
      const [x1, y1] = latticePoint(latticeSites.get(from), tube);
      const [x2, y2] = latticePoint(latticeSites.get(to), tube);
      return <line key={id} x1={x1} y1={y1} x2={x2} y2={y2} stroke={bond} strokeWidth={2.5} />;
    })}
    {sites.filter(site => site.id !== missing).map(site => {
      const [x, y] = latticePoint(site, tube);
      return <circle key={site.id} cx={x} cy={y} r={4} fill={carbon} />;
    })}
    {groups.map(site => {
      const [x, y] = latticePoint(site, false);
      return <g key={site.id}>
        <line x1={x} y1={y} x2={x + 10} y2={y - 10} stroke={oxygen} strokeWidth={2} />
        <rect x={x + 6} y={y - 14} width={8} height={8} fill={oxygen} />
      </g>;
    })}
    {missing && <circle cx={latticePoint(latticeSites.get(missing), false)[0]}
      cy={latticePoint(latticeSites.get(missing), false)[1]} r={6}
      fill="none" stroke={oxygen} strokeWidth={2} strokeDasharray="2 2" />}
  </>;
}

export function CarbonGeometry({ form }) {
  if (form === 'stack') return <>
    {[-48, 0, 48].map(offset => <g key={offset} transform={`translate(30 ${offset + 80}) scale(.82 .50)`}><Honeycomb form="sheet" /></g>)}
  </>;
  return <Honeycomb form={form} />;
}

const corners = [
  [0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1],
  [1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1],
];
const faces = [[0, 0.5, 0.5], [1, 0.5, 0.5], [0.5, 0, 0.5], [0.5, 1, 0.5], [0.5, 0.5, 0], [0.5, 0.5, 1]];
const project = ([a, b, c]) => [144 + a * 92 - b * 60, 223 + a * 26 + b * 32 - c * 123];
const cubeEdges = corners.flatMap((from, index) => corners.slice(index + 1)
  .filter(to => to.reduce((distance, value, dimension) => distance + Math.abs(value - from[dimension]), 0) === 1)
  .map(to => [project(from), project(to)]));

export function AtomicGeometry({ form }) {
  if (form === 'graphene') return <CarbonGeometry form="sheet" />;
  if (form === 'water') return <>
    <path d="M91 178L160 124L229 178" fill="none" stroke={bond} strokeWidth={9} />
    {[[91, 178, 'H'], [160, 124, 'O'], [229, 178, 'H']].map(([x, y, symbol]) => <g key={x}>
      <circle cx={x} cy={y} r={symbol === 'O' ? 30 : 22} fill="var(--plot)" stroke={symbol === 'O' ? oxygen : carbon} strokeWidth={3} />
      <text x={x} y={y + 7} textAnchor="middle" fill="var(--text)" style={{ fontSize: 20 }}>{symbol}</text>
    </g>)}
  </>;
  const centres = form === 'face' ? faces : form === 'body' ? [[0.5, 0.5, 0.5]] : [];
  return <>
    {cubeEdges.map(([[x1, y1], [x2, y2]]) => <line key={[x1, y1, x2, y2].join(',')}
      x1={x1} y1={y1} x2={x2} y2={y2} stroke={bond} strokeWidth={2.5} />)}
    {corners.map(project).map(([x, y]) => <circle key={x + ',' + y} cx={x} cy={y} r={6} fill={carbon} />)}
    {centres.map(project).map(([x, y]) => <rect key={x + ',' + y} x={x - 5} y={y - 5} width={10} height={10}
      fill="var(--plot)" stroke="var(--chart-blue)" strokeWidth={2.5} />)}
  </>;
}

export function StructureSketch({ label, children }) {
  return <figure className="lab-figure extra-plot square-plot">
    <svg viewBox="0 0 320 320" role="img" aria-label={label}>{children}</svg>
  </figure>;
}
