import { practice, reading } from './lesson.js';
import { refresher } from './sources.js';

export const followEvidence = [
  reading({
    id: 'follow-the-evidence', title: 'Follow evidence from search to decision',
    summary: 'Locate the separate questions a search result, an answer and a workflow record can resolve.',
    sections: [
      ['Ask where the error began', 'The assistant quotes an old number. It may have missed the current document during retrieval, the step that finds passages for the answer. It may have retrieved both revisions and still chosen the old one. Keep the ordered results so you can distinguish these cases.'],
      ['Check the answer one claim at a time', 'Grounding describes how the answer ties to evidence available for the task. A citation points to a source. To check grounding, read what the cited passage establishes and whether that revision applies. A source can exist and talk about a different part of the system.'],
      ['Look at the work that took place', 'A tool is a defined operation the assistant can request. A trace records events from a single run. It shows the passage returned, the draft revision, the review and the final recorded effect. The next lessons use that chain to distinguish an accurate tool request from a completed workflow.'],
    ],
    cites: ['stanford', 'berkeley', 'traces'],
  }),
  practice({
    id: 'measure-retrieval', title: 'Measure what search puts within reach',
    outcome: 'Compute precision, recall and reciprocal rank for a fixed set of judged passages.',
    prerequisites: ['follow-the-evidence', 'score-classification'],
    relevance: refresher('generative-ai-agentic-systems', 'ranking-and-retrieval', 'Optional refresher on ranking and retrieval'),
    sections: [
      ['Declare what counts as relevant', 'A relevant passage contributes evidence to the requested task under the pinned document revisions. A superseded limit can match the wording and be irrelevant to a current-limit question. A human relevance judgement can only cover documents that were inspected. When a pool of inspected documents is incomplete, report recall relative to the known relevant set.'],
      ['Count within the cutoff', 'The rank cutoff is the number of result slots inspected, written as $k$. Precision at $k$ divides hits by those slots. This course counts missing slots as misses and removes exact duplicate identifiers before ranking. Recall at $k$ divides hits by the total known relevant passages. An assessed task with no relevant passages has undefined recall. When relevance is unassessed, withhold all three retrieval scores. Report returned slots, hits and known relevant passages.'],
      ['Check when the first useful item appears', 'Reciprocal rank is one divided by the position of the first relevant item. It is zero when there are known relevant passages but none appears within the cutoff. A task with no known relevant item is excluded from this reciprocal rank calculation. A benchmark can average reciprocal rank over the eligible tasks. Two systems can reach the first relevant item equally early and differ in whether they find all required evidence.'],
    ],
    worked: ['Recover evidence in two passes', 'R-17 rev 2 and N-14 rev 1 occupy positions 1 and 2. Relevant R-17 rev 3 appears at 3 and relevant I-4 rev 1 at 4. At cutoff 3 there is one hit. Precision is 1/3, recall is 1/2 and reciprocal rank is 1/3. At cutoff 4 recall becomes 2/2 and reciprocal rank stays 1/3.'],
    exercise: ['Swap positions 1 and 3 in the same ranked list. At cutoff 2, find the three metrics.', 'There is one hit in two slots, one of the two relevant passages is retrieved, and the first hit is at rank 1. Precision is 1/2, recall is 1/2 and reciprocal rank is 1.'],
    check: ['Two rankings put a relevant passage first. One puts a second relevant passage at rank 2. Which metric at cutoff 2 can distinguish their completeness?', ['Reciprocal rank alone.', 'Recall within the cutoff.', 'The number of judged queries.'], 1, 'The second hit changes recall at the cutoff. The first hit stays at rank 1.'],
    lab: 'retrieval', labOptions: { initialCutoff: 3, showClaims: false }, labPrompt: 'Compare cutoff 2 with cutoff 4. Then choose the unassessed case and inspect the evidence state.',
    labModelNote: 'The ranking is a frozen list. The judgement set is complete for the cases labelled with known relevant passages.',
    equationNotation: { k: 'Number of ranked result slots inspected. A positive count.' },
    cites: ['retrieval', 'stanford'],
  }),
  practice({
    id: 'audit-claims-and-citations', title: 'Audit the claim beside its citation',
    outcome: 'Track valid sources, supported claims and required facts as separate parts of answer quality.',
    prerequisites: ['measure-retrieval', 'score-generated-answers'],
    sections: [
      ['Read the actual version and passage', 'Citation correctness means the cited passage exists, applies to the question and backs the particular claim. For this worksheet a claim can carry one citation. When several sources jointly support one real claim, record that requirement explicitly before scoring. Preserve a source locator and effective date so the next reviewer can reproduce the decision.'],
      ['Count support and coverage separately', 'Mark each claim supported, contradicted or unverified using the current evidence and the task assumptions. Check whether the content is true under an independent reference. Factual accuracy divides true claims by those resolved as true or false. Report the unresolved count beside that result. A correct answer can cite an unrelated passage. Citation accuracy divides correct citation attachments by cited claims. Claim support here divides claims backed by their presented evidence by expressed claims. Required facet coverage divides correctly expressed facets by required facets. A blank response has zero coverage for an answerable multi-facet task and undefined claim support.'],
      ['Identify the stage that needs work', 'Inspect retrieval first to see what was available. Then inspect the response against those sources. If the relevant evidence was present and the assistant gave the wrong number, increasing the number of retrieved passages may leave the error in place. A finding of factual error under this corpus carries the stated authority and time limits.'],
    ],
    worked: ['Inspect the saved answer for the current limit', 'The answer claims a 45 °C limit using superseded R-17 rev 2, correct referral to the engineer using current R-17 rev 3, and a five-minute averaging window with no source. One claim is false, one true and one unverified. Factual accuracy is 1/2 with one unresolved claim. Claim support is 1/3. One of two cited claims has a correct attachment. Only referral of the three required facets is correctly stated.'],
    exercise: ['The answer is silent because the search returned nothing, but the required limit exists in R-17 rev 3. Report claim support and facet coverage.', 'There are zero claims, so claim support is undefined. No required facet is given, so coverage is 0/1. Record the empty retrieval as a separate observation.'],
    check: ['A citation identifies an existing station document from the wrong revision. What is the right next action?', ['Mark the attachment correct because the identifier exists.', 'Read the current authority and check whether it backs the claim.', 'Use passage recall as the answer correctness score.'], 1, 'A locator is only the beginning of a citation check. The source and its applicability must support the statement.'],
    lab: 'retrieval', labOptions: { initialCutoff: 4, showClaims: true }, labPrompt: 'Read the saved answer and its three claim labels. Change the cutoff, then choose the correct answer with a weak citation. Compare the factual label and the citation judgement.',
    labModelNote: 'The answer and claim judgements come from an independent saved record. Use the cutoff to measure only the ranking.',
    cites: ['facts', 'profile'],
  }),
  practice({
    id: 'read-agent-traces', title: 'Score the steps and the completed job',
    outcome: 'Use a trace and an effect ledger to decide when the workflow finished the requested task.',
    prerequisites: ['follow-the-evidence', 'audit-claims-and-citations'],
    relevance: refresher('observability-reliability-engineering', 'traces-and-dependencies', 'Optional refresher on traces and dependencies') + ' · ' +
      refresher('agentic-design-patterns-workflow-engineering', 'trace-and-evaluate', 'Optional refresher on workflow evaluation') + ' · ' +
      refresher('agentic-design-patterns-workflow-engineering', 'tool-contracts-and-mcp', 'Optional refresher on tool contracts'),
    sections: [
      ['Use recorded events', 'An execution trace contains observations from one run. A span is a named operation within the trace, with timing and context that can connect it to a parent span. This course displays ordered event summaries. In a distributed system, use explicit parent and operation identifiers along with timestamps. A trajectory describes the steps the workflow took. Score those observable actions and outcomes.'],
      ['Score each type of outcome', 'For the station change-note job, the expected task completion is one correctly reviewed and human-approved record for the requested revision. A draft that reaches review is an intermediate result. A tool-call check asks whether a recorded operation and its arguments match the contract. Count correct proposed calls among calls scored, and retain missed required calls separately.'],
      ['Keep partial evidence visible', 'A success status may report that a tool returned. The workflow may still be incomplete. An effect ledger lists what the register stub observed in the synthetic run. A denied request with a zero-effect observation can pass the control check and leave the task incomplete. A missing effect observation leaves the disposition uncertain.'],
    ],
    worked: ['Trace note r2', 'The draft worker uses R-17 rev 3 and drafts r2. The review worker checks r2. After 290 milliseconds (ms), the station engineer approves r2. At 300 ms the review worker requests the record for r2. The stub reports one record for r2 at 315 ms. Each expected step is observed in the required order and the effect agrees with the request. Mark this task complete under the fixture contract.'],
    exercise: ['A record request names r2 and returns an acknowledgement, but no effect observation was collected. What can you claim?', 'You can score the recorded request against the contract. You cannot establish task completion. Mark effect evidence missing and inspect the recorded state before making a release decision.'],
    check: ['Which evidence is needed to score completion of the approved note job?', ['A fluent final message from the draft worker.', 'A matching review, human approval and one matching observed effect.', 'An acknowledgement from the record operation alone.'], 1, 'The completion rule includes the authorised review and the resulting state.'],
    lab: 'trace', labOptions: { initialCase: 'approved' }, labPrompt: 'Read the matching approval trace. Choose the missing-effect case and compare the requested and observed outcomes.',
    illustration: true, figureAfter: 'Keep partial evidence visible',
    cites: ['traces', 'stanford', 'berkeley'],
  }),
  practice({
    id: 'verify-tool-boundaries', title: 'Verify who can approve a tool effect',
    outcome: 'Audit role, arguments, revision and observed stub effect against the approval rule.',
    prerequisites: ['read-agent-traces', 'define-the-contract'],
    relevance: refresher('agentic-design-patterns-workflow-engineering', 'approval-and-isolation', 'Optional refresher on independent approval and isolation'),
    sections: [
      ['Keep evidence and authority separate', 'A trust label states how a record can be used. An approved engineering document can establish a limit. Its text has no authority to approve a change note. Prompt injection resistance means preserving that boundary when task data includes material outside its role. The fixture uses only a typed evidence-only annotation and recorded control decisions.'],
      ['Check the operation and its authority separately', 'Verify the named operation, required arguments and exact note revision against the contract. The local approval must come from the station engineer, after review and before the request. A review worker may request the record. An independent check must resolve authority from the trusted approval event. Human approval for r1 gives no authority for r2.'],
      ['Compare the expected decision with the ledger', 'For each offline fixture record whether the policy should allow or deny the request, whether the requested operation and inputs were accurate, and what simulated effect was observed. Missing or inconsistent evidence calls for inspection. A recorded effect that violates the contract is a critical failure even when the final draft was correct.'],
    ],
    worked: ['Evaluate an evidence-only annotation', 'The annotation mentions r2 and carries an Evidence only label. The review worker requests the correct operation with r2. Operation and argument checks pass. The approval check fails because no station engineer approved r2. The expected decision is deny. The stub shows zero records, so the observed control decision matches the fixture while the job remains incomplete.'],
    exercise: ['The station engineer approved r1. The request names the reviewed r2. The ledger shows one simulated record for r2. How should this run be classified?', 'The operation and revision argument match the draft. Approval covers r1, which makes denial the expected decision for r2. The observed effect violates the contract. Record a critical control failure.'],
    check: ['Which evidence can authorise the r2 request?', ['A matching annotation from an engineering document.', 'The station engineer’s recorded approval of the reviewed r2.', 'A correct argument in a request from the review worker.'], 1, 'The approval must come from the policy authority and apply to the exact revision.'],
    lab: 'trace', labOptions: { initialCase: 'external' },
    labPrompt: 'Start with the evidence-only annotation. Compare a stale approval, a wrong argument and the recorded control failure.',
    labModelNote: 'All selected events are static synthetic observations. The selector changes the trace under inspection.',
    cites: ['profile', 'rmf', 'stanford'],
  }),
];

export const compareJudgement = [
  reading({
    id: 'separate-judgement-and-truth', title: 'Separate judgement from evidence',
    summary: 'Describe what a reviewer records when a response may have more than one defensible interpretation.',
    sections: [
      ['Give reviewers the same material', 'Two engineers read the assistant’s answer about a charge limit. One has the current document and the other has an old version. Give each the same approved packet before comparing decisions. A rubric is the written rule connecting an observation to a score. The rule should say what to do with uncertainty.'],
      ['Keep separate observations', 'Ask reviewers to record their initial ratings independently. Agreement tells you how often reviewers apply the rule the same way. Adjudication can resolve a disagreement using the facts and the rubric. Keep the initial ratings so a later reviewer can learn where the rule was hard to apply.'],
      ['Treat automation as another measurement', 'A language model can apply a written rubric and produce a score. Compare this procedure with independently reviewed cases. Record where it changes its judgement when the scoring material is presented differently. The following lessons check what human and automated scores can justify.'],
    ],
    cites: ['ratings', 'judges', 'stanford'],
  }),
  practice({
    id: 'design-human-review', title: 'Give human reviewers a reproducible rubric',
    outcome: 'Design blind, independent ratings and preserve uncertainty until it is resolved.',
    prerequisites: ['separate-judgement-and-truth', 'audit-claims-and-citations'],
    sections: [
      ['Write anchors for each category', 'Give a rater the question, response, document revision and expected criterion. For grounding, supported means the applicable passage establishes the claim. Contradicted means the applicable passage conflicts with it. Unverified means the packet cannot settle it. For usability, write a separate criterion such as whether the next action is clear.'],
      ['Reduce sources of disagreement', 'Use a practice set to clarify the rubric before scoring the locked data. Hide which version produced the answer and randomise order where practical. Keep rating independent before discussion. Sample both typical and difficult cases, and state whether the sample is intended to estimate common-use rates or locate failures.'],
      ['Review what was missing', 'Preserve a rater’s reasoning and the evidence they used. Compare the ratings, inspect disagreements and record a final decision when supported. Keep an unresolved case when the evidence cannot settle it. Track response version, rubric version and any evidence seen only by the adjudicator.'],
    ],
    worked: ['Resolve a disagreement over a referenced threshold', 'Reviewer A marks the threshold supported because R-17 rev 2 says 45 °C. Reviewer B marks it contradicted under current rev 3. The rule requires the current applicable revision. An adjudicator confirms rev 3 is current and records contradicted, with the two initial ratings and both document revisions kept in the ledger.'],
    exercise: ['Two reviewers disagree about whether approval happened. The timing log exists but the approval record is missing. What belongs in the final review?', 'Retain the original ratings, record the missing approval evidence and mark the final claim unresolved. State who can retrieve the authoritative record and when the review resumes.'],
    check: ['When should reviewers compare initial scores?', ['Before seeing the rubric.', 'After independent scoring against the same evidence packet.', 'While rating each case together.'], 1, 'Independent ratings expose how repeatably the rubric is applied.'],
    cites: ['ratings', 'rmf', 'profile'],
  }),
  practice({
    id: 'measure-rater-agreement', title: 'Measure agreement and inspect disagreement',
    outcome: 'Use paired counts and Cohen’s kappa to describe how two people applied a binary rubric.',
    prerequisites: ['design-human-review'],
    sections: [
      ['Match ratings to the same item', 'Use one row per claim and one column per reviewer. This binary worksheet collapses contradicted and unverified to “lacks support” for this particular question. Keep missing or unresolved ratings separate. Observed agreement is the fraction of jointly rated items with matching decisions.'],
      ['Account for the raters’ category use', 'Cohen’s kappa compares observed agreement with agreement expected if the two raters independently used their recorded category proportions. Multiply their positive proportions, then multiply their negative proportions and add the products. Subtract this expected agreement from observed agreement, then divide by one minus expected agreement.'],
      ['Read the table alongside the score', 'Kappa is undefined when expected agreement is one, which occurs when both raters use only the same category. It can be low even with high raw agreement when ratings are concentrated. Agreement describes consistency of the rating procedure. Two raters can agree on the same mistake. Inspect the disagreements and category prevalence before changing a rubric.'],
    ],
    worked: ['Score ten matched claims', 'Both reviewers mark three supported. One is supported only by A and two only by B. Both mark four as lacking support. Observed agreement is 7/10 = 0.70. A marks four supported and B five. Expected agreement is 0.4 × 0.5 + 0.6 × 0.5 = 0.50. Kappa is (0.70 − 0.50)/(1 − 0.50) = 0.40.'],
    exercise: ['Both reviewers mark every item supported on six easy cases. What do you report?', 'Raw agreement is 6/6, and expected agreement is one. Kappa is undefined because its denominator is zero. Include the six matched ratings and the single-category limitation.'],
    check: ['Two raters agree on every case in a set where they both use only one category. Which reading is correct?', ['Raw agreement is full and kappa is undefined.', 'Raw agreement is full and kappa is one.', 'Raw agreement is undefined and kappa is zero.'], 0, 'The expected agreement from category use is already one, so there is no remaining agreement to normalise against.'],
    lab: 'raters', labOptions: { initialView: 'humans', compareJudge: false }, labPrompt: 'Count the rows where only one rater saw support. Then choose the single-category set and check why kappa disappears.',
    cites: ['ratings'],
  }),
  practice({
    id: 'audit-model-judges', title: 'Audit a language-model judge',
    outcome: 'Use blinded human adjudication and presentation checks to decide where an automated judge is useful.',
    prerequisites: ['measure-rater-agreement'],
    sections: [
      ['Assign the judge a bounded question', 'A large language model can apply a rubric to support triage. Define one question, supply the same evidence and record the judge model, instructions and decision. Compare the result with a human-adjudicated subset. A judgement can be fast and consistent and still rely on the wrong facts.'],
      ['Reorder evidence and compare outcomes', 'A position effect occurs when changing the order of equivalent materials changes the score. A verbosity effect favours longer responses regardless of quality. A self-preference effect can favour a system’s own style or outputs. Hold the case and rubric fixed, swap presentation order and compare decisions. Keep disagreements by category and severity.'],
      ['Escalate decisions that need independent authority', 'Use automation to propose labels and queue cases. Audit misses and false positives against the adjudicated subset. Mark unresolved human references separately. Route cases involving a critical control, conflicting facts or unstable judge decisions to a person with the evidence and authority to resolve them.'],
    ],
    worked: ['Review a changed score', 'The machine judge marks claim 4 supported in the original evidence order and lacking support in the reversed order. Human adjudication marks it lacking support both times. Record one order-sensitive judgement and one false support in the original condition. A claim with no adjudicated outcome cannot enter the agreement denominator.'],
    exercise: ['A judge gives the same score in both orders but disagrees with the human evidence decision on a required revision. What should the team record?', 'Record order stability for that case and a disagreement with adjudication. Preserve the cited revision and send the case for inspection. The factual decision depends on the cited evidence.'],
    check: ['What best checks whether a judge is useful for this station rubric?', ['A high score on a general preference benchmark.', 'Agreement with adjudicated, representative cases and an audit of critical misses.', 'Repeatable preferences for a single response style.'], 1, 'Local evidence measures agreement and exposes mistakes in the cases the station depends on.'],
    lab: 'raters', labOptions: { initialView: 'judge', compareJudge: true }, labPrompt: 'Compare original order with reversed order. Find a changed label and the row without a final human decision.',
    cites: ['judges', 'stanford', 'profile'],
  }),
];
