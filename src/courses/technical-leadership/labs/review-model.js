import { pilotRequirement } from '../content/case.js';

export function reviewEvidence({ minutes, archive, dashboard, recovery }) {
  const findings = [];
  // A measured replay of the backlog takes a positive, finite number of minutes.
  if (minutes === undefined || minutes === null) {
    findings.push({
      evidence: 'Replay timing is missing.',
      next: 'Sol supplies the observed duration for this run or repeats the timed replay on this combination.',
    });
  } else if (!Number.isFinite(minutes) || minutes <= 0) {
    findings.push({
      evidence: 'Replay timing is invalid.',
      next: 'Sol checks the measurement and records a valid elapsed duration for this combination.',
    });
  } else if (minutes > pilotRequirement.maximumMinutes) {
    findings.push({
      evidence: 'Replay exceeded the time limit.',
      next: 'Sol repeats the review on a build that can finish within the agreed limit.',
    });
  }
  if (archive !== pilotRequirement.observations || dashboard !== pilotRequirement.observations) {
    findings.push({
      evidence: 'The receiver receipts do not reconcile.',
      next: 'Sol and the receiver owners check the missing or altered readings and repeat both reconciliations.',
    });
  }
  if (recovery === 'failed') {
    findings.push({
      evidence: 'The rollback rehearsal failed.',
      next: 'Nadia checks what failed and confirms a successful repeat on this combination with the queued records retained.',
    });
  } else if (recovery !== 'rehearsed') {
    findings.push({
      evidence: 'Recovery evidence is missing.',
      next: 'Nadia confirms a rollback rehearsal on this combination with the queued records retained.',
    });
  }
  return { eligible: findings.length === 0, findings };
}
