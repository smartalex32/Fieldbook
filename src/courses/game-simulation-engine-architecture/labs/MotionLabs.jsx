import React, { useLayoutEffect, useRef, useState } from 'react';
import { Dot, Line, Ray, Scale, Stick, Text, tone } from '../parts.jsx';
import { Bench, c, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Legend, metres, path, Playback, PlotStage, samples, Segmented, Select, Slider, usePlayhead } from './bench.jsx';
import { blendPose, contactDuration, idlePose, legAngles, solveLeg, walkPose, wallContact } from './bodies.js';
import { integrateMotion, slabContact } from './models.js';

function FallBench({ picker }) {
  const [method, setMethod] = useState('semi');
  const [steps, setSteps] = useState(2);
  const run = integrateMotion(steps, method);
  const end = run.positions.at(-1);
  return <Bench
    result={`The computed point ends ${Math.abs(run.error).toFixed(3)} m ${run.error > 0 ? 'too far down' : 'too high'}. ${method === 'explicit' ? 'Every step used the speed from its start.' : 'Every step used the speed from its end.'}`}
    items={[['Length of a step', (1 / steps).toFixed(3) + ' s'], ['Computed position', metres(3)(end)], ['Exact position', '1.000 m'], ['Error', metres(3)(run.error)], ['Final speed', run.velocity.toFixed(2) + ' m/s']]}
    caption="The point starts at rest and gets 2 m/s faster in each second. Positions count downwards. For this simple motion the exact position is known: time multiplied by itself, in metres.">
    <PlotStage formula={method === 'explicit' ? 'Move with the old speed, then change it' : 'Change the speed, then move with it'} status={metres(3)(end)} tone="primary">
      <Drawing height={300} maxWidth={640} label={`Fall in ${steps} ${steps === 1 ? 'step' : 'steps'}. The computed point ends at ${end.toFixed(3)} metres and the exact one at 1 metre.`}>
        {width => <FigurePlot x={44} y={36} w={width - 60} h={214} xDomain={[0, 1]} yDomain={[2, 0]} xTicks={[0, 0.5, 1]} yTicks={[0, 0.5, 1, 1.5, 2]} xLabel="Time (s)" yLabel="Distance fallen (m)">
          {(px, py) => <>
            <Curve points={samples(t => t * t, 0, 1, 40)} px={px} py={py} tone={tone.good} width={2.6} dash="7 5" />
            <Curve points={run.positions.map((value, index) => [index / steps, value])} px={px} py={py} tone={tone.world} width={2.6} />
            {run.positions.map((value, index) => <Dot key={index} x={px(index / steps)} y={py(value)} r={4.5} />)}
            <path d={`M${px(1)} ${py(1)}V${py(end)}`} stroke={tone.bad} strokeWidth="4" strokeLinecap="round" />
          </>}
        </FigurePlot>}
      </Drawing>
    </PlotStage>
    <Legend items={[['Computed, step by step', tone.world], ['Exact', tone.good, 'dashed'], ['Error at the end', tone.bad]]} />
    <ControlGroup title="Steps">
      {picker}
      <Slider name="Steps in one second" value={steps} min={1} max={12} onChange={setSteps} />
      <Segmented label="Integration rule" value={method} onChange={setMethod} options={[['explicit', 'Old speed'], ['semi', 'New speed']]} />
    </ControlGroup>
  </Bench>;
}

function SlabBench({ picker }) {
  const [speed, setSpeed] = useState(6);
  const [rule, setRule] = useState('discrete');
  const run = slabContact(speed, rule);
  const stop = run.hit && rule === 'swept' ? 2 : run.end;
  return <Bench
    result={run.hit ? rule === 'swept' ? `The path meets the slab after ${run.impactSeconds.toFixed(3)} s. The body can be stopped at its face.` : 'The point ends inside the slab, so the test at the end notices it.'
      : run.end > 2.5 ? 'The point is behind the slab at the end of the step. The test saw it before and after, but never inside.' : 'The point has not reached the slab in this step.'}
    items={[['End of the step', metres(2)(run.end)], ['Test at the end', run.discrete ? 'contact' : 'no contact'], ['Test along the path', run.swept ? 'contact' : 'no contact'], ['First contact', run.impactSeconds === null ? 'none' : run.impactSeconds.toFixed(3) + ' s']]}
    caption="One step lasts 0.5 s and the point moves at a steady speed from 0 m. The slab reaches from 2 m to 2.5 m. The drawing shows the planned movement, not what happens after the contact.">
    <PlotStage formula={rule === 'swept' ? 'Test the whole path' : 'Test only the place at the end'} status={run.hit ? 'contact found' : run.swept ? 'contact missed' : 'no contact'} tone={run.hit ? 'success' : run.swept ? 'danger' : 'primary'}>
      <Drawing height={170} maxWidth={640} label={`The point moves from 0 to ${run.end.toFixed(2)} metres. The slab lies from 2 to 2.5 metres. The chosen test finds ${run.hit ? 'a contact' : 'no contact'}.`}>
        {width => {
          const x = value => 24 + value / 5 * (width - 48);
          return <>
            <rect x={x(2)} y="34" width={x(2.5) - x(2)} height="80" fill={tone.stock} fillOpacity=".3" stroke={tone.stock} strokeWidth="2" /><Text x={x(2.25)} y={24}>slab</Text>
            {rule === 'swept' && run.end > 0 && <rect x={x(0)} y="62" width={x(run.end) - x(0)} height="24" fill={run.hit ? tone.good : tone.world} fillOpacity=".25" />}
            <Line from={[x(0), 74]} to={[x(run.end), 74]} tone={tone.world} dash="6 5" />
            <Dot x={x(0)} y={74} r={8} open />{run.hit && rule === 'swept' && <Line from={[x(2), 44]} to={[x(2), 104]} tone={tone.good} width={4} />}
            <Dot x={x(run.end)} y={74} r={8} tone={rule === 'swept' && run.hit ? tone.rest : run.hit ? tone.good : tone.world} open={rule === 'swept' && run.hit} />
            {stop !== run.end && <Dot x={x(2) - 8} y={74} r={8} tone={tone.good} />}
            <Scale at={x} from={0} to={5} y={124} ticks={[0, 1, 2, 3, 4, 5]} label="Place (m)" />
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Start of the step', tone.world, 'open'], ['Planned end', tone.world, 'dot'], ['Contact found', tone.good]]} />
    <ControlGroup title="Movement and test">
      {picker}
      <Slider name="Point speed (m/s)" value={speed} min={0} max={10} step={0.5} format={value => value.toFixed(1)} onChange={setSpeed} />
      <Segmented label="Detection rule" value={rule} onChange={setRule} options={[['discrete', 'At the end'], ['swept', 'Along the path']]} />
    </ControlGroup>
  </Bench>;
}

export function CollisionLab({ initialExperiment = 'fall' }) {
  const [experiment, setExperiment] = useState(initialExperiment);
  const picker = <Select name="Experiment" value={experiment} onChange={setExperiment} options={[['fall', 'A falling point'], ['slab', 'A point and a slab']]} />;
  return experiment === 'fall' ? <FallBench picker={picker} /> : <SlabBench picker={picker} />;
}

export function ContactLab() {
  const [mass, setMass] = useState(2);
  const [speed, setSpeed] = useState(3);
  const [angle, setAngle] = useState(0);
  const [bounce, setBounce] = useState(0.5);
  const [mode, setMode] = useState('bounce');
  const duration = contactDuration({ speed, angle });
  const run = wallContact({ mass, speed, angle, restitution: bounce, mode, duration });
  const clock = usePlayhead({ duration, step: 0.25, rate: 0.6, initial: duration });
  // A run that was shown to its end stays at its end when a slider makes it longer. This runs before the next input, so a fast drag cannot lose it.
  const ended = useRef(true);
  useLayoutEffect(() => { if (ended.current) clock.seek(duration); }, [duration]);
  useLayoutEffect(() => { ended.current = clock.time >= duration - 1e-6; });
  const place = run.at(clock.time);
  const after = Math.hypot(...run.out);
  const met = clock.time >= run.impact;
  const v = ([a, b]) => `(${[a, b].map(value => (Math.abs(value) < 0.005 ? 0 : value).toFixed(1).replace('-', '−')).join(', ')}) m/s`;
  return <Bench
    result={!met ? 'The cart has not reached the wall yet.' : mode === 'slide' ? after < 0.005 ? 'All of the motion went into the wall, so the cart stops.' : 'The part of the motion into the wall is gone. The cart slides along with the rest.'
      : bounce === 0 ? 'Without any bounce, only the motion along the wall is left.' : `The wall pushes with ${run.impulse.toFixed(1)} N·s, and the cart leaves with ${Math.round(bounce * 100)}% of the speed it had into the wall.`}
    items={[['Velocity before', v(run.into)], ['Push of the wall', met ? run.impulse.toFixed(1) + ' N·s' : 'not yet'], ['Velocity after', met ? v(run.out) : 'not yet'], ['Speed after', met ? after.toFixed(1) + ' m/s' : 'not yet']]}
    caption="Seen from above. The first number of a velocity points away from the wall, and the second points along it. There is no friction, the cart does not turn, and the wall cannot move. The arrow is longer for a stronger push.">
    <PlotStage formula={mode === 'slide' ? 'Take away the motion into the wall' : 'Push = −mass × (1 + bounce) × speed along the normal'} status={met ? 'after the contact' : 'before the contact'} tone={met ? 'success' : 'primary'}>
      <Drawing height={width => (width - 40) * 0.74 + 78} maxWidth={500} label={met ? `The cart comes at ${speed} metres per second and leaves at ${after.toFixed(1)}. The wall pushes with ${run.impulse.toFixed(1)} newton-seconds.` : `The cart comes at ${speed} metres per second and has not reached the wall yet.`}>
        {width => {
          const unit = (width - 40) / 10;
          const wall = unit * 7.4 + 22;
          const at = ([away, along]) => [20 + (along + 1) * unit, wall - 13 - away * unit];
          const shown = run.path.filter((_, index) => index * 0.05 <= clock.time + 1e-6);
          const here = at(place);
          const touch = at(run.at(run.impact));
          return <>
            <rect x="8" y={wall} width={width - 16} height="16" fill={c.axis} fillOpacity=".35" stroke={c.axis} strokeWidth="1.6" /><Text x={width - 12} y={wall - 8} anchor="end">wall</Text>
            <path d={path(run.path.map(at))} fill="none" stroke={tone.rest} strokeWidth="2" strokeDasharray="3 5" />
            {shown.length > 1 && <path d={path(shown.map(at))} fill="none" stroke={tone.world} strokeWidth="3" strokeLinejoin="round" />}
            <circle cx={here[0]} cy={here[1]} r="11" fill={tone.world} fillOpacity=".35" stroke={tone.world} strokeWidth="2.4" />
            {met && run.impulse > 0 && <Ray from={[touch[0] - 18, wall - 2]} to={[touch[0] - 18, wall - 16 - run.impulse / 80 * unit * 5]} tone={tone.good} width={4} />}
            <Scale at={value => at([0, value])[0]} from={0} to={9} y={wall + 28} ticks={[0, 3, 6, 9]} format={value => value + ' m'} />
          </>;
        }}
      </Drawing>
      <Playback clock={clock} stepLabel="Step by 0.25 s" readout={`${clock.time.toFixed(2)} s`} />
    </PlotStage>
    <Legend items={[['Cart and its way', tone.world], ['Push of the wall', tone.good], ['Whole way', tone.rest, 'dashed']]} />
    <ControlGroup title="Cart">
      <Slider name="Speed (m/s)" value={speed} min={2} max={5} step={0.5} format={value => value.toFixed(1)} onChange={setSpeed} />
      <Slider name="Direction (°)" value={angle} min={0} max={60} step={5} onChange={setAngle} />
      <Slider name="Mass (kg)" value={mass} min={1} max={8} onChange={setMass} />
    </ControlGroup>
    <ControlGroup title="Contact">
      <Segmented label="Response" value={mode} onChange={setMode} options={[['bounce', 'Bounce'], ['slide', 'Slide']]} />
      {mode === 'bounce' && <Slider name="Bounce (restitution)" value={bounce} min={0} max={1} step={0.1} format={value => value.toFixed(1)} onChange={setBounce} />}
    </ControlGroup>
  </Bench>;
}

const radians = degrees => degrees * Math.PI / 180;
/** Foot of the front leg in the pose, in centimetres from the hip. Thigh and shin are 40 cm long. */
const poseFoot = pose => { const a = radians(pose.hipA); const b = radians(pose.hipA + pose.kneeA); return [40 * Math.sin(a) + 40 * Math.sin(b), 40 * Math.cos(a) + 40 * Math.cos(b)]; };

export function PoseLab() {
  const [share, setShare] = useState(25);
  const [bank, setBank] = useState(15);
  const [correct, setCorrect] = useState(true);
  const clock = usePlayhead({ duration: 1, step: 0.0625, rate: 0.5, initial: 0.25 });
  const walk = walkPose(clock.time);
  const pose = blendPose(idlePose, walk, share / 100);
  const foot = poseFoot(pose);
  // The hip is 80 cm above level ground. The bank begins 5 cm in front of it.
  const surface = foot[0] > 5 ? bank : 0;
  const depth = foot[1] - (80 - surface);
  const target = [foot[0], Math.min(foot[1], 80 - surface)];
  const leg = solveLeg([0, 0], target, 40, 40);
  const fixed = correct && depth > 0.05;
  const end = fixed ? leg.foot : foot;
  const inside = Math.max(0, end[1] - (80 - surface));
  const drawn = fixed ? legAngles(leg.knee, leg.foot) : { hip: pose.hipA, knee: pose.kneeA };
  const degrees = value => (Math.abs(value) < 0.5 ? 0 : value).toFixed(0).replace('-', '−') + '°';
  return <Bench live="off"
    result={inside > 0.5 ? `The foot is ${inside.toFixed(0)} cm inside the bank. The recorded pose does not know the ground.` : fixed ? 'The knee bends more, and the foot stands on the ground.' : depth > -0.5 ? 'The foot touches the ground without any help.' : `The foot is ${(-depth).toFixed(0)} cm above the ground.`}
    items={[['Hip angle, blended', degrees(pose.hipA)], ['Hip angle as drawn', degrees(drawn.hip)], ['Knee angle, blended', degrees(pose.kneeA)], ['Knee angle as drawn', degrees(drawn.knee)], ['Foot before the correction', depth > 0.05 ? `${depth.toFixed(0)} cm too deep` : `${Math.abs(depth).toFixed(0)} cm above ground`], ['Foot as drawn', inside > 0.5 ? `${inside.toFixed(0)} cm too deep` : 'not in the ground']]}
    caption="Each joint angle lies between the idle and the walking pose. The larger drawing shows only the front leg, with thigh and shin of 40 cm each. The hip stays at one height here, so a long step can end above the ground. The correction moves the picture of the leg and nothing else: the worker’s place in the world stays the same.">
    <PlotStage formula="Angle = idle + share × (walk − idle)" status={inside > 0.5 ? 'foot in the ground' : 'foot is clear'} tone={inside > 0.5 ? 'danger' : 'success'}>
      <Drawing height={300} maxWidth={420} label={`${share} percent walking pose. The foot is ${inside > 0.5 ? inside.toFixed(0) + ' centimetres inside the ground' : 'clear of the ground'}.`}>
        {width => {
          const left = [idlePose, pose, walk];
          const column = Math.min(118, width * 0.4);
          const s = Math.min(2, (width - column - 16) / 90);
          const x0 = column + 8 + 48 * s;
          const at = ([x, y]) => [x0 + x * s, 48 + y * s];
          const knee = fixed ? leg.knee : [40 * Math.sin(radians(pose.hipA)), 40 * Math.cos(radians(pose.hipA))];
          const plain = [40 * Math.sin(radians(pose.hipA)), 40 * Math.cos(radians(pose.hipA))];
          const right = width - 8;
          return <>
            {left.map((item, index) => <g key={index}><Stick x={column * 0.3} y={48 + index * 96} pose={item} scale={0.82} tone={index === 1 ? tone.view : tone.rest} /><Text x={column * 0.62} y={54 + index * 96} anchor="start">{['idle', `${share}%`, 'walk'][index]}</Text></g>)}
            <path d={`M${column + 4} ${at([0, 80])[1]}H${at([5, 0])[0]}V${at([0, 80 - bank])[1]}H${right}V${at([0, 80])[1] + 26}H${column + 4}Z`} fill={tone.stock} fillOpacity=".18" stroke={c.axis} strokeWidth="2.2" strokeLinejoin="round" />
            {fixed && <path d={path([[0, 0], plain, foot].map(at))} fill="none" stroke={tone.rest} strokeWidth="3" strokeDasharray="5 4" />}
            <path d={path([[0, 0], knee, end].map(at))} fill="none" stroke={fixed ? tone.good : inside > 0.5 ? tone.bad : tone.view} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            {[[0, 0], knee, end].map((point, index) => <circle key={index} cx={at(point)[0]} cy={at(point)[1]} r="6" fill={c.plot} stroke={fixed ? tone.good : inside > 0.5 ? tone.bad : tone.view} strokeWidth="2.6" />)}
            <Text x={x0} y={30}>hip</Text>
            <Text x={right} y={at([0, 80])[1] + 48} anchor="end">Bank: {bank} cm</Text>
          </>;
        }}
      </Drawing>
      <Playback clock={clock} stepLabel="Next moment" readout={`${Math.round(clock.time * 100)}% of the stride`} />
    </PlotStage>
    <Legend items={[['Blended pose', tone.view], ['Corrected leg', tone.good], ['Before the correction', tone.rest, 'dashed'], ['In the ground', tone.bad]]} />
    <ControlGroup title="Pose">
      <Slider name="Share of the walking pose (%)" value={share} min={0} max={100} step={5} onChange={setShare} />
      <Slider name="Height of the bank (cm)" value={bank} min={0} max={30} step={5} onChange={setBank} />
      <ChipToggle label="Keep the foot out of the ground" checked={correct} onChange={setCorrect} />
    </ControlGroup>
  </Bench>;
}
