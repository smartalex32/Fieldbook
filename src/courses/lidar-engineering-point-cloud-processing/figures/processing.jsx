import React from 'react';
import { voxelDownsample } from '../labs/cloud-models.js';
import { applyPose, icpProblem, loopDrift, runIcp } from '../labs/registration-models.js';
import { Arrow, Bar, c, Card, Cross, Curve, Dots, FigurePlot, Grid, Guide, Label, Land, Line, Mark, Note, Point, samples, Span, spread, Tick, tone, Tree, Tripod } from './parts.jsx';

const radians = Math.PI / 180;
/** Direction and spread of the longest axis of [x, y] points, with the spread across it. */
function spreadAxes(points) {
  const n = points.length;
  const [mx, my] = [0, 1].map(k => points.reduce((sum, p) => sum + p[k], 0) / n);
  let xx = 0, xy = 0, yy = 0;
  for (const [x, y] of points) { xx += (x - mx) ** 2 / n; xy += (x - mx) * (y - my) / n; yy += (y - my) ** 2 / n; }
  const middle = (xx + yy) / 2;
  const reach = Math.hypot((xx - yy) / 2, xy);
  return { mx, my, angle: Math.atan2(2 * xy, xx - yy) / 2, long: Math.sqrt(middle + reach), short: Math.sqrt(Math.max(0, middle - reach)) };
}

function RecordCard() {
  return <><Land points={[[8, 164], [150, 160]]} base={174} /><Tree x={78} y={162} h={96} /><Point x={86} y={74} r={6} /><Arrow x1={98} y1={74} x2={168} y2={74} />
    <Card x={176} y={34} w={212} title="measured" color={tone.echo} rows={[['east, north', '31.2, 18.0'], ['height', '104.6 m'], ['echo', '1 of 3'], ['strength', '412']]} />
    <Card x={176} y={156} w={212} title="decided afterwards" color={tone.limit} rows={[['class', 'high plants']]} /><Note x={78} y={194}>one point</Note></>;
}

function SameNumbersTwoPlaces() {
  const origin = (x, y, name) => <g key={name}><Arrow x1={x} y1={y} x2={x + 134} y2={y} color={tone.frame} /><Arrow x1={x} y1={y} x2={x} y2={y - 98} color={tone.frame} /><circle cx={x} cy={y} r="4" fill={tone.frame} /><Guide d={`M${x} ${y - 56}H${x + 100}V${y}`} /><Point x={x + 100} y={y - 56} r={6} /><Mark x={x + 104} y={y - 68}>(10, 5) m</Mark><Note x={x + 67} y={y + 20}>{name}</Note></g>;
  return <>{origin(28, 130, 'from the tripod')}{origin(228, 150, 'from the map corner')}<Note x={200} y={196}>same numbers, two different spots</Note></>;
}

function CheckFirst() {
  const inside = spread(26, 3).map((v, k) => [36 + 120 * v, 52 + 74 * spread(26, 8)[k]]);
  return <><rect x="26" y="42" width="142" height="96" fill={tone.ground} fillOpacity=".1" stroke={tone.ground} strokeWidth="2" /><Mark x={97} y={32}>site boundary</Mark><Dots points={inside} r={2.8} /><Dots points={[[196, 66], [202, 74], [207, 63]]} r={2.8} color={tone.fault} /><Note x={97} y={160}>three points fall outside</Note>
    <Card x={234} y={42} w={154} title="file header" rows={[['units', 'metres'], ['points', '1.2 billion'], ['height from', '?']]} /><Mark x={311} y={136} color={tone.fault}>height reference</Mark><Mark x={311} y={153} color={tone.fault}>is missing</Mark></>;
}

function StoredInteger() {
  return <><Arrow x1={20} y1={54} x2={388} y2={54} color={tone.frame} /><path d="M60 46V62" stroke={c.ink} strokeWidth="2" /><Mark x={12} y={34} anchor="start">offset 500,000 m</Mark><Line d="M60 54H300" color={tone.echo} width={5} /><circle cx="300" cy="54" r="6" fill={tone.echo} /><Mark x={300} y={34} color={tone.echo}>501,234.56 m</Mark><Mark x={128} y={78}>123,456 steps</Mark><Mark x={128} y={95}>of 0.01 m each</Mark>
    <Guide d="M296 60L206 120M304 60L360 120" /><Line d="M40 136H372" />{[0, 1, 2, 3, 4].map(k => <g key={k}><path d={`M${46 + 80 * k} 126V146`} stroke={c.ink} strokeWidth="2" /><Label x={46 + 80 * k} y={164} size={13} mono>{'.' + (54 + k)}</Label></g>)}<circle cx="206" cy="136" r="6" fill={tone.echo} /><Cross x={234} y={136} size={5} tone={tone.fault} /><Arrow x1={234} y1={118} x2={208} y2={118} color={tone.fault} /><Mark x={244} y={118} anchor="start" color={tone.fault}>measured</Mark><Note x={206} y={188}>rounding moves it by half a step at most: 0.005 m</Note></>;
}

function OneRecord() {
  const rows = [[['east', 4, tone.echo], ['north', 4, tone.echo], ['height', 4, tone.echo], ['strength', 2.6, tone.echo]], [['echo order', 3.6, tone.sent], ['class', 2.4, tone.limit], ['scan angle', 3.8, tone.sent], ['time', 4.8, tone.sent]]];
  return <>{rows.map((cells, r) => { let x = 14; return cells.map(([name, size, color]) => { const w = size * 25; const at = x; x += w + 2; return <g key={name}><rect x={at} y={26 + 62 * r} width={w} height="40" fill={color} fillOpacity=".2" stroke={color} strokeWidth="1.8" /><Mark x={at + w / 2} y={51 + 62 * r}>{name}</Mark></g>; }); })}
    <Note x={200} y={150}>every point repeats the same row of fields</Note><Mark x={200} y={174}>“2 of 3” and “class 5”: second echo, tall plants</Mark></>;
}

function SqueezeNotRound() {
  const numbers = ['123456', '123461', '123459'];
  const stack = (x, values, color) => <><rect x={x} y="34" width="86" height="76" rx="4" fill={color} fillOpacity=".14" stroke={color} strokeWidth="1.8" />{values.map((v, k) => <Label key={k} x={x + 43} y={56 + 22 * k} size={13} mono>{v}</Label>)}</>;
  return <>{stack(14, numbers, tone.echo)}<Arrow x1={106} y1={72} x2={158} y2={72} /><rect x="166" y="54" width="62" height="36" rx="4" fill={tone.echo} fillOpacity=".5" stroke={tone.echo} strokeWidth="1.8" /><Mark x={197} y={40}>LAZ</Mark><Arrow x1={236} y1={72} x2={290} y2={72} />{stack(298, numbers, tone.echo)}<Note x={57} y={130}>LAS integers</Note><Note x={197} y={112}>smaller file</Note><Note x={341} y={130}>the same integers</Note><Note x={200} y={158}>packed like a zip file, with nothing rounded away</Note></>;
}

function TurnThenShift() {
  return <FigurePlot x={48} y={34} w={330} h={164} xDomain={[-24, 20]} yDomain={[-2, 26]} xTicks={[-20, -10, 0, 10, 20]} yTicks={[0, 10, 20]} xLabel="east (m)" yLabel="north (m)">{(px, py) => {
    const to = (a, b, color, dashed) => <Arrow x1={px(a[0])} y1={py(a[1])} x2={px(b[0])} y2={py(b[1])} color={color} dashed={dashed} />;
    return <>{to([2, 0], [0.2, 2], tone.echo)}{to([0, 2], [9.4, 21], tone.echo)}{to([2, 0], [11.7, 19], tone.fault, '6 4')}<path d={`M${px(12)} ${py(20)}L${px(-20)} ${py(12)}`} stroke={tone.fault} strokeWidth="2.2" strokeDasharray="6 4" /><Point x={px(2)} y={py(0)} r={5} color={c.ink} /><Point x={px(10)} y={py(22)} r={6} /><Point x={px(-20)} y={py(12)} r={6} color={tone.fault} kind="square" /><Mark x={px(9)} y={py(23.6)} anchor="end" color={tone.echo}>turn, then shift</Mark><Mark x={px(-22)} y={py(6)} anchor="start" color={tone.fault}>shift, then turn</Mark><Mark x={px(4)} y={py(0.4)} anchor="start">start (2, 0)</Mark></>;
  }}</FigurePlot>;
}

function FourByFour() {
  const m = [[0, '−1', 0, 10], [1, 0, 0, 20], [0, 0, 1, 3], [0, 0, 0, 1]];
  const color = (i, j) => i === 3 ? tone.frame : j === 3 ? tone.limit : tone.sent;
  const col = (x, values, name, tint) => <>{values.map((v, i) => <g key={i}><rect x={x} y={34 + 30 * i} width="38" height="28" fill={tint} fillOpacity=".18" stroke={tint} strokeWidth="1.4" /><Label x={x + 19} y={53 + 30 * i} size={13} mono>{v}</Label></g>)}<Mark x={x + 19} y={24}>{name}</Mark></>;
  return <>{m.map((row, i) => row.map((v, j) => <g key={i + '-' + j}><rect x={18 + 40 * j} y={34 + 30 * i} width="38" height="28" fill={color(i, j)} fillOpacity=".18" stroke={color(i, j)} strokeWidth="1.4" /><Label x={37 + 40 * j} y={53 + 30 * i} size={13} mono>{v}</Label></g>))}<Mark x={77} y={24} color={tone.sent}>turn</Mark><Mark x={157} y={24} color={tone.limit}>shift</Mark><Mark x={199} y={98}>×</Mark>{col(222, [2, 0, 1, 1], 'point', c.ink)}<Mark x={286} y={98}>=</Mark>{col(312, [10, 22, 4, 1], 'result', tone.echo)}<Note x={200} y={178}>one table turns and shifts the point in one go</Note></>;
}

function ThreeHeights() {
  const wave = (y, a, p) => 'M' + samples(x => y + a * Math.sin(x / 60 + p), 8, 392, 48).map(([x, v]) => `${x} ${v.toFixed(1)}`).join('L');
  const ground = samples(x => 46 + 8 * Math.sin(x / 50) - 6 * Math.sin(x / 23), 8, 392, 48).map(([x, y]) => [x, y]);
  const top = 46 + 8 * Math.sin(150 / 50) - 6 * Math.sin(150 / 23);
  return <><Land points={ground} base={186} fill={0.08} /><path d={wave(154, 3, 0.6)} fill="none" stroke={tone.water} strokeWidth="2.6" /><path d="M8 127Q200 119 392 127" fill="none" stroke={tone.frame} strokeWidth="2.6" strokeDasharray="8 5" /><Span x1={150} y1={top} x2={150} y2={152} color={tone.water} /><Span x1={230} y1={48} x2={230} y2={122} color={tone.frame} /><Span x1={312} y1={125} x2={312} y2={150} color={tone.limit} /><Mark x={140} y={98} anchor="end" color={tone.water}>74 m above sea level</Mark><Mark x={240} y={88} anchor="start">56 m above the ellipsoid</Mark><Mark x={322} y={142} anchor="start" color={tone.limit}>−18 m</Mark><Mark x={14} y={174} anchor="start" color={tone.water}>geoid: close to mean sea level</Mark><Note x={14} y={117} anchor="start">ellipsoid</Note><Note x={330} y={30}>ground</Note></>;
}

function QuadTree() {
  const xs = spread(70, 5), ys = spread(70, 11);
  const pts = xs.map((v, k) => k % 5 < 3 ? [110 * v, 60 + 100 * ys[k]] : [200 * v, 160 * ys[k]]);
  const query = [104, 74, 24];
  const leaves = [];
  const split = (x, y, w, h, depth, members) => {
    if (members.length <= 6 || depth === 4) { leaves.push({ x, y, w, h, members }); return; }
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const left = x + i * w / 2, up = y + j * h / 2;
      split(left, up, w / 2, h / 2, depth + 1, members.filter(([a, b]) => a >= left && a < left + w / 2 && b >= up && b < up + h / 2));
    }
  };
  split(0, 0, 200, 160, 0, pts);
  const near = leaf => Math.hypot(query[0] - Math.max(leaf.x, Math.min(query[0], leaf.x + leaf.w)), query[1] - Math.max(leaf.y, Math.min(query[1], leaf.y + leaf.h))) <= query[2];
  const opened = leaves.filter(near);
  const checked = opened.reduce((sum, leaf) => sum + leaf.members.length, 0);
  return <><g transform="translate(20 20)">{leaves.map((l, k) => <rect key={k} x={l.x} y={l.y} width={l.w} height={l.h} fill={near(l) ? tone.sent : 'none'} fillOpacity=".25" stroke={tone.frame} strokeWidth="1.3" />)}<Dots points={pts} r={2.4} /><circle cx={query[0]} cy={query[1]} r={query[2]} fill="none" stroke={c.ink} strokeWidth="2.2" /></g>
    <Mark x={236} y={54} anchor="start">circle: the search</Mark><Mark x={236} y={86} anchor="start" color={tone.sent}>filled boxes: opened</Mark><Mark x={236} y={118} anchor="start">empty boxes: skipped</Mark><Mark x={236} y={150} anchor="start">{`${checked} of ${pts.length} points tested`}</Mark><Note x={200} y={204}>crowded areas are cut into smaller boxes</Note></>;
}

function PulsesAndPoints() {
  const xs = [70, 130, 190, 250];
  return <><Land points={[[30, 146], [290, 146]]} base={158} />{xs.map((x, k) => <Line key={x} d={`M${x} 18V${146}`} color={tone.sent} width={2} />)}<Tree x={130} y={146} h={64} /><Tree x={250} y={146} h={56} />{xs.map(x => <Point key={x} x={x} y={143} r={5} kind="triangle" color={tone.ground} />)}<Point x={130} y={84} r={5} color={tone.plants} /><Point x={250} y={92} r={5} color={tone.plants} /><Span x1={72} y1={172} x2={128} y2={172} /><Mark x={100} y={192}>0.5 m</Mark><Mark x={302} y={52} anchor="start" color={tone.sent}>4 pulses</Mark><Mark x={302} y={94} anchor="start" color={tone.plants}>2 leaf echoes</Mark><Mark x={302} y={128} anchor="start" color={tone.ground}>4 ground</Mark><Mark x={302} y={145} anchor="start" color={tone.ground}>echoes</Mark><Note x={270} y={192}>4 pulses give 6 points</Note></>;
}

function NearestOrRadius() {
  const cloud = (n, seed) => spread(n, seed).map((v, k) => [150 * v, 108 * spread(n, seed + 7)[k]]);
  const panel = (x, points, name) => {
    const ds = points.map(([a, b]) => Math.hypot(a - 75, b - 54)).sort((a, b) => a - b);
    const inside = ds.filter(d => d <= 26).length;
    return <g key={name} transform={`translate(${x} 34)`}><rect width="150" height="108" fill="none" stroke={tone.frame} strokeWidth="1.4" /><Dots points={points} r={2.6} /><circle cx="75" cy="54" r={ds[3] + 2} fill="none" stroke={tone.sent} strokeWidth="2.4" /><circle cx="75" cy="54" r="26" fill="none" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Cross x={75} y={54} size={4} tone={c.ink} /><Mark x={75} y={-10}>{name}</Mark><Mark x={75} y={128} color={tone.limit}>{`dashed circle: ${inside}`}</Mark></g>;
  };
  return <>{panel(30, cloud(90, 2), 'dense wall')}{panel(220, cloud(13, 5), 'sparse bank')}<Mark x={200} y={186} color={tone.sent}>solid circle: just wide enough for 4 points</Mark><Note x={200} y={206}>dashed circle: the same size in both places</Note></>;
}

function BirdAndWire() {
  const wall = spread(60, 4).map((v, k) => [30 + 120 * v, 72 + 72 * spread(60, 9)[k]]);
  return <><rect x="26" y="68" width="128" height="82" fill={tone.frame} fillOpacity=".12" stroke={tone.frame} strokeWidth="1.4" /><Dots points={wall} r={2.4} /><Land points={[[8, 152], [392, 152]]} base={164} /><Dots points={[[112, 34]]} color={tone.fault} r={5} /><Mark x={124} y={38} anchor="start" color={tone.fault}>bird</Mark><Line d="M220 152V44M380 152V44" width={4} /><path d="M220 48Q300 84 380 48" fill="none" stroke={tone.frame} strokeWidth="1.4" /><Dots points={[[246, 58], [282, 65], [322, 65], [352, 58]]} r={4} /><Mark x={300} y={94}>power line</Mark><Mark x={300} y={112}>few points, but real</Mark><Note x={90} y={184}>dense wall</Note><Note x={290} y={184}>being alone is only a hint</Note></>;
}

function OnePerCell() {
  const points = spread(110, 6).map((v, k) => ({ x: 5 * v, z: 1.3 + 0.5 * Math.sin(v * 5) + 0.7 * (spread(110, 13)[k] - 0.5) }));
  const kept = voxelDownsample(points, 0.5);
  const at = (x, p) => [x + 32 * p.x, 26 + 38 * (3 - p.z)];
  return <><Grid x={16} y={26} cols={10} rows={6} size={16} h={19} width={0.8} /><Dots points={points.map(p => at(16, p))} r={2.2} /><Arrow x1={184} y1={84} x2={216} y2={84} /><Grid x={224} y={26} cols={10} rows={6} size={16} h={19} width={0.8} /><Dots points={kept.map(p => at(224, p))} r={3.6} /><Mark x={96} y={164}>{`${points.length} points`}</Mark><Mark x={304} y={164}>{`${kept.length} points`}</Mark><Note x={200} y={188}>one average point for every box that holds any</Note></>;
}

function ScaleChangesShape() {
  const step = [...Array.from({ length: 12 }, (_, k) => [40 + 11 * k, 126]), ...Array.from({ length: 6 }, (_, k) => [172, 126 - 11 * k]), ...Array.from({ length: 11 }, (_, k) => [172 + 11 * k, 60])];
  return <><Dots points={step} r={3} /><circle cx="128" cy="126" r="21" fill={tone.sent} fillOpacity=".15" stroke={tone.sent} strokeWidth="2.4" /><circle cx="128" cy="126" r="72" fill="none" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Dots points={[[128, 126]]} r={5} color={c.ink} /><Mark x={212} y={108} anchor="start" color={tone.sent}>small circle: a flat strip</Mark><Mark x={212} y={132} anchor="start" color={tone.limit}>dashed circle: a step</Mark><Note x={300} y={178}>the same point, two answers</Note></>;
}

function TwoFilters() {
  return <><Mark x={104} y={20}>average distance</Mark><Arrow x1={14} y1={92} x2={196} y2={92} color={tone.frame} /><path d="M20 92C50 92 56 44 80 44S110 92 140 92Z" fill={tone.echo} fillOpacity=".25" stroke={tone.echo} strokeWidth="2" /><path d="M140 34V100" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Dots points={[[158, 92]]} r={5} color={tone.fault} /><Mark x={80} y={114}>0.20 m</Mark><Mark x={148} y={114}>0.30 m</Mark><Mark x={168} y={76} color={tone.fault}>0.33</Mark><Mark x={104} y={148} color={tone.fault}>past the cutoff: flag</Mark>
    <path d="M206 12V158" stroke={c.grid} strokeWidth="1.6" /><Mark x={304} y={20}>neighbours within 0.50 m</Mark><circle cx="304" cy="76" r="42" fill={tone.sent} fillOpacity=".12" stroke={tone.sent} strokeWidth="2.2" /><Dots points={[[278, 78], [292, 82], [320, 72], [334, 70], [366, 66], [380, 65]]} r={4} /><Dots points={[[304, 76]]} r={5} color={tone.fault} /><Mark x={304} y={148}>4 found, 3 needed: keep</Mark><Note x={200} y={180}>one ledge point, two filters, two answers</Note></>;
}

function CentroidBetween() {
  return <><rect x="60" y="24" width="150" height="124" fill="none" stroke={tone.frame} strokeWidth="1.8" strokeDasharray="6 4" /><Line d="M20 134H150" width={5} /><Line d="M120 44H250" width={5} /><Dots points={[[104, 134], [166, 44]]} r={6} /><Dots points={[[135, 89]]} r={6} open color={tone.fault} /><Guide d="M104 134L166 44" /><Mark x={264} y={49} anchor="start">0.20 m panel</Mark><Mark x={264} y={94} anchor="start" color={tone.fault}>0.10 m average:</Mark><Mark x={264} y={111} anchor="start" color={tone.fault}>nothing is there</Mark><Mark x={264} y={139} anchor="start">0 m panel</Mark><Guide d="M144 89H256" color={tone.fault} /><Note x={135} y={172}>one box, two real panels</Note></>;
}

function FlagNotDelete() {
  return <>{[14, 150, 286].map((x, k) => <g key={x}><rect x={x} y="34" width="100" height="86" fill={c.plot} stroke={tone.frame} strokeWidth="1.8" /><Mark x={x + 50} y={24}>{['raw file', 'flagged copy', 'reviewed'][k]}</Mark><Dots points={[0, 1, 2, 3, 4, 5, 6].map(i => [x + 14 + 12 * i, 102])} r={3} /><Dots points={[[x + 30, 58]]} r={4} color={k ? tone.fault : tone.echo} open={k > 0} /><Dots points={[0, 1, 2].map(i => [x + 58 + 14 * i, 66 + (i % 2) * 3])} r={4} color={k === 1 ? tone.fault : tone.echo} open={k === 1} /></g>)}<Arrow x1={120} y1={76} x2={144} y2={76} /><Arrow x1={256} y1={76} x2={280} y2={76} /><Note x={64} y={142}>never changed</Note><Note x={200} y={142}>hollow: suspect</Note><Note x={336} y={142}>wire put back</Note><Note x={200} y={168}>flags can be undone, deleted points cannot</Note></>;
}

const strip = spread(44, 3).map((v, k) => { const along = (v - 0.5) * 6, across = (spread(44, 17)[k] - 0.5) * 1.5; return [along * Math.cos(0.5) - across * Math.sin(0.5), along * Math.sin(0.5) + across * Math.cos(0.5)]; });

function LongAndShortAxis() {
  const s = spreadAxes(strip);
  const [ox, oy, k] = [150, 98, 32];
  const at = (length, angle) => [ox + k * length * Math.cos(angle), oy - k * length * Math.sin(angle)];
  const [lx, ly] = at(2 * s.long, s.angle), [sx, sy] = at(2 * s.short, s.angle + Math.PI / 2);
  return <><ellipse cx={ox} cy={oy} rx={2 * k * s.long} ry={2 * k * s.short} transform={`rotate(${-s.angle / radians} ${ox} ${oy})`} fill={tone.echo} fillOpacity=".1" stroke={tone.echo} strokeWidth="1.6" /><Dots points={strip.map(([x, y]) => [ox + k * (x - s.mx), oy - k * (y - s.my)])} r={2.6} /><Arrow x1={ox} y1={oy} x2={lx} y2={ly} color={tone.limit} width={3} /><Arrow x1={ox} y1={oy} x2={sx} y2={sy} color={tone.sent} width={3} /><Mark x={274} y={46} anchor="start" color={tone.limit}>most spread</Mark><Mark x={116} y={38} anchor="end" color={tone.sent}>least spread</Mark><Mark x={274} y={112} anchor="start">{`${(s.long ** 2).toFixed(2)} m² along`}</Mark><Mark x={274} y={132} anchor="start">{`${(s.short ** 2).toFixed(2)} m² across`}</Mark><Note x={200} y={194}>the arrows turn with the patch of points</Note></>;
}

function CentreFirst() {
  const points = [[-2, -0.2], [-1, 0.1], [0, 0.2], [1, -0.1], [2, 0]];
  const panel = (x, y, ox, oy, name) => <><Arrow x1={ox} y1={oy} x2={x + 160} y2={oy} color={tone.frame} /><Arrow x1={ox} y1={oy} x2={ox} y2={36} color={tone.frame} /><Dots points={points.map(([a, b]) => [x + 90 + 28 * a, y - 28 * b])} r={4} /><Cross x={x + 90} y={y} size={5} tone={c.ink} /><Mark x={x + 90} y={170}>{name}</Mark></>;
  return <>{panel(10, 62, 20, 144, 'as measured')}<Guide d="M20 144L96 68" /><Mark x={74} y={114} anchor="start">to the average</Mark><Arrow x1={184} y1={96} x2={214} y2={96} />{panel(216, 96, 306, 96, 'average taken away')}<Line d="M226 96H306M306 96V140" width={2} /><Note x={200} y={194}>only the spread about the middle is left</Note></>;
}

function AnyTiltFits() {
  const line = [0, 1, 2, 3, 4, 5].map(k => [56 + 20 * k, 118 - 10 * k]);
  const sheet = (dx, dy, color) => <path d={`M${40 + dx} ${126 + dy}L${172 + dx} ${60 + dy}L${172 - dx} ${60 - dy}L${40 - dx} ${126 - dy}Z`} fill={color} fillOpacity=".16" stroke={color} strokeWidth="1.8" />;
  return <>{sheet(28, 26, tone.sent)}{sheet(-6, 42, tone.limit)}<Dots points={line} r={4.4} /><Note x={106} y={182}>points in a line</Note><Mark x={106} y={20} color={tone.fault}>two sheets, both fit</Mark><path d="M250 126L316 150L388 110L322 86Z" fill={tone.echo} fillOpacity=".14" stroke={tone.echo} strokeWidth="1.8" /><Dots points={[[276, 124], [318, 138], [358, 112], [322, 98], [318, 118]]} r={4.4} /><Arrow x1={319} y1={118} x2={312} y2={48} color={tone.sent} width={2.8} /><Note x={319} y={182}>points spread both ways</Note><Mark x={319} y={20}>one sheet fits</Mark></>;
}

const bank = x => x < 90 ? 128 : x < 150 ? 128 - (x - 90) * 1.1 : 62;

function BankNormals() {
  const at = [[34, 0], [66, 0], [106, 1], [122, 1], [138, 1], [176, 0], [210, 0], [244, 0]];
  const noise = spread(48, 8);
  const tilt = Math.atan(1.1);
  return <><Land points={[[10, 128], [90, 128], [150, 62], [276, 62]]} base={152} fill={0.12} width={1.4} /><Dots points={noise.map((v, k) => [14 + 5.5 * k, bank(14 + 5.5 * k) + 5 * (v - 0.5)])} r={2.4} />{at.map(([x, slope]) => <Arrow key={x} x1={x} y1={bank(x)} x2={x - (slope ? 34 * Math.sin(tilt) : 0)} y2={bank(x) - 34 * (slope ? Math.cos(tilt) : 1)} color={tone.sent} width={2.4} />)}<Mark x={292} y={44} anchor="start" color={tone.sent}>arrow: the</Mark><Mark x={292} y={61} anchor="start" color={tone.sent}>normal, square</Mark><Mark x={292} y={78} anchor="start" color={tone.sent}>to the surface</Mark><Note x={196} y={176}>across the surface the points spread least</Note></>;
}

function ThreeShapes() {
  const shapes = [['line', [1, 0.03, 0.02]], ['sheet', [1, 0.8, 0.03]], ['clump', [1, 0.9, 0.8]]];
  const draw = [
    Array.from({ length: 12 }, (_, k) => [9 + 7 * k, 58 - 4 * k]),
    Array.from({ length: 20 }, (_, k) => [12 + 15 * (k % 5) + 6 * Math.floor(k / 5), 26 + 9 * Math.floor(k / 5) + 3 * (k % 5)]),
    spread(26, 2).map((v, k) => { const a = 6.28 * v, r = 26 * Math.sqrt(spread(26, 9)[k]); return [48 + r * Math.cos(a), 38 + r * Math.sin(a)]; }),
  ];
  return <>{shapes.map(([name, values], k) => <g key={name} transform={`translate(${20 + 128 * k} 24)`}><Mark x={48} y={-6}>{name}</Mark><Dots points={draw[k]} r={2.8} />{values.map((v, j) => <rect key={j} x={14 + 25 * j} y={146 - 62 * v} width="18" height={62 * v} fill={[tone.limit, tone.echo, tone.sent][j]} fillOpacity=".4" stroke={[tone.limit, tone.echo, tone.sent][j]} strokeWidth="1.6" />)}<path d="M8 146H90" stroke={tone.frame} strokeWidth="1.6" />{['λ₁', 'λ₂', 'λ₃'].map((t, j) => <Mark key={t} x={23 + 25 * j} y={164}>{t}</Mark>)}</g>)}<Note x={200} y={210}>bars: spread in the three directions, longest first</Note></>;
}

function NeighbourhoodSize() {
  const rough = spread(30, 12).map((v, k) => [6 + 3.4 * k, 104 + 13 * (v - 0.5)]);
  const cases = [['too small', 11, 34, 0], ['about right', 26, 0, 0], ['too wide', 50, -38, 1]];
  return <>{cases.map(([name, r, lean, bad], k) => <g key={name} transform={`translate(${14 + 130 * k} 0)`}><Mark x={56} y={22} color={k === 1 ? c.ink : tone.fault}>{name}</Mark><Dots points={[...rough.slice(0, k === 2 ? 17 : 30), ...(k === 2 ? Array.from({ length: 13 }, (_, j) => [64, 100 - 5 * j]) : [])]} r={2.4} /><circle cx="50" cy="104" r={r} fill={tone.limit} fillOpacity=".12" stroke={tone.limit} strokeWidth="2.2" /><Arrow x1={50} y1={104} x2={50 + 46 * Math.sin(lean * radians)} y2={104 - 46 * Math.cos(lean * radians)} color={k === 1 ? tone.sent : tone.fault} width={2.8} /></g>)}<Note x={64} y={176}>follows noise</Note><Note x={200} y={176}>true direction</Note><Note x={330} y={176}>mixes two faces</Note></>;
}

function TwoTries() {
  const on = spread(22, 4).map((v, k) => [8 + 6.6 * k, 92 - 1.9 * k + 5 * (v - 0.5)]);
  const off = spread(14, 21).map((v, k) => [8 + 144 * v, 20 + 92 * spread(14, 5)[k]]);
  const all = [...on, ...off];
  const attempt = (x, a, b, name) => {
    const slope = (b[1] - a[1]) / (b[0] - a[0]);
    const y = u => a[1] + slope * (u - a[0]);
    const hit = all.filter(p => Math.abs(p[1] - y(p[0])) / Math.hypot(1, slope) <= 6);
    const reach = 6 * Math.hypot(1, slope);
    return <g transform={`translate(${x} 30)`}><path d={`M2 ${y(2) - reach}L156 ${y(156) - reach}V${y(156) + reach}L2 ${y(2) + reach}Z`} fill={tone.sent} fillOpacity=".18" /><path d={`M2 ${y(2)}L156 ${y(156)}`} stroke={tone.sent} strokeWidth="2" /><Dots points={all.filter(p => !hit.includes(p))} r={3} open color={tone.frame} /><Dots points={hit} r={3.2} />{[a, b].map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r="7" fill="none" stroke={c.ink} strokeWidth="2" />)}<Mark x={79} y={-12}>{name}</Mark><Mark x={79} y={140}>{`${hit.length} of ${all.length} agree`}</Mark></g>;
  };
  return <>{attempt(20, off[1], on[6], 'try 1')}{attempt(222, on[2], on[19], 'try 2')}<Note x={200} y={196}>rings: the sample drawn, band: close enough</Note></>;
}

function OneLinkTooMany() {
  const blob = (x, y, seed) => spread(18, seed).map((v, k) => { const a = 6.28 * v, r = 30 * Math.sqrt(spread(18, seed + 5)[k]); return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
  return <><Dots points={blob(74, 80, 3)} r={3.4} /><Dots points={blob(316, 80, 8)} r={3.4} /><Dots points={[[132, 82], [164, 78], [196, 81], [228, 79], [260, 82]]} r={4} color={tone.fault} /><Line d="M104 81L132 82L164 78L196 81L228 79L260 82L286 80" color={tone.fault} width={1.8} dash="4 3" /><path d="M60 38C120 20 270 20 330 38S370 130 316 126S120 126 74 126S20 50 60 38Z" fill="none" stroke={tone.limit} strokeWidth="2" strokeDasharray="7 5" /><Mark x={74} y={150}>shed</Mark><Mark x={316} y={150}>parked truck</Mark><Mark x={196} y={62} color={tone.fault}>cable between them</Mark><Note x={196} y={176}>short links join two things into one group</Note></>;
}

function SamePlaneTwoNames() {
  return <><Land points={[[8, 142], [392, 142]]} base={160} /><path d="M54 142V88H156V142" fill={tone.frame} fillOpacity=".12" stroke={tone.frame} strokeWidth="1.8" /><Dots points={[0, 1, 2, 3, 4, 5, 6, 7].map(k => [58 + 13.4 * k, 84])} r={4} /><rect x="240" y="136" width="112" height="8" fill={tone.frame} fillOpacity=".5" /><Dots points={[0, 1, 2, 3, 4, 5, 6, 7].map(k => [246 + 14 * k, 132])} r={4} /><Span x1={178} y1={84} x2={178} y2={140} /><Mark x={186} y={116} anchor="start">3 m</Mark><Mark x={105} y={62}>flat, 3 m up: roof</Mark><Mark x={296} y={112}>flat, on the ground: pad</Mark><Note x={200} y={184}>the shape is the same, the height tells them apart</Note></>;
}

function SharedCorner() {
  return <><Line d="M96 36H304V128" width={6} /><Tripod x={76} y={146} s={0.9} /><Tripod x={236} y={160} s={0.9} /><path d="M76 115L304 36M76 115L96 36" stroke={tone.sent} strokeWidth="1.6" /><path d="M236 129L200 36M236 129L304 128" stroke={tone.limit} strokeWidth="1.6" strokeDasharray="5 4" /><Dots points={Array.from({ length: 14 }, (_, k) => [100 + 15.6 * k, 42])} r={3.4} color={tone.sent} /><Dots points={[...Array.from({ length: 7 }, (_, k) => [204 + 14 * k, 52]), ...[66, 80, 94, 108, 122].map(y => [296, y])]} r={3.4} color={tone.limit} open /><circle cx="302" cy="42" r="15" fill="none" stroke={c.ink} strokeWidth="2.2" /><Mark x={326} y={36} anchor="start">shared</Mark><Mark x={326} y={53} anchor="start">corner</Mark><Mark x={76} y={166}>scan 1</Mark><Mark x={236} y={180}>scan 2</Mark></>;
}

function SlideAlong() {
  return <><Mark x={98} y={20}>straight wall</Mark><Line d="M16 70H184" width={5} /><Dots points={[0, 1, 2, 3, 4, 5, 6].map(k => [36 + 18 * k, 82])} open r={4} color={tone.limit} /><Span x1={50} y1={106} x2={140} y2={106} color={tone.fault} /><Mark x={98} y={130} color={tone.fault}>free to slide</Mark><Mark x={304} y={20}>corner</Mark><Line d="M230 70H372V136" width={5} /><Dots points={[...[0, 1, 2, 3, 4, 5, 6].map(k => [240 + 18 * k, 82]), [360, 96], [360, 112], [360, 128]]} open r={4} color={tone.limit} /><Tick x={300} y={116} size={9} tone={tone.ground} /><Mark x={296} y={146} color={tone.ground}>held both ways</Mark><Note x={200} y={178}>hollow points: the scan being moved</Note></>;
}

function DriftAndLoop() {
  const d = loopDrift({ headingBiasDeg: 0.3, scaleErrorPct: 1, closeLoop: false });
  const at = ([x, y]) => `${60 + 3.1 * x} ${150 - 3.1 * y}`;
  const end = at(d.estimate.at(-1)).split(' ').map(Number);
  return <><path d={'M' + d.truth.map(at).join('L')} fill="none" stroke={tone.ground} strokeWidth="2.6" /><path d={'M' + d.estimate.map(at).join('L')} fill="none" stroke={tone.fault} strokeWidth="2.4" strokeDasharray="7 4" /><circle cx="60" cy="150" r="6" fill={tone.ground} /><circle cx={end[0]} cy={end[1]} r="6" fill={c.plot} stroke={tone.fault} strokeWidth="2.4" /><Line d={`M60 150L${end[0]} ${end[1]}`} color={c.ink} width={2.4} /><Mark x={220} y={50} anchor="start" color={tone.ground}>solid: true route</Mark><Mark x={220} y={74} anchor="start" color={tone.fault}>dashed: worked out</Mark><Mark x={220} y={98} anchor="start" color={tone.fault}>scan by scan</Mark><Mark x={220} y={130} anchor="start">{`gap at the end: ${d.gap.toFixed(1)} m`}</Mark><Note x={200} y={194}>the cart knows it is back where it started</Note></>;
}

const icpStart = icpProblem('corner', 12, 1.2);
const icpSteps = runIcp({ ...icpStart, method: 'plane' });

function ThreeSteps() {
  const last = icpSteps.length - 1;
  const frames = [0, 2, last];
  const size = 12.2;
  return <>{frames.map((step, k) => { const s = icpSteps[step]; const at = ([x, y]) => [16 + 130 * k + size * (x + 0.6), 128 - size * (y + 0.4)];
    return <g key={step}>{s.pairs.map((p, i) => <path key={i} d={`M${at(p.point).join(' ')}L${at(icpStart.target[p.index]).join(' ')}`} stroke={tone.fault} strokeWidth="1.4" />)}<Dots points={icpStart.target.map(at)} r={2.6} color={tone.ground} /><Dots points={applyPose(icpStart.source, s.pose).map(at)} r={2.6} color={tone.echo} open /><Mark x={70 + 130 * k} y={20}>{step ? `after ${step} rounds` : 'start'}</Mark><Mark x={70 + 130 * k} y={164}>{`${s.planeRmse.toFixed(2)} m`}</Mark></g>; })}<Note x={200} y={188}>filled: fixed scan, hollow: moving scan</Note><Note x={200} y={206}>lines join each point to its nearest neighbour</Note></>;
}

function CentreTurnShift() {
  const source = [[0, 0], [2, 0], [0, 2]], target = [[3, -1], [3, 1], [1, -1]];
  const k = 26;
  const tri = (pts, ox, oy, color, dash) => <><path d={'M' + pts.map(([x, y]) => `${ox + k * x} ${oy - k * y}`).join('L') + 'Z'} fill={color} fillOpacity=".12" stroke={color} strokeWidth="2.2" strokeDasharray={dash} /><circle cx={ox + k * pts[0][0]} cy={oy - k * pts[0][1]} r="5" fill={color} /></>;
  const mid = pts => [0, 1].map(i => pts.reduce((s, p) => s + p[i], 0) / 3);
  const less = pts => { const m = mid(pts); return pts.map(([x, y]) => [x - m[0], y - m[1]]); };
  const turned = less(source).map(([x, y]) => [-y, x]);
  return <><Mark x={70} y={20}>1 two shapes</Mark>{tri(source, 22, 82, tone.echo)}{tri(target, 26, 118, tone.ground, '6 3')}<Mark x={206} y={20}>2 centre both</Mark>{tri(less(source), 206, 88, tone.echo)}{tri(less(target), 206, 88, tone.ground, '6 3')}<Cross x={206} y={88} size={4} tone={c.ink} /><Mark x={336} y={20}>3 turn 90°</Mark>{tri(turned, 336, 88, tone.echo)}{tri(less(target), 336, 88, tone.ground, '6 3')}<Cross x={336} y={88} size={4} tone={c.ink} /><Note x={336} y={150}>now they match</Note><Note x={200} y={178}>solid: moving, dashed: fixed, dot: matching corner</Note></>;
}

function GapAndPlaneGap() {
  return <><Line d="M20 132H270" color={tone.ground} width={4} /><Dots points={[40, 110, 180, 250].map(x => [x, 132])} color={tone.ground} r={5} /><Dots points={[[68, 62]]} open r={6} /><Line d="M72 67L107 126" color={tone.fault} width={2.4} /><Guide d="M116 62H74" /><Arrow x1={110} y1={128} x2={110} y2={64} color={tone.sent} width={2.6} /><Mark x={56} y={102} anchor="end" color={tone.fault}>pair gap</Mark><Mark x={120} y={84} anchor="start" color={tone.sent}>part across the wall</Mark><Mark x={68} y={44}>moving point</Mark><Span x1={70} y1={154} x2={108} y2={154} /><Mark x={118} y={158} anchor="start">part along the wall</Mark><Note x={284} y={137} anchor="start">fixed wall</Note><Note x={200} y={188}>point-to-plane counts only the part across</Note></>;
}

function CorridorFree() {
  return <><Line d="M20 46H380M20 136H380" color={tone.ground} width={5} /><Dots points={Array.from({ length: 9 }, (_, k) => [70 + 30 * k, 58])} open r={4} /><Dots points={Array.from({ length: 9 }, (_, k) => [70 + 30 * k, 124])} open r={4} /><Span x1={130} y1={91} x2={270} y2={91} color={tone.fault} width={3} /><Mark x={200} y={82} color={tone.fault}>slides: little to stop it</Mark><Span x1={344} y1={62} x2={344} y2={120} color={tone.ground} width={3} /><Mark x={336} y={108} anchor="end" color={tone.ground}>held by both walls</Mark><Note x={200} y={28}>corridor from above</Note><Note x={200} y={166}>a door edge or an end wall would stop the slide</Note></>;
}

function WrongValley() {
  const doors = [2, 5, 8, 11, 14, 17];
  const gap = shift => { const moved = doors.slice(1, 5).map(x => x + shift); return moved.reduce((s, x) => s + Math.min(...doors.map(d => Math.abs(d - x))), 0) / 4 + 0.09 * Math.abs(shift); };
  return <FigurePlot x={50} y={34} w={330} h={118} xDomain={[-4.4, 4.4]} yDomain={[0, 2.5]} xTicks={[-3, 0, 3]} yTicks={[0, 1, 2]} xLabel="shift along the wall (m)" yLabel="average gap to the nearest door edge (m)">{(px, py) => <><Curve points={samples(gap, -4.4, 4.4, 176)} px={px} py={py} tone={tone.echo} /><circle cx={px(0)} cy={py(gap(0))} r="6" fill={tone.ground} /><circle cx={px(3)} cy={py(gap(3))} r="6" fill={c.plot} stroke={tone.fault} strokeWidth="2.4" /><Arrow x1={px(2.1)} y1={py(2.05)} x2={px(2.8)} y2={py(0.62)} color={tone.fault} /><Mark x={px(2.1)} y={py(2.18)} color={tone.fault}>starts here, ends one door off</Mark><Mark x={px(-0.2)} y={py(0.28)} anchor="end" color={tone.ground}>true</Mark></>}</FigurePlot>;
}

function HeldBackTarget() {
  return <>{[['fit A', 28, 0.04, 0.07, 90], ['fit B', 220, 0.02, 0.95, 30]].map(([name, x, gap, check, used]) => <g key={name}><Mark x={x + 76} y={20}>{name}</Mark><path d={`M${x} 136H${x + 152}`} stroke={tone.frame} strokeWidth="1.8" /><Bar x={x + 38} base={136} w={44} h={96 * gap} color={tone.echo} text={`${gap.toFixed(2)} m`} /><Bar x={x + 112} base={136} w={44} h={96 * check} color={name === 'fit B' ? tone.fault : tone.ground} text={`${check.toFixed(2)} m`} /><Note x={x + 38} y={155}>pair gap</Note><Note x={x + 112} y={155}>spare target</Note><Mark x={x + 76} y={178}>{`${used}% of points used`}</Mark></g>)}<Note x={200} y={202}>fit B has the smaller gap and the worse map</Note></>;
}

function LoopClosed() {
  const drift = { headingBiasDeg: 0.3, scaleErrorPct: 1 };
  const at = x0 => ([x, y]) => `${x0 + 2.2 * x} ${132 - 2.2 * y}`;
  const panel = (x, d, name, color) => <g key={name}><path d={'M' + d.truth.map(at(x)).join('L')} fill="none" stroke={tone.ground} strokeWidth="2.4" /><path d={'M' + d.estimate.map(at(x)).join('L')} fill="none" stroke={color} strokeWidth="2.4" strokeDasharray="7 4" /><circle cx={x} cy="132" r="5" fill={tone.ground} /><Mark x={x + 44} y={20}>{name}</Mark><Label x={x + 44} y={164} size={14} mono>{`${d.maxError.toFixed(1)} m`}</Label></g>;
  return <>{panel(22, loopDrift({ ...drift, closeLoop: false }), 'before', tone.fault)}{panel(156, loopDrift({ ...drift, closeLoop: true }), 'gap shared', tone.echo)}{panel(290, loopDrift({ ...drift, closeLoop: true, shareTurn: true }), 'and turn', tone.echo)}<Note x={200} y={184}>worst error along the route</Note><Note x={200} y={204}>solid: true route, dashed: worked-out route</Note></>;
}

function EdgesAndPlanes() {
  return <><path d="M60 128V40H214V84H290V40H366V128" fill="none" stroke={tone.frame} strokeWidth="1.6" /><Dots points={[...[60, 78, 96, 112].map(y => [64, y]), ...[82, 104, 126, 148, 170, 192].map(x => [x, 44]), ...[234, 252, 270].map(x => [x, 88]), ...[310, 328, 346].map(x => [x, 44]), ...[62, 80, 98, 116].map(y => [362, y])]} r={3.4} /><g>{[[64, 44], [214, 44], [214, 84], [290, 84], [290, 44], [362, 44]].map(([x, y], k) => <Point key={k} x={x} y={y} r={6} kind="diamond" color={tone.limit} />)}</g><Tripod x={190} y={152} s={0.8} /><Mark x={136} y={74}>flat stretches</Mark><Mark x={322} y={76} color={tone.limit}>corners</Mark><Note x={200} y={176}>corners fix the sideways slide, flats fix the turn</Note></>;
}

function BentWall() {
  const xs = Array.from({ length: 12 }, (_, k) => k);
  return <><Mark x={100} y={20}>one pose for all</Mark><Line d="M20 60H184" width={5} /><Dots points={xs.map(k => [26 + 14 * k, 70 + 0.42 * k * k])} color={tone.fault} r={4} /><Mark x={302} y={20}>a pose for each moment</Mark><Line d="M220 60H384" width={5} /><Dots points={xs.map(k => [226 + 14 * k, 72])} r={4} />{[0, 1, 2, 3].map(k => <g key={k}>{[34, 236].map(x => <rect key={x} x={x + 34 * k} y={134 - 9 * k} width="22" height="12" rx="3" fill={tone.frame} fillOpacity={0.15 + 0.2 * k} stroke={tone.frame} strokeWidth="1.4" />)}</g>)}<Note x={100} y={168}>wall looks bent</Note><Note x={302} y={168}>wall comes out straight</Note><Note x={200} y={190}>the cart moved while the scanner turned</Note></>;
}

export default {
  'what-a-point-cloud-holds': [204, RecordCard], 'same-numbers-two-places': [206, SameNumbersTwoPlaces], 'check-first': [172, CheckFirst],
  'point-records-and-las': [198, StoredInteger], 'one-record': [186, OneRecord], 'squeeze-not-round': [170, SqueezeNotRound],
  'frames-and-rigid-transforms': [248, TurnThenShift], 'four-by-four': [190, FourByFour], 'three-heights': [192, ThreeHeights],
  'density-spacing-and-indexing': [214, QuadTree], 'pulses-and-points': [202, PulsesAndPoints], 'nearest-or-radius': [216, NearestOrRadius],
  'why-clean-points': [194, BirdAndWire], 'one-per-cell': [198, OnePerCell], 'scale-changes-shape': [204, ScaleChangesShape],
  'downsampling-and-outlier-filters': [190, TwoFilters], 'centroid-between': [182, CentroidBetween], 'flag-not-delete': [178, FlagNotDelete],
  'covariance-and-principal-directions': [204, LongAndShortAxis], 'centre-first': [204, CentreFirst], 'any-tilt-fits': [192, AnyTiltFits],
  'normals-and-local-geometry': [186, BankNormals], 'three-shapes': [220, ThreeShapes], 'too-small-too-wide': [186, NeighbourhoodSize],
  'segmentation-and-classification': [206, TwoTries], 'bridge-by-one-point': [186, OneLinkTooMany], 'same-plane-two-names': [194, SamePlaneTwoNames],
  'aligning-overlapping-scans': [190, SharedCorner], 'slide-along': [188, SlideAlong], 'drift-and-loop': [204, DriftAndLoop],
  'icp-registration': [216, ThreeSteps], 'centre-turn-shift': [188, CentreTurnShift], 'gap-and-plane-gap': [198, GapAndPlaneGap],
  'when-icp-fails': [176, CorridorFree], 'wrong-valley': [200, WrongValley], 'held-back-target': [212, HeldBackTarget],
  'lidar-slam-and-loop-closure': [214, LoopClosed], 'edges-and-planes': [186, EdgesAndPlanes], 'bent-wall': [200, BentWall],
};
