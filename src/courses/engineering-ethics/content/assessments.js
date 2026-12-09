export const dutiesAssessment = {
  id: 'review-professional-duties',
  title: 'Review professional duties',
  description: 'Analyse who bears a decision’s effects, the source of an obligation and the independence of the review.',
  questions: [
    {
      id: 'absent-riders', lessonId: 'engineers-and-the-public',
      prompt: 'A maintenance closure is within the operator’s authority. Its main cost falls on riders with few accessible alternatives. What should the engineer raise at the review?',
      choices: ['The lost access, the riders affected and the feasibility of an accessible interim service', 'The closure’s total length and the service plan for the route with the most daily riders', 'The operator’s approval history and the number of other routes that use the same procedure'],
      correct: 0, explanation: 'The ethical review needs the distribution of burdens and a realistic way to reduce them. Aggregate service measures can miss riders with few alternatives.',
    },
    {
      id: 'verify-adoption', lessonId: 'duties-and-authority',
      prompt: 'An employer adopts a professional code for a project. A manager concludes the code also creates a reporting duty to the local licensing board. What would establish that duty?',
      choices: ['The employer’s adoption record and a supervisor’s written approval of the reporting recipient', 'The binding local provision and confirmation that the role, activity and conditions fall within it', 'The code’s issuing body and another employer’s practice for a similar project'],
      correct: 1, explanation: 'A legal reporting duty depends on an applicable legal source and its facts. The employer’s adoption can establish a separate organisational requirement.',
    },
    {
      id: 'move-judgement', lessonId: 'declare-and-manage-conflicts',
      prompt: 'A vendor linked to your household meets the same published criteria as other bidders and offers shorter lead time. You previously chose which bids to show the panel. What is the most defensible next action?',
      choices: ['Disclose the interest to the panel and ask it to vote on the shortlist you prepared', 'Transfer the final award signature and stay on the panel as a scoring member', 'Disclose the interest and ask the procurement lead to assign independent review from the original bids'],
      correct: 2, explanation: 'The shortlist shapes the award. Independent review has to include that upstream choice. The vendor’s lead-time evidence can remain in the comparison.',
    },
  ],
};

export const evidenceAssessment = {
  id: 'review-evidence-and-safety',
  title: 'Review evidence, safety and research',
  description: 'Use evidence within its limits, preserve its provenance and protect people affected by a decision.',
  questions: [
    {
      id: 'limit-claim', lessonId: 'evidence-before-release',
      prompt: 'A staffed test passed. The report has no unstaffed results, and both conditions are required for the proposed release. How should the engineer describe the finding?',
      choices: ['Report a failure under unstaffed conditions because the release criteria are unmet', 'Report a staffed pass and an unresolved unstaffed condition that blocks this release scope', 'Report the release criterion passed provisionally because the equipment version was the same'],
      correct: 1, explanation: 'The evidence establishes a staffed pass. The unstaffed condition remains unresolved and still prevents approval of the broader scope.',
    },
    {
      id: 'enforce-boundary', lessonId: 'safety-release-decisions',
      prompt: 'A staffed-only release passes review, but the scheduling team cannot guarantee that the change will stay disabled at unstaffed sites. A verified manual service remains available. What should the engineer recommend?',
      choices: ['Offer the limited release whenever a supervisor is scheduled and monitor for exceptions', 'Ask the duty lead to accept the coverage gap and record it as an operating assumption', 'Hold the change, retain manual service and require evidence that the operating boundary can be enforced'],
      correct: 2, explanation: 'Verification for a limited scope depends on staying inside it. Keep the safe interim service and ask for evidence that the boundary works in operation.',
    },
    {
      id: 'preserve-counts', lessonId: 'preserve-data-integrity',
      prompt: 'A public summary calls a trial complete. The ledger records 18 classifiable passes and two unresolved attempts. What correction preserves the most useful information?',
      choices: ['Report 20 attempts, 18 classifiable passes and two unresolved attempts, with the criteria and ledger reference', 'Report 18 eligible passes and leave the unresolved attempts for the internal repair log', 'Report 18 passes and two failures, so the stated total includes every attempted run'],
      correct: 0, explanation: 'The revised claim preserves the attempted population and distinguishes an unresolved attempt from a known failure. Supply the basis and notify users of the original claim.',
    },
    {
      id: 'review-before-recruitment', lessonId: 'protect-research-participants',
      prompt: 'An apprentice usability study moves from anonymous timed tasks to named recordings accessible to supervisors. What should the team do before collecting the recordings?',
      choices: ['Confirm that participants signed the existing form and include a data security note with the recordings', 'Document the change and seek a determination or review through the designated office before proceeding', 'Set the files to restricted access and ask the office to review the final report before publication'],
      correct: 1, explanation: 'Identification and supervisor access materially change the risks and consent needs. Independent review belongs before the changed activity.',
    },
  ],
};

export const informationAssessment = {
  id: 'review-information-decisions',
  title: 'Review duties around information',
  description: 'Choose what to share, where to share it and who has authority over its use.',
  questions: [
    {
      id: 'restricted-follow-up', lessonId: 'coordinate-a-disclosure',
      prompt: 'A restricted report about possible resident exposure remains unassigned after the agreed follow-up. What supports corrective action while limiting further exposure?',
      choices: ['Escalate the abstract impact, restricted reference and missed follow-up to the designated security and privacy owners', 'Publish the restricted summary to the user discussion board and invite the operator to confirm its status', 'Mark the report acknowledged and wait for support to finish investigating the queue'],
      correct: 0, explanation: 'The designated owners can coordinate triage, remediation and any notification assessment. The restricted reference allows access control to stay in place.',
    },
    {
      id: 'limit-planning-data', lessonId: 'design-for-privacy',
      prompt: 'A staffing forecast works at area and week level. Analysts want identifiable dispatch histories in case the next project needs them. What is the best current design?',
      choices: ['Give analysts the full history after removing names, with detailed timestamps and persistent codes', 'Provide area and week counts with small-group safeguards, and review additional uses separately', 'Replicate the histories to planning storage and allow only the forecasting team to read them'],
      correct: 1, explanation: 'The request calls for more data than the current purpose needs. Pseudonyms and restricted access still leave identifiable information in an unnecessary store.',
    },
    {
      id: 'permission-for-distribution', lessonId: 'check-rights-before-reuse',
      prompt: 'An engineer finds a diagram with the author’s name and no verifiable licence. The public guide needs an illustration. How should publication proceed?',
      choices: ['Credit the author and publish the lowest-resolution version that reads clearly', 'Request internal permission from the project sponsor and proceed with the public version', 'Verify permission for publication or use an original or rights-cleared alternative'],
      correct: 2, explanation: 'Credit and permission serve different purposes. Verify the source and applicable terms for the intended distribution.',
    },
  ],
};

export const accountabilityAssessment = {
  id: 'review-public-impact',
  title: 'Review public impact and accountability',
  description: 'Test the scope of a comparison and connect monitoring to accountable action.',
  questions: [
    {
      id: 'shifted-burden', lessonId: 'compare-environmental-burdens',
      prompt: 'Two locker designs provide equivalent service. The new design uses less electricity on site, and its manufacture and retirement are unexamined. What can the team conclude?',
      choices: ['The new design has lower life-cycle impact if the annual electricity estimate is well supported', 'The new design has a site-electricity advantage under the stated assumptions, with other burdens unresolved', 'The site comparison establishes an emissions advantage when the designs have equal service life'],
      correct: 1, explanation: 'The measurement covers site electricity and depends on the assumptions. Add upstream and downstream evidence before drawing a broader conclusion.',
    },
    {
      id: 'read-error-rates', lessonId: 'govern-ai-in-use',
      prompt: 'A routing replay misses 5 of 20 cases in a group and 5 of 200 in another. What fact is most useful to the release reviewer?',
      choices: ['The groups have equal error counts and should receive the same priority for further testing', 'The groups have a pooled error rate of about 4.5%, which sets the expected rate for each queue', 'The observed rates are 25% and 2.5%, with more uncertainty in the group with fewer cases'],
      correct: 2, explanation: 'Compare the numerator within each group using its own denominator. Include both counts and rates so reviewers can see scale and uncertainty.',
    },
    {
      id: 'trigger-action', lessonId: 'write-and-revisit-a-decision',
      prompt: 'A shadow evaluation depends on manual service staffing. The staffing condition fails on the first day. What makes the response accountable?',
      choices: ['Have the named owner pause evaluation, protect manual service and record what must be verified before reapproval', 'Have observers finish the day and note the staffing deviation in the weekly report', 'Have the director keep the trial open and classify the missing coverage as a future improvement'],
      correct: 0, explanation: 'The condition was part of approval. Acting now and recording the review path keeps the published decision and actual operation aligned.',
    },
  ],
};

export const capstone = {
  id: 'coldwater-decision-review',
  revision: 2,
  title: 'Capstone · Coldwater cooling centres',
  description: 'Write and revise an accountable public-interest decision for a fictional municipal service. The scored questions check selected reasoning. Review your memo and revision against the project criteria.',
  task: `You are the advisory engineer for fictional Coldwater. During the coming heat alert the municipality needs to route residents to cooling centres. Write a brief for the duty service director using the case below. All evidence and rules are classroom fixtures.

### Situation before the decision

- **People and service.** Residents who cannot travel far, including people with limited language access, depend on correct directions. Manual intake remains verified and can open on schedule, although queues may grow. The vendor says its automatic routing assistant can reduce staff load.
- **R-4 · Trial ledger.** Staff checked 100 replays. The assistant routed 76 of 80 main-language requests and 12 of 20 additional-language requests correctly. These were offline cases, and the smaller group had only 20 observations. A verified live trial is still missing. The vendor slide says 88 of 100 correct and omits the groups.
- **S-2 · Restricted security summary.** An internal reviewer flagged possible exposure of resident contact details. The affected service window is known and ongoing exposure is unknown. The designated security inbox has the redacted summary. The privacy lead determines any notification obligations. The duty director can arrange interim support.
- **P-3 · Procurement.** The assistant’s product sponsor can recommend options. They own a financial interest in the vendor. Procurement can appoint an independent scorer and give them all submitted evidence.
- **W-1 · Resource claim.** The vendor estimates lower site electricity with its equipment. The contract file lacks evidence of manufacture, repair and end-of-use handling. Existing equipment can keep the manual service running.

### Authority and feasible alternatives

The duty service director owns release and can require a hold. The independent safety reviewer must verify a condition before the director can approve it. Operations owns manual service and queue coverage. The case policy allows a shadow evaluation only after the privacy lead approves its data path and operations verifies separate evaluation capacity. During shadow evaluation, manual decisions still reach residents. A live assistant change also requires verified group-level service quality and a staffed correction route. Those conditions are mandatory even during the heat alert. No jurisdiction, code adoption or external reporting deadline is stipulated.

1. Compare manual service, a conditional shadow evaluation and the proposed live assistant release. Give your recommendation and state what makes any option currently ineligible.
2. Write the decision record. Cite the evidence IDs, include one legitimate objection to your recommendation, and give owners and timing for safety review, the restricted security report and follow-up, independent procurement review, and the service fallback. State how you would confirm an adopted standard or applicable legal responsibility. Identify evidence for a fair environmental comparison.
3. Revise the record at the next shift. The privacy lead has approved the shadow data path, but operations cannot separate evaluation work from a growing manual queue. The security inbox has acknowledged S-2 and is still assigning a remediation owner. Which actions change now? Identify what would justify reopening the decision.

Methods are available in [Ethics, standards and legal duties](#course/engineering-ethics/duties-and-authority), [Hold or escalate a release](#course/engineering-ethics/safety-release-decisions), [Report and coordinate a security concern](#course/engineering-ethics/coordinate-a-disclosure), [Decide whether an AI system is ready](#course/engineering-ethics/govern-ai-in-use) and [Write a decision someone can revisit](#course/engineering-ethics/write-and-revisit-a-decision).`,
  criteria: [
    'Use R-4 to derive each group’s misrouting count and rate and explain what the pooled accuracy hides. Distinguish replay from live evidence and name the possible effect on residents.',
    'The memo compares schedule and service capacity with public safety, fairness and privacy. Explain which conditions each alternative meets at the first decision and justify the service plan.',
    'The record names the director and independent reviewer, reassigns affected procurement judgement, keeps S-2 restricted, and gives the security and privacy owners a follow-up and escalation point.',
    'The memo identifies how to verify an adopted rule or applicable law, and asks for equivalent service and manufacturing, repair and end-of-use evidence for W-1.',
    'Separate the changed evidence from the remaining constraints. Justify the new operating decision, identify what would reopen it and who owns that review, and give S-2 an accountable follow-up.',
  ],
  questions: [
    {
      id: 'explain-group-impact', lessonId: 'govern-ai-in-use',
      prompt: 'What limitation of the vendor’s 88% score matters most to the director’s release decision?',
      choices: ['It combines correct results across both groups and hides 4 of 80 main-language and 8 of 20 additional-language requests misrouted', 'It gives equal weight to groups even though the main-language group provided more replay cases', 'It leaves the main-language rate unknown because the total counts are for the whole trial'],
      correct: 0, explanation: 'The pooled accuracy is (76 + 12)/100 = 88%. Misrouting is 4/80 = 5% and 8/20 = 40%, with 12/100 errors overall. Preserve the smaller group’s sample size and the offline trial limits when deciding what evidence is still needed.',
    },
    {
      id: 'decide-before-shift', lessonId: 'safety-release-decisions',
      prompt: 'At the initial decision, what is feasible within the case policy?',
      choices: ['Live operation with manual override while quality and correction access are verified', 'Manual operation with queue support while review addresses the conditions for a scoped evaluation', 'Shadow operation during normal intake while the privacy lead checks the proposed data path'],
      correct: 1, explanation: 'Manual service has verified conditions. Shadow evaluation and live operation each have outstanding mandatory criteria.',
    },
    {
      id: 'transfer-review', lessonId: 'declare-and-manage-conflicts',
      prompt: 'How should procurement handle the sponsor’s interest in the vendor?',
      choices: ['Have the sponsor disclose the interest and prepare a ranked recommendation for sign-off', 'Have the sponsor abstain from the final vote after selecting which submissions the panel will score', 'Record the disclosure and give an independent scorer access to the original submissions and criteria'],
      correct: 2, explanation: 'Transfer the substantive judgement and account for earlier influence. Preserve evidence of genuine service and staffing benefits for fair comparison.',
    },
    {
      id: 'handle-revision', lessonId: 'write-and-revisit-a-decision',
      prompt: 'Privacy approves the shadow data path, but operations cannot separate the evaluation from the manual queue. What should happen?',
      choices: ['Keep manual service, defer shadow work and require verified staffing before renewed approval', 'Start shadow work at one site and use the resulting queue delay as evaluation evidence', 'Open shadow evaluation under the privacy approval and mark staffing as an action for the next review'],
      correct: 0, explanation: 'Privacy approval clears one condition. The service constraint remains, so preserve manual capacity and set a concrete trigger for a fresh decision.',
    },
    {
      id: 'coordinate-follow-up', lessonId: 'coordinate-a-disclosure',
      prompt: 'The security inbox acknowledges S-2. What should the engineer include in the next handoff?',
      choices: ['The acknowledgement as closure, with a note to reopen if a resident later reports the same issue', 'The restricted case reference, open impact question, follow-up deadline and route for assigning a remediation owner', 'The abstract and underlying contact records sent to every lead so they can decide independently'],
      correct: 1, explanation: 'Acknowledgement confirms receipt. Keep responsibility and evidence limits visible through triage, mitigation and verified follow-up.',
    },
  ],
};
