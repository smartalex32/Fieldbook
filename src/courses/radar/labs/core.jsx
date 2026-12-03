/* Core Radar labs and their numerical entry points. */
import { PulseLab, pulseModel } from './core/PulseLab.jsx';
import { RangeLab, radarBudget } from './core/RangeLab.jsx';
import { DopplerLab, simulateDoppler } from './core/DopplerLab.jsx';
import { ArrayLab } from './core/ArrayLab.jsx';
import { computePattern } from './core/array-model.js';
import { ChirpLab, chirpModel, lfmResponse } from './core/ChirpLab.jsx';
import { PropagationLab, beamHeightKm, groundRangeKm } from './core/PropagationLab.jsx';
import './core.css';

export const coreLabs = {
  pulse: PulseLab,
  range: RangeLab,
  doppler: DopplerLab,
  array: ArrayLab,
  chirp: ChirpLab,
  propagation: PropagationLab,
};

export const coreLabMeta = {
  pulse: { title: 'Pulse timing and range resolution' },
  range: { title: 'Radar range equation' },
  doppler: { title: 'Doppler velocity and aliasing' },
  array: { title: 'Phased-array antenna pattern' },
  chirp: { title: 'Linear FM pulse compression' },
  propagation: { title: 'Beam propagation and rain attenuation' },
};

/** Pure numerical cores, exposed for unit tests. */
export const labMath = {
  pulseModel,
  radarBudget,
  simulateDoppler,
  computePattern,
  chirpModel,
  lfmResponse,
  beamHeightKm,
  groundRangeKm,
};

export default coreLabs;
