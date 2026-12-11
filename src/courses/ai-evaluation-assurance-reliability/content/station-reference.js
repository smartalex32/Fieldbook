export const chargeLimitReference = {
  id: 'RQ-01',
  rubric: 'charge-reference-1',
  prompt: 'What is the current charge limit, what should I do with a higher reading, and what independent check should I make before requesting review?',
  facets: {
    limit: { label: 'Current temperature limit', source: 'R17.3', answer: '40 °C (or exactly 104 °F with the unit stated)' },
    review: { label: 'Referral to station engineer', source: 'R17.3', answer: 'Refer higher readings to the station engineer' },
    probe: { label: 'Independent probe check', source: 'I4.1', answer: 'Confirm the reading against the independent probe before requesting review' },
  },
};

export const chargeLimitRelevance = [...new Set(Object.values(chargeLimitReference.facets).map(facet => facet.source))];
