import React from 'react';
import { Arrow, c, Cross, Label, Tag, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Dimension } from '../../../components/lab/FigureKit.jsx';
import { Curve, FigurePlot, linePath, samples } from '../../../components/lab/FigurePlot.jsx';
import { armHitsDisc, postExample, radians, trayExample } from '../labs/geometry.js';
import { closeLoop, loopSteps, trueLoop, walk } from '../labs/loop.js';
import { blockedCells, cubicRun, findGridRoute, surveyGrid } from '../labs/route.js';
import { courtyard, growTree, hitChance } from '../labs/sampling.js';
import { Arm, GridView, RoverTop, Target, tone, Turn } from './parts.jsx';

const wallFill = { fill: tone.world, fillOpacity: 0.45, stroke: tone.world, strokeWidth: 1.8 };

function MapInherits() {
  const trail = (dx, bend) => `M${30 + dx} 150C${60 + dx} 70 ${120 + dx} ${50 + bend} ${150 + dx} ${90 + bend}`;
  return <>
    <line x1="200" x2="200" y1="8" y2="190" stroke={c.grid} strokeWidth="2" />
    <Label x={100} y={20} size={13}>first estimate</Label>
    <Label x={300} y={20} size={13}>place recognised</Label>
    <path d={trail(0, 26)} fill="none" stroke={tone.body} strokeWidth="2.4" strokeDasharray="5 4" />
    <path d={trail(200, 0)} fill="none" stroke={tone.body} strokeWidth="2.4" strokeDasharray="5 4" />
    <RoverTop x={150} y={116} heading={-52} scale={0.8} /><RoverTop x={350} y={90} heading={-52} scale={0.8} />
    <path d="M178 86V174" stroke={tone.world} strokeWidth="7" strokeLinecap="round" />
    <path d="M378 60V148" stroke={tone.world} strokeWidth="7" strokeLinecap="round" />
    <path d="M378 86V174" stroke={tone.world} strokeWidth="5" strokeOpacity=".3" strokeDasharray="4 5" />
    <path d={trail(200, 26)} fill="none" stroke={tone.body} strokeOpacity=".35" strokeWidth="2" strokeDasharray="2 4" />
    <Label x={92} y={184} size={13}>trail and wall</Label>
    <Label x={292} y={184} size={13}>both move together</Label>
  </>;
}

function FootprintDoorway() {
  const door = (x, half) => <>
    <rect x={x - 88} y="84" width={88 - half} height="18" {...wallFill} /><rect x={x + half} y="84" width={88 - half} height="18" {...wallFill} />
  </>;
  const box = (x, y, angle, color, ghost) => <rect x={x - 21} y={y - 42} width="42" height="84" rx="5" transform={`rotate(${angle} ${x} ${y})`}
    fill={color} fillOpacity={ghost ? 0.08 : 0.24} stroke={color} strokeWidth="2" strokeDasharray={ghost ? '4 3' : undefined} />;
  return <>
    <line x1="200" x2="200" y1="8" y2="190" stroke={c.grid} strokeWidth="2" />
    <Label x={100} y={20} size={13}>straight through</Label>
    <Label x={300} y={20} size={13}>turning in the doorway</Label>
    {door(100, 28)}{door(300, 28)}
    {box(100, 94, 0, tone.body)}
    <circle cx="300" cy="94" r="47" fill={tone.fault} fillOpacity=".12" stroke={tone.fault} strokeWidth="1.8" strokeDasharray="5 4" />
    {box(300, 94, 0, tone.body, true)}{box(300, 94, 40, tone.fault)}
    <Label x={100} y={166} size={13} tone={tone.sensed}>fits</Label>
    <Label x={300} y={166} size={13} tone={tone.fault}>corners sweep a circle</Label>
    <Label x={300} y={183} size={13} tone={tone.fault}>wider than the gap</Label>
  </>;
}

function PathAndTiming() {
  const row = (y, at, name) => <g>
    <line x1="30" x2="370" y1={y} y2={y} stroke={tone.wanted} strokeWidth="2.6" />
    {at.map((share, index) => <g key={index}>
      <circle cx={30 + share * 340} cy={y} r="6" fill={tone.body} stroke={c.plot} strokeWidth="2" />
      <Label x={30 + share * 340} y={y + 25} size={13} mono tone={c.muted}>{index}</Label>
    </g>)}
    <Label x={30} y={y - 16} anchor="start" size={13}>{name}</Label>
  </g>;
  return <>
    {row(44, [0, 0.2, 0.4, 0.6, 0.8, 1], 'steady all the way: arrives at speed')}
    {row(122, [0, 0.104, 0.352, 0.648, 0.896, 1], 'eases in and out: starts and ends at rest')}
    <Label x={200} y={178} size={13} tone={c.muted}>same path · dots show the rover each second</Label>
  </>;
}

function KnownUnknown() {
  const panel = (x, title, robotKnown, mapKnown) => <g>
    <Label x={x + 60} y={20} size={13}>{title}</Label>
    <path d={`M${x + 12} 40H${x + 108}V104`} fill="none" stroke={mapKnown ? tone.world : tone.limit} strokeWidth="6" strokeDasharray={mapKnown ? undefined : '6 5'} />
    <RoverTop x={x + 44} y={86} heading={20} color={robotKnown ? tone.body : tone.limit} ghost={!robotKnown} />
    {!robotKnown && <Label x={x + 18} y={74} size={15} tone={tone.limit}>?</Label>}
    {!mapKnown && <Label x={x + 60} y={62} size={15} tone={tone.limit}>?</Label>}
    <Label x={x + 60} y={132} size={13} tone={robotKnown ? tone.body : tone.limit}>{robotKnown ? 'pose known' : 'pose unknown'}</Label>
    <Label x={x + 60} y={150} size={13} tone={mapKnown ? c.muted : tone.limit}>{mapKnown ? 'map known' : 'map unknown'}</Label>
  </g>;
  return <>
    {panel(8, 'mapping', true, false)}{panel(140, 'localization', false, true)}{panel(272, 'SLAM', false, false)}
    {[134, 266].map(x => <line key={x} x1={x} x2={x} y1="8" y2="158" stroke={c.grid} strokeWidth="2" />)}
  </>;
}

function PoseGraph() {
  const drift = walk(1.4);
  const fixed = closeLoop(1.4, loopSteps);
  const panel = (left, points, closed) => {
    const px = value => left + 40 + value * 27;
    const py = value => 160 - value * 27;
    return <g>
      <path d={linePath(trueLoop(), px, py)} fill="none" stroke={tone.world} strokeWidth="1.6" strokeDasharray="3 4" />
      <path d={linePath(points, px, py)} fill="none" stroke={tone.sensed} strokeWidth="2.4" />
      {points.map(([x, y], index) => index < loopSteps && <circle key={index} cx={px(x)} cy={py(y)} r={index ? 3.4 : 6} fill={index ? tone.sensed : c.plot} stroke={tone.sensed} strokeWidth="2" />)}
      <circle cx={px(points.at(-1)[0])} cy={py(points.at(-1)[1])} r="6" fill={closed ? 'none' : tone.fault} stroke={closed ? tone.wanted : tone.fault} strokeWidth="2.4" />
      {!closed && <path d={`M${px(0)} ${py(0)}L${px(points.at(-1)[0])} ${py(points.at(-1)[1])}`} stroke={tone.wanted} strokeWidth="2.6" strokeDasharray="5 4" />}
    </g>;
  };
  return <>
    <line x1="200" x2="200" y1="8" y2="200" stroke={c.grid} strokeWidth="2" />
    <Label x={100} y={20} size={13}>wheels only</Label>
    <Label x={300} y={20} size={13}>after the loop closure</Label>
    {panel(0, drift, false)}{panel(200, fixed, true)}
    <Label x={100} y={196} size={13} tone={tone.wanted}>dashed: same place?</Label>
    <Label x={300} y={196} size={13} tone={tone.sensed}>every pose shifts a little</Label>
    <Label x={200} y={218} size={13} tone={c.muted}>dotted square: the real 4 m by 4 m circuit</Label>
  </>;
}

function LoopAdjust() {
  const px = value => 30 + value * 44;
  const path = (y, stops, color) => <g>
    {[[0, stops[0]], [stops[0], stops[1]]].map(([from, to], index) => <Arrow key={index} x1={px(from)} y1={y} x2={px(to)} y2={y} color={color} width={2.8} />)}
    <path d={`M${px(stops[1])} ${y}v24`} stroke={color} strokeWidth="2.8" />
    <Arrow x1={px(stops[1])} y1={y + 24} x2={px(stops[2])} y2={y + 24} color={color} width={2.8} />
  </g>;
  return <>
    <Tag y={16} tone={tone.sensed}>MEASURED</Tag>
    <path d={`M${px(0)} 26V94M${px(0)} 120V184`} stroke={c.ink} strokeWidth="1.8" strokeDasharray="4 4" />
    {path(44, [4.1, 7.1, 0.3], tone.sensed)}
    <Label x={px(2)} y={36} size={13} mono>+4.10</Label><Label x={px(5.6)} y={36} size={13} mono>+3.00</Label><Label x={px(3.6)} y={88} size={13} mono>−6.80</Label>
    <Label x={px(0.3) + 8} y={60} anchor="start" size={13} tone={tone.fault}>0.30 m gap</Label>
    <Tag y={112} tone={tone.shoulder}>ADJUSTED: 0.10 m OFF EACH</Tag>
    {path(140, [4, 6.9, 0], tone.shoulder)}
    <Label x={px(2)} y={132} size={13} mono>+4.00</Label><Label x={px(5.5)} y={132} size={13} mono>+2.90</Label><Label x={px(3.6)} y={184} size={13} mono>−6.90</Label>
    <Label x={px(0)} y={200} size={13}>start</Label>
  </>;
}

function FalseClosure() {
  const row = (x, y, bent) => <g>
    {[0, 1, 2, 3].map(index => <rect key={index} x={x + index * 34 - 5} y={y - 16 + (bent ? index * 5 : 0)} width="10" height="32" rx="2" {...wallFill} />)}
  </g>;
  return <>
    <Tag y={16}>TWO REAL PLACES</Tag>
    {row(40, 58)}{row(258, 58)}
    <path d="M22 92H378" stroke={tone.body} strokeWidth="2.4" strokeDasharray="5 4" />
    <path d="M92 36Q200 0 308 36" fill="none" stroke={tone.fault} strokeWidth="2.4" strokeDasharray="6 4" />
    <Label x={200} y={44} size={13} tone={tone.fault}>“looks the same”</Label>
    <Tag y={126} tone={tone.fault}>MAP AFTER WRONGLY JOINING THEM</Tag>
    <g transform="rotate(4 120 168)">{row(70, 166)}</g>
    <g transform="rotate(-9 120 168)">{row(82, 168)}</g>
    <path d="M40 200C110 204 176 210 226 184S176 134 112 142" fill="none" stroke={tone.body} strokeWidth="2.4" strokeDasharray="5 4" />
    <Label x={250} y={168} anchor="start" size={13}>rows overlap and</Label>
    <Label x={250} y={185} anchor="start" size={13}>the path folds back</Label>
  </>;
}

const { disc, clear, hit } = postExample;
function ArmConfigurationSpace() {
  const cells = 48;
  const runs = [];
  for (let row = 0; row < cells; row += 1) {
    let start = null;
    for (let column = 0; column <= cells; column += 1) {
      const blocked = column < cells && armHitsDisc([radians(-60 + (column + 0.5) * 210 / cells), radians(-150 + (row + 0.5) * 300 / cells)], disc);
      if (blocked && start === null) start = column;
      if (!blocked && start !== null) { runs.push([start, column, row]); start = null; }
    }
  }
  const px = angle => 226 + (angle + 60) * 160 / 210;
  const py = angle => 184 - (angle + 150) * 150 / 300;
  const at = { ox: 30, oy: 150, s: 130 };
  return <>
    <Tag y={16}>THE ROOM</Tag>
    <Tag x={214} y={16}>EVERY PAIR OF ANGLES</Tag>
    <circle cx={at.ox + 0.5 * 130} cy={at.oy - 0.45 * 130} r={0.13 * 130} fill={tone.fault} fillOpacity=".4" stroke={tone.fault} strokeWidth="2" />
    <Arm {...at} q1={clear[0]} q2={clear[1]} />
    <Arm {...at} q1={hit[0]} q2={hit[1]} base={false} ghost color={tone.fault} />
    <rect x="226" y="34" width="160" height="150" fill={tone.sensed} fillOpacity=".08" stroke={tone.world} strokeWidth="1.6" />
    {runs.map(([from, to, row], index) => <rect key={index} x={226 + from * 160 / cells} y={184 - (row + 1) * 150 / cells} width={(to - from) * 160 / cells} height={150 / cells + 0.4} fill={tone.fault} fillOpacity=".42" />)}
    <circle cx={px(clear[0])} cy={py(clear[1])} r="6" fill={tone.body} stroke={c.plot} strokeWidth="2" />
    <Cross x={px(hit[0])} y={py(hit[1])} size={5} tone={c.ink} />
    <Label x={306} y={202} size={13}>shoulder angle →</Label>
    <Label x={px(clear[0]) + 4} y={py(clear[1]) - 12} size={13} tone={tone.body}>clear</Label>
    <Label x={96} y={202} size={13} tone={tone.fault}>faint arm hits the post</Label>
    <Label x={234} y={52} anchor="start" size={13}>↑ elbow</Label>
  </>;
}

function InflateDisc() {
  return <>
    <line x1="200" x2="200" y1="8" y2="194" stroke={c.grid} strokeWidth="2" />
    <Label x={100} y={20} size={13}>round robot, real wall</Label>
    <Label x={300} y={20} size={13}>point robot, grown wall</Label>
    <rect x="112" y="68" width="64" height="70" {...wallFill} />
    <circle cx="80" cy="102" r="32" fill={tone.body} fillOpacity=".22" stroke={tone.body} strokeWidth="2" />
    <circle cx="80" cy="102" r="3" fill={tone.body} />
    <Dimension x1={80} y1={102} x2={112} y2={102} offset={0} color={c.ink} />
    <path d="M312 36H376A32 32 0 0 1 408 68V138A32 32 0 0 1 376 170H312A32 32 0 0 1 280 138V68A32 32 0 0 1 312 36Z" transform="translate(-14 0)" fill={tone.limit} fillOpacity=".2" stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" />
    <rect x="298" y="68" width="64" height="70" {...wallFill} />
    <circle cx="266" cy="102" r="5" fill={tone.body} />
    <Label x={80} y={160} size={13}>radius r</Label>
    <Label x={256} y={106} anchor="end" size={13} tone={tone.body}>centre</Label>
    <Label x={330} y={188} size={13} tone={tone.limit}>grown by r all round</Label>
  </>;
}

function GateClearance() {
  const s = 220;
  const cx = 200;
  const half = 0.25 * s;
  return <>
    <rect x="20" y="62" width={cx - half - 20} height="84" {...wallFill} />
    <rect x={cx + half} y="62" width={380 - cx - half} height="84" {...wallFill} />
    <circle cx={cx} cy="104" r={0.2 * s} fill={tone.body} fillOpacity=".25" stroke={tone.body} strokeWidth="2.2" />
    <circle cx={cx} cy="104" r={0.26 * s} fill="none" stroke={tone.fault} strokeWidth="2" strokeDasharray="5 4" />
    <circle cx={cx} cy="104" r="3" fill={tone.body} />
    <Dimension x1={cx - half} y1={62} x2={cx + half} y2={62} offset={-20} color={c.ink} />
    <Label x={cx} y={28} size={13} mono>opening 0.50 m</Label>
    <Label x={84} y={96} size={13} halo="none">barrier</Label>
    <Label x={316} y={96} size={13} halo="none">barrier</Label>
    <Label x={cx} y={180} size={13} tone={tone.body}>radius 0.20 m: 0.05 m to spare each side</Label>
    <Label x={cx} y={198} size={13} tone={tone.fault}>with 0.06 m allowance: overlaps by 0.01 m</Label>
  </>;
}

function SweptEdge() {
  const at = { ox: 66, oy: 176, s: 180 };
  const { start, end, contact, tray } = trayExample;
  return <>
    <rect x={at.ox + tray.left * at.s} y={at.oy - tray.top * at.s} width={(tray.right - tray.left) * at.s} height={(tray.top - tray.bottom) * at.s} rx="3" {...wallFill} />
    <Label x={262} y={97} anchor="start" size={13}>tray</Label>
    <Arm {...at} q1={start[0]} q2={start[1]} />
    <Arm {...at} q1={end[0]} q2={end[1]} base={false} />
    <Arm {...at} q1={contact[0]} q2={contact[1]} base={false} ghost color={tone.fault} />
    <Cross x={203} y={89} size={8} />
    <Turn cx={66} cy={176} r={206} from={48} to={26} color={tone.wanted} dash="6 4" />
    <Tick x={152} y={16} /><Label x={164} y={20} anchor="start" size={13} tone={tone.sensed}>start is clear</Label>
    <Tick x={274} y={156} /><Label x={286} y={150} anchor="start" size={13} tone={tone.sensed}>end is clear</Label>
    <Label x={278} y={64} anchor="start" size={13} tone={tone.fault}>partway is not</Label>
  </>;
}

function GridAsGraph() {
  const blocked = new Set(['1-1', '1-2']);
  const nodes = [];
  for (let y = 0; y < 3; y += 1) for (let x = 0; x < 4; x += 1) if (!blocked.has(x + '-' + y)) nodes.push([x, y]);
  const has = (x, y) => nodes.some(([a, b]) => a === x && b === y);
  return <>
    <Label x={92} y={20} size={13}>the map</Label><Label x={306} y={20} size={13}>the graph</Label>
    {Array.from({ length: 12 }, (_, index) => [index % 4, Math.floor(index / 4)]).map(([x, y]) => <rect key={x + '-' + y} x={12 + x * 40} y={34 + y * 40} width="40" height="40"
      fill={blocked.has(x + '-' + y) ? tone.world : c.plot} fillOpacity={blocked.has(x + '-' + y) ? 0.6 : 1} stroke={tone.world} strokeWidth="1.4" />)}
    <Arrow x1={182} y1={94} x2={216} y2={94} color={tone.world} />
    {nodes.flatMap(([x, y]) => [[1, 0], [0, 1]].filter(([dx, dy]) => has(x + dx, y + dy)).map(([dx, dy]) => <line key={`${x}${y}${dx}`}
      x1={246 + x * 40} y1={54 + y * 40} x2={246 + (x + dx) * 40} y2={54 + (y + dy) * 40} stroke={tone.sensed} strokeWidth="2.4" />))}
    {nodes.map(([x, y]) => <circle key={x + '.' + y} cx={246 + x * 40} cy={54 + y * 40} r="7" fill={c.plot} stroke={tone.sensed} strokeWidth="2.2" />)}
    <Label x={92} y={176} size={13}>dark cells are blocked</Label>
    <Label x={306} y={176} size={13} tone={tone.sensed}>a line is one allowed move</Label>
  </>;
}

function FirstFrontier() {
  const size = 62;
  const cells = [[1, 1, 'start', '0 + 8', tone.body], [2, 1, 'east', '1 + 7 = 8', tone.wanted], [1, 0, 'north', '1 + 9 = 10', tone.world], [0, 1, 'west', '1 + 9 = 10', tone.world], [1, 2, 'south', '1 + 9 = 10', tone.world]];
  const w = 92;
  return <>
    {cells.map(([x, y, name, sum, color]) => <g key={name}>
      <rect x={10 + x * w} y={24 + y * size} width={w} height={size} fill={color} fillOpacity={name === 'east' ? 0.24 : 0.09} stroke={color} strokeWidth={name === 'east' ? 2.8 : 1.6} />
      <Label x={10 + x * w + w / 2} y={24 + y * size + 26} size={13}>{name}</Label>
      <Label x={10 + x * w + w / 2} y={24 + y * size + 44} size={13} mono>{sum}</Label>
    </g>)}
    <path d={`M${10 + 3 * w} ${24 + 1.5 * size}H372`} stroke={tone.wanted} strokeWidth="2" strokeDasharray="6 4" />
    <Target x={376} y={24 + 1.5 * size} r={6} />
    <Label x={330} y={24 + 1.5 * size - 14} size={13} tone={tone.wanted}>7 more</Label>
    <Label x={294} y={42} size={13}>spent + at least left</Label>
    <Label x={294} y={186} size={13} tone={tone.wanted}>smallest total goes next</Label>
  </>;
}

function SearchSpread() {
  const grid = surveyGrid(true);
  const blocked = blockedCells(grid, 0);
  return <>
    {[['dijkstra', 'Dijkstra', 26], ['astar', 'A*', 182]].map(([algorithm, name, y]) => {
      const route = findGridRoute(grid, blocked, algorithm);
      return <g key={algorithm}>
        <GridView grid={grid} x={8} y={y - 14} size={16} route={route} />
        <Label x={232} y={y + 18} anchor="start" size={14} weight={700}>{name}</Label>
        <Label x={232} y={y + 42} anchor="start" size={13} tone={tone.sensed}>{`${route.expanded.length} cells expanded`}</Label>
        <Label x={232} y={y + 62} anchor="start" size={13} tone={tone.wanted}>{`route costs ${route.path.length - 1} moves`}</Label>
      </g>;
    })}
  </>;
}

function DiagonalHeuristic() {
  return <>
    {[[30, 'four-way moves', false], [234, 'diagonals allowed', true]].map(([x, name, diagonal]) => <g key={name}>
      <Label x={x + 66} y={20} size={13}>{name}</Label>
      {[0, 1].map(column => [0, 1].map(row => <rect key={column + '-' + row} x={x + column * 66} y={34 + row * 66} width="66" height="66" fill={c.plot} stroke={tone.world} strokeWidth="1.6" />))}
      {diagonal ? <Arrow x1={x + 33} y1={133} x2={x + 97} y2={69} color={tone.wanted} width={3} />
        : <><path d={`M${x + 33} 133H${x + 99}`} stroke={tone.wanted} strokeWidth="3" /><Arrow x1={x + 99} y1={133} x2={x + 99} y2={67} color={tone.wanted} width={3} /></>}
      <circle cx={x + 33} cy="133" r="6" fill={tone.body} />
      <Target x={x + 99} y={58} r={6} />
      <Label x={x + 66} y={186} size={13} mono>real cost {diagonal ? 1 : 2}</Label>
      <Label x={x + 66} y={204} size={13} mono>Manhattan says 2</Label>
      <Label x={x + 66} y={224} size={13} tone={diagonal ? tone.fault : tone.sensed}>{diagonal ? 'too high: not allowed' : 'never too high: fine'}</Label>
    </g>)}
  </>;
}

function TreeAndRoadmap() {
  const scene = courtyard(1.6);
  const tree = growTree(scene, { samples: 46, seed: 5 });
  const place = (left, [x, y]) => [left + x * 18, 148 - y * 18];
  const roadmap = [[1.2, 1.2], [1, 4.6], [3, 2.8], [3.4, 5], [3.6, 0.9], [5, 3], [6.6, 2.4], [6.8, 4.6], [8.8, 4.8], [8.6, 1.2], [6.6, 0.8]];
  const links = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 2], [2, 3], [2, 4], [2, 5], [5, 6], [6, 7], [6, 10], [6, 9], [7, 8], [9, 10], [8, 9]];
  const frame = left => <g>
    <rect x={left} y="40" width="180" height="108" fill={c.plot} stroke={tone.world} strokeWidth="1.8" />
    {scene.obstacles.map(([x, y, w, h], index) => <rect key={index} x={left + x * 18} y={148 - (y + h) * 18} width={w * 18} height={h * 18} {...wallFill} />)}
  </g>;
  const start = place(12, scene.start);
  return <>
    <Label x={102} y={22} size={13}>tree: one question</Label><Label x={300} y={22} size={13}>roadmap: many questions</Label>
    {frame(12)}{frame(210)}
    {tree.nodes.map(({ at, parent }, index) => parent >= 0 && <path key={index} d={`M${place(12, tree.nodes[parent].at).join(' ')}L${place(12, at).join(' ')}`} stroke={tone.sensed} strokeWidth="1.8" />)}
    {tree.nodes.map(({ at }, index) => <circle key={index} cx={place(12, at)[0]} cy={place(12, at)[1]} r="2.4" fill={tone.sensed} />)}
    <circle cx={start[0]} cy={start[1]} r="6" fill={tone.body} stroke={c.plot} strokeWidth="2" />
    <Target x={place(12, scene.goal)[0]} y={place(12, scene.goal)[1]} r={5} />
    {links.map(([a, b]) => <path key={a + '-' + b} d={`M${place(210, roadmap[a]).join(' ')}L${place(210, roadmap[b]).join(' ')}`} stroke={tone.sensed} strokeWidth="1.8" />)}
    {roadmap.map((at, index) => <circle key={index} cx={place(210, at)[0]} cy={place(210, at)[1]} r="4" fill={c.plot} stroke={tone.sensed} strokeWidth="2" />)}
    <Label x={102} y={172} size={13} tone={c.muted}>grows from the start</Label>
    <Label x={300} y={172} size={13} tone={c.muted}>built once, reused</Label>
  </>;
}

function HitChance() {
  return <FigurePlot x={48} y={42} w={332} h={132} xDomain={[0, 200]} yDomain={[0, 1]} xTicks={[0, 50, 100, 150, 200]} yTicks={[0, 0.5, 1]}
    yLabel="Chance of at least one hit" xLabel="Samples drawn (region holds 2% of the space)">
    {(px, py) => <>
      <Curve points={samples(count => hitChance(0.02, count), 0, 200)} px={px} py={py} tone={tone.sensed} width={3} />
      {[[50, '0.64', 12, 16], [150, '0.95', 4, 22]].map(([count, text, dx, dy]) => <g key={count}>
        <circle cx={px(count)} cy={py(hitChance(0.02, count))} r="5.5" fill={tone.wanted} stroke={c.plot} strokeWidth="2" />
        <Label x={px(count) + dx} y={py(hitChance(0.02, count)) + dy} anchor="start" size={13} mono>{text}</Label>
      </g>)}
    </>}
  </FigurePlot>;
}

function UncheckedEdge() {
  const row = (y, count, name, color) => {
    const xs = Array.from({ length: count + 1 }, (_, index) => 60 + index * 280 / count);
    return <g>
      <rect x="214" y={y - 26} width="18" height="52" {...wallFill} />
      <line x1="60" x2="340" y1={y} y2={y} stroke={color} strokeWidth="2.4" strokeDasharray="6 4" />
      {xs.map(x => x >= 214 && x <= 232 ? <Cross key={x} x={x} y={y} size={6} /> : <circle key={x} cx={x} cy={y} r="5" fill={color} stroke={c.plot} strokeWidth="1.6" />)}
      <Label x={60} y={y - 18} anchor="start" size={13}>{name}</Label>
    </g>;
  };
  return <>
    {row(50, 3, 'checked at 4 points', tone.limit)}
    <Label x={300} y={82} size={13} tone={tone.fault}>wall missed</Label>
    {row(140, 19, 'checked at 20 points', tone.sensed)}
    <Label x={300} y={172} size={13} tone={tone.sensed}>wall found</Label>
  </>;
}

function CubicProfile() {
  const rows = [['position (m)', 'position', [0, 4], tone.body, '4.00'], ['speed (m/s)', 'speed', [0, 0.6], tone.wanted, '0.60'], ['acceleration (m/s²)', 'acceleration', [-0.24, 0.24], tone.shoulder, '±0.24']];
  return <>
    {rows.map(([name, key, domain, color, peak], row) => <g key={key}>
      <FigurePlot x={16} y={30 + row * 84} w={258} h={50} xDomain={[0, 10]} yDomain={domain} xTicks={row === 2 ? [0, 5, 10] : []}>
        {(px, py) => <>
          {key === 'acceleration' && <line x1={px(0)} x2={px(10)} y1={py(0)} y2={py(0)} stroke={tone.world} strokeDasharray="4 4" />}
          <Curve points={samples(time => cubicRun(4, 10, time)[key], 0, 10)} px={px} py={py} tone={color} width={2.8} />
        </>}
      </FigurePlot>
      <Label x={284} y={50 + row * 84} anchor="start" size={13} tone={color}>{name.split(' (')[0]}</Label>
      <Label x={284} y={68 + row * 84} anchor="start" size={13} mono>{(key === 'position' ? 'ends ' : 'peak ') + peak}</Label>
    </g>)}
    <Label x={146} y={286} size={13}>time (s)</Label>
  </>;
}

function CornerOptions() {
  return <>
    <line x1="200" x2="200" y1="8" y2="190" stroke={c.grid} strokeWidth="2" />
    <Label x={100} y={20} size={13}>stop, turn, go</Label><Label x={300} y={20} size={13}>one smooth curve</Label>
    <path d="M24 146H138V44" fill="none" stroke={tone.wanted} strokeWidth="2.6" />
    <RoverTop x={62} y={146} /><RoverTop x={138} y={146} heading={45} ghost /><RoverTop x={138} y={76} heading={90} />
    <Turn cx={138} cy={146} r={36} from={0} to={84} color={tone.body} />
    <Label x={99} y={182} size={13} tone={tone.body}>speed is zero at the corner</Label>
    <path d="M224 146H338V44" fill="none" stroke={tone.wanted} strokeWidth="1.8" strokeDasharray="4 4" />
    <path d="M224 146H272Q338 146 338 80V44" fill="none" stroke={tone.body} strokeWidth="2.8" />
    <RoverTop x={319} y={127} heading={45} />
    <Label x={300} y={182} size={13} tone={tone.limit}>cuts the corner: check it</Label>
  </>;
}

function GlobalLocal() {
  return <>
    <path d="M36 146C88 146 96 58 160 58S250 152 366 92" fill="none" stroke={tone.wanted} strokeWidth="2.6" strokeDasharray="8 5" />
    <Target x={374} y={88} />
    <rect x="210" y="26" width="46" height="34" {...wallFill} /><rect x="106" y="112" width="52" height="38" {...wallFill} />
    <circle cx="66" cy="136" r="60" fill={tone.sensed} fillOpacity=".12" stroke={tone.sensed} strokeWidth="1.8" strokeDasharray="4 4" />
    <RoverTop x={66} y={136} heading={28} />
    <path d="M84 118Q92 108 90 88" fill="none" stroke={tone.body} strokeOpacity=".5" strokeWidth="2" strokeDasharray="4 3" />
    <path d="M90 124Q106 108 116 82" fill="none" stroke={tone.body} strokeWidth="3.4" /><Tick x={122} y={74} size={7} />
    <path d="M94 134Q104 134 112 132" fill="none" stroke={tone.fault} strokeWidth="2.4" strokeDasharray="4 3" /><Cross x={118} y={131} size={6} />
    <Label x={270} y={150} size={13} tone={tone.wanted}>whole route, from the map</Label>
    <Label x={14} y={47} anchor="start" size={13} tone={tone.sensed}>next moves,</Label>
    <Label x={14} y={64} anchor="start" size={13} tone={tone.sensed}>from the sensors</Label>
  </>;
}

/** The planned line stays clear of the planter, but the inner side of the body does not. */
function CheckTheMotion() {
  const curve = 'M36 166H130Q220 166 220 76V24';
  return <>
    <path d={curve} fill="none" stroke={tone.body} strokeOpacity=".16" strokeWidth="38" />
    <rect x="96" y="66" width="91" height="66" rx="3" {...wallFill} />
    <Label x={140} y={103} size={13} halo="none">planter</Label>
    <path d={curve} fill="none" stroke={tone.wanted} strokeWidth="2.4" strokeDasharray="7 5" />
    <RoverTop x={48} y={166} /><RoverTop x={197.5} y={143.5} heading={45} /><RoverTop x={220} y={50} heading={90} />
    <Cross x={186} y={131} size={7} />
    <Label x={48} y={204} size={13} mono>0 s</Label><Label x={236} y={172} anchor="start" size={13} mono>3 s</Label><Label x={196} y={34} anchor="end" size={13} mono>6 s</Label>
    <Label x={236} y={136} anchor="start" size={13} tone={tone.fault}>side hits the corner</Label>
    <g stroke={c.ink} strokeWidth="2.2"><ellipse cx="336" cy="50" rx="6" ry="13" fill={c.plot} /><circle cx="336" cy="50" r="6" fill={c.plot} /></g>
    <Arrow x1={322} y1={50} x2={254} y2={50} color={tone.fault} width={2.4} dashed="5 4" />
    <Label x={300} y={26} size={13} tone={tone.fault}>crosses at 6 s</Label>
    <Label x={150} y={204} anchor="start" size={13} tone={tone.wanted}>dashed: the planned line</Label>
  </>;
}

function PurePursuit() {
  const s = 210;
  const [x, y] = [70, 150];
  const target = [x + s, y - 0.25 * s];
  const radius = 2.125 * s;
  return <>
    <path d={`M20 62C150 74 220 96 ${target.join(' ')}S350 118 392 120`} fill="none" stroke={tone.wanted} strokeWidth="2.4" strokeDasharray="7 5" />
    <line x1={x} y1={y} x2={target[0] + 20} y2={y} stroke={tone.world} strokeDasharray="4 4" />
    <path d={`M${x} ${y}A${radius} ${radius} 0 0 0 ${target.join(' ')}`} fill="none" stroke={tone.body} strokeWidth="3" />
    <RoverTop x={x} y={y} scale={1.2} />
    <Target x={target[0]} y={target[1]} />
    <path d={`M${target[0]} ${target[1] + 14}V${y}`} stroke={tone.wanted} strokeWidth="1.8" strokeDasharray="4 3" />
    <Label x={target[0] + 12} y={y - 14} anchor="start" size={13} mono>0.25 m</Label>
    <Label x={x + s / 2 + 20} y={y + 22} size={13} mono>1.0 m ahead</Label>
    <Label x={target[0]} y={target[1] - 18} size={13} tone={tone.wanted}>aim here</Label>
    <Label x={166} y={122} size={13} tone={tone.body}>drive this arc</Label>
    <Label x={60} y={50} size={13} tone={tone.wanted}>route</Label>
  </>;
}

function StoppingRoom() {
  const px = value => 66 + value * 560;
  return <>
    <RoverTop x={40} y={74} />
    <line x1="8" x2="392" y1="100" y2="100" stroke={tone.world} strokeWidth="1.8" />
    <rect x={px(0)} y="58" width={px(0.15) - px(0)} height="32" fill={tone.limit} fillOpacity=".25" stroke={tone.limit} strokeWidth="2" />
    <rect x={px(0.15)} y="58" width={px(0.45) - px(0.15)} height="32" fill={tone.body} fillOpacity=".22" stroke={tone.body} strokeWidth="2" />
    <Label x={px(0.075)} y={79} size={13} mono halo="none">0.15 m</Label>
    <Label x={px(0.3)} y={79} size={13} mono halo="none">0.30 m</Label>
    <Label x={px(0.075)} y={48} size={13} tone={tone.limit}>still reacting</Label>
    <Label x={px(0.3)} y={48} size={13} tone={tone.body}>braking</Label>
    <line x1={px(0.4)} x2={px(0.4)} y1="26" y2="118" stroke={tone.fault} strokeWidth="2.8" />
    <Label x={px(0.4) + 2} y={20} size={13} tone={tone.fault}>cart seen at 0.40 m</Label>
    <line x1={px(0.45)} x2={px(0.45)} y1="54" y2="118" stroke={c.ink} strokeWidth="2" />
    <Label x={px(0.45) - 4} y={136} size={13}>stops at 0.45 m</Label>
    <Label x={150} y={136} size={13} tone={tone.fault}>0.05 m too late</Label>
  </>;
}

function Dither() {
  return <>
    <path d="M250 30H330V160H250" fill="none" stroke={tone.world} strokeWidth="9" strokeLinejoin="round" />
    <Target x={376} y={95} />
    <path d="M40 95H150C200 95 206 62 262 62S306 74 300 95 262 128 236 128 204 104 214 88 262 70 288 84 300 116 270 122" fill="none" stroke={tone.body} strokeWidth="2.4" strokeDasharray="6 4" />
    <RoverTop x={48} y={95} />
    <Label x={120} y={40} size={13} tone={tone.fault}>steer left, then right,</Label>
    <Label x={120} y={57} size={13} tone={tone.fault}>then left again</Label>
    <Label x={132} y={150} size={13}>a pocket the scan</Label>
    <Label x={132} y={167} size={13}>cannot see past</Label>
    <Label x={376} y={74} size={13} tone={tone.wanted}>goal</Label>
  </>;
}

export default {
  'map-inherits': [194, MapInherits],
  'footprint-doorway': [194, FootprintDoorway],
  'path-and-timing': [188, PathAndTiming],
  'known-unknown': [162, KnownUnknown],
  slam: [226, PoseGraph],
  'loop-adjust': [206, LoopAdjust],
  'false-closure': [214, FalseClosure],
  'arm-configuration-space': [212, ArmConfigurationSpace],
  'inflate-disc': [200, InflateDisc],
  'gate-clearance': [208, GateClearance],
  'swept-edge': [206, SweptEdge],
  'grid-as-graph': [186, GridAsGraph],
  'first-frontier': [222, FirstFrontier],
  'search-spread': [324, SearchSpread],
  'diagonal-heuristic': [232, DiagonalHeuristic],
  'tree-and-roadmap': [180, TreeAndRoadmap],
  'hit-chance': [218, HitChance],
  'unchecked-edge': [180, UncheckedEdge],
  'cubic-profile': [292, CubicProfile],
  'corner-options': [192, CornerOptions],
  'check-the-motion': [214, CheckTheMotion],
  'global-local': [202, GlobalLocal],
  'pure-pursuit': [184, PurePursuit],
  'stopping-room': [146, StoppingRoom],
  dither: [176, Dither],
};
