export const sources = {
  stanford: { label: 'Stanford CS 329T, Fall 2025 syllabus, weeks 1–6', url: 'https://web.stanford.edu/class/cs329t/syllabus.html' },
  berkeley: { label: 'UC Berkeley CS 294/194-196, Fall 2024 syllabus, knowledge assistants through capability measurement', url: 'https://rdi.berkeley.edu/llm-agents/f24' },
  rmf: { label: 'NIST AI RMF 1.0, §3 and Tables 1–4', url: 'https://doi.org/10.6028/NIST.AI.100-1' },
  profile: { label: 'NIST Generative AI Profile, §2, Measure 2.3–2.5 and Appendix A.1.4', url: 'https://doi.org/10.6028/NIST.AI.600-1' },
  helm: { label: 'Liang et al., Holistic Evaluation of Language Models, scenarios and metrics', url: 'https://arxiv.org/abs/2211.09110v2' },
  precision: { label: 'Manning, Raghavan and Schütze, Introduction to Information Retrieval, §8.3', url: 'https://nlp.stanford.edu/IR-book/html/htmledition/evaluation-of-unranked-retrieval-sets-1.html' },
  retrieval: { label: 'Manning, Raghavan and Schütze, Introduction to Information Retrieval, §8.4', url: 'https://nlp.stanford.edu/IR-book/html/htmledition/evaluation-of-ranked-retrieval-results-1.html' },
  ratings: { label: 'Manning, Raghavan and Schütze, Introduction to Information Retrieval, §8.5', url: 'https://nlp.stanford.edu/IR-book/html/htmledition/assessing-relevance-1.html' },
  cohen: { label: 'Cohen, A Coefficient of Agreement for Nominal Scales, pp. 37–46', url: 'https://doi.org/10.1177/001316446002000104' },
  calibration: { label: 'Guo et al., On Calibration of Modern Neural Networks, §2, pp. 1321–1323', url: 'https://proceedings.mlr.press/v70/guo17a.html' },
  brier: { label: 'Scikit-learn, Brier score loss, binary mean squared probability error', url: 'https://scikit-learn.org/stable/modules/generated/sklearn.metrics.brier_score_loss.html' },
  facts: { label: 'Min et al., FActScore, §2, atomic fact evaluation', url: 'https://aclanthology.org/2023.emnlp-main.741/' },
  judges: { label: 'Zheng et al., Judging LLM-as-a-Judge, v4 §3.3, pairwise answer order', url: 'https://arxiv.org/html/2306.05685v4#S3.SS3' },
  wilson: { label: 'NIST/SEMATECH e-Handbook, §7.2.4.1, Wilson score interval', url: 'https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm' },
  paired: { label: 'Statsmodels, McNemar test, exact binomial option', url: 'https://www.statsmodels.org/stable/generated/statsmodels.stats.contingency_tables.mcnemar.html' },
  traces: { label: 'OpenTelemetry, Traces and Spans', url: 'https://opentelemetry.io/docs/concepts/signals/traces/' },
};

export const refresher = (course, lesson, label) => '[' + label + '](#course/' + course + '/' + lesson + ')';
