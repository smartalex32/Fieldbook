import React, { useState } from 'react';
import { Text, tone } from '../parts.jsx';
import { Bench, c, ControlGroup, Cross, Drawing, Legend, PlotStage, Select, Slider } from './bench.jsx';
import { landmarks, links, points, radiusSearch, searchNeighbors } from './models.js';

const km = value => String(value).replace('-', '−') + ' km';

export function RadiusLab() {
  const [x, setX] = useState(0);
  const [y, setY] = useState(0);
  const [radius, setRadius] = useState(5);
  const search = radiusSearch({ x, y, radius });
  const tested = search.groups.filter(({ opened }) => opened).reduce((sum, { sites }) => sum + sites.length, 0);
  return <Bench caption="The map is flat and uses kilometres east and north. The index stores thirteen stations in four boxes. A real index has many more boxes, arranged in levels."
    items={[['Boxes opened', `${search.opened} of 4`], ['Stations in the square', search.matches + search.corners], ['Rejected by distance', search.corners], ['Within the radius', search.matches]]}
    result={search.opened === 0 ? 'The search square touches no box, so no station has to be tested.' : `${tested} of 13 stations are looked at. ${search.matches + search.corners === 0 ? 'None of them lies in the search square.' : search.corners ? `${search.corners === 1 ? 'One lies' : search.corners + ' lie'} inside the square and outside the circle, so only the distance test finds the mistake.` : 'Every station in the square also passes the distance test here.'}`}>
    <PlotStage formula={`within ${radius} km of the centre`} status={`${search.matches} found`} tone="success">
      <Drawing height={width => Math.min(width, 420) - 8} maxWidth={420} label={`${search.opened} ${search.opened === 1 ? 'box' : 'boxes'} opened, ${search.corners} ${search.corners === 1 ? 'station' : 'stations'} in the square but too far, ${search.matches} within the radius.`}>
        {(width, height) => {
          const scale = (height - 16) / 20;
          const px = value => width / 2 + value * scale;
          const py = value => height / 2 - value * scale;
          return <>
            <path d={`M${px(-10)} ${py(0)}H${px(10)}M${px(0)} ${py(-10)}V${py(10)}`} stroke={c.grid} strokeWidth="1.4" />
            {search.groups.map(({ box, opened }, index) => <rect key={index} x={px(box.left) - 9} y={py(box.top) - 9} width={(box.right - box.left) * scale + 18} height={(box.top - box.bottom) * scale + 18} rx="4"
              fill={opened ? tone.key : tone.rest} fillOpacity={opened ? 0.12 : 0.03} stroke={opened ? tone.key : tone.rest} strokeWidth="1.8" strokeDasharray={opened ? undefined : '4 4'} />)}
            {(() => { const left = Math.max(-10, x - radius); const right = Math.min(10, x + radius); const top = Math.min(10, y + radius); const bottom = Math.max(-10, y - radius); return <rect x={px(left)} y={py(top)} width={(right - left) * scale} height={(top - bottom) * scale} fill="none" stroke={tone.limit} strokeWidth="2.2" strokeDasharray="7 4" />; })()}
            <clipPath id="db-map"><rect x={px(-10)} y={py(10)} width={20 * scale} height={20 * scale} /></clipPath>
            <g clipPath="url(#db-map)"><circle cx={px(x)} cy={py(y)} r={radius * scale} fill={tone.good} fillOpacity=".12" stroke={tone.good} strokeWidth="2.2" /></g>
            <path d={`M${px(x) - 6} ${py(y)}h12m-6 -6v12`} stroke={c.ink} strokeWidth="2.4" />
            {search.groups.flatMap(({ sites }) => sites).map(site => site.state === 'corner'
              ? <Cross key={site.x + ',' + site.y} x={px(site.x)} y={py(site.y)} size={6} />
              : <circle key={site.x + ',' + site.y} cx={px(site.x)} cy={py(site.y)} r="5.5" fill={site.state === 'match' ? tone.good : c.plot} stroke={site.state === 'match' ? tone.good : site.state === 'outside' ? tone.row : tone.rest} strokeWidth="2.2" />)}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Index box, opened', tone.key, 'band'], ['Box skipped', tone.rest, 'dashed'], ['Search square', tone.limit, 'dashed'], ['Radius and match', tone.good, 'dot'], ['Tested, outside the square', tone.row, 'open']]} />
    <ControlGroup title="Search">
      <Slider name="Radius" min={1} max={9} value={radius} format={km} onChange={setRadius} />
      <Slider name="Centre, east" min={-8} max={8} value={x} format={km} onChange={setX} />
      <Slider name="Centre, north" min={-8} max={8} value={y} format={km} onChange={setY} />
    </ControlGroup>
    <p className="lab-caption">A cross marks a station that passes the square and fails the distance test.</p>
  </Bench>;
}

/** One scale for both features, so that distances on the screen rank the points as the search does. */
const vectorUnit = width => Math.min(58, (width - 32) / 8);
const pointId = index => String.fromCharCode(65 + index);

export function VectorLab() {
  const [location, setLocation] = useState('east');
  const [budget, setBudget] = useState(2);
  const result = searchNeighbors(location, budget);
  const [qx, qy] = landmarks[location];
  const missed = result.exact.filter(index => !result.found.includes(index));
  return <Bench caption="Nine weather windows with two features each. The search starts at A and always goes on from the nearest point it knows. The violet numbers show the order. A real index adds sparse upper layers for the long distances."
    items={[['Exact top 3', result.exact.map(pointId).join(', ')], ['Returned', result.found.map(pointId).join(', ')], ['Recall at 3', `${Math.round(result.recall * 100)}%`], ['Distances computed', `${result.discovered.length} of 9`]]}
    result={missed.length ? `The search stopped before it met ${missed.length > 2 ? `${pointId(missed[0])}, ${pointId(missed[1])} and ${pointId(missed[2])}` : missed.map(pointId).join(' and ')}. It still returns three answers, and nothing in them shows that better ones exist.` : `The search found the same three as the exact method after computing ${result.discovered.length} of 9 distances.${result.discovered.length === points.length ? ' That is as much work as the exact search.' : ''}`}>
    <PlotStage formula="the cross is the query" status={`recall ${Math.round(result.recall * 100)}%`} tone={missed.length ? 'danger' : 'success'}>
      <Drawing height={width => 2 * vectorUnit(width) + 92} maxWidth={620} label={`Query near ${location}. Looked from ${result.expanded.map(pointId).join(', ')}. Known points ${result.discovered.map(pointId).join(', ')}.`}>
        {width => {
          const unit = vectorUnit(width);
          const px = value => width / 2 + (value - 4) * unit;
          const py = value => 46 + (2 - value) * unit;
          return <>
            {links.map(([from, to]) => {
              const used = result.expanded.includes(from) || result.expanded.includes(to);
              return <line key={`${from}-${to}`} x1={px(points[from][0])} y1={py(points[from][1])} x2={px(points[to][0])} y2={py(points[to][1])} stroke={used ? tone.key : c.axis} strokeWidth={used ? 2.6 : 1.3} />;
            })}
            {result.exact.map(index => <circle key={index} cx={px(points[index][0])} cy={py(points[index][1])} r="14.5" fill="none" stroke={tone.good} strokeWidth="2.4" strokeDasharray="4 3" />)}
            {points.map(([x, y], index) => {
              const known = result.discovered.includes(index);
              const order = result.expanded.indexOf(index);
              return <g key={index}><circle cx={px(x)} cy={py(y)} r="10" fill={result.found.includes(index) ? tone.row : c.plot} stroke={known ? tone.row : tone.rest} strokeWidth="2.2" />
                <Text x={px(x)} y={py(y) + 4.7} weight={700} halo="none" tone={result.found.includes(index) ? c.plot : known ? c.ink : c.muted}>{pointId(index)}</Text>
                {order >= 0 && <Text x={px(x)} y={py(y) + (y > 1 ? -21 : 30)} tone={tone.key} weight={700}>{order + 1}</Text>}</g>;
            })}
            <path d={`M${px(qx) - 7} ${py(qy) - 7}l14 14m0 -14l-14 14`} stroke={tone.change} strokeWidth="3.4" strokeLinecap="round" />
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Exact top 3', tone.good, 'dashed'], ['Returned', tone.row, 'dot'], ['Known, not returned', tone.row, 'open'], ['Links followed', tone.key], ['Query', tone.change]]} />
    <ControlGroup title="Search">
      <Select name="Query landmark" value={location} onChange={setLocation} options={[['west', 'West'], ['central', 'Central'], ['east', 'East']]} />
      <Slider name="Expansion budget (nodes)" min={1} max={points.length} value={budget} onChange={setBudget} />
    </ControlGroup>
  </Bench>;
}
