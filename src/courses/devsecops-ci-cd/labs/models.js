const jobs = [
  { id: 'Build', minutes: 4, stage: 0, after: [] },
  { id: 'Style', minutes: 8, stage: 0, after: [] },
  { id: 'Unit', minutes: 1, stage: 1, after: ['Build'] },
  { id: 'Integration', minutes: 7, stage: 1, after: ['Build'] },
  { id: 'Package', minutes: 3, stage: 2, after: ['Style', 'Unit', 'Integration'] },
];

/** Jobs that must finish before `id` can start. */
export function jobsBefore(mode, id) {
  const job = jobs.find(item => item.id === id);
  return mode === 'stages' ? jobs.filter(prior => prior.stage < job.stage).map(prior => prior.id) : job.after;
}

// Jobs are in dependency order. Each occupies one identical slot for its full
// duration. At a shared start time, ready jobs are dispatched in listed order,
// except that a job named in `first` goes before the others.
export function schedulePipeline(mode, slots, first) {
  if (!['stages', 'dag'].includes(mode) || !Number.isInteger(slots) || slots < 1) {
    throw new RangeError('Choose a scheduling mode and at least one runner slot.');
  }
  const prerequisites = new Map(jobs.map(job => [job.id, jobsBefore(mode, job.id)]));
  const dispatchOrder = [...jobs].sort((a, b) => Number(b.id === first) - Number(a.id === first));
  const earliestFinish = new Map();
  for (const job of jobs) {
    const parents = prerequisites.get(job.id);
    earliestFinish.set(job.id, job.minutes + Math.max(0, ...parents.map(id => earliestFinish.get(id))));
  }

  const completed = new Set();
  const scheduled = new Map();
  let active = [];
  let time = 0;
  while (completed.size < jobs.length) {
    for (const job of dispatchOrder) {
      if (active.length === slots) break;
      if (!scheduled.has(job.id) && prerequisites.get(job.id).every(id => completed.has(id))) {
        const entry = { id: job.id, start: time, finish: time + job.minutes };
        scheduled.set(job.id, entry);
        active.push(entry);
      }
    }
    time = Math.min(...active.map(job => job.finish));
    for (const job of active) {
      if (job.finish === time) completed.add(job.id);
    }
    active = active.filter(job => job.finish > time);
  }
  return {
    elapsed: time,
    bound: Math.max(...earliestFinish.values()),
    jobs: jobs.map(job => scheduled.get(job.id)),
  };
}

export const advisoryAgeLimit = 7;

// Every source, when available, supplies approved, exact and verified inputs.
// Times are fixed download estimates in seconds. Age is elapsed days.
export function evaluateDependencies({ connected, warmCache, completeMirror, advisoryAge }) {
  if (!completeMirror && !connected) {
    return { input: 'Missing approved input', seconds: null, decision: 'Build held' };
  }
  const input = !completeMirror ? 'Approved upstream' : warmCache ? 'Verified cache' : 'Approved mirror';
  const seconds = { 'Approved upstream': 120, 'Verified cache': 5, 'Approved mirror': 45 }[input];
  const decision = advisoryAge > advisoryAgeLimit ? 'Promotion held: stale advisory data' : 'Evidence checks pass';
  return { input, seconds, decision };
}

export const serviceErrorLimit = 2;
export const candidateErrorLimit = 3;
const previousError = 0.5;

// Inputs are percentages, with traffic in 5 percentage-point steps and errors
// in 0.5 point steps in the lab. A limit equal to the reading is allowed.
export function evaluateRollout({ traffic, candidateError, compatible, rollbackRequested }) {
  const mixedError = ((100 - traffic) * previousError + traffic * candidateError) / 100;
  const candidateBreach = traffic > 0 && candidateError > candidateErrorLimit;
  const serviceBreach = mixedError > serviceErrorLimit;
  let decision = candidateBreach || serviceBreach ? 'Hold traffic' : 'Within model limits';
  if (rollbackRequested) {
    decision = compatible ? 'Image rollback eligible' : 'Image rollback blocked by stored state';
  }
  return { mixedError, candidateBreach, serviceBreach, decision };
}

const normalBuild = '09:00 · Pipeline 217 produced candidate B.';
const normalAdmission = '09:02 · Production admitted B under release policy 4.';
export const failureScenarios = {
  connectivity: {
    observation: '09:08 · Last accepted observation is 240 s old. Freshness objective: at most 120 s.',
    records: [normalBuild, normalAdmission, '09:06 · Digest B captured record 42. The station could not establish a connection to ingest.'],
    boundary: 'Runtime delivery to ingest',
    confirmation: 'Confirm that ingest durably accepts a fresh record with its sequence and timestamp.',
    required: 3,
  },
  input: {
    observation: '09:08 · Observations are fresh on digest A. Candidate B has not appeared.',
    records: ['09:00 · Pipeline 217 stopped: locked encoder-lib 2.3 was absent from the approved mirror.', 'No admission request arrived.', '09:08 · Digest A continues to submit observations.'],
    boundary: 'Build input resolution',
    confirmation: 'Restore the verified input, run the build again and record the resulting candidate identity.',
    required: 1,
  },
  admission: {
    observation: '09:08 · Observations are fresh on digest A. Candidate B has not appeared.',
    records: [normalBuild, '09:02 · B was held: its authenticated builder did not satisfy policy 4.', '09:08 · Digest A continues to submit observations.'],
    boundary: 'Production admission',
    confirmation: 'Obtain evidence from an eligible build and confirm that the exact new candidate passes admission.',
    required: 2,
  },
  state: {
    observation: '09:08 · Last accepted observation is 240 s old. Freshness objective: at most 120 s.',
    records: [normalBuild, normalAdmission, '09:06 · Digest B failed while reading the existing observation schema. No new record was sent.'],
    boundary: 'Runtime state compatibility',
    confirmation: 'Apply the approved compatible recovery and confirm preserved records and fresh ingest.',
    required: 3,
  },
};

export function inspectFailure(fault, layers) {
  const scenario = failureScenarios[fault];
  const recordCount = Math.max(0, Math.min(layers, scenario.records.length));
  return {
    observation: scenario.observation,
    records: scenario.records.slice(0, recordCount),
    boundary: recordCount >= scenario.required ? scenario.boundary : null,
    confirmation: recordCount >= scenario.required ? scenario.confirmation : null,
  };
}
