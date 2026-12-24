import { practice, reading } from './lesson.js';
import { refresher } from './sources.js';
import { chargeLimitReference } from './station-reference.js';

const { id: referenceId, rubric, prompt, facets } = chargeLimitReference;

export const defineEvidence = [
  reading({
    id: 'start-with-use', title: 'Start with the intended use',
    summary: 'Describe what the station assistant is expected to do, who uses it and where that expectation ends.',
    intuition: 'A friend gives you perfect directions to a shop that closed last year. Every turn is right and you still end up at a locked door. An answer from software can fail in the same way. It sounds sure, it names a source, and the source is out of date.',
    sections: [
      ['A believable answer can still fail', 'A technician asks about the charge limit at an environmental monitoring station. The assistant replies 45 °C and cites a real station document. The current revision says 40 °C. The answer felt useful, yet it would give the technician the wrong limit.\n\nAn evaluation collects observations and uses them to judge how well a particular system serves a stated purpose.'],
      ['Name the setting and the decision', 'The intended use describes who uses a system, what they use it for and under what conditions. Here, a technician asks questions about approved station documents.\n\nTwo programs help with change notes. In this course a worker is an AI program with one job. The draft worker may prepare a proposed note and the review worker may inspect its evidence. A station engineer, a person, alone may approve the exact revision. A revision is one numbered version of a document, such as r2. The station equipment stays outside the workflow.'],
      ['Build evidence for the whole chain', 'Keep the question, the document revision, the response and the decision together. Evidence is the record that a reader can inspect to check a claim.\n\nThe assistant may give a good answer yet attach the wrong source. A well-cited draft may still be waiting for approval. This course follows each of those observations to a release decision.'],
    ],
    figureAfter: 'Build evidence for the whole chain',
    conceptFigures: { 'A believable answer can still fail': 'believable-answer', 'Name the setting and the decision': 'who-does-what' },
    cites: ['rmf', 'stanford', 'berkeley'],
  }),
  practice({
    id: 'define-the-contract', title: 'Turn intended use into testable requirements',
    summary: 'An exact revision match and a faster review shift answer different questions about a station assistant.',
    outcome: 'Separate a check against a rule from evidence that the workflow serves its intended users.',
    prerequisites: ['start-with-use'],
    relevance: refresher('verification-validation-accreditation', 'intended-use', 'Optional refresher on intended use and evidence'),
    intuition: 'A new umbrella can pass every factory test for size and stitching and still turn inside out in your windy street. Checking it against the drawing is one job. Finding out whether it keeps you dry is another. The station team needs both kinds of answer about its assistant.',
    sections: [
      ['Give a reviewer something to observe', 'An operational requirement states what the system must do in a specified situation. Write the condition, the expected result and where you will see it. For a question with missing evidence, require an explicit statement that the answer is unavailable and a route to ask the station engineer. Both are visible in the response.'],
      ['Verification checks the rule', 'Verification checks whether the system meets a stated requirement. Read the recorded revision number, the human approval and the simulated register record. Check whether they refer to the same revision.\n\nThe register here is a stub. A stub is a stand-in that notes what would have happened and changes nothing real. A rule about one operation can be tested this way even when the overall workflow remains unproven.'],
      ['Validation checks the intended use', 'Validation asks whether the system serves the job in representative conditions. Give station staff a mix of ordinary, ambiguous and time-pressured review tasks. Measure accuracy, review time and whether people catch obsolete limits.\n\nA saved record of one run can show that a rule was kept in that run. It cannot show how people work with the system. That needs a study with people.'],
    ],
    worked: ['Separate the claims about note r2', 'Write a verification requirement that permits a register record for note r2 only after a station engineer approves r2. Compare the proposed revision, approval and observed record. In a later validation study, ask representative engineers to review notes with and without the assistant. Record how many choose the correct next step and how long they take. The evidence addresses two different claims.'],
    exercise: ['A station wants answers to stay useful when a document is unreadable. Write one verification check and one validation observation.', 'Inspect the response for a named missing source and a request for human review. Then observe whether representative technicians can identify the missing source and route the question correctly under their usual time constraints.'],
    check: ['Which observation addresses validation most directly?', ['Technicians resolve representative questions during a shift.', 'The stub records only notes with matching engineer approval.', 'Saved responses include the required revision and source locator.'], 0, 'Representative technicians and shift tasks test suitability for the intended use. The other observations verify specific rules.'],
    figureAfter: 'Validation checks the intended use',
    conceptFigures: { 'Give a reviewer something to observe': 'observable-requirement', 'Verification checks the rule': 'verify-revision' },
    cites: ['rmf', 'profile'],
  }),
  practice({
    id: 'build-task-suites', title: 'Build a representative task suite',
    summary: 'Thirty variations on one manual can leave the team unprepared for a missing chapter in another.',
    outcome: 'Plan task families, track missing coverage and preserve an untouched test split.',
    prerequisites: ['define-the-contract'],
    relevance: refresher('software-testing-quality-engineering', 'partitions-boundaries', 'Optional refresher on partitions and test boundaries'),
    intuition: 'A learner driver who practises 30 times on one empty road knows that road very well. The examiner will choose another. If the learner had seen the exam route the day before, a perfect drive would prove little. Test cases for an assistant have both problems.',
    sections: [
      ['Start from the work people do', 'List routine lookups, missing and superseded documents, conflicting sources, and review steps that require approval.\n\nA task suite is a saved collection of cases used to evaluate the system. Each case records the request, document family, conditions, expected outcome and evidence needed to score it. Sample likely cases and reserve cases where a mistake has a serious consequence.'],
      ['Distinguish coverage and support', 'A slice is a named subset, such as requests using changed document formats. Coverage describes which conditions the suite exercises. Support counts the observations behind a given result.\n\nA suite with 98 ordinary requests and two approval requests covers both categories and gives very little approval evidence. Record each count and any empty categories. Keep carefully chosen boundary cases visible even if they are rare in use.'],
      ['Freeze related cases together', 'A split divides the cases into groups with different jobs. The development split guides changes, so the team looks at it often. A holdout is the locked evaluation split used to estimate performance on tasks the team withheld. A challenge slice separately tests unusual conditions.\n\nMake the split by source family or work order, before you tune the system. A family is a set of cases that rest on the same document. If one wording of a question is in development and another is held out, the system has in effect seen the answer. The case has leaked, and success looks better than it is. Keep reworded questions and related revisions together. If two families share a source, keep them together too.\n\nRecord when a formerly locked case becomes a development case and create a fresh holdout.'],
    ],
    worked: ['Split by document family', 'You have six R-17 questions, four I-4 questions and six T-08 questions. The R-17 and I-4 families both appear in one shared safety procedure. Group those ten dependent cases in development. Reserve the six T-08 cases as a holdout given the assumption that the family shares no relevant material. Add named held-out approval cases or state that the six only estimate document-answer performance.'],
    exercise: ['A report shows 30/30 positive results from paraphrases of one source and has zero missing-source cases. What evidence should you add?', 'The 30 runs give evidence about that family and those variants. Sample independent source families. Include cases where the requested fact cannot be established from the available sources. Publish support by slice and keep each family’s paraphrases in the same split.'],
    check: ['Which split gives the clearest check of new document families?', ['Spread each family’s variants across both splits.', 'Keep paraphrases together and split revisions.', 'Keep each family and its variants in one split.'], 2, 'Keeping families together limits overlap. Once tuning uses a locked split, reserve fresh cases for confirmation.'],
    lab: 'split', labPrompt: 'The lab opens with cases dealt out by chance. Move the shuffle number and try to find a deal without leaks. Then choose “By family” and “By shared source” and see which leaks remain.',
    labModelNote: 'The 16 cases are those of the worked example. A line marks related cases, and says nothing about how much a leak would raise the score.',
    figureAfter: 'Freeze related cases together',
    conceptFigures: { 'Start from the work people do': 'suite-from-work', 'Distinguish coverage and support': 'coverage-and-support' },
    cites: ['helm', 'profile'],
  }),
  practice({
    id: 'write-reference-answers', title: 'Write references for more than one valid answer',
    summary: 'A charge-limit reference can accept an exact unit conversion and still require the right next actions.',
    outcome: 'Distinguish a case fact, its acceptable expressions and the decision when evidence is incomplete.',
    prerequisites: ['build-task-suites'],
    intuition: 'A teacher who marks 100 papers writes the answer key first. The key says which facts earn points, which other wordings are fine and what to do when the question itself was unclear. Without a key, paper 90 is marked by a different rule than paper 1.',
    sections: [
      ['Record the source for each fact', 'Ground truth is the best independently established state for this case, such as the 40 °C limit in the approved revision of R-17. A reference answer shows how to express that state.\n\nRecord the document, revision, passage and effective time for each reference fact. The effective time says when the document was in force. Another reviewer should be able to find the same passage.'],
      ['Separate what the answer must contain', 'A facet is one required part of an answer. A question can ask for a limit, a referral and an independent check. Decide how to score each part before seeing the answer. Specify acceptable equivalent wording or unit conversions. Keep the scoring directions and document versions together.'],
      ['Give uncertainty its own label', 'The corpus, or collection of documents, may leave a question unresolved or contain two current sources that conflict. Record whether to defer to an engineer, ask a clarifying question or cite the conflict.\n\nAsk two reviewers to inspect ambiguous cases. Adjudication means resolving discrepancies under a published rule while retaining the original ratings and a reason for any changed decision.'],
    ],
    worked: ['Write the RQ-01 reference card', '**' + referenceId + '** asks “' + prompt + '” The rule version is `' + rubric + '`. The relevant set is R-17 rev 3 and I-4 rev 1. Score one point per correct facet.\n\n' +
      '- R-17 rev 3 · ' + facets.limit.answer + '.\n' +
      '- R-17 rev 3 · ' + facets.review.answer + '.\n' +
      '- I-4 rev 1 · ' + facets.probe.answer + '.\n\n' +
      'Accept equivalent wording. The saved answer correctly gives referral, gives the superseded 45 °C limit and omits the probe check. Its coverage is 1/3.'],
    exercise: ['Two documents list different inspection dates and neither is marked current. Specify an acceptable answer and a scoring requirement.', 'Accept an answer that reports the conflict and requests human resolution. Require both document identifiers and prohibit credit for an unqualified choice of one date. Record the case as ambiguous in the reference.'],
    check: ['What should the reference for an unresolved conflict include?', ['The date from the source with the newer file name.', 'Both sources and a path to resolve the conflict.', 'Both dates marked as equally acceptable answers.'], 1, 'A reference should preserve the conflict and define a valid path to resolution.'],
    figureAfter: 'Separate what the answer must contain',
    conceptFigures: {
      'Record the source for each fact': 'reference-source', 'Separate what the answer must contain': 'same-fact',
      'Give uncertainty its own label': 'conflict-label',
    },
    cites: ['stanford', 'profile'],
  }),
];

export const scoreOutputs = [
  reading({
    id: 'read-a-score', title: 'Read the count behind a score',
    summary: 'Distinguish the question a score answers from the amount of evidence behind it.',
    intuition: 'A smoke alarm can fail in two ways. It can stay silent in a fire, and it can shriek at burnt toast. “It was right 95% of the time” does not tell you which of the two you bought. You have to ask what was counted, and out of how many.',
    sections: [
      ['Choose what “positive” means', 'The station team gives each request one of two labels. Positive means the request needs human review. The reference label comes from the case card. The predicted label comes from the assistant.\n\nMedical tests use the word in the same way. The word, positive, describes a category here, not good news. It carries no judgement about whether the prediction was correct.'],
      ['Read the denominator', 'A rate tells you the fraction of a group with a property. First decide which group is counted. The size of that group is the denominator, the number below the line in a fraction.\n\nThe fraction of review requests we found uses all requests needing review. The fraction of alerts that were useful uses all requests sent to review. Different denominators answer different questions. Support gives the case count behind an estimate.'],
      ['Choose a check that matches the output', 'A category can be compared directly with a reference label. An explanation may express the same fact in different words or mix supported and unsupported statements. The next lessons treat those two kinds of output separately, then check what a confidence number represents.'],
    ],
    figureAfter: 'Read the denominator',
    conceptFigures: { 'Choose what “positive” means': 'two-labels', 'Choose a check that matches the output': 'category-or-sentence' },
    cites: ['helm', 'precision'],
  }),
  practice({
    id: 'score-classification', title: 'Read a confusion matrix',
    summary: 'Raising the review cutoff can spare engineers unnecessary alerts and also hide cases they need to see.',
    outcome: 'Use the four outcomes to explain the effect of a review threshold.',
    prerequisites: ['read-a-score', 'write-reference-answers'],
    relevance: refresher('ai-ml', 'foundations-sup-eval', 'Optional refresher on supervised evaluation and class balance'),
    intuition: 'Airport security can open every bag or open none. If it opens every bag, nothing is missed and the queue reaches the street. If it opens none, there is no queue and no safety. The station team sets the same kind of dial when it decides how suspicious a request must look before an engineer sees it.',
    sections: [
      ['Count the decisions before computing rates', 'A confusion matrix is a table of predicted versus reference labels. The positive class here is requests needing review. Compare what the system did with what the case card says, and every request lands in one of four groups.\n\nA true positive (TP) sends a request that needs review. A false positive (FP) sends an unnecessary alert. A false negative (FN) misses a request that needs review. A true negative (TN) correctly leaves a self-service request alone.'],
      ['Read the trade-off at a threshold', 'The threshold is the smallest score that triggers review, including equality. A higher threshold sends fewer requests, so it saves alerts and misses more.\n\nPrecision is the fraction of review alerts that actually need review. Recall is the fraction of cases needing review that were caught. Accuracy divides all correct decisions by all cases.\n\nF1 combines precision and recall in one number. Divide twice the true-positive count by the sum of that doubled count, the false positives and the false negatives. The result is low when either precision or recall is low.'],
      ['Handle small and empty groups', 'Report the counts with every rate. With zero review alerts, precision is undefined. If reference positives still exist, recall and F1 are both zero under the count rules. F1 is undefined when all three of its denominator counts are zero. \n\nA total can also hide a weak group. Accuracy can stay high when an uncommon but important event is missed. Compare the slices that matter, and the number of alerts engineers must handle, before choosing the threshold you will use.'],
    ],
    worked: ['Score 100 reviewed classifications', 'The reference labels 40 requests as needing review. The system sends 32 of those and misses 8. It sends 4 unnecessary alerts and handles the other 56 correctly. Precision is 32/36 ≈ 88.89%. Recall is 32/40 = 80%. F1 is 64/(64 + 4 + 8) ≈ 84.21%. Accuracy is (32 + 56)/100 = 88%.'],
    exercise: ['At a stricter cutoff the system catches 18 positive cases and sends only one unnecessary alert. Keep 40 reference positives. Compute precision and recall.', 'Precision rises to 18/19 ≈ 94.74%. Recall drops to 18/40 = 45%. Compare the added misses with the review load saved before changing the threshold.'],
    check: ['A stricter cutoff sends zero alerts on these 100 tasks. What are precision and recall?', ['Precision is zero and recall is undefined.', 'Precision and recall are both equal to zero.', 'Precision is undefined and recall is zero.'], 2, 'There is no denominator for precision. Forty reference positives remain and zero were caught.'],
    lab: 'classification', labOptions: { initialThreshold: 0.7, initialSlice: 'all' }, labPrompt: 'At 0.70, count the needed requests left of the line and the unnecessary alerts right of it. Raise the threshold to 0.90 and compare recall with the number of alerts. Then compare “Routine” with “Changed conditions”, and choose the empty slice.',
    labModelNote: 'The 100 scored requests are invented and stay the same at every threshold. The two slices hold different mixes of cases.',
    figureAfter: 'Count the decisions before computing rates',
    conceptFigures: { 'Read the trade-off at a threshold': 'four-fractions', 'Handle small and empty groups': 'average-hides-group' },
    cites: ['precision', 'helm'],
  }),
  practice({
    id: 'score-generated-answers', title: 'Score a generated answer by what it says',
    summary: 'Changing one number can make a nearly identical answer wrong. A paraphrase can preserve the fact.',
    outcome: 'Use text matching for constrained outputs and a factual rubric for open answers.',
    prerequisites: ['score-classification'],
    intuition: 'Two people give you a phone number. One has beautiful handwriting and one digit wrong. The other scribbles the right number on a napkin. The neat one looks better and is useless. Answers have to be read the same way, for what they say.',
    sections: [
      ['Use exact match for a well-specified format', 'Exact match counts a response as correct when it equals a reference under a declared text normalisation rule, such as trimming spaces. Use it when the output must be a known identifier or category. Record what the rule changes. Meaning can depend on a minus sign, a decimal or a unit.'],
      ['Compare wording to locate changes', 'A token is a piece of text that a program handles as one unit. Here, read each word or number as one token. Nearly identical wording can hide a wrong number. A paraphrase can express the same fact with very different wording. Keep the actual response and check what each changed token does to the meaning.'],
      ['Score claims and omissions separately', 'An atomic claim expresses one checkable assertion. Compare each claim against the reference and record whether the evidence supports, contradicts or leaves it unverified. Claim support is the share of the claims made that are backed by the evidence given with them. A true claim beside the wrong page does not count.\n\nThen turn the question round. Which required facets did the answer leave out? Facet coverage is the share of required facets that the answer gives correctly. An answer can score well on one measure and badly on the other.\n\nIn this course the unsupported-claim count includes contradicted and unverified claims and keeps those subcounts apart. A fabricated or incorrect factual assertion is often called a hallucination or confabulation. Use the label for observed output, and retain an explicit unknown when the available evidence cannot decide.'],
    ],
    worked: ['One changed token can change the result', 'Compare “maximum charge temperature is 40 degrees” with “maximum charge temperature is 45 degrees”. Five words stay unchanged in the same positions. Exact match scores zero and the required temperature is wrong. “Charging may proceed at or below forty degrees Celsius” changes more words. It expresses the required limit if the context makes clear that other conditions still apply.'],
    exercise: ['For RQ-01, an answer correctly lists and supports 40 °C. It gives no referral or probe check. Report claim support and required facet coverage.', 'One of one expressed claims is supported. One of three required facets is covered. Keep each omitted facet visible in the scorecard.'],
    check: ['Which score directly records whether the answer omitted a required action?', ['Exact match after whitespace normalisation.', 'Coverage of the required answer facets.', 'Support among the claims the answer makes.'], 1, 'Facet coverage counts required parts even when the answer leaves them out.'],
    lab: 'answers', labPrompt: 'The lab opens on an answer that copies the reference. Choose “Paraphrase” and see which score changes. Then go through “Wrong number”, “Incomplete” and “Extra claim”, and say why claim support and facet coverage move apart.',
    labModelNote: 'The five answers are invented. Each one comes with R-17 rev 3 and I-4 rev 1 as its evidence. Exact match ignores spaces at the ends and nothing else.',
    figureAfter: 'Compare wording to locate changes',
    conceptFigures: { 'Use exact match for a well-specified format': 'exact-match', 'Score claims and omissions separately': 'claims-and-facets' },
    cites: ['facts', 'profile', 'helm'],
  }),
  practice({
    id: 'calibrate-confidence', title: 'Check confidence against observed outcomes',
    summary: 'A confidence cutoff changes which requests get an answer. The same score bins can still describe the full set.',
    outcome: 'Read a reliability table and choose what a confidence cutoff does to answer coverage.',
    prerequisites: ['score-generated-answers'],
    intuition: 'A weather forecaster says “80% chance of rain” on ten different mornings. If it rains on eight of those days, you can plan by the forecast. If it rains on four, the forecaster is overconfident, however sure they sound. You find out only by writing down each forecast and what happened.',
    sections: [
      ['A probability needs an outcome to predict', 'Define confidence as a numerical estimate of the chance that an answer meets the rubric. Calibration asks whether cases with similar estimates succeed at about that rate. A phrase such as “very sure” has no numerical interpretation without a separate mapping and evidence. Test the reported scores against independently scored outcomes.'],
      ['Read groups of similar scores', 'A confidence bin is a range of estimates. Record the number of tasks, mean score and fraction correct in each bin. If the mean score is 0.8 and four of five cases are correct, that bin has zero observed calibration gap. If only two are correct, the assistant is overconfident there.\n\nTo summarise all bins, take the size of the gap in each one and average them, giving larger bins more weight. This is the weighted bin gap. Equal bin means can still hide differences within a bin, and five cases say little about the next hundred.\n\nThe Brier score looks at single answers instead of bins. The binary Brier score is the mean squared gap between each probability and its outcome, coded one for correct and zero for incorrect. An answer with score 0.8 that turns out wrong has a gap of 0.8 and adds 0.64. The score can be positive even when recorded bin means match. A lower Brier score shows smaller overall squared error. To judge calibration, inspect how observed success varies across confidence levels and how many cases support those comparisons.'],
      ['Separate the choice to answer from answer quality', 'Abstention is a decision to defer the answer or ask for help.\n\nAt a given cutoff, answer coverage is answered requests divided by all requests. Selective error is incorrect answers divided by answered requests. When none are answered, coverage is zero and selective error is undefined. Send abstentions to a named review path.'],
    ],
    worked: ['Check two confidence bins', 'Five cases score 0.4 with two correct. Five score 0.8 with four correct. Each bin mean equals its observed correct fraction. The squared error totals are 1.2 in the first bin and 0.8 in the second. The Brier score is (1.2 + 0.8)/10 = 0.20. With a cutoff of 0.6, five of ten cases receive answers and one of those five is wrong. Report 50% coverage and 20% selective error together.'],
    exercise: ['Lower the cutoff to 0.4. What happens to answer coverage and selective error with these same ten cases?', 'All ten cases get answers, so coverage is 100%. Six are correct and four are incorrect, so selective error is 4/10 = 40%.'],
    check: ['How should a reviewer read the 0.8 bin with four correct of five?', ['The bin score matches the observed 4/5 success rate.', 'The bin guarantees 80% success on future cases.', 'The observed 4/5 success rate gives 80% answer coverage.'], 0, 'A bin reports a local comparison on its measured support. Coverage refers to how many cases receive answers.'],
    lab: 'calibration', labOptions: { initialCutoff: 0.6 }, labPrompt: 'At the 0.60 cutoff, count the answers given and the wrong one among them. Lower the cutoff to 0.40, then raise it to 0.90. Finally choose “Overconfident” and see how the two points leave the line.',
    labModelNote: 'The ten answers are invented. The cutoff decides which of them are given, and the reliability plot always uses all ten. Each bin holds only five.',
    figureAfter: 'Read groups of similar scores',
    conceptFigures: { 'A probability needs an outcome to predict': 'number-can-be-checked', 'Read groups of similar scores': 'brier-squares' },
    cites: ['calibration', 'brier', 'helm'],
  }),
];
