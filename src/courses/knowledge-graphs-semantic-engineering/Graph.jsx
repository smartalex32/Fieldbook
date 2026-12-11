import React from 'react';

const WIDTH = 92;
const HEIGHT = 28;

export function GraphDrawing({ nodes, edges }) {
  const byId = new Map(nodes.map(node => [node.id, node]));
  return <>
    {edges.map(({ from, to, text, dashed, bend = 0 }) => {
      const start = byId.get(from);
      const finish = byId.get(to);
      if (!start || !finish) return null;
      const dx = finish.x - start.x;
      const dy = finish.y - start.y;
      const scale = Math.max(Math.abs(dx) / (WIDTH / 2), Math.abs(dy) / (HEIGHT / 2));
      const cross = bend ? (dx === 0 ? bend : 0) : 0;
      const x1 = start.x + dx / scale + cross;
      const y1 = start.y + dy / scale;
      const x2 = finish.x - dx / scale + cross;
      const y2 = finish.y - dy / scale;
      const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
      // Center sloped-edge labels between the nodes. Lift horizontal labels above the arrow.
      const labelOffset = Math.abs(dy) > HEIGHT ? 2 : -6;
      return <g key={from + to + text} className={dashed ? 'kg-derived-edge' : 'kg-edge'}>
        <path d={`M ${x1} ${y1} Q ${(x1 + x2) / 2 + bend} ${(y1 + y2) / 2} ${x2} ${y2}`} />
        <polygon points="0,0 -7,-4 -7,4" transform={`translate(${x2} ${y2}) rotate(${angle})`} />
        {text && <text x={(x1 + x2) / 2 + bend / 2} y={(y1 + y2) / 2 + labelOffset} textAnchor="middle">{text}</text>}
      </g>;
    })}
    {nodes.map(({ id, label = id, x, y, selected, inactive }) =>
      <g key={id} className="kg-node" data-selected={selected || undefined} data-inactive={inactive || undefined}>
        <rect x={x - WIDTH / 2} y={y - HEIGHT / 2} width={WIDTH} height={HEIGHT} rx="5" />
        <text x={x} y={y + 4} textAnchor="middle">{label}</text>
      </g>)}
  </>;
}
