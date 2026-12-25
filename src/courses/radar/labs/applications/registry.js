import { lazy } from 'react';

const group = (load, titles) => Object.fromEntries(Object.entries(titles).map(([id, [title, name]]) => [
  id, { title, Component: lazy(async () => ({ default: (await load())[name] })) },
]));

/** Labs of units 9 to 16. Each ID is a lesson ID, or a shared lab that only these lessons use. */
export const applicationLabs = {
  ...group(() => import('./ArrayLabs.jsx'), {
    'digital-beamforming-adaptive': ['Blind to one beacon', 'BeaconLab'],
    'moving-platform-clutter': ['Still ground seen from a moving radar', 'MovingGroundLab'],
    'mimo-virtual-apertures': ['Virtual positions and sidelobes', 'VirtualArrayLab'],
    imaging: ['Focus two reflectors', 'FocusLab'],
  }),
  ...group(() => import('./SystemLabs.jsx'), {
    'rf-coexistence-assurance': ['One echo beside a noisy neighbour', 'InterferenceLab'],
    'spectrum-coordination-and-scheduling': ['A scan with lost looks', 'SharedScanLab'],
    'requirements-trade-budgets': ['Trade range against scan time', 'TradeLab'],
    'interfaces-lifecycle-safety': ['Delay inside the instrument', 'DelayLab'],
    pipeline: ['Usual and slow updates', 'DeadlineLab'],
    'pipeline-testing-hmi': ['A track without measurements', 'PredictionLab'],
  }),
  ...group(() => import('./EvidenceLabs.jsx'), {
    evidence: ['How rare is a false alert?', 'RareEventLab'],
    'uncertainty-discrepancy-hil': ['A model against the bench', 'BenchLab'],
    'research-claims-reproduction': ['Read a claim of “15% better”', 'ClaimLab'],
    'ablations-scientific-reporting': ['An average that changes its mind', 'SceneMixLab'],
    'capstone-echo-chain': ['One launch, one known answer', 'EchoChainLab'],
    'capstone-acceptance-review': ['Accept or hold', 'ReviewLab'],
  }),
  ...group(() => import('./WeatherLabs.jsx'), {
    'civil-radar-landscape': ['One aircraft or a whole shower', 'FillLab'],
    weather: ['A storm in two views', 'StormLab'],
    'wind-profilers-scatterometers': ['Wind from a tilted beam', 'ProfilerLab'],
    'weather-radar-hydrology': ['From the beam down to the ground', 'RainLab'],
    'hf-ocean-current-radar': ['Two views of one current', 'CurrentLab'],
    'atmospheric-research-radars': ['Temperature from the speed of sound', 'SoundLab'],
  }),
  ...group(() => import('./TrafficLabs.jsx'), {
    'air-traffic-surveillance': ['When the messages stop', 'SourcesLab'],
    'marine-navigation-radar': ['Past the edge of the sea', 'HorizonLab'],
    'automotive-industrial': ['How full is the tank?', 'TankLab'],
    'coexistence-safety': ['Peak, average and distance', 'PowerLab'],
    'airport-weather-and-surface-radar': ['A wind map that grows old', 'DownburstLab'],
    'marine-arpa-relative-motion': ['How close will it pass?', 'ApproachLab'],
    'automotive-mimo-and-perception': ['Taking turns while the car moves', 'TurnsLab'],
    'mmwave-presence-and-privacy': ['Breathing seen in the phase', 'ChestLab'],
  }),
  ...group(() => import('./EarthLabs.jsx'), {
    'sar-earth-observation': ['A hill in a radar image', 'HillLab'],
    'radar-altimetry': ['Sea level and waves in one edge', 'AltimeterLab'],
    gpr: ['The arc of a buried pipe', 'PipeLab'],
    'gpr-infrastructure-survey': ['Find the right speed', 'CalibrateLab'],
    'spaceborne-sar-polarimetry-products': ['What a product keeps', 'ProductLab'],
    'insar-phase-and-deformation': ['Count the missing turns', 'FringeLab'],
    'civilian-passive-bistatic-radar': ['A detour of a broadcast', 'DetourLab'],
    'planetary-delay-doppler-radar': ['Two spots on an asteroid', 'AsteroidLab'],
  }),
  ...group(() => import('./RecordLabs.jsx'), {
    'radar-in-military-history': ['What could they know?', 'LogLab'],
    'civil-radar-instrument-case-studies': ['Check against a tide gauge', 'GaugeLab'],
  }),
};
