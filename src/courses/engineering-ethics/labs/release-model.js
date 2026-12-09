export const initialReleaseConditions = {
  evidence: 'open',
  boundaryEnforceable: false,
  signOffRecorded: false,
};

const hold = (finding, nextAction, reviewTrigger) => ({
  decision: 'Hold the change',
  canSignOff: false,
  finding,
  nextAction,
  reviewTrigger,
});

// The manual fallback is verified throughout. A sign-off is for the selected evidence scope.
export function evaluateRelease({ evidence, boundaryEnforceable, signOffRecorded }) {
  if (evidence !== 'staffed' && evidence !== 'full') {
    return hold(
      'The evidence leaves an operating condition unresolved.',
      'Operations keeps the verified manual service. The safety reviewer identifies what evidence is missing.',
      'Reconsider once an independent review verifies the intended or a narrower scope.',
    );
  }

  if (evidence === 'staffed' && !boundaryEnforceable) {
    return hold(
      'Staffed operation is verified. The change could still reach an unstaffed landing.',
      'Operations retains manual service and demonstrates that it can keep the change within the staffed scope.',
      'Reconsider when the boundary can be enforced, or when the reviewer verifies the full scope.',
    );
  }

  if (!signOffRecorded) {
    return {
      decision: 'Ready for an authority review',
      canSignOff: true,
      finding: evidence === 'staffed'
        ? 'The staffed scope is verified and enforceable.'
        : 'The full intended scope has independent verification.',
      nextAction: 'The duty lead reviews and signs the applicable scope. Operations retains manual service pending the decision.',
      reviewTrigger: 'Proceed only after the written decision covers these conditions.',
    };
  }

  if (evidence === 'staffed') {
    return {
      decision: 'Proceed within the staffed scope',
      canSignOff: true,
      finding: 'Staffed operation is independently verified, the boundary is enforceable and the duty lead signed this scope.',
      nextAction: 'Operations maintains staffing and keeps manual service available outside the approved scope.',
      reviewTrigger: 'Return to manual service and reopen review if staffing or boundary enforcement fails.',
    };
  }

  return {
    decision: 'Proceed within the full verified scope',
    canSignOff: true,
    finding: 'The intended operating conditions are independently verified and the duty lead signed this scope.',
    nextAction: 'Operations monitors those conditions and keeps the verified manual fallback available.',
    reviewTrigger: 'Return to manual service and reopen review if the version or operating conditions change.',
  };
}
