import React, { useState } from 'react';
import { color, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import LabPlot, { sampleCurve } from './LabPlot.jsx';
import { cartCollision, crateForces, oscillatorGain, oscillatorPeak, projectile } from './models.js';

export function ForcesLab() {
  const [mass, setMass] = useState(10);
  const [pull, setPull] = useState(35);
  const [coefficient, setCoefficient] = useState(0.50);
  const result = crateForces(mass, pull, coefficient);
  const staticEnd = Math.min(200, result.breakaway);
  const series = [
    { data: [[0, 0], [staticEnd, 0]], tone: color.teal, name: 'At rest' },
  ];
  if (result.breakaway < 200) {
    series.push({
      data: [[result.breakaway, 0.25 * result.breakaway], [200, 200 - 0.75 * result.breakaway]],
      tone: color.lime,
      name: 'Sliding',
    });
  }
  return <div className="extra-lab">
    <Slider name="Crate mass" value={mass} min={2} max={30} onChange={setMass} format={value => `${value} kg`} />
    <Slider name="Pull" value={pull} min={0} max={200} onChange={setPull} format={value => `${value} N`} />
    <Slider name="Static friction coefficient" value={coefficient} min={0} max={0.8} step={0.01}
      onChange={setCoefficient} format={value => value.toFixed(2)} />
    <LabPlot label="Net force versus pull, with traces for rest and sliding" xLabel="Pull (N)" yLabel="Net force (N)"
      xTicks={[0, 50, 100, 150, 200]} yTicks={[0, 50, 100, 150, 200]} series={series}
      points={[[pull, result.net, color.amber]]} />
    <Metrics items={[
      ['Crate motion', result.sliding ? 'Sliding' : 'At rest'],
      ['Breakaway threshold', `${result.breakaway.toFixed(1)} N`],
      ['Opposing friction', `${result.friction.toFixed(1)} N`],
      ['Acceleration', `${result.acceleration.toFixed(2)} m/s²`],
    ]} />
    <p className="lab-caption">Each selected pull starts with the crate at rest on a level surface. The horizontal pull is the only driving force. Kinetic friction is 75% of the static limit. The dot marks the selected pull.</p>
  </div>;
}

export function TrajectoryLab() {
  const [speed, setSpeed] = useState(10);
  const [angle, setAngle] = useState(45);
  const [height, setHeight] = useState(1.2);
  const shot = projectile(speed, angle, height);
  const path = Array.from({ length: 121 }, (_, index) => shot.at(index / 120 * shot.time));
  return <div className="extra-lab">
    <Slider name="Launch speed" value={speed} min={0} max={16} step={0.1} onChange={setSpeed} format={value => `${value} m/s`} />
    <Slider name="Launch angle" value={angle} min={0} max={90} onChange={setAngle} format={value => `${value}°`} />
    <Slider name="Release height" value={height} min={0} max={3} step={0.05} onChange={setHeight} format={value => `${value} m`} />
    <LabPlot label="Marker trajectory from release to ground contact" xLabel="Horizontal distance (m)" yLabel="Height (m)"
      xTicks={[0, 8, 16, 24, 32]} yTicks={[0, 4, 8, 12, 16, 20]}
      series={[{ data: path, tone: color.lime }]} points={[[shot.range, 0, color.teal]]} />
    <Metrics items={[
      ['Flight time', `${shot.time.toFixed(2)} s`],
      ['Landing range', `${shot.range.toFixed(2)} m`],
      ['Peak above landing plane', `${shot.peak.toFixed(2)} m`],
    ]} />
    <p className="lab-caption">Constant downward gravity at 9.8 m/s², with level ground and no drag or wind. The dot marks ground contact.</p>
  </div>;
}

export function CollisionLab() {
  const [targetMass, setTargetMass] = useState(2);
  const [speed, setSpeed] = useState(3);
  const [restitution, setRestitution] = useState(0.6);
  const result = cartCollision(2, targetMass, speed, restitution);
  const incoming = color.lime;
  const target = color.teal;
  return <div className="extra-lab">
    <Slider name="Target cart mass" value={targetMass} min={0.5} max={8} step={0.5}
      onChange={setTargetMass} format={value => `${value} kg`} />
    <Slider name="Incoming speed" value={speed} min={0.5} max={5} step={0.1}
      onChange={setSpeed} format={value => `${value} m/s`} />
    <Slider name="Restitution" value={restitution} min={0} max={1} step={0.05}
      onChange={setRestitution} format={value => value.toFixed(2)} />
    <LabPlot label="Signed speeds of both carts before and after contact" xLabel="Stage (0 before, 1 after)" yLabel="Velocity (m/s)"
      xTicks={[0, 1]} yTicks={[-5, 0, 5, 10]}
      series={[
        { data: [[0, speed], [1, result.incomingAfter]], tone: incoming, name: 'Incoming cart' },
        { data: [[0, 0], [1, result.targetAfter]], tone: target, name: 'Target cart', dash: '5 4' },
      ]}
      points={[[0, speed, incoming], [0, 0, target], [1, result.incomingAfter, incoming], [1, result.targetAfter, target]]} />
    <Metrics items={[
      ['Incoming cart after', `${result.incomingAfter.toFixed(2)} m/s`],
      ['Target cart after', `${result.targetAfter.toFixed(2)} m/s`],
      ['Total momentum', `${result.momentum.toFixed(2)} kg·m/s`],
      ['Kinetic energy retained', `${(100 * result.afterEnergy / result.beforeEnergy).toFixed(1)}%`],
    ]} />
    <p className="lab-caption">One-dimensional contact with a 2 kg incoming cart and an initially stationary target. External impulse is negligible. Lines connect the two states as a visual guide.</p>
  </div>;
}

export function OscillatorLab() {
  const [natural, setNatural] = useState(5);
  const [damping, setDamping] = useState(0.15);
  const [drive, setDrive] = useState(5);
  const gain = frequency => oscillatorGain(natural, damping, frequency);
  const peak = oscillatorPeak(natural, damping);
  return <div className="extra-lab">
    <Slider name="Natural frequency" value={natural} min={2} max={8} step={0.1} onChange={setNatural} format={value => `${value} Hz`} />
    <Slider name="Damping ratio" value={damping} min={0.05} max={1.2} step={0.05}
      onChange={setDamping} format={value => value.toFixed(2)} />
    <Slider name="Drive frequency" value={drive} min={0} max={12} step={0.1} onChange={setDrive} format={value => `${value} Hz`} />
    <LabPlot label="Steady displacement gain versus drive frequency" xLabel="Drive frequency (Hz)" yLabel="Displacement gain"
      xTicks={[0, 3, 6, 9, 12]} yTicks={[0, 3, 6, 9, 12]}
      series={[{ data: sampleCurve(0, 12, gain, 240), tone: color.lime }]}
      points={[[peak, gain(peak), color.teal], [drive, gain(drive), color.amber]]} />
    <Metrics items={[
      ['Gain at selected drive', `${gain(drive).toFixed(2)}×`],
      ['Peak gain', `${gain(peak).toFixed(2)}×`],
      ['Peak frequency', peak ? `${peak.toFixed(2)} Hz` : 'Static maximum'],
    ]} />
    <p className="lab-caption">Single mode with linear stiffness and viscous damping, under steady sinusoidal forcing. The peak includes the static limit. Gain is relative to static displacement. The teal dot marks the peak and the amber dot the selected drive.</p>
  </div>;
}
