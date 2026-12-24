import React from 'react';
import { c, Label } from '../../../components/lab/SystemFigure.jsx';
import { armPose, radians } from '../labs/geometry.js';
import { gridCellKey } from '../labs/route.js';

export { Axes2, Ground, Person, RoverSide, RoverTop, Target, Turn } from '../../../components/lab/MotionFigure.jsx';

/*
 * One meaning per colour in every robotics figure and lab. Shape, dash or a label repeats it.
 * body: the robot, its links and its real motion. sensed: readings, estimates and free space.
 * wanted: commands, targets and routes. shoulder: the shoulder joint's share, and the map frame.
 * elbow: the elbow joint's share. limit: margins, limits and holds. fault: collisions, errors and losses.
 */
export const tone = {
  body: c.primary, sensed: c.secondary, wanted: c.accent, shoulder: c.violet, map: c.violet,
  elbow: c.cyan, limit: c.warning, fault: c.danger, world: c.axis,
};

/** The course arm: 0.6 m and 0.4 m links, `s` units per metre, joint angles in degrees. */
export function Arm({ ox, oy, s, q1, q2, ghost = false, color = tone.body, width = 8, base = true, tool = true }) {
  const { joint, tip } = armPose([radians(q1), radians(q2)]);
  const at = ([px, py]) => [ox + px * s, oy - py * s];
  const [jx, jy] = at(joint);
  const [tx, ty] = at(tip);
  return <g>
    {base && <path d={`M${ox - 15} ${oy + 17}H${ox + 15}L${ox + 9} ${oy + 5}H${ox - 9}Z`} fill={tone.world} fillOpacity=".25" stroke={tone.world} strokeWidth="1.6" />}
    <g opacity={ghost ? 0.38 : 1}>
      <path d={`M${ox} ${oy}L${jx} ${jy}`} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <path d={`M${jx} ${jy}L${tx} ${ty}`} stroke={color} strokeOpacity=".72" strokeWidth={width * 0.8} strokeLinecap="round" />
      {[[ox, oy], [jx, jy]].map(([cx, cy], index) => <circle key={index} cx={cx} cy={cy} r={width * 0.66} fill={c.plot} stroke={c.ink} strokeWidth="2" />)}
      {tool && <circle cx={tx} cy={ty} r={width * 0.5} fill={c.ink} />}
    </g>
  </g>;
}

/** Tip and elbow of the drawn arm in SVG units. */
export function armPoints({ ox, oy, s, q1, q2 }) {
  const { joint, tip } = armPose([radians(q1), radians(q2)]);
  return { elbow: [ox + joint[0] * s, oy - joint[1] * s], tip: [ox + tip[0] * s, oy - tip[1] * s] };
}

/** Survey grid from above: grey walls, amber blocked margin, green examined cells and the route. */
export function GridView({ grid, x, y, size, route, blocked = new Set(), show = true, mark = true }) {
  const walls = new Set(grid.obstacles.map(gridCellKey));
  const seen = new Set((route?.expanded ?? []).map(gridCellKey));
  const centre = ([a, b]) => [x + (a + 0.5) * size, y + (b + 0.5) * size];
  return <g>
    {Array.from({ length: grid.width * grid.height }, (_, index) => {
      const cell = [index % grid.width, Math.floor(index / grid.width)];
      const key = gridCellKey(cell);
      const wall = walls.has(key);
      return <rect key={key} x={x + cell[0] * size} y={y + cell[1] * size} width={size} height={size} stroke={c.line} strokeWidth=".8"
        fill={wall ? tone.world : seen.has(key) ? tone.sensed : blocked.has(key) ? tone.limit : c.plot} fillOpacity={wall ? 0.7 : seen.has(key) || blocked.has(key) ? 0.24 : 1} />;
    })}
    {show && route?.path.length > 1 && <path d={'M' + route.path.map(cell => centre(cell).join(' ')).join('L')} fill="none" stroke={tone.wanted} strokeWidth="3" strokeLinejoin="round" />}
    {mark && [['S', grid.start, tone.body], ['G', grid.goal, tone.wanted]].map(([name, cell, color]) => <g key={name}>
      <circle cx={centre(cell)[0]} cy={centre(cell)[1]} r={Math.min(9.5, size * 0.62)} fill={c.plot} stroke={color} strokeWidth="2" />
      <Label x={centre(cell)[0]} y={centre(cell)[1] + 4.6} size={13} halo="none">{name}</Label>
    </g>)}
  </g>;
}
