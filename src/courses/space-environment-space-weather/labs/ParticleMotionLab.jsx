import React, { useMemo, useState } from 'react';
import { Drawing } from './Experiment.jsx';
import { Helix, Meridian } from '../figures/Plasma.jsx';
import { c, Dot, EarthGlyph, Line, Mark } from '../figures/parts.jsx';
import { Graph } from '../figures/plots.jsx';
import { LabInstrument, PlaybackBar, PlotStage, usePlayback } from '../../../components/lab/LabBench.jsx';
import {
  CONSTANTS,
  SPECIES,
  dipoleMagnitude,
  driftPeriod,
  gyration,
  lossCone,
  mirrorLatitude,
  traceParticle,
} from './models.js';
import { Controls, ExactValues, Metrics, ModelNote, number, Select, Slider, unit } from './views.jsx';

const speciesOptions = [
  ['proton', SPECIES.proton.label],
  ['electron', SPECIES.electron.label],
];
const dipoleEnergy = [0.1, 0.5, 1, 5, 10, 25, 50];
const formatAlongFieldKm = km => number(km) + ' km';

function Uniform() {
  const [species, setSpecies] = useState('proton');
  const [energy, setEnergy] = useState(10);
  const [pitch, setPitch] = useState(90);
  const [field, setField] = useState(100);
  const [playing, setPlaying] = useState(false);
  const [phase, setPhase] = useState(0.18);

  usePlayback({
    playing,
    onTick: dt => setPhase(p => (p + dt * 0.24) % 1),
  });

  const settings = { energyEv: energy * 1e3, pitchDeg: pitch, fieldT: field * 1e-9, species };
  const exact = gyration(settings);
  const trace = useMemo(
    () => traceParticle({ ...settings, mode: 'uniform', stepsPerGyration: 64 }),
    [energy, pitch, field, species],
  );
  const lowField = gyration({ ...settings, fieldT: settings.fieldT * 0.9 }).gyroradius;
  const highField = gyration({ ...settings, fieldT: settings.fieldT * 1.1 }).gyroradius;
  const alongKm =
    Math.abs((exact.parallelSpeed * exact.period) / 1e3) < 1e-9 ? 0 : (exact.parallelSpeed * exact.period) / 1e3;

  const turn = pitch === 0 ? 'Straight motion' : species === 'proton' ? 'Clockwise' : 'Anticlockwise';
  return (
    <LabInstrument>
      <PlotStage
        formula="One gyroperiod"
        status={turn}
        captionLeft={'Radius ' + number(exact.gyroradius / 1e3) + ' km'}
        captionRight={'Advance ' + formatAlongFieldKm(alongKm)}
      >
        <Drawing
          height={180}
          maxWidth={500}
          label={turn + ' viewed with the field pointing towards you. The side view has the field pointing right.'}
        >
          {width => (
            <>
              <Mark x={width * 0.23} y={24}>
                End
              </Mark>
              <Mark x={width * 0.68} y={24}>
                Side
              </Mark>
              <Helix width={width} y={91} pitch={pitch} phase={phase} sign={species === 'proton' ? 1 : -1} />
              <Mark x={width / 2} y={165}>
                Period {number(exact.period)} s
              </Mark>
            </>
          )}
        </Drawing>
      </PlotStage>

      <PlaybackBar
        playing={playing}
        onTogglePlay={() => setPlaying(v => !v)}
        onStep={() => {
          setPlaying(false);
          setPhase(p => (p + 0.08) % 1);
        }}
        onReset={() => {
          setPlaying(false);
          setPhase(0.18);
        }}
        stepLabel="Step phase"
        readout={`Cycle ${Math.round(phase * 360)}° · frequency ${number(exact.frequency)} Hz`}
      />

      <Controls>
        <Select name="Particle species" value={species} onChange={setSpecies} options={speciesOptions} />
        <Slider name="Kinetic energy" value={energy} onChange={setEnergy} min={1} max={1000} format={unit('keV')} />
        <Slider name="Pitch angle" value={pitch} onChange={setPitch} min={0} max={90} step={5} format={unit('°')} />
        <Slider
          name="Field strength"
          value={field}
          onChange={setField}
          min={20}
          max={300}
          step={10}
          format={unit('nT')}
        />
      </Controls>

      <Metrics
        items={[
          ['Physics · gyroradius', number(exact.gyroradius / 1e3) + ' km', 'primary'],
          ['Sensitivity · radius for ±10% field', number(highField / 1e3) + '–' + number(lowField / 1e3) + ' km'],
          ['Physics · gyrofrequency', number(exact.frequency) + ' Hz'],
          ['Along-field travel per gyroperiod', formatAlongFieldKm(alongKm), pitch === 0 ? 'signal' : undefined],
          [
            'Turning sense viewed from +field',
            pitch === 0 ? 'Straight motion' : species === 'proton' ? 'Clockwise' : 'Anticlockwise',
          ],
        ]}
      />

      <ModelNote>
        The field points towards you in the end view and right in the side view. Both dots follow the same particle.
        The arrow shows its turn. The two axes use separate scales, each relative to the greatest possible travel in
        that direction at this energy and field. Use the readings for distances. The field is uniform and there are no
        collisions. The table samples three periods numerically.
      </ModelNote>

      <ExactValues
        title="Inspect particle trace coordinates"
        columns={['Time (s)', 'X (km)', 'Y (km)', 'Along field (km)']}
        rows={trace.points
          .filter((_, i) => i % 24 === 0 || i === trace.points.length - 1)
          .map(([t, ...coords]) => [number(t, 5), ...coords.map(value => number(value / 1e3, 5))])}
      />
    </LabInstrument>
  );
}

function Longitude({ trace, phase, shell, east }) {
  const points = trace?.points ?? [];
  const index = Math.round(phase * (points.length - 1));
  const a = (east ? 1 : -1) * 2 * Math.PI * phase;
  return (
    <Drawing
      height={248}
      maxWidth={430}
      label={trace ? 'Sampled proton path seen from north' : 'Estimated drift path seen from north'}
    >
      {width => {
        const u = 90 / shell;
        const project = ([, x, y]) => [
          width / 2 + (x * u) / CONSTANTS.earthRadius,
          124 - (y * u) / CONSTANTS.earthRadius,
        ];
        const [x, y] = trace ? project(points[index]) : [width / 2 + 90 * Math.cos(a), 124 - 90 * Math.sin(a)];
        return (
          <>
            <circle cx={width / 2} cy={124} r={90} stroke={c.axis} strokeDasharray="5 4" fill="none" />
            <EarthGlyph cx={width / 2} cy={124} r={u} label="" />
            {trace && <Line d={'M' + points.map(p => project(p).join(' ')).join('L')} color={c.primary} />}
            <Dot x={x} y={y} color={c.accent} />
            <Mark x={width / 2} y={18}>
              {trace ? 'Proton trace' : 'Electron estimate'}
            </Mark>
            <Mark x={width / 2} y={242}>
              From north · {east ? 'eastward' : 'westward'}
            </Mark>
          </>
        );
      }}
    </Drawing>
  );
}

function Dipole({ mode }) {
  const drift = mode === 'drift';
  const [species, setSpecies] = useState('proton');
  const [energy, setEnergy] = useState(4);
  const [pitch, setPitch] = useState(drift ? 90 : 30);
  const [shell, setShell] = useState(4);
  const [playing, setPlaying] = useState(false);
  const [phase, setPhase] = useState(0.15);

  usePlayback({
    playing,
    onTick: dt => setPhase(p => (p + dt * 0.22) % 1),
  });

  const energyEv = dipoleEnergy[energy] * 1e6;
  const mirror = mirrorLatitude(pitch);
  const loss = lossCone(shell);
  const lost = pitch <= loss.pitchDeg;
  const fieldT = dipoleMagnitude(shell, 0);
  const gyro = gyration({ energyEv, species, fieldT, pitchDeg: pitch });
  const trace = useMemo(
    () =>
      drift && !lost && species === 'proton'
        ? traceParticle({ mode: 'dipole', L: shell, energyEv, pitchDeg: pitch, species, maxSteps: 60000 })
        : null,
    [drift, lost, species, shell, energyEv, pitch],
  );
  const limit = Math.min(mirror, loss.footLatitudeDeg);
  const current = lost ? phase * limit : limit * Math.sin(2 * Math.PI * phase);
  const ratio = lat => Math.log10(dipoleMagnitude(shell, lat) / fieldT);
  const result = lost ? '100 km boundary' : mirror === 0 ? 'At equator' : 'Mirror';
  const driftTime = driftPeriod({ energyEv, L: shell, pitchDeg: pitch, species });
  const finished = trace && Math.abs(trace.longitudeTravelledDeg) >= 360;
  const status = !trace
    ? 'Estimate only'
    : finished
      ? 'Full turn'
      : trace.capped
        ? 'Step cap reached'
        : 'Incomplete turn';

  return (
    <LabInstrument>
      <div className="lab-dual-stage">
        <PlotStage
          formula={result}
          status={number(limit) + '°'}
          captionLeft={'Latitude ' + number(limit) + '°'}
          captionRight={'Loss cone ' + number(loss.pitchDeg) + '°'}
        >
          <Drawing height={248} label={result + ' at latitude ' + number(limit) + ' degrees'}>
            {width => <Meridian width={width} shell={shell} lost={lost} latitude={limit} current={current} />}
          </Drawing>
        </PlotStage>
        {drift && !lost ? (
          <PlotStage
            formula="Longitude"
            status={status}
            captionLeft={
              trace
                ? number(Math.abs(trace.longitudeTravelledDeg)) + '° in ' + trace.time.toFixed(2) + ' s'
                : 'No trace'
            }
            captionRight={'Estimate ' + driftTime.toFixed(2) + ' s'}
          >
            <Longitude trace={trace} shell={shell} phase={phase} east={species === 'electron'} />
          </PlotStage>
        ) : (
          <PlotStage
            formula="Field / equator"
            status={number(10 ** ratio(limit)) + ' ×'}
            captionLeft="Log scale"
            captionRight={'100 km at ' + number(loss.footLatitudeDeg) + '°'}
          >
            <Drawing height={222} label="Field increase from the equator to the 100 km boundary">
              {width => (
                <Graph
                  width={width}
                  top="Field ratio"
                  bottom="Absolute latitude (°)"
                  x={[0, 20, 40, 60, 70]}
                  y={[
                    [0, '1'],
                    [1, '10'],
                    [2, '100'],
                    [3, '1000'],
                  ]}
                  line={Array.from({ length: 91 }, (_, i) => {
                    const lat = (loss.footLatitudeDeg * i) / 90;
                    return [lat, ratio(lat)];
                  })}
                >
                  {(x, y) => (
                    <>
                      <Line
                        d={'M' + x(0) + ' ' + y(ratio(limit)) + 'H' + x(limit) + 'V' + y(0)}
                        color={c.secondary}
                        dash="4 4"
                      />
                      <Dot x={x(limit)} y={y(ratio(limit))} hollow r={7} />
                      <Dot x={x(Math.abs(current))} y={y(ratio(current))} color={c.accent} />
                    </>
                  )}
                </Graph>
              )}
            </Drawing>
          </PlotStage>
        )}
      </div>
      <PlaybackBar
        playing={playing}
        onTogglePlay={() => setPlaying(v => !v)}
        onStep={() => {
          setPlaying(false);
          setPhase(p => (p + 0.08) % 1);
        }}
        onReset={() => {
          setPlaying(false);
          setPhase(0.15);
        }}
        stepLabel="Step motion"
        readout={
          'Latitude ' + number(current) + '°' + (drift && !lost ? ' · ' + Math.round(phase * 100) + '% of path' : '')
        }
      />

      <Controls>
        <Select name="Particle species" value={species} onChange={setSpecies} options={speciesOptions} />
        <Slider
          name="Kinetic energy"
          value={energy}
          onChange={setEnergy}
          min={0}
          max={dipoleEnergy.length - 1}
          format={i => dipoleEnergy[i] + ' MeV'}
        />
        <Slider
          name="Equatorial pitch"
          value={pitch}
          onChange={setPitch}
          min={5}
          max={90}
          step={5}
          format={unit('°')}
        />
        <Slider
          name="Dipole shell L"
          value={shell}
          onChange={setShell}
          min={1.5}
          max={6.5}
          step={0.5}
          format={unit('Earth radii')}
        />
      </Controls>

      <Metrics
        items={[
          ['Model · equatorial field', number(fieldT * 1e6) + ' µT'],
          ['Physics · local gyroradius', number(gyro.gyroradius / 1e3) + ' km'],
          [
            'Gyroradius as a fraction of shell radius',
            number((100 * gyro.gyroradius) / (shell * CONSTANTS.earthRadius)) + '%',
          ],
          [
            'Model · mirror latitude',
            lost ? 'Below 100 km boundary' : mirror === 0 ? 'Equator' : '±' + number(mirror) + '°',
            lost ? 'danger' : 'success',
          ],
          ['Model · loss-cone limit', number(loss.pitchDeg) + '°', 'signal'],
          [
            'Guiding-centre outcome',
            lost ? 'Precipitates in the loss cone' : 'Trapped in this idealisation',
            lost ? 'danger' : 'success',
          ],
          ...(drift && !lost
            ? [
                [
                  'Analytic drift estimate',
                  driftTime.toFixed(2) + ' s ' + (species === 'proton' ? 'westward' : 'eastward'),
                  'primary',
                ],
              ]
            : []),
          ...(trace
            ? [
                [
                  'Numerical trace',
                  trace.lost
                    ? 'Reached the atmosphere'
                    : trace.capped
                      ? 'Step cap reached'
                      : finished
                        ? 'Full turn in ' + trace.time.toFixed(2) + ' s'
                        : 'Trace stopped before one turn',
                ],
              ]
            : []),
        ]}
      />

      <ModelNote>
        {mirror === 0
          ? 'At 90° the guiding centre stays on the equator.'
          : 'The orange dot follows the field line up to the open ring. Latitude varies schematically.'}{' '}
        The drawing rescales to fit each shell. Energy and species change the loop radius but leave the mirror
        latitude fixed in this small-loop approximation. There is no scattering or electric field.{' '}
        {drift && !lost
          ? 'The two views each replay one path, on different time scales. Only protons have a numerical trace, limited to 60,000 steps. The dashed circle shows the ideal shell. Large loops can shift the traced path.'
          : 'On the graph each vertical step multiplies the field ratio by ten. The line ends at 100 km.'}
      </ModelNote>

      <ExactValues
        title="Inspect magnetic field and trapping values"
        columns={['Latitude', 'Field (µT)', 'Field ratio']}
        rows={[0, 15, 30, 45, 60, loss.footLatitudeDeg]
          .filter(lat => lat <= loss.footLatitudeDeg)
          .map(lat => [
            number(lat) + '°',
            number(dipoleMagnitude(shell, lat) * 1e6),
            number(dipoleMagnitude(shell, lat) / fieldT),
          ])}
      />
    </LabInstrument>
  );
}

export default function ParticleMotionLab({ mode = 'uniform' }) {
  return mode === 'uniform' ? <Uniform /> : <Dipole mode={mode} />;
}
