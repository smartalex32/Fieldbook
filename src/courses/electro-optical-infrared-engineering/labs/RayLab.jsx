import React, { useState } from 'react';
import { Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import { thinLens } from './models.js';

const mm = 1e-3;
const sensorMm = 50;
const axisY = 104;
const objectHeightMm = 10;

export default function RayLab({ initialObjectMm = 200 }) {
  const [objectMm, setObject] = useState(initialObjectMm);
  const [focalMm, setFocal] = useState(40);
  const [apertureMm, setAperture] = useState(12);
  const lens = thinLens({
    objectDistanceM: objectMm * mm,
    focalLengthM: focalMm * mm,
    apertureM: apertureMm * mm,
    sensorDistanceM: sensorMm * mm,
  });
  const imageMm = lens.imageDistanceM / mm;
  const imageHeightMm = objectHeightMm * lens.magnification;
  const x = positionMm => 280 + positionMm * 0.88;
  const y = heightMm => axisY - heightMm * 3.8;
  const edges = [-apertureMm / 2, 0, apertureMm / 2];
  const rayHeightAt = (lensHeightMm, distanceMm) =>
    lensHeightMm + (imageHeightMm - lensHeightMm) * distanceMm / imageMm;

  return <div className="extra-lab">
    <Slider name="Object distance (mm)" min={80} max={260} step={5} value={objectMm} onChange={setObject} />
    <Slider name="Focal length (mm)" min={25} max={45} value={focalMm} onChange={setFocal} />
    <Slider name="Lens opening (mm)" min={4} max={20} value={apertureMm} onChange={setAperture} />
    <figure className="lab-figure extra-plot">
      <svg viewBox="0 0 410 170" role="img" aria-label="Three rays from the top of a greenhouse card, through a lens, toward the image plane and across a fixed sensor">
        <line x1="24" x2="394" y1={axisY} y2={axisY} stroke={color.muted} strokeDasharray="3 4" />
        <line x1={x(sensorMm)} x2={x(sensorMm)} y1="35" y2="162" stroke={color.teal} strokeDasharray="4 4" strokeWidth="2" />
        <line x1={x(-objectMm)} x2={x(-objectMm)} y1={axisY} y2={y(objectHeightMm)} stroke={color.lime} strokeWidth="3" />
        <line x1={x(0)} x2={x(0)} y1={y(apertureMm / 2)} y2={y(-apertureMm / 2)} stroke={color.muted} strokeWidth="3" />
        {edges.map(edge => {
          const endMm = Math.max(imageMm, sensorMm);
          return <polyline key={edge} fill="none" stroke={color.lime} strokeWidth="1.3"
            points={x(-objectMm) + ',' + y(objectHeightMm) + ' ' + x(0) + ',' + y(edge) + ' ' + x(endMm) + ',' + y(rayHeightAt(edge, endMm))} />;
        })}
        <line x1={x(sensorMm)} x2={x(sensorMm)}
          y1={y(rayHeightAt(edges[0], sensorMm))} y2={y(rayHeightAt(edges[2], sensorMm))}
          stroke={color.teal} strokeWidth="5" />
        <circle cx={x(imageMm)} cy={y(imageHeightMm)} r="3" fill={color.lime} />
        <text x={x(-objectMm)} y="24" textAnchor="middle">Object</text>
        <text x={x(0)} y="24" textAnchor="middle">Lens</text>
        <text x={x(sensorMm) + 7} y="24">Sensor</text>
      </svg>
    </figure>
    <Legend items={[[ 'Geometric rays and focus', color.lime ], [ 'Fixed sensor plane', color.teal ]]} />
    <Metrics items={[
      ['Best image plane', fixed(imageMm, 1) + ' mm'],
      ['Sensor plane', sensorMm + ' mm'],
      ['Defocus diameter', fixed(lens.blurDiameterM / mm, 2) + ' mm'],
      ['Magnification', fixed(lens.magnification, 2) + '×'],
    ]} />
    <p className="lab-caption">Ideal positive thin lens in air. The vertical scale is exaggerated. Rays beyond the sensor plane indicate where the beam would converge in its absence. The defocus diameter excludes diffraction and lens errors.</p>
  </div>;
}
