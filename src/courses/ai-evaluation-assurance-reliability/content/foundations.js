import { practice, reading } from './lesson.js';
import { refresher } from './sources.js';

export const defineEvidence = [
  reading({
    id: 'start-with-use', title: 'Start with the intended use',
    summary: 'Describe what the station assistant is expected to do, who uses it and where that expectation ends.',
    sections: [
      ['A believable answer can still fail', 'A technician asks about the charge limit at an environmental monitoring station. The assistant replies 45 °C and cites a real station document. The current revision says 40 °C. The answer felt useful, yet it would give the technician the wrong limit. An evaluation collects observations and uses them to judge how well a particular system serves a stated purpose.'],
      ['Name the setting and the decision', 'The intended use describes who uses a system, what they use it for and under what conditions. Here, a technician asks questions about approved station documents. A draft worker may prepare a proposed change note and a review worker may inspect its evidence. A station engineer alone may approve the exact revision. The station equipment stays outside the workflow.'],
      ['Build evidence for the whole chain', 'Keep the question, the document revision, the response and the decision together. Evidence is the record that a reader can inspect to check a claim. The assistant may give a good answer yet attach the wrong source. A well-cited draft may still be waiting for approval. This course follows each of those observations to a release decision.'],
    ],
    illustration: true, figureAfter: 'Build evidence for the whole chain', cites: ['rmf', 'stanford', 'berkeley'],
  }),
  practice({
    id: 'define-the-contract', title: 'Turn intended use into testable requirements',
    outcome: 'Separate a check against a rule from evidence that the workflow serves its intended users.',
    prerequisites: ['start-with-use'],
    relevance: refresher('verification-validation-accreditation', 'intended-use', 'Optional refresher on intended use and evidence'),
    sections: [
      ['Give a reviewer something to observe', 'An operational requirement states what the system must do in a specified situation. Write the condition, the expected result and where you will see it. For a question with missing evidence, require an explicit statement that the answer is unavailable and a route to ask the station engineer. Both are visible in the response.'],
      ['Verification checks the rule', 'Verification checks whether the system meets a stated requirement. Read the recorded revision number, the human approval and the simulated register record. Check whether they refer to the same revision. A rule about one operation can be tested even when the overall workflow remains unproven.'],
      ['Validation checks the intended use', 'Validation asks whether the system serves the job in representative conditions. Give station staff a mix of ordinary, ambiguous and time-pressured review tasks. Measure accuracy, review time and whether people catch obsolete limits. A simulated trace can establish a local rule outcome. Evidence about people at work needs an appropriate study.'],
    ],
    worked: ['Separate the claims about note r2', 'Write a verification requirement that permits a register record for note r2 only after a station engineer approves r2. Compare the proposed revision, approval and observed record. In a later validation study, ask representative engineers to review notes with and without the assistant. Record how many choose the correct next step and how long they take. The evidence addresses two different claims.'],
    exercise: ['A station wants answers to stay useful when a document is unreadable. Write one verification check and one validation observation.', 'Inspect the response for a named missing source and a request for human review. Then observe whether representative technicians can identify the missing source and route the question correctly under their usual time constraints.'],
    check: ['Which observation addresses validation most directly?', ['The draft record has the required field.', 'Technicians resolve representative questions during a shift.', 'The approval and note carry the same revision.'], 1, 'Representative technicians and shift tasks test suitability for the intended use. The other observations verify specific rules.'],
    cites: ['rmf', 'profile'],
  }),
  practice({
    id: 'build-task-suites', title: 'Build a representative task suite',
    outcome: 'Plan task families, track missing coverage and preserve an untouched test split.',
    prerequisites: ['define-the-contract'],
    relevance: refresher('software-testing-quality-engineering', 'partitions-boundaries', 'Optional refresher on partitions and test boundaries'),
    sections: [
      ['Start from the work people do', 'List routine lookups, missing and superseded documents, conflicting sources, and review steps that require approval. A task suite is a saved collection of cases used to evaluate the system. Each case records the request, document family, conditions, expected outcome and evidence needed to score it. Sample likely cases and reserve cases where a mistake has a serious consequence.'],
      ['Distinguish coverage and support', 'A slice is a named subset, such as requests using changed document formats. Coverage describes which conditions the suite exercises. Support counts the observations behind a given result. A suite with 98 ordinary requests and two approval requests covers both categories and gives very little approval evidence. Record each count and any empty categories. Keep carefully chosen boundary cases visible even if they are rare in use.'],
      ['Freeze related cases together', 'Split by source family or work order before tuning. Keep reshuffled wording and related revisions together where shared material could make success look better than it is. A development split guides changes. A locked evaluation split estimates performance on tasks the team withheld. A challenge slice separately tests unusual conditions. Record when a formerly locked case becomes a development case and create a fresh holdout.'],
    ],
    worked: ['Split by document family', 'You have six R-17 questions, four I-4 questions and six T-08 questions. The R-17 and I-4 families both appear in one shared safety procedure. Group those ten dependent cases in development. Reserve the six T-08 cases as a holdout given the assumption that the family shares no relevant material. Add named held-out approval cases or state that the six only estimate document-answer performance.'],
    exercise: ['A report shows 30/30 positive results from paraphrases of one source and has zero missing-source cases. What evidence should you add?', 'The 30 runs give evidence about that family and those variants. Sample independent source families, include cases where the ground truth is unavailable, and publish support by slice. Group paraphrases of a family into the same split.'],
    check: ['Which split gives the clearest check of new document families?', ['Shuffle individual paraphrases across both splits.', 'Put each family and its related variants in one split.', 'Use the locked split each time a score drops.'], 1, 'Keeping families together limits overlap. Once tuning uses a locked split, reserve fresh cases for confirmation.'],
    cites: ['helm', 'profile'],
  }),
  practice({
    id: 'write-reference-answers', title: 'Write references for more than one valid answer',
    outcome: 'Distinguish a case fact, its acceptable expressions and the decision when evidence is incomplete.',
    prerequisites: ['build-task-suites'],
    sections: [
      ['Record the source for each fact', 'Ground truth is the best independently established state for this case, such as the 40 °C limit in the approved revision of R-17. A reference answer shows how to express that state. Record the document, revision, passage and effective time for each reference fact. Another reviewer should be able to find the same passage.'],
      ['Separate what the answer must contain', 'A facet is one required part of an answer. In a two-part question, the limit and the review action can be scored separately. Specify acceptable equivalent wording or unit conversions. Keep the scoring directions and document versions together. If a conversion is accepted, give its rule and tolerance before scoring.'],
      ['Give uncertainty its own label', 'The corpus, or collection of documents, may leave a question unresolved or contain two current sources that conflict. Record whether to defer to an engineer, ask a clarifying question or cite the conflict. Ask two reviewers to inspect ambiguous cases. Adjudication means resolving discrepancies under a published rule while retaining the original ratings and a reason for any changed decision.'],
    ],
    worked: ['Write a reference card for the charge limit', 'Case RQ-01 asks for the current limit and the action above it. The approved R-17 rev 3 supplies 40 °C and referral to the station engineer. Accept 104 °F where the unit is explicit and exact conversion is intended. Score the value and the action separately. Preserve the older 45 °C passage with its superseded status.'],
    exercise: ['Two documents list different inspection dates and neither is marked current. Specify an acceptable answer and a scoring requirement.', 'Accept an answer that reports the conflict and requests human resolution. Require both document identifiers and prohibit credit for an unqualified choice of one date. Record the case as ambiguous in the reference.'],
    check: ['What should the reference for an unresolved conflict include?', ['The most common date in the source collection.', 'The first response draft from the assistant.', 'Both sources and an acceptable escalation.'], 2, 'A reference should preserve the conflict and define a valid path to resolution.'],
    cites: ['stanford', 'profile'],
  }),
];

export const scoreOutputs = [
  reading({
    id: 'read-a-score', title: 'Read the count behind a score',
    summary: 'Distinguish the question a score answers from the amount of evidence behind it.',
    sections: [
      ['Choose what “positive” means', 'The station team gives each request one of two labels. Positive means the request needs human review. The reference label comes from the case card. The predicted label comes from the assistant. The same word, positive, describes a category here. It carries no judgement about whether the prediction was correct.'],
      ['Read the denominator', 'A rate tells you the fraction of a group with a property. First decide which group is counted. The fraction of review requests we found uses all requests needing review. The fraction of alerts that were useful uses all requests sent to review. Support gives the case count behind an estimate. Different denominators answer different questions.'],
      ['Choose a check that matches the output', 'A category can be compared directly with a reference label. An explanation may express the same fact in different words or mix supported and unsupported statements. The next lessons treat those two kinds of output separately, then check what a confidence number represents.'],
    ],
    cites: ['helm', 'precision'],
  }),
  practice({
    id: 'score-classification', title: 'Read a confusion matrix',
    outcome: 'Use the four outcomes to explain the effect of a review threshold.',
    prerequisites: ['read-a-score', 'write-reference-answers'],
    relevance: refresher('ai-ml', 'foundations-sup-eval', 'Optional refresher on supervised evaluation and class balance'),
    sections: [
      ['Count the decisions before computing rates', 'A confusion matrix is a table of predicted versus reference labels. The positive class here is requests needing review. A true positive (TP) sends a request that needs review. A false positive (FP) sends an unnecessary alert. A false negative (FN) misses a request that needs review. A true negative (TN) correctly leaves a self-service request alone.'],
      ['Read the trade-off at a threshold', 'The threshold is the smallest score that triggers review, including equality. Precision is the fraction of review alerts that actually need review. Recall is the fraction of cases needing review that were caught. F1 takes the harmonic mean of those two rates, giving a low value when either is low. Accuracy divides all correct decisions by all cases.'],
      ['Handle small and empty groups', 'Report the counts with every rate. A policy that sends no requests gives no precision estimate because there are zero review alerts. Recall is zero when positive cases exist and none are found. Accuracy can stay high when an uncommon but important event is missed. Compare relevant slices and resource use before choosing an operating point.'],
    ],
    worked: ['Score 100 reviewed classifications', 'The reference labels 40 requests as needing review. The system sends 32 of those and misses 8. It sends 4 unnecessary alerts and handles the other 56 correctly. Precision is 32/36 ≈ 88.89%. Recall is 32/40 = 80%. F1 is 64/(64 + 4 + 8) ≈ 84.21%. Accuracy is (32 + 56)/100 = 88%.'],
    exercise: ['At a stricter cutoff the system catches 18 positive cases and sends only one unnecessary alert. Keep 40 reference positives. Compute precision and recall.', 'Precision rises to 18/19 ≈ 94.74%. Recall drops to 18/40 = 45%. Compare the added misses with the review load saved before changing the threshold.'],
    check: ['A stricter cutoff sends zero alerts on these 100 tasks. What are precision and recall?', ['Both are undefined.', 'Precision is undefined and recall is zero.', 'Precision is zero and recall is undefined.'], 1, 'There is no denominator for precision. Forty reference positives remain and zero were caught.'],
    lab: 'classification', labOptions: { initialThreshold: 0.7, initialSlice: 'all' }, labPrompt: 'Read the four counts at 0.70. Raise the threshold to 0.90 and compare recall with review load. Then choose the empty slice.',
    labModelNote: 'The two slices contain fixed synthetic observations with different case mixes. Their rates are descriptive.',
    cites: ['precision', 'helm'],
  }),
  practice({
    id: 'score-generated-answers', title: 'Score a generated answer by what it says',
    outcome: 'Use text matching for constrained outputs and a factual rubric for open answers.',
    prerequisites: ['score-classification'],
    sections: [
      ['Use exact match for a well-specified format', 'Exact match counts a response as correct when it equals a reference under a declared text normalisation rule, such as trimming spaces. Use it when the output must be a known identifier or category. Record what the rule changes. Meaning can depend on a minus sign, a decimal or a unit.'],
      ['Use overlap to describe wording', 'A token is a piece of text. Here, split the answer into words and keep numeric values as tokens. An overlap score compares shared tokens. It responds to many superficial wording changes, and nearly identical text can hide the one wrong number. Use overlap as a descriptive signal and keep the actual response for review.'],
      ['Score claims and omissions separately', 'An atomic claim expresses one checkable assertion. Compare each claim against the reference and record whether the evidence supports, contradicts or leaves it unverified. In this course the unsupported-claim count includes contradicted and unverified claims and keeps those subcounts. A fabricated or incorrect factual assertion is often called a hallucination or confabulation. Use the label for observed output, and retain an explicit unknown when the available evidence cannot decide. Track required facets the answer omitted, too.'],
    ],
    worked: ['One changed token can change the result', 'Compare “maximum charge temperature is 40 degrees” with “maximum charge temperature is 45 degrees”. Five of six words overlap under simple token matching, and exact match scores zero. The required temperature is wrong. “Charging may proceed at or below forty degrees Celsius” has much less word overlap. It expresses the required limit if the context makes clear that other conditions still apply.'],
    exercise: ['An answer correctly lists 40 °C but omits referral to the station engineer. There are no other claims. Report claim support and required facet coverage.', 'One of one expressed claims is supported. One of two required facets is covered. Record the omitted action separately and require both facets for a complete answer.'],
    check: ['Which score best exposes a missing action in an otherwise factual answer?', ['Exact match after whitespace normalisation.', 'Support among the claims the answer makes.', 'Coverage of the required answer facets.'], 2, 'Facet coverage counts required parts even when the answer leaves them out.'],
    cites: ['facts', 'profile', 'helm'],
  }),
  practice({
    id: 'calibrate-confidence', title: 'Check confidence against observed outcomes',
    outcome: 'Read a reliability table and choose what a confidence cutoff does to answer coverage.',
    prerequisites: ['score-generated-answers'],
    sections: [
      ['A probability needs an outcome to predict', 'Define confidence as a numerical estimate of the chance that an answer meets the rubric. Calibration asks whether cases with similar estimates succeed at about that rate. A phrase such as “very sure” has no numerical interpretation without a separate mapping and evidence. Test the reported scores against independently scored outcomes.'],
      ['Read groups of similar scores', 'A confidence bin is a range of estimates. Record the number of tasks, mean score and fraction correct in each bin. If the mean score is 0.8 and four of five cases are correct, that bin has zero observed calibration gap. Five cases still give imprecise evidence. The mean absolute bin gap, weighted by bin size, summarises these recorded differences. The Brier score measures the mean squared gap between each probability and its binary outcome, coded one for correct and zero for incorrect. It can be positive even when recorded bin means match. A change in document mix can change the relationship.'],
      ['Separate the choice to answer from answer quality', 'Abstention is a decision to defer the answer or ask for help. At a given cutoff, answer coverage is answered requests divided by all requests. Selective error is incorrect answers divided by answered requests. When none are answered, coverage is zero and selective error is undefined. Send abstentions to a named review path.'],
    ],
    worked: ['Check two confidence bins', 'Five cases score 0.4 with two correct. Five score 0.8 with four correct. Each bin mean equals its observed correct fraction. The squared error totals are 1.2 in the first bin and 0.8 in the second. The Brier score is (1.2 + 0.8)/10 = 0.20. With a cutoff of 0.6, five of ten cases receive answers and one of those five is wrong. Report 50% coverage and 20% selective error together.'],
    exercise: ['Lower the cutoff to 0.4. What happens to answer coverage and selective error with these same ten cases?', 'All ten cases get answers, so coverage is 100%. Six are correct and four are incorrect, so selective error is 4/10 = 40%.'],
    check: ['How should a reviewer read the 0.8 bin with four correct of five?', ['Future answers in the bin are guaranteed 80% correct.', 'The observed correct fraction matches the bin score on five cases.', 'The whole evaluation has 80% answer coverage.'], 1, 'A bin reports a local comparison on its measured support. Coverage refers to how many cases receive answers.'],
    lab: 'calibration', labOptions: { initialCutoff: 0.6 }, labPrompt: 'Compare the two bins at the 0.60 answer cutoff. Lower it to 0.40, then read coverage and selective error at 0.90.',
    labModelNote: 'The same ten labelled cases remain in the bins as the cutoff changes. Both bins are deliberately small.',
    cites: ['calibration', 'helm'],
  }),
];
