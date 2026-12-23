import React from 'react';
import AdmissionLab from './AdmissionLab.jsx';
import BackfillLab from './BackfillLab.jsx';
import ClockLab from './ClockLab.jsx';
import ContactLab from './ContactLab.jsx';
import CostLab from './CostLab.jsx';
import ExchangeLab from './ExchangeLab.jsx';
import FilteringLab from './FilteringLab.jsx';
import HealthLab from './HealthLab.jsx';
import InferenceLab from './InferenceLab.jsx';
import LatencyLab from './LatencyLab.jsx';
import OtaLab from './OtaLab.jsx';
import OutageLab from './OutageLab.jsx';
import PlacementLab from './PlacementLab.jsx';
import ReconciliationLab from './ReconciliationLab.jsx';
import ResourceLab from './ResourceLab.jsx';
import RolloutLab from './RolloutLab.jsx';
import ThresholdLab from './ThresholdLab.jsx';
import WindowLab from './WindowLab.jsx';
import './edge-labs.css';

const labs = {
  placement: PlacementLab,
  latency: LatencyLab,
  filtering: FilteringLab,
  windows: WindowLab,
  resources: ResourceLab,
  threshold: ThresholdLab,
  inference: InferenceLab,
  exchange: ExchangeLab,
  contacts: ContactLab,
  outage: OutageLab,
  clocks: ClockLab,
  reconciliation: ReconciliationLab,
  backfill: BackfillLab,
  admission: AdmissionLab,
  ota: OtaLab,
  rollout: RolloutLab,
  health: HealthLab,
  costs: CostLab,
};

export default function EdgeLab({ kind, ...options }) {
  if (!Object.hasOwn(labs, kind)) return null;
  const Lab = labs[kind];
  return <Lab {...options} />;
}
