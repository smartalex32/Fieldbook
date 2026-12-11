import React from 'react';
import { LatencyLab, PlacementLab } from './PlacementLabs.jsx';
import { FilteringLab, InferenceLab } from './ProcessingLabs.jsx';
import ResourceLab from './ResourceLab.jsx';
import { OtaLab, OutageLab, ReconciliationLab } from './RecoveryLabs.jsx';
import './edge-labs.css';

const labs = {
  placement: PlacementLab,
  latency: LatencyLab,
  filtering: FilteringLab,
  resources: ResourceLab,
  inference: InferenceLab,
  outage: OutageLab,
  reconciliation: ReconciliationLab,
  ota: OtaLab,
};

export default function EdgeLab({ kind, ...options }) {
  if (!Object.hasOwn(labs, kind)) return null;
  const Lab = labs[kind];
  return <div className="extra-lab edge-lab"><Lab {...options} /></div>;
}
