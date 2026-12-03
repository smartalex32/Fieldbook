import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import { covarianceEllipse, rotateCovariance } from './covariance.js';

const ticks = [-10, -5, 0, 5, 10];
const domain = [-10, 10];

export default function CovarianceLab() {
  const [angle, setAngle] = useState(30);
  const [forwardSpread, setForwardSpread] = useState(2);
  const [leftSpread, setLeftSpread] = useState(1);
  const covariance = rotateCovariance([forwardSpread ** 2, 0, leftSpread ** 2], angle * Math.PI / 180);
  const [eastVariance, crossCovariance, northVariance] = covariance;
  const ellipse = covarianceEllipse([0, 0], covariance);
  const diagonal = covarianceEllipse([0, 0], [eastVariance, 0, northVariance]);
  return <div className="extra-lab">
    <Slider name="Sensor heading" value={angle} min={0} max={180} onChange={setAngle} format={value => value + '°'} />
    <Slider name="Forward spread" value={forwardSpread} min={0.5} max={4} step={0.1} onChange={setForwardSpread} format={value => fixed(value) + ' m'} />
    <Slider name="Left spread" value={leftSpread} min={0.5} max={4} step={0.1} onChange={setLeftSpread} format={value => fixed(value) + ' m'} />
    <Axes square label={'95% position ellipses for a ' + angle + ' degree sensor rotation'}
      xLabel="East (m)" yLabel="North (m)" xTicks={ticks} yTicks={ticks} xDomain={domain} yDomain={domain}>
      {(x, y) => <>
        <polygon points={diagonal.points.map(([east, north]) => [x(east), y(north)].join(',')).join(' ')}
          stroke={color.amber} strokeWidth="1.7" strokeDasharray="5 3" fill="none" />
        <polygon points={ellipse.points.map(([east, north]) => [x(east), y(north)].join(',')).join(' ')}
          stroke={color.lime} strokeWidth="2" fill={color.lime} fillOpacity="0.08" />
        <circle cx={x(0)} cy={y(0)} r="2.5" fill="var(--text)" />
      </>}
    </Axes>
    <Legend items={[['Full covariance', color.lime], ['Diagonal only (dashed)', color.amber]]} />
    <Metrics items={[
      ['East variance', fixed(eastVariance, 2) + ' m²'],
      ['North variance', fixed(northVariance, 2) + ' m²'],
      ['East–north covariance', fixed(crossCovariance, 2) + ' m²'],
      ['Major semiaxis', fixed(ellipse.major, 2) + ' m'],
      ['Minor semiaxis', fixed(ellipse.minor, 2) + ' m'],
    ]} />
    <p>Gaussian position error at one epoch. Sensor-axis errors are independent, and the sensor pose is exact. The dashed contour keeps the map marginal variances and sets the cross term to zero.</p>
  </div>;
}
