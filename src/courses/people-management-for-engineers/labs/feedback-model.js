import { handoffs } from '../content/alder.js';

const openings = {
  assumption: '“You skipped verification again. I need you to take it seriously.”',
  observation: '“The usual link is absent, and review paused while we looked for evidence. Where could the reviewers find it?”',
};

export function feedbackCase(opening, alternateFound) {
  if (!Object.hasOwn(openings, opening)) throw new RangeError('Unknown feedback opening.');

  const wordingCheck = opening === 'assumption'
    ? 'The opening treats an absent link as a missed verification and assigns a motive. Revise it to the observable gap and the effect on review.'
    : 'The opening names the gap and pauses to ask for context. It gives Jules room to point to a record.';

  return {
    evidence: alternateFound ? handoffs.update : handoffs.second,
    opening: openings[opening],
    wordingCheck,
    nextStep: alternateFound
      ? 'Record that the approved alternate satisfied verification. Mira can ask Jules to surface the approved path and check with Inez whether the next reviewer can find it.'
      : 'Keep verification open. Ask Jules and Inez where the evidence may be and agree a supported check of the next handoff.',
    revisit: alternateFound
      ? 'Revisit at the next handoff if reviewers still need help locating the approved record.'
      : 'Revisit this claim if Inez finds a contemporaneous record or confirms a genuine gap.',
  };
}

/** Each part of the opening, and what the records say about it. */
export function openingParts(opening, alternateFound) {
  return opening === 'assumption'
    ? [['You skipped the check', alternateFound ? 'wrong' : 'unknown'], ['Take it seriously', 'guess']]
    : [['The link is absent', 'seen'], ['Review paused', 'seen'], ['Where is it?', alternateFound ? 'answered' : 'asked']];
}
