export const pilotRequirement = {
  observations: 200,
  maximumMinutes: 15,
  receivers: 'both the older archive importer and the new dashboard',
};

export const roleCard = [
  '**Mara, technical lead.** Decides which design to recommend and may approve technical entry to a one-gallery pilot under the charter. Technical entry means Mara agrees that the tested build is sound enough to be put forward for the pilot. It does not switch anything on. Nadia decides that. Mara also maintains the technical record and reopens it when a stated trigger occurs.',
  '**Ivo, Collections Data steward.** Owns the archive importer. Challenges evidence and must approve any change to the accepted archive contract. Directs his team’s implementation when work is agreed.',
  '**Nadia, Gallery Operations lead.** Confirms evidence from the rollback rehearsal, reserves the operating window and authorises or withholds live pilot activation. Owns the operating hold and recovery response.',
  '**Leena, engineering manager.** Confirms engineering availability and resolves staffing conflicts. Holds formal employment and performance responsibilities.',
  '**Sol, integration engineer.** Implements the agreed change and owns delegated test work within the stated limits. Brings findings and proposed changes back to the named decision owner.',
  '**Ruth, museum programme sponsor.** Can change the pilot scope or schedule after the affected authorities review the impact. A scope or schedule decision still needs each applicable technical, interface and operational approval.',
];

export const pilotOptions = {
  adapter: {
    label: 'Adapter',
    description: 'Translate once at the recorder boundary. The older archive and new dashboard keep their existing contracts. The extra translation needs upkeep.',
  },
  direct: {
    label: 'Direct upgrade',
    description: 'Make the recorder send the new format directly. Removing the adapter simplifies upkeep, but a receiver or contract change needs its owner’s agreement.',
  },
};

const { observations } = pilotRequirement;

export const reviewPackets = {
  bench: {
    label: 'Initial bench',
    archiveBuild: 'Import 1.4',
    outcomes: {
      adapter: { id: 'E-17', senderBuild: 'Adapter 2.1', minutes: 12, archive: observations, dashboard: observations, recovery: 'rehearsed' },
      direct: { id: 'E-18', senderBuild: 'Direct 3.0', minutes: 9, archive: 182, dashboard: observations, recovery: 'missing' },
    },
  },
  change: {
    label: 'New receiver',
    archiveBuild: 'Import 1.5',
    outcomes: {
      adapter: { id: 'E-19', senderBuild: 'Adapter 2.1', minutes: 16, archive: observations, dashboard: observations, recovery: 'rehearsed' },
      direct: { id: 'E-20', senderBuild: 'Direct 3.1', minutes: 9, archive: observations, dashboard: observations, recovery: 'missing' },
    },
  },
  repeat: {
    label: 'Follow-up',
    archiveBuild: 'Import 1.5',
    outcomes: {
      adapter: { id: 'E-21', senderBuild: 'Adapter 2.2', minutes: 15, archive: observations, dashboard: observations, recovery: 'rehearsed' },
      direct: { id: 'E-22', senderBuild: 'Direct 3.1', minutes: 9, archive: observations, dashboard: observations, recovery: 'rehearsed' },
    },
  },
};

export function buildCombination(packet, record) {
  return `${record.senderBuild} / ${packet.archiveBuild} / View 2.0`;
}

export function evidenceLine(packet, record) {
  const { id, minutes, archive, dashboard, recovery } = record;
  const rehearsal = recovery === 'rehearsed' ? 'rollback rehearsal recorded' : 'rollback rehearsal missing';
  return `${id} (${buildCombination(packet, record)}) · ${minutes} min replay window · archive ${archive}/${observations} matched · dashboard ${dashboard}/${observations} matched · ${rehearsal}.`;
}

export const protectedHours = 8;

export const debtItems = {
  adapter: {
    title: 'Consolidate adapter mappings',
    owner: 'Sol',
    cost: 10,
    avoidedPerUse: 2,
    activity: 'branch onboarding',
    reason: 'Two separate adapter mapping files require repeated reconciliation. The estimate comes from two walk-throughs with the integration lead and applies while branch onboardings still use the adapter.',
  },
  fixture: {
    title: 'Automate the replay fixture',
    owner: 'Sol',
    cost: 6,
    avoidedPerUse: 1,
    activity: 'rollback rehearsal',
    reason: 'A shared test fixture still needs manual setup. Estimate from three timed rehearsals.',
  },
  lookup: {
    title: 'Link archive evidence to runs',
    owner: 'Ivo',
    cost: 8,
    avoidedPerUse: 3,
    activity: 'archive audit',
    reason: 'A separate manifest was quicker to launch and now requires manual joining. Estimate from one timed audit.',
  },
};

export const debtWindows = {
  pilot: { label: 'Pilot month', totalHours: 24, uses: { adapter: 1, fixture: 5, lookup: 1 } },
  expansion: { label: 'Expansion', totalHours: 24, uses: { adapter: 5, fixture: 3, lookup: 1 } },
  reduced: { label: 'Reduced hours', totalHours: 18, uses: { adapter: 5, fixture: 3, lookup: 1 } },
};

export const debtItemIds = Object.keys(debtItems);

const { reduced } = debtWindows;

export const capstoneCapacity = `Leena confirms the reduced branch-expansion window: ${reduced.totalHours} h total, ${protectedHours} h protected, with expected activity counts of ${reduced.uses.adapter} branch onboardings, ${reduced.uses.fixture} rehearsals and ${reduced.uses.lookup} audit. The debt improvement work starts only after the live decision is held or made, within the stated residual capacity.`;
