import React from 'react';
import { Arrow, Schematic, Text, tone } from './LabParts.jsx';

const bond = tone.axis;
const carbon = 'var(--chart-secondary)';
const oxygen = 'var(--chart-rose)';
const centre = 'var(--chart-blue)';
const side = 22;

/* ---------- Honeycomb lattice (seven hexagons) ---------- */

const latticeSites = new Map();
const latticeBonds = new Map();
for (const [column, row] of [
  [0, 0],
  [-1, 0],
  [1, 0],
  [-0.5, -1],
  [0.5, -1],
  [-0.5, 1],
  [0.5, 1],
]) {
  const cx = column * Math.sqrt(3) * side;
  const cy = row * 1.5 * side;
  const ring = Array.from({ length: 6 }, (_, index) => {
    const angle = ((index * 60 + 30) * Math.PI) / 180;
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
const findSite = (x, y) => sites.find((site) => Math.abs(site.x - x) < 0.5 && Math.abs(site.y - y) < 0.5);
const siteA = findSite(19.053, 11);
const siteB = findSite(38.105, 22);
const vacancy = sites[2];
const oxideGroups = [sites[0], sites[7], sites[11], findSite(38.105, -44)];
const residualGroups = [sites[11]];

function placer(cx, cy, scale, wrap) {
  return (site) =>
    wrap
      ? [cx + 69 * Math.sin(site.x / 40), cy + site.y * 1.4 + 15 * Math.cos(site.x / 40), Math.cos(site.x / 40)]
      : [cx + site.x * scale, cy + site.y * scale, 1];
}

export function Honeycomb({ form, cx = 180, cy = 150, scale = 1.6, primitive = false }) {
  const tube = form === 'tube';
  const place = placer(cx, cy, scale, tube);
  const missing = form === 'reduced' ? vacancy.id : null;
  const groups = form === 'oxide' ? oxideGroups : form === 'reduced' ? residualGroups : [];
  const neighbours = primitive ? links.filter(([, pair]) => pair.includes(siteA.id)).map(([id]) => id) : [];
  const flat = placer(cx, cy, scale, false);
  const rhombus = primitive
    ? [
        [0, 0],
        [38.105, 0],
        [57.158, 33],
        [19.053, 33],
      ]
        .map(([x, y]) => [cx + x * scale, cy + y * scale].join(','))
        .join(' ')
    : null;
  return (
    <g>
      {tube && (
        <path
          d={`M${cx - 69} ${cy - 83}V${cy + 76}M${cx + 69} ${cy - 83}V${cy + 76}M${cx - 69} ${cy - 83}a69 18 0 1 0 138 0a69 18 0 1 0 -138 0M${cx - 69} ${cy + 76}a69 18 0 1 0 138 0`}
          fill="none"
          stroke={bond}
          strokeWidth={1.8}
          strokeDasharray="6 4"
        />
      )}
      {rhombus && (
        <polygon
          points={rhombus}
          fill={centre}
          fillOpacity={0.1}
          stroke={centre}
          strokeWidth={2}
          strokeDasharray="6 4"
        />
      )}
      {links.map(([id, [from, to]]) => {
        if (from === missing || to === missing) return null;
        const [x1, y1, d1] = place(latticeSites.get(from));
        const [x2, y2, d2] = place(latticeSites.get(to));
        const lit = neighbours.includes(id);
        return (
          <line
            key={id}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={lit ? 'var(--chart-primary)' : bond}
            strokeWidth={lit ? 4 : 2.5}
            strokeOpacity={Math.min(d1, d2) < 0 ? 0.35 : 1}
            strokeLinecap="round"
          />
        );
      })}
      {sites
        .filter((site) => site.id !== missing)
        .map((site) => {
          const [x, y, depth] = place(site);
          const marked = primitive && (site === siteA || site === siteB);
          return (
            <circle
              key={site.id}
              cx={x}
              cy={y}
              r={marked ? 6.5 : 4.2}
              fill={marked ? 'var(--chart-primary)' : carbon}
              fillOpacity={depth < 0 ? 0.35 : 1}
              stroke={marked ? tone.plot : 'none'}
              strokeWidth={1.5}
            />
          );
        })}
      {groups.map((site) => {
        const [x, y] = flat(site);
        return (
          <g key={site.id}>
            <line x1={x} y1={y} x2={x + 11} y2={y - 11} stroke={oxygen} strokeWidth={2.2} />
            <rect x={x + 7} y={y - 16} width={9} height={9} fill={oxygen} />
          </g>
        );
      })}
      {missing &&
        (() => {
          const [x, y] = flat(vacancy);
          return <circle cx={x} cy={y} r={7.5} fill="none" stroke={oxygen} strokeWidth={2.2} strokeDasharray="2 2" />;
        })()}
    </g>
  );
}

function Leader({ from, to, label, anchor = 'start', fill = tone.ink, size = 13 }) {
  return (
    <g>
      <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={tone.muted} strokeWidth={1.2} />
      <Text
        x={to[0] + (anchor === 'start' ? 4 : anchor === 'end' ? -4 : 0)}
        y={to[1] + 4.5}
        anchor={anchor}
        size={size}
        fill={fill}
      >
        {label}
      </Text>
    </g>
  );
}

export function CarbonGeometry({ form }) {
  if (form === 'stack') {
    return (
      <g>
        {[-78, 0, 78].map((offset) => (
          <g key={offset} transform={`translate(32 ${offset + 150}) scale(.82 .25)`}>
            <Honeycomb form="sheet" cx={180} cy={0} />
          </g>
        ))}
        <path d="M326 72v156" stroke={tone.muted} strokeWidth={1.4} />
        <path d="M320 72h12M320 150h12M320 228h12" stroke={tone.muted} strokeWidth={1.4} />
        <Text x={320} y={282} anchor="end" size={13} fill={tone.muted}>
          gaps not to scale
        </Text>
        <Text x={20} y={30} anchor="start" size={13.5}>
          3 sheets, weak bonding between them
        </Text>
      </g>
    );
  }
  const flat = placer(180, 150, 1.6, false);
  const [sx, sy] = flat(sites[8]);
  return (
    <g>
      <Honeycomb form={form} />
      {form === 'sheet' && (
        <>
          <Leader from={[sx, sy]} to={[105, 28]} label="carbon site" anchor="end" />
          <Text x={180} y={278} size={13.5}>
            flat sheet, one atom thick
          </Text>
        </>
      )}
      {form === 'tube' && (
        <>
          <Arrow x1={300} y1={240} x2={300} y2={60} color={tone.muted} width={1.6} />
          <Text x={306} y={56} anchor="start" size={13} fill={tone.muted}>
            axis
          </Text>
          <Text x={180} y={286} size={13.5}>
            front half of the wall shown
          </Text>
        </>
      )}
      {form === 'oxide' &&
        (() => {
          const [gx, gy] = flat(oxideGroups[3]);
          return (
            <>
              <Leader from={[gx + 16, gy - 12]} to={[239, 30]} label="oxygen group" anchor="end" fill={oxygen} />
              <Text x={180} y={278} size={13.5}>
                groups on the sheet surface
              </Text>
            </>
          );
        })()}
      {form === 'reduced' &&
        (() => {
          const [vx, vy] = flat(vacancy);
          const [rx, ry] = flat(residualGroups[0]);
          return (
            <>
              <Leader from={[vx, vy - 8]} to={[vx + 20, 40]} label="vacancy" anchor="start" fill={oxygen} />
              <Leader from={[rx + 16, ry - 12]} to={[316, 262]} label="residual group" anchor="end" fill={oxygen} />
            </>
          );
        })()}
    </g>
  );
}

/* ---------- Cubic cells and the water molecule ---------- */

const corners = [
  [0, 0, 0],
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
  [1, 1, 0],
  [1, 0, 1],
  [0, 1, 1],
  [1, 1, 1],
];
const faces = [
  [0, 0.5, 0.5],
  [1, 0.5, 0.5],
  [0.5, 0, 0.5],
  [0.5, 1, 0.5],
  [0.5, 0.5, 0],
  [0.5, 0.5, 1],
];
const project = ([a, b, c]) => [124 + a * 96 - b * 58, 204 + a * 26 + b * 32 - c * 124];
const cubeEdges = corners.flatMap((from, index) =>
  corners
    .slice(index + 1)
    .filter((to) => to.reduce((distance, value, dimension) => distance + Math.abs(value - from[dimension]), 0) === 1)
    .map((to) => [from, to]),
);
// The (0,0,0) corner sits behind the cell in this projection, so its three edges are dashed.
const hidden = (point) => point.every((value) => value === 0);

function WaterMolecule({ lit }) {
  const o = [180, 112];
  const half = (52.25 * Math.PI) / 180;
  const h = [-1, 1].map((sign) => [o[0] + sign * 92 * Math.sin(half), o[1] + 92 * Math.cos(half)]);
  const on = (key) => lit.has(key);
  return (
    <g>
      {h.map(([x, y]) => (
        <line key={x} x1={o[0]} y1={o[1]} x2={x} y2={y} stroke={bond} strokeWidth={8} strokeLinecap="round" />
      ))}
      <path
        d={`M${o[0] - 30 * Math.sin(half)} ${o[1] + 30 * Math.cos(half)}A30 30 0 0 0 ${o[0] + 30 * Math.sin(half)} ${o[1] + 30 * Math.cos(half)}`}
        fill="none"
        stroke="var(--chart-warning)"
        strokeWidth={2}
      />
      <Text x={o[0]} y={o[1] + 58} size={13} mono fill={tone.signal}>
        104.5°
      </Text>
      {h.map(([x, y]) => (
        <g key={'h' + x}>
          <circle cx={x} cy={y} r={22} fill={tone.plot} stroke={carbon} strokeWidth={on('h') ? 4.5 : 2.5} />
          <Text x={x} y={y + 7} size={19} weight={700}>
            H
          </Text>
        </g>
      ))}
      <circle cx={o[0]} cy={o[1]} r={30} fill={tone.plot} stroke={oxygen} strokeWidth={on('o') ? 4.5 : 2.5} />
      <Text x={o[0]} y={o[1] + 7} size={20} weight={700}>
        O
      </Text>
      <Leader
        from={[(o[0] + h[1][0]) / 2 + 6, (o[1] + h[1][1]) / 2 - 4]}
        to={[262, 92]}
        label="covalent bond"
        anchor="start"
      />
      <Text x={180} y={252} size={13.5}>
        one discrete molecule
      </Text>
      <Text x={180} y={272} size={13} weight={500} fill={tone.muted}>
        no repeat cell, so count whole atoms
      </Text>
    </g>
  );
}

export function AtomicGeometry({ form, lit = new Set(['corner', 'face', 'body', 'h', 'o', 'cell']) }) {
  if (form === 'graphene') {
    return (
      <g>
        <Honeycomb form="sheet" cx={162} cy={128} primitive={lit.has('cell')} />
        <Text x={20} y={28} anchor="start" size={13.5}>
          {lit.has('cell') ? 'Dashed outline · one primitive cell' : 'Find the repeating pattern'}
        </Text>
        <Text x={20} y={280} anchor="start" size={13} weight={500} fill={tone.muted}>
          {lit.has('cell') ? '2 sites per cell · 3 neighbours per site' : 'Count next reveals one repeat cell'}
        </Text>
      </g>
    );
  }
  if (form === 'water') return <WaterMolecule lit={lit} />;
  const centres = form === 'face' ? faces : form === 'body' ? [[0.5, 0.5, 0.5]] : [];
  const centreKey = form === 'face' ? 'face' : 'body';
  const [frontX, frontY] = project([1, 0, 1]);
  const [centreX, centreY] = project(form === 'face' ? [1, 0.5, 0.5] : [0.5, 0.5, 0.5]);

  return (
    <g>
      {cubeEdges.map(([from, to]) => {
        const [x1, y1] = project(from);
        const [x2, y2] = project(to);
        return (
          <line
            key={[x1, y1, x2, y2].join(',')}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={bond}
            strokeWidth={2.4}
            strokeDasharray={hidden(from) || hidden(to) ? '5 4' : undefined}
          />
        );
      })}
      {corners.map((point) => {
        const [x, y] = project(point);
        return (
          <circle
            key={x + ',' + y}
            cx={x}
            cy={y}
            r={lit.has('corner') ? 7.5 : 5.5}
            fill={lit.has('corner') ? carbon : tone.plot}
            stroke={carbon}
            strokeWidth={2}
            fillOpacity={hidden(point) ? 0.5 : 1}
          />
        );
      })}
      {centres.map((point) => {
        const [x, y] = project(point);
        const on = lit.has(centreKey);
        return (
          <rect
            key={x + ',' + y}
            x={x - 6}
            y={y - 6}
            width={12}
            height={12}
            fill={on ? centre : tone.plot}
            fillOpacity={on ? 0.85 : 1}
            stroke={centre}
            strokeWidth={2.4}
          />
        );
      })}
      <Leader from={[frontX + 6, frontY - 6]} to={[250, 50]} label="corner: ⅛ inside" anchor="start" fill={carbon} />
      {centres.length > 0 && (
        <Leader
          from={[centreX + 8, centreY]}
          to={[250, form === 'face' ? 158 : 132]}
          label={form === 'face' ? 'face: ½ inside' : 'centre: whole'}
          anchor="start"
          fill={centre}
        />
      )}
      <Text x={20} y={28} anchor="start" size={13.5}>
        one conventional cell
      </Text>
    </g>
  );
}

export function StructureSketch({ label, children, height = 300 }) {
  return (
    <Schematic width={360} height={height} label={label}>
      {children}
    </Schematic>
  );
}

/* ---------- Counting ledger: tokens filled by the share inside the cell ---------- */

function Token({ x, y, share, fill, square }) {
  const r = 9;
  if (share >= 1) {
    return square ? (
      <rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill={fill} stroke={fill} strokeWidth={1.5} />
    ) : (
      <circle cx={x} cy={y} r={r} fill={fill} stroke={fill} strokeWidth={1.5} />
    );
  }
  const angle = share * 2 * Math.PI;
  const ex = x + r * Math.sin(angle);
  const ey = y - r * Math.cos(angle);
  return (
    <g>
      {square ? (
        <rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill={tone.plot} stroke={fill} strokeWidth={1.5} />
      ) : (
        <circle cx={x} cy={y} r={r} fill={tone.plot} stroke={fill} strokeWidth={1.5} />
      )}
      {square ? (
        <rect x={x - r} y={y - r} width={2 * r * share} height={2 * r} fill={fill} />
      ) : (
        <path
          d={`M${x} ${y}L${x} ${y - r}A${r} ${r} 0 ${share > 0.5 ? 1 : 0} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}Z`}
          fill={fill}
        />
      )}
    </g>
  );
}

const fractionText = (share) => (share === 1 ? '1' : share === 0.5 ? '½' : share === 0.125 ? '⅛' : String(share));

/**
 * rows: [{ key, name, count, share, fill, square }]. Each site is a token filled by the part of it
 * that belongs to one cell; the running total adds only the rows already counted.
 */
export function CountLedger({ rows, shown, unit, label }) {
  const rowHeight = 62;
  const top = 34;
  const height = top + rows.length * rowHeight + 70;
  const counted = rows.slice(0, shown);
  const total = counted.reduce((sum, row) => sum + row.count * row.share, 0);
  const complete = shown >= rows.length;
  const reading = total + ' ' + (total === 1 ? unit.replace('atoms', 'atom') : unit);
  return (
    <Schematic width={360} height={height} label={label + '. Running total ' + reading}>
      <Text x={16} y={22} anchor="start" size={13} weight={600} fill={tone.muted}>
        sites × share inside = atoms
      </Text>
      {rows.map((row, index) => {
        const y = top + index * rowHeight;
        const on = index < shown;
        const perLine = 8;
        return (
          <g key={row.key} opacity={on ? 1 : 0.32}>
            <Text x={16} y={y + 16} anchor="start" size={14} weight={650}>
              {row.name}
            </Text>
            {Array.from({ length: row.count }, (_, token) => (
              <Token
                key={token}
                x={26 + (token % perLine) * 24}
                y={y + 36}
                share={row.share}
                fill={row.fill}
                square={row.square}
              />
            ))}
            <Text x={344} y={y + 41} anchor="end" size={14} mono weight={650} fill={on ? tone.ink : tone.muted}>
              {row.count + ' × ' + fractionText(row.share) + (on ? ' = ' + row.count * row.share : ' = ?')}
            </Text>
          </g>
        );
      })}
      <line x1={16} x2={344} y1={height - 52} y2={height - 52} stroke={tone.axis} strokeWidth={1.5} />
      <Text x={16} y={height - 24} anchor="start" size={15} weight={700}>
        {complete ? 'Total' : 'Running total'}
      </Text>
      <Text
        x={344}
        y={height - 24}
        anchor="end"
        size={15}
        mono
        weight={700}
        fill={complete ? 'var(--chart-primary)' : tone.ink}
      >
        {reading}
      </Text>
    </Schematic>
  );
}

/* ---------- Edge-on view: how a conducting path crosses each carbon form ---------- */

export function CarbonEdge({ form }) {
  const sheetY = 118;
  const line = (y, key, dashed) => (
    <line
      key={key}
      x1={40}
      x2={320}
      y1={y}
      y2={y}
      stroke={carbon}
      strokeWidth={5}
      strokeLinecap="round"
      strokeDasharray={dashed}
    />
  );
  const groupsAt = form === 'oxide' ? oxideGroups.map((_, i) => 70 + 65 * i) : form === 'reduced' ? [200] : [];
  const path = {
    sheet: { text: 'one continuous in-plane path', broken: false },
    stack: { text: '3 sheets · 2 gaps to cross', broken: false },
    tube: { text: 'path runs along the wrapped wall', broken: false },
    oxide: { text: 'groups interrupt the conducting network', broken: true },
    reduced: { text: 'path partly restored around defects', broken: false },
  }[form];
  return (
    <Schematic width={360} height={236} label={'Conducting path in the ' + form + ' model. ' + path.text}>
      <Text x={16} y={24} anchor="start" size={13} weight={600} fill={tone.muted}>
        {form === 'tube' ? 'side view · schematic' : 'edge-on view · schematic'}
      </Text>
      {form === 'stack' && (
        <>
          {[78, 118, 158].map((y, index) => line(y, index))}
          <Arrow x1={52} y1={78} x2={302} y2={78} color="var(--chart-primary)" head={17} width={3.5} />
          <Arrow x1={180} y1={82} x2={180} y2={154} color="var(--chart-warning)" width={2} dashed="4 3" />
          <Text x={186} y={146} anchor="start" size={13} fill={tone.signal}>
            weak coupling
          </Text>
        </>
      )}
      {form === 'tube' && (
        <>
          {line(88, 'upper')}
          {line(148, 'lower')}
          <path d="M40 88V148M320 88V148" stroke={carbon} strokeDasharray="4 4" />
          <Arrow x1={44} y1={88} x2={314} y2={88} color="var(--chart-primary)" head={17} width={3.5} />
          <path d="M32 118H141M219 118H328" stroke={tone.muted} strokeDasharray="6 4" />
          <Text x={180} y={122}>
            tube axis
          </Text>
          <Text x={180} y={64}>
            current along wall
          </Text>
        </>
      )}
      {(form === 'sheet' || form === 'oxide' || form === 'reduced') && (
        <>
          {line(sheetY, 'base', form === 'reduced' ? '60 10 200 0' : undefined)}
          {groupsAt.map((x, index) => {
            const up = index % 2 === 0;
            return (
              <g key={x}>
                <line x1={x} x2={x} y1={sheetY} y2={sheetY + (up ? -22 : 22)} stroke={oxygen} strokeWidth={2.4} />
                <rect x={x - 5} y={sheetY + (up ? -32 : 22)} width={10} height={10} fill={oxygen} />
              </g>
            );
          })}
          {form === 'reduced' && (
            <Text x={109} y={sheetY + 30} size={13} fill={oxygen}>
              vacancy
            </Text>
          )}
          {path.broken ? (
            [
              [44, 64],
              [76, 129],
              [141, 194],
              [206, 259],
              [271, 312],
            ].map(([a, b]) => (
              <Arrow key={a} x1={a} y1={sheetY} x2={b} y2={sheetY} color="var(--chart-primary)" head={15} width={3.5} />
            ))
          ) : form === 'reduced' ? (
            <path
              d={`M48 ${sheetY}H92Q109 ${sheetY - 23} 126 ${sheetY}H180Q200 ${sheetY + 24} 220 ${sheetY}H300`}
              fill="none"
              stroke="var(--chart-primary)"
              strokeWidth={3.5}
            />
          ) : (
            <Arrow x1={48} y1={sheetY} x2={312} y2={sheetY} color="var(--chart-primary)" head={17} width={3.5} />
          )}
          {form === 'reduced' && (
            <Arrow x1={290} y1={sheetY} x2={312} y2={sheetY} color="var(--chart-primary)" head={17} width={3.5} />
          )}
        </>
      )}
      <Text x={180} y={form === 'tube' ? 222 : 212} size={14} fill="var(--chart-primary)">
        {path.text}
      </Text>
    </Schematic>
  );
}
