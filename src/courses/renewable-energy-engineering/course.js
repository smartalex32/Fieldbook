import { lazy } from 'react';
import { accounting, solar } from './content/foundations.js';
import { alternative, movingFluids } from './content/applied.js';
import { design, operations } from './content/advanced.js';
import { alternativePathways } from './content/alternative-pathways.js';
import { storage } from './content/storage.js';
import { capstone, unitChecks } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';
import equationNotation from './content/equation-notation.js';

const lab = (title, load) => ({ title, Component: lazy(load) });
const unit = (id, title, lessons, assessment) => ({ id, title, lessons, assessment });

export default {
  id: 'renewable-energy-engineering',
  equationNotation,
  title: 'Renewable Energy & Energy Storage',
  summary: 'Compare renewable energy sources and ways to store energy, then size a power system for a research station that operates off the grid.',
  overview: {
    discipline: 'energy',
    difficulty: 'Foundations',
    minutes: 626,
    audience: 'STEM professionals learning renewable resource assessment, energy storage and system design.',
    prerequisites: [
      { label: 'Start with algebra, basic trigonometry and descriptive statistics. Before dispatch, be ready to convert interval-average kW to kWh and track an inventory with efficiencies. Before economics, be ready to evaluate powers and ratios. The lessons teach the dispatch and discounting procedures. Power Systems Engineering is optional background.' },
    ],
    objectives: [
      'Distinguish energy, peak power, efficiency, availability and resource variability.',
      'Predict wind, solar, hydro, geothermal and wave output under stated conditions and assess site trade-offs.',
      'Compare electrochemical, mechanical, thermal and hydrogen storage for short pulses, daily cycling and multi-day shortages.',
      'Dispatch and size a hybrid station under baseline and stressed conditions.',
      'Compare designs using discounted costs, delivered service and life-cycle evidence.',
    ],
  },
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Measure energy flows and predict how solar resources become heat or electricity.',
      units: [
        unit('energy-accounting', 'Energy accounting', accounting, unitChecks.accounting),
        unit('solar-conversion', 'Solar conversion', solar, unitChecks.solar),
      ],
    },
    {
      id: 'applied',
      title: 'Applied',
      description: 'Model turbines and other renewable pathways, then follow charge through a battery.',
      units: [
        unit('moving-fluids', 'Moving fluids', movingFluids, unitChecks.movingFluids),
        unit('alternative-renewables-cells', 'Alternative renewables and battery cells', alternative, unitChecks.alternative),
        unit('alternative-generation-pathways', 'Alternative generation in practice', alternativePathways, unitChecks.pathways),
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced',
      description: 'Operate storage and flexible loads, then compare time-coupled microgrid designs.',
      units: [
        unit('storage-operations', 'Storage and operations', operations, unitChecks.operations),
        unit('storage-technologies-and-design', 'Energy storage technologies and design', storage, unitChecks.storage),
        unit('microgrid-design', 'Microgrid design', design, unitChecks.design),
      ],
    },
  ],
  capstone,
  glossary,
  reference,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'load-day': lab('Build a day of energy use', () => import('./labs/LoadLab.jsx')),
    'heat-machine': lab('Heat engine and heat pump', () => import('./labs/HeatMachineLab.jsx')),
    'solar-geometry': lab('Sun angle and incident beam', () => import('./labs/SolarLab.jsx')),
    'pv-curves': lab('Module I–V and P–V curves', () => import('./labs/ModuleLab.jsx')),
    'inverter-day': lab('Size an inverter for a solar array', () => import('./labs/InverterLab.jsx')),
    'wind-site': lab('Turn a windy site into energy', () => import('./labs/WindSiteLab.jsx')),
    'wind-curves': lab('Turbine power and the ideal extraction ceiling', () => import('./labs/WindLab.jsx')),
    'head-and-flow': lab('Head, flow and stored water', () => import('./labs/HydroLab.jsx')),
    'cell-paths': lab('Follow charge through a cell', () => import('./labs/CellLab.jsx')),
    'farm-wakes': lab('Turn the wind on a wind farm', () => import('./labs/FarmLab.jsx')),
    'river-split': lab('Share a river with a turbine', () => import('./labs/RiverLab.jsx')),
    'tidal-stream': lab('Run a tidal turbine for two weeks', () => import('./labs/TideLab.jsx')),
    'battery-charging': lab('Battery charging and current taper', () => import('./labs/ChargingLab.jsx')),
    'aged-pack': lab('Size a battery for its last year', () => import('./labs/PackLab.jsx')),
    'flow-battery': lab('Tank and stack of a flow battery', () => import('./labs/FlowBatteryLab.jsx')),
    'fast-store': lab('Serve a one-minute pulse', () => import('./labs/FastStoreLab.jsx')),
    'thermal-storage': lab('Heat storage and electricity recovery', () => import('./labs/ThermalLab.jsx')),
    'hydrogen-chain': lab('Work back from a load to hydrogen', () => import('./labs/HydrogenLab.jsx')),
    'storage-duration': lab('Storage duration and recharge', () => import('./labs/DurationLab.jsx')),
    'station-dispatch': lab('Research station dispatch', () => import('./labs/DispatchLab.jsx')),
    'unit-cost': lab('Discount costs and energy', () => import('./labs/CostLab.jsx')),
  },
};
