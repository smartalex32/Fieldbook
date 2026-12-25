import React, { useState } from 'react';
import { Eye, ground, Pawn, Text, tone, Worker } from '../parts.jsx';
import { Bench, c, ChipToggle, ControlGroup, Drawing, Legend, PlotStage, Segmented, Slider, StagePair } from './bench.jsx';
import { cameraView, workersInView } from './views.js';
import { reedWork } from './bodies.js';

const place = ([x, y]) => `(${Math.round(x)}, ${Math.round(y)})`.replaceAll('-', '−');
const shades = [tone.good, tone.world, tone.view];

export function CameraLab() {
  const [view, setView] = useState('above');
  const [camera, setCamera] = useState(10);
  const [scale, setScale] = useState(20);
  const [depth, setDepth] = useState(true);
  const seen = cameraView({ view, camera, scale });
  const above = view === 'above';
  const order = above || depth ? [...seen].sort((a, b) => b.distance - a.distance) : seen;
  const chosen = seen[0];
  const hidden = chosen.pixel[0] < 0 || chosen.pixel[0] > 640 || chosen.pixel[1] < 0 || chosen.pixel[1] > 360;
  return <Bench
    result={hidden ? 'Worker 0 is outside the view. Its place in the world has not changed.'
      : above ? `Worker 0 appears at pixel ${place(chosen.pixel)}. All workers are drawn at the same size.`
        : depth ? 'The nearest worker is drawn largest. Where two overlap, the nearer one is shown.' : 'Without a check of the distance, worker 1 is drawn after worker 0. Where they overlap, it covers the nearer one.'}
    items={[['Worker 0 in the world', '(13, 10) m'], ['Worker 0 on the screen', place(chosen.pixel) + ' px'], ['One metre at each worker', seen.map(item => item.size.toFixed(0)).join(', ') + ' px'], ['Camera', `(${camera}, ${above ? 8 : 0}) m`]]}
    caption="The screen is 640 × 360 pixels, and pixels are counted from the upper left corner. For the view into the distance, the camera stands at the lower edge of the map, 2 m above the ground, and the chosen scale holds at a distance of 10 m.">
    <StagePair>
      <PlotStage formula="The world from above (m)" status="does not change">
        <Drawing height={width => Math.min(width, 420) * 0.72 + 30} maxWidth={420} label={`Map of the world. The camera is at ${camera} metres across. Three workers stand at (13, 10), (13.5, 13) and (6, 15) metres.`}>
          {width => {
            const s = (width - 48) / 20;
            const at = ([x, y]) => [34 + x * s, 10 + (20 - y) * s * 0.7];
            const half = 320 / scale;
            const far = above ? null : 20;
            const frame = above ? [[camera - half, 8 - 180 / scale], [camera + half, 8 - 180 / scale], [camera + half, 8 + 180 / scale], [camera - half, 8 + 180 / scale]]
              : [[camera, 0], [camera + 32 / scale * far, far], [camera - 32 / scale * far, far]];
            const id = 'engine-map-' + view;
            return <>
              <defs><clipPath id={id}><rect x={at([0, 0])[0]} y={at([0, 20])[1]} width={20 * s} height={14 * s} /></clipPath></defs>
              <rect x={at([0, 0])[0]} y={at([0, 20])[1]} width={20 * s} height={14 * s} fill={ground.land} fillOpacity=".35" stroke={c.axis} />
              {[0, 5, 10, 15, 20].map(v => <g key={v}><Text x={at([v, 0])[0]} y={at([0, 0])[1] + 18} tone={c.muted}>{v}</Text>{v > 0 && v < 20 && <Text x={28} y={at([0, v])[1] + 4.5} anchor="end" tone={c.muted}>{v}</Text>}</g>)}
              <g clipPath={`url(#${id})`}><polygon points={frame.map(p => at(p).map(value => value.toFixed(1)).join(',')).join(' ')} fill={tone.view} fillOpacity=".16" stroke={tone.view} strokeWidth="2" /></g>
              {above ? <path d={`M${at([camera, 8])[0] - 7} ${at([camera, 8])[1]}h14M${at([camera, 8])[0]} ${at([camera, 8])[1] - 7}v14`} stroke={tone.view} strokeWidth="2.4" /> : <Eye x={at([camera, 0])[0]} y={at([camera, 0])[1] - 19} deg={90} />}
              {workersInView.map((worker, index) => <Pawn key={index} x={at(worker)[0]} y={at(worker)[1]} id={index} r={9} tone={shades[index]} />)}
            </>;
          }}
        </Drawing>
      </PlotStage>
      <PlotStage formula="The picture (pixels)" status={above ? 'same scale everywhere' : 'far means small'} tone={hidden ? 'signal' : 'primary'}>
        <Drawing height={width => (Math.min(width, 420) - 16) * 0.5625 + 40} maxWidth={420} label={`The picture. Worker 0 appears at pixel ${place(chosen.pixel)}.`}>
          {width => {
            const s = (width - 16) / 640;
            const id = 'engine-screen-' + view;
            // Workers 0 and 1 stand about 3 m apart. A number needs that distance on the screen, and room to the edge.
            const apart = scale * s * 3;
            const numbered = ({ pixel }) => apart > 20 && pixel.every((value, axis) => value * s > 10 && value * s < (axis ? 360 : 640) * s - 10);
            const alone = item => seen.every(other => other === item || Math.abs(other.pixel[0] - item.pixel[0]) * s >= 15) && item.pixel[0] * s > 10 && item.pixel[0] * s < 640 * s - 10;
            return <>
              <defs><clipPath id={id}><rect x="8" y="8" width={640 * s} height={360 * s} rx="5" /></clipPath></defs>
              <rect x="8" y="8" width={640 * s} height={360 * s} rx="5" fill={above ? ground.land : ground.water} fillOpacity=".3" />
              <g clipPath={`url(#${id})`}>
                {!above && <rect x="8" y={8 + 180 * s} width={640 * s} height={180 * s} fill={ground.land} fillOpacity=".6" />}
                {order.map(item => above ? !numbered(item) ? <circle key={item.id} cx={8 + item.pixel[0] * s} cy={8 + item.pixel[1] * s} r={Math.min(9, apart * 0.45)} fill={c.plot} stroke={shades[item.id]} strokeWidth="2" /> : <Pawn key={item.id} x={8 + item.pixel[0] * s} y={8 + item.pixel[1] * s} id={item.id} r={9} tone={shades[item.id]} />
                  : <g key={item.id}><rect x={8 + (item.pixel[0] - item.size * 0.6) * s} y={8 + (item.pixel[1] - item.size * 1.9) * s} width={item.size * 1.2 * s} height={item.size * 1.9 * s} rx="4" fill={c.plot} stroke={shades[item.id]} strokeWidth="2" /><Worker x={8 + item.pixel[0] * s} ground={8 + item.pixel[1] * s} scale={item.size * s / 26} tone={shades[item.id]} /></g>)}
                {!above && order.filter(alone).map(item => <Text key={item.id} x={8 + item.pixel[0] * s} y={2 + (item.pixel[1] - item.size * 1.9) * s} weight={700} tone={shades[item.id]}>{item.id}</Text>)}
              </g>
              <rect x="8" y="8" width={640 * s} height={360 * s} rx="5" fill="none" stroke={tone.view} strokeWidth="2.6" />
              <Text x={8} y={360 * s + 28} anchor="start" tone={c.muted}>(0, 0) is at the top left</Text>
            </>;
          }}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Worker 0', shades[0]], ['Worker 1', shades[1]], ['Worker 2, and what the camera sees', shades[2]]]} />
    <ControlGroup title="Camera">
      <Segmented label="View" value={view} onChange={next => { setView(next); setScale(next === 'above' ? 20 : 40); }} options={[['above', 'From above'], ['depth', 'Into the distance']]} />
      <Slider name="Camera across (m)" value={camera} min={4} max={16} onChange={setCamera} />
      <Slider name="Scale (px per m)" value={scale} min={10} max={40} step={5} onChange={setScale} />
      {!above && <ChipToggle label="Keep the nearest at each pixel" checked={depth} onChange={setDepth} />}
    </ControlGroup>
  </Bench>;
}

export function VisibleLab() {
  const [camera, setCamera] = useState(12);
  const [group, setGroup] = useState(40);
  const [simple, setSimple] = useState(false);
  const work = reedWork({ camera, group, simple });
  const calls = count => `${count} draw ${count === 1 ? 'call' : 'calls'}`;
  return <Bench
    result={`The camera sees ${work.seen} of the 240 reeds. ${calls(work.calls)[0].toUpperCase() + calls(work.calls).slice(1)} ${work.calls === 1 ? 'draws' : 'draw'} ${work.submitted} reeds${work.submitted > work.seen ? `, so ${work.submitted - work.seen} ${work.submitted - work.seen === 1 ? 'is' : 'are'} drawn for nothing` : ', and none is wasted'}.`}
    items={[['Reeds in view', work.seen], ['Reeds drawn', work.submitted], ['Draw calls', work.calls], ['Corners to place', work.corners.toLocaleString('en-GB')]]}
    caption="A bed of 240 reeds is 24 m long and seen from above. A group is drawn completely if any part of it is in view. In this example a detailed reed has 60 corners. The middle shape has 20 and is used from 6 m, and the simplest has 6 and is used from 9 m, measured along the bed to the middle of the group.">
    <PlotStage formula="One call for each group that reaches into the view" status={calls(work.calls)} tone="primary">
      <Drawing height={190} maxWidth={720} label={`Reed bed with groups of ${group}. The camera is at ${camera} metres. ${work.submitted} reeds are drawn with ${calls(work.calls)}, and ${work.seen} are in view.`}>
        {width => {
          const x = value => 10 + value / 24 * (width - 20);
          const from = Math.max(0, camera - 9);
          const to = Math.min(24, camera + 9);
          const shade = level => [tone.good, tone.stock, tone.ask][simple ? level : 0];
          return <>
            <path d={`M${x(camera)} 158L${x(from)} 34H${x(to)}Z`} fill={tone.view} fillOpacity=".1" /><path d={`M${x(from)} 26v78M${x(to)} 26v78`} stroke={tone.view} strokeWidth="2" strokeDasharray="5 4" />
            <Text x={(x(from) + x(to)) / 2} y={20} tone={tone.view}>in view</Text>
            {group > 1 && work.groups.map((item, index) => <rect key={index} x={x(item.from) + 0.8} y="46" width={x(item.to) - x(item.from) - 1.6} height="46" rx="2" fill={item.drawn ? shade(item.level) : tone.rest} fillOpacity={item.drawn ? 0.22 : 0.05} stroke={item.drawn ? shade(item.level) : tone.rest} strokeWidth="1.6" strokeDasharray={item.drawn ? undefined : '3 3'} />)}
            {work.all.map((at, index) => { const item = work.groups[Math.floor(index / group)]; return <circle key={index} cx={x(at)} cy={56 + index * 7 % 5 * 6.5} r={width < 420 ? 1.3 : 2} fill={item.drawn ? shade(item.level) : tone.rest} fillOpacity={item.drawn ? 1 : 0.45} />; })}
            <Eye x={x(camera)} y={160} deg={90} />
            {[0, 6, 12, 18, 24].map(value => <Text key={value} x={x(value)} y={118} anchor={value === 0 ? 'start' : value === 24 ? 'end' : 'middle'} tone={c.muted}>{value} m</Text>)}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Drawn, detailed', tone.good, 'band'], ...simple ? [['Drawn, middle shape', tone.stock, 'band'], ['Drawn, simplest shape', tone.ask, 'band']] : [], ['Left out', tone.rest, 'dashed'], ['Camera and view', tone.view, 'dashed']]} />
    <ControlGroup title="Drawing">
      <Slider name="Camera along the bed (m)" value={camera} min={0} max={24} onChange={setCamera} />
      <Segmented label="Reeds in a group" value={group} onChange={setGroup} options={[[1, '1'], [10, '10'], [40, '40'], [240, '240']]} />
      <ChipToggle label="Simple shapes far away" checked={simple} onChange={setSimple} />
    </ControlGroup>
  </Bench>;
}
