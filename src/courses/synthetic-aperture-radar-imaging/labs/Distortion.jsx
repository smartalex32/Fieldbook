import React, { useState } from 'react';
import { Axes, color, Metrics } from '../../../components/lab/PlotKit.jsx';
import { DataTable, Lab, Range } from './LabParts.jsx';
import { classifySlope, localIncidence, ridgeProjection, slopeCompression } from './models/distortion.js';
import { fixed } from './models/common.js';

export default function Distortion() {
  const [incidence, setIncidence] = useState(35);
  const [front, setFront] = useState(20);
  const [back, setBack] = useState(45);
  const profile = ridgeProjection({ incidenceDeg: incidence, frontSlopeDeg: front, backSlopeDeg: back });
  const frontGeometry = { incidenceDeg: incidence, slopeDeg: front };
  const frontState = classifySlope(frontGeometry);
  const backState = classifySlope({ incidenceDeg: incidence, slopeDeg: -back });
  const compression = slopeCompression(frontGeometry);
  const length = profile.end / 1000;
  const positiveExtent = Math.ceil(length);
  const slantEnd = Math.ceil(Math.max(...profile.points.map(point => point.slant)) / 1000);
  const slantMin = Math.floor(Math.min(...profile.points.map(point => point.slant)) / 1000);
  const domain = [slantMin, Math.max(slantMin + 1, slantEnd)];
  return <Lab frame="Cross-track ridge · local level datum · c = 299,792,458 m/s"
    assumptions="One triangular ridge, parallel rays from the left and fixed 1 km relief. Terrain limits and beam visibility account for this ridge only. Reversing range order can cause overlapping echoes. Open rings mark the reversed slope. Squares mark visible foreground and far-slope samples in the same slant-range interval.">
    <div className="sar-controls">
      <Range name="Incidence from vertical" min={15} max={65} unit="°" value={incidence} onChange={setIncidence} />
      <Range name="Facing slope" min={5} max={75} unit="°" value={front} onChange={setFront} />
      <Range name="Back slope magnitude" min={5} max={80} unit="°" value={back} onChange={setBack} />
    </div>
    <div className="sar-panels">
      <Axes label="Terrain profile, with crosses on shadow rings on reversed points and squares on overlapping returns" xLabel="Ground range (km)" yLabel="Height (km)"
        xDomain={[0, positiveExtent]} yDomain={[0, 1.12]} xTicks={[0, positiveExtent / 2, positiveExtent]} yTicks={[0, 0.5, 1]} responsive>
        {(x, y) => <>
          <polyline points={[[0, 0], [profile.footLeft, 0], [profile.peakX, profile.height], [profile.footRight, 0], [profile.end, 0]].map(
            ([ground, height]) => `${x(ground / 1000)},${y(height / 1000)}`,
          ).join(' ')} fill="none" stroke={color.teal} strokeWidth="3" />
          {profile.points.filter((point, i) => i % 2 === 0 && (point.shadow || point.layover)).map(point => {
            const a = x(point.x / 1000);
            const b = y(point.z / 1000);
            if (point.shadow) return <path key={point.x} d={`M${a - 3} ${b - 3}l6 6m0 -6l-6 6`} stroke={color.muted} strokeWidth="2" />;
            return point.reversed
              ? <circle key={point.x} cx={a} cy={b} r="3" fill="var(--plot)" stroke={color.teal} />
              : <rect key={point.x} x={a - 3} y={b - 3} width="6" height="6" fill="var(--plot)" stroke={color.amber} />;
          })}
        </>}
      </Axes>
      <Axes label="Projected radar range against the ground profile" xLabel="Ground range (km)" yLabel="Slant offset (km)"
        xDomain={[0, positiveExtent]} yDomain={domain} xTicks={[0, positiveExtent / 2, positiveExtent]}
        yTicks={[domain[0], (domain[0] + domain[1]) / 2, domain[1]]} responsive>
        {(x, y) => profile.points.slice(1).map((point, i) => {
          const left = profile.points[i];
          return <line key={point.x} x1={x(left.x / 1000)} x2={x(point.x / 1000)}
            y1={y(left.slant / 1000)} y2={y(point.slant / 1000)}
            stroke={point.shadow ? color.muted : point.layover ? color.amber : color.teal}
            strokeDasharray={point.shadow ? '2 4' : point.reversed ? '5 3' : point.layover ? '2 2 6 2' : undefined} strokeWidth="2" />;
        })}
      </Axes>
    </div>
    <p className="sar-legend">Solid · illuminated returns. Rings and dashes · reversed range. Squares and dash-dots · overlapping range. Crosses and dots · shadow.</p>
    <Metrics items={[
      ['Facing slope', frontState], ['Back slope', backState],
      ['Facing local incidence', fixed(localIncidence(frontGeometry), 1) + '°'],
      ['Signed projected span ratio', fixed(compression, 3)],
      ['Overlapping range samples', profile.points.filter(point => point.layover).length],
      ['Shadowed profile samples', profile.points.filter(point => point.shadow).length],
    ]} />
    <DataTable name="ridge transect" headers={['Ground (km)', 'Height (m)', 'Slant offset (m)', 'Observation']}
      rows={profile.points.filter((_, i) => i % 4 === 0).map(point => [
        fixed(point.x / 1000, 3), fixed(point.z, 1), fixed(point.slant, 1),
        point.shadow ? 'Shadow' : point.reversed ? 'Reversed' : point.layover ? 'Overlapping range' : point.z > 0 && point.x <= profile.peakX && frontState === 'Zero span' ? 'Zero span' : 'Illuminated',
      ])} />
  </Lab>;
}
