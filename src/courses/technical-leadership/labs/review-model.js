import { pilotRequirement } from '../content/case.js';

export function reviewEvidence({ minutes, archive, dashboard, recovery }) {
  const findings = [];
  if (minutes > pilotRequirement.maximumMinutes) {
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
  if (recovery !== 'rehearsed') {
    findings.push({
      evidence: 'Recovery evidence is missing.',
      next: 'Nadia confirms a rollback rehearsal on this combination with the queued records retained.',
    });
  }
  return { eligible: findings.length === 0, findings };
}
